-- 0004 row level security.
-- Rule: an active membership is the only way into an organization's rows.
--   * members (any role, status 'active') read their organization's rows
--   * owner / admin manage them
--   * invited or inactive memberships see nothing
-- Every table has RLS on; there are separate select / insert / update (and where needed delete) policies.
-- No policy = denied.

-- ---------------------------------------------------------------------------------------------
-- Helpers (private schema, security definer, empty search_path).
-- ---------------------------------------------------------------------------------------------

-- True when the calling user has an ACTIVE membership in org with one of the given roles.
create or replace function private.has_role(org uuid, roles text[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.memberships m
    where m.organization_id = org
      and m.user_id = (select auth.uid())
      and m.status = 'active'
      and m.role::text = any (roles)
  );
$$;

-- Any active membership, whatever the role.
create or replace function private.is_member(org uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.has_role(org, array['owner', 'admin', 'manager', 'sales', 'accounts']);
$$;

-- True when the calling user and target share at least one organization where the caller is active.
create or replace function private.shares_org_with(target uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.memberships mine
    join public.memberships theirs on theirs.organization_id = mine.organization_id
    where mine.user_id = (select auth.uid())
      and mine.status = 'active'
      and theirs.user_id = target
  );
$$;

revoke execute on function private.has_role(uuid, text[]), private.is_member(uuid), private.shares_org_with(uuid)
  from public, anon;
grant execute on function private.has_role(uuid, text[]), private.is_member(uuid), private.shares_org_with(uuid)
  to authenticated, service_role;

-- ---------------------------------------------------------------------------------------------
-- Enable RLS everywhere.
-- ---------------------------------------------------------------------------------------------
alter table public.organizations enable row level security;
alter table public.profiles      enable row level security;
alter table public.memberships   enable row level security;
alter table public.invitations   enable row level security;
alter table public.teams         enable row level security;
alter table public.team_members  enable row level security;
alter table public.audit_logs    enable row level security;

-- ---------------------------------------------------------------------------------------------
-- organizations. Created only through public.create_workspace(); never inserted directly.
-- ---------------------------------------------------------------------------------------------
create policy organizations_select on public.organizations
  for select to authenticated
  using ((select private.is_member(id)));

create policy organizations_update on public.organizations
  for update to authenticated
  using ((select private.has_role(id, array['owner', 'admin'])))
  with check ((select private.has_role(id, array['owner', 'admin'])));

-- ---------------------------------------------------------------------------------------------
-- profiles. You manage your own; you can read people you share an organization with.
-- ---------------------------------------------------------------------------------------------
create policy profiles_select on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select private.shares_org_with(id)));

create policy profiles_insert on public.profiles
  for insert to authenticated
  with check (id = (select auth.uid()));

create policy profiles_update on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- ---------------------------------------------------------------------------------------------
-- memberships. Only an owner can grant, change or remove the owner role.
-- Memberships are deactivated (status = 'inactive'), not deleted.
-- ---------------------------------------------------------------------------------------------
create policy memberships_select on public.memberships
  for select to authenticated
  using ((select private.is_member(organization_id)));

create policy memberships_insert on public.memberships
  for insert to authenticated
  with check (
    (select private.has_role(organization_id, array['owner']))
    or ((select private.has_role(organization_id, array['admin'])) and role <> 'owner')
  );

create policy memberships_update on public.memberships
  for update to authenticated
  using (
    (select private.has_role(organization_id, array['owner']))
    or ((select private.has_role(organization_id, array['admin'])) and role <> 'owner')
  )
  with check (
    (select private.has_role(organization_id, array['owner']))
    or ((select private.has_role(organization_id, array['admin'])) and role <> 'owner')
  );

-- An organization must always keep at least one active owner.
create or replace function private.keep_one_owner()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.role = 'owner' and old.status = 'active'
     and (tg_op = 'DELETE' or new.role <> 'owner' or new.status <> 'active' or new.organization_id <> old.organization_id)
     and not exists (
       select 1 from public.memberships m
       where m.organization_id = old.organization_id
         and m.id <> old.id
         and m.role = 'owner'
         and m.status = 'active')
     -- allow the cascade when the whole organization is being deleted
     and exists (select 1 from public.organizations o where o.id = old.organization_id)
  then
    raise exception 'an organization needs at least one active owner' using errcode = 'P0001';
  end if;
  return coalesce(new, old);
end;
$$;

create trigger memberships_keep_one_owner
  before update or delete on public.memberships
  for each row execute function private.keep_one_owner();

-- ---------------------------------------------------------------------------------------------
-- invitations. Contain contact details, so only owner / admin read or manage them.
-- ---------------------------------------------------------------------------------------------
create policy invitations_select on public.invitations
  for select to authenticated
  using ((select private.has_role(organization_id, array['owner', 'admin'])));

create policy invitations_insert on public.invitations
  for insert to authenticated
  with check (
    (select private.has_role(organization_id, array['owner']))
    or ((select private.has_role(organization_id, array['admin'])) and role <> 'owner')
  );

create policy invitations_update on public.invitations
  for update to authenticated
  using ((select private.has_role(organization_id, array['owner', 'admin'])))
  with check (
    (select private.has_role(organization_id, array['owner']))
    or ((select private.has_role(organization_id, array['admin'])) and role <> 'owner')
  );

create policy invitations_delete on public.invitations
  for delete to authenticated
  using ((select private.has_role(organization_id, array['owner', 'admin'])));

-- ---------------------------------------------------------------------------------------------
-- teams and team_members: members read, owner / admin manage.
-- ---------------------------------------------------------------------------------------------
create policy teams_select on public.teams
  for select to authenticated
  using ((select private.is_member(organization_id)));

create policy teams_insert on public.teams
  for insert to authenticated
  with check ((select private.has_role(organization_id, array['owner', 'admin'])));

create policy teams_update on public.teams
  for update to authenticated
  using ((select private.has_role(organization_id, array['owner', 'admin'])))
  with check ((select private.has_role(organization_id, array['owner', 'admin'])));

create policy teams_delete on public.teams
  for delete to authenticated
  using ((select private.has_role(organization_id, array['owner', 'admin'])));

create policy team_members_select on public.team_members
  for select to authenticated
  using ((select private.is_member(organization_id)));

create policy team_members_insert on public.team_members
  for insert to authenticated
  with check ((select private.has_role(organization_id, array['owner', 'admin'])));

create policy team_members_update on public.team_members
  for update to authenticated
  using ((select private.has_role(organization_id, array['owner', 'admin'])))
  with check ((select private.has_role(organization_id, array['owner', 'admin'])));

create policy team_members_delete on public.team_members
  for delete to authenticated
  using ((select private.has_role(organization_id, array['owner', 'admin'])));

-- ---------------------------------------------------------------------------------------------
-- audit_logs: owner / admin read their organization's trail. Rows are written only by the trigger.
-- ---------------------------------------------------------------------------------------------
create policy audit_logs_select on public.audit_logs
  for select to authenticated
  using ((select private.has_role(organization_id, array['owner', 'admin'])));

-- ---------------------------------------------------------------------------------------------
-- Sign-up: create a workspace and make the caller its owner, in one transaction.
-- ---------------------------------------------------------------------------------------------
create or replace function public.create_workspace(
  name          text,
  business_type public.business_type,
  time_zone     text default 'Asia/Kolkata'
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller uuid := (select auth.uid());
  org_id uuid;
begin
  if caller is null then
    raise exception 'sign in first' using errcode = '42501';
  end if;
  if name is null or length(btrim(name)) < 2 then
    raise exception 'workspace name is too short' using errcode = '22023';
  end if;
  if not exists (select 1 from pg_catalog.pg_timezone_names tz where tz.name = create_workspace.time_zone) then
    raise exception 'unknown time zone: %', time_zone using errcode = '22023';
  end if;

  insert into public.organizations (name, business_type, time_zone, created_by)
  values (btrim(create_workspace.name), create_workspace.business_type, create_workspace.time_zone, caller)
  returning id into org_id;

  insert into public.memberships (organization_id, user_id, role, status)
  values (org_id, caller, 'owner', 'active');

  return org_id;
end;
$$;

revoke execute on function public.create_workspace(text, public.business_type, text) from public, anon;
grant execute on function public.create_workspace(text, public.business_type, text) to authenticated;
