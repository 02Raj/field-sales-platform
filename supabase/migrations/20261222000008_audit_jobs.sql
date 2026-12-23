-- Audit log + scheduled jobs.

create table public.audit_logs (
  id bigint generated always as identity primary key,
  org_id uuid,
  actor_id uuid,
  action text not null,
  entity text not null,
  entity_id text,
  before jsonb,
  after jsonb,
  created_at timestamptz not null default now()
);
create index audit_logs_entity on public.audit_logs (entity, entity_id);

alter table public.audit_logs enable row level security;
create policy audit_logs_admin_read on public.audit_logs for select
  using (org_id = public.my_org_id() and public.is_admin());

create or replace function public.audit_row()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.audit_logs (org_id, actor_id, action, entity, entity_id, before, after)
  values (
    coalesce(new.org_id, old.org_id), auth.uid(), lower(tg_op), tg_table_name,
    coalesce(new.id, old.id)::text,
    case when tg_op <> 'INSERT' then to_jsonb(old) end,
    case when tg_op <> 'DELETE' then to_jsonb(new) end
  );
  return coalesce(new, old);
end;
$$;

create trigger audit_visits after update of status on public.visits
for each row execute function public.audit_row();
create trigger audit_location_requests after update of status on public.customer_location_requests
for each row execute function public.audit_row();
create trigger audit_visit_appeals after update of status on public.visit_appeals
for each row execute function public.audit_row();
create trigger audit_customers_location after update of location, location_status on public.customers
for each row execute function public.audit_row();

-- Marks planned stops as missed (or not_required on leave/holiday) after the working day.
create or replace function public.close_day(p_date date)
returns void language sql security definer set search_path = public as $$
  update public.route_stops s
     set status = case
       when exists (select 1 from public.leaves l
                     where l.user_id = r.user_id and l.status = 'approved'
                       and p_date between l.from_date and l.to_date)
         or exists (select 1 from public.holidays h
                     where h.org_id = r.org_id and h.holiday_date = p_date and h.territory_id is null)
       then 'not_required'::public.visit_status
       else 'missed'::public.visit_status end
    from public.daily_routes r
   where r.id = s.route_id and r.route_date = p_date and s.status = 'planned';
$$;

-- pg_cron must be enabled in the Supabase dashboard (Database > Extensions) before this runs.
-- Times are UTC: 17:30 UTC = 23:00 IST.
-- select cron.schedule('close-day', '30 17 * * *', $$select public.close_day(current_date)$$);
-- select cron.schedule('next-location-partition', '0 0 25 * *',
--   $$select public.create_location_partition((current_date + interval '1 month')::date)$$);
