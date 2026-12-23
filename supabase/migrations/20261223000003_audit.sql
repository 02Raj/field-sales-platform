-- 0003 audit: append-only audit log and a generic row trigger.
-- organization_id has no foreign key on purpose: the trail must outlive the rows it describes.

create table public.audit_logs (
  id              bigint generated always as identity primary key,
  organization_id uuid,
  table_name      text not null,
  record_id       uuid,
  action          text not null check (action in ('INSERT', 'UPDATE', 'DELETE')),
  actor_id        uuid,
  old_data        jsonb,
  new_data        jsonb,
  created_at      timestamptz not null default now()
);
create index audit_logs_org_created_idx on public.audit_logs (organization_id, created_at desc);
create index audit_logs_record_idx on public.audit_logs (table_name, record_id);

-- Works for any table with a uuid "id". The organization is taken from "organization_id",
-- or from "id" when the audited table is organizations itself.
create or replace function private.audit_row()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  row_data jsonb := to_jsonb(coalesce(new, old));
  org      uuid;
begin
  org := case when tg_table_name = 'organizations'
              then (row_data ->> 'id')::uuid
              else (row_data ->> 'organization_id')::uuid end;

  insert into public.audit_logs (organization_id, table_name, record_id, action, actor_id, old_data, new_data)
  values (
    org,
    tg_table_name,
    (row_data ->> 'id')::uuid,
    tg_op,
    (select auth.uid()),
    case when tg_op in ('UPDATE', 'DELETE') then to_jsonb(old) end,
    case when tg_op in ('INSERT', 'UPDATE') then to_jsonb(new) end
  );
  return null;  -- AFTER trigger
end;
$$;

do $$
declare t text;
begin
  foreach t in array array['organizations', 'memberships', 'invitations', 'teams', 'team_members'] loop
    execute format(
      'create trigger %I after insert or update or delete on public.%I for each row execute function private.audit_row()',
      t || '_audit', t);
  end loop;
end $$;

-- Append-only: nobody updates or deletes audit rows through the API.
revoke update, delete, truncate on public.audit_logs from anon, authenticated;
