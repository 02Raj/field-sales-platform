-- Row Level Security. Two rules:
--  1. Org isolation: you only see rows of your own organisation.
--  2. Hierarchy: for people-owned rows you see your own rows and those of people under you.

create or replace function public.my_org_id()
returns uuid language sql stable security definer set search_path = public as $$
  select org_id from public.profiles where id = auth.uid();
$$;

create or replace function public.my_path()
returns ltree language sql stable security definer set search_path = public as $$
  select path from public.profiles where id = auth.uid();
$$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'company_admin');
$$;

-- True when target user is me or anywhere below me.
create or replace function public.can_see_user(target uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_admin()
      or exists (select 1 from public.profiles p where p.id = target and p.path <@ public.my_path());
$$;

-- Org-scoped tables: read for everyone in the org, write for admins (fine-tune per feature later).
do $$
declare t text;
begin
  foreach t in array array[
    'hierarchy_levels', 'territories', 'customers', 'beats', 'beat_customers',
    'holidays', 'products', 'price_lists'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for select using (org_id = public.my_org_id())', t || '_read', t);
    execute format('create policy %I on public.%I for all using (org_id = public.my_org_id() and public.is_admin()) with check (org_id = public.my_org_id() and public.is_admin())', t || '_admin_write', t);
  end loop;
end $$;

alter table public.organizations enable row level security;
create policy organizations_read on public.organizations for select using (id = public.my_org_id());

alter table public.profiles enable row level security;
create policy profiles_read on public.profiles for select
  using (org_id = public.my_org_id() and (id = auth.uid() or public.can_see_user(id)));
create policy profiles_admin_write on public.profiles for all
  using (org_id = public.my_org_id() and public.is_admin())
  with check (org_id = public.my_org_id() and public.is_admin());

-- People-owned tables: see self + subtree; insert only as yourself.
do $$
declare t text;
begin
  foreach t in array array['attendance', 'location_samples', 'visits', 'leaves', 'daily_routes', 'devices', 'reporting_history'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for select using (org_id = public.my_org_id() and public.can_see_user(user_id))', t || '_read', t);
    execute format('create policy %I on public.%I for insert with check (org_id = public.my_org_id() and user_id = auth.uid())', t || '_insert_self', t);
  end loop;
end $$;

-- Visits: clients may insert but never set a verdict. Status changes come from the
-- verify-visit Edge Function (service role) or a manager review RPC.
create policy visits_insert_guard on public.visits as restrictive for insert
  with check (status = 'in_progress' and risk is null);

-- Child tables follow their parent's visibility.
alter table public.visit_events enable row level security;
create policy visit_events_read on public.visit_events for select
  using (exists (select 1 from public.visits v where v.id = visit_id and public.can_see_user(v.user_id)));
create policy visit_events_insert on public.visit_events for insert
  with check (exists (select 1 from public.visits v where v.id = visit_id and v.user_id = auth.uid()));

alter table public.visit_evidence enable row level security;
create policy visit_evidence_read on public.visit_evidence for select
  using (exists (select 1 from public.visits v where v.id = visit_id and public.can_see_user(v.user_id)));
create policy visit_evidence_insert on public.visit_evidence for insert
  with check (exists (select 1 from public.visits v where v.id = visit_id and v.user_id = auth.uid()));

alter table public.visit_appeals enable row level security;
create policy visit_appeals_read on public.visit_appeals for select
  using (org_id = public.my_org_id() and public.can_see_user(raised_by));
create policy visit_appeals_insert on public.visit_appeals for insert
  with check (org_id = public.my_org_id() and raised_by = auth.uid());

alter table public.route_stops enable row level security;
create policy route_stops_read on public.route_stops for select
  using (exists (select 1 from public.daily_routes r where r.id = route_id and public.can_see_user(r.user_id)));

alter table public.customer_location_requests enable row level security;
create policy location_requests_read on public.customer_location_requests for select
  using (org_id = public.my_org_id() and public.can_see_user(requested_by));
create policy location_requests_insert on public.customer_location_requests for insert
  with check (org_id = public.my_org_id() and requested_by = auth.uid());

alter table public.orders enable row level security;
create policy orders_read on public.orders for select
  using (org_id = public.my_org_id() and public.can_see_user(booked_by));
create policy orders_insert on public.orders for insert
  with check (org_id = public.my_org_id() and booked_by = auth.uid());

alter table public.order_items enable row level security;
create policy order_items_read on public.order_items for select
  using (exists (select 1 from public.orders o where o.id = order_id and public.can_see_user(o.booked_by)));
create policy order_items_insert on public.order_items for insert
  with check (exists (select 1 from public.orders o where o.id = order_id and o.booked_by = auth.uid()));

alter table public.product_units enable row level security;
create policy product_units_read on public.product_units for select
  using (exists (select 1 from public.products p where p.id = product_id and p.org_id = public.my_org_id()));

alter table public.price_list_items enable row level security;
create policy price_list_items_read on public.price_list_items for select
  using (exists (select 1 from public.price_lists l where l.id = price_list_id and l.org_id = public.my_org_id()));

alter table public.targets enable row level security;
create policy targets_read on public.targets for select
  using (org_id = public.my_org_id() and public.can_see_user(user_id));
create policy targets_manager_write on public.targets for all
  using (org_id = public.my_org_id() and user_id <> auth.uid() and public.can_see_user(user_id))
  with check (org_id = public.my_org_id() and user_id <> auth.uid() and public.can_see_user(user_id));

-- Views run with the caller's rights so RLS still applies.
alter view public.target_achievement set (security_invoker = on);

-- Manager review: the only client path that changes a visit verdict.
create or replace function public.review_visit(p_visit uuid, p_status public.visit_status, p_note text)
returns void language plpgsql security definer set search_path = public as $$
declare v_user uuid;
begin
  if p_status not in ('verified', 'rejected', 'exception') then
    raise exception 'invalid review status %', p_status;
  end if;
  select user_id into v_user from public.visits where id = p_visit;
  if v_user is null or v_user = auth.uid() or not public.can_see_user(v_user) then
    raise exception 'not allowed';
  end if;
  update public.visits
     set status = p_status, decided_by = 'manager', reviewed_by = auth.uid(),
         reviewed_at = now(), review_note = p_note
   where id = p_visit;
end;
$$;
