-- 0007 auth: workspace location, invitation tokens and invite acceptance (F1.1, F1.2).
-- Invitations are created by a later story (admin screen). This migration only lets an invited
-- person accept one. Audit rows come from the existing audit triggers on memberships/invitations.

-- ---------------------------------------------------------------------------------------------
-- Organization location (plan B5: "organization details, business type, location").
-- ---------------------------------------------------------------------------------------------
alter table public.organizations
  add column location text check (location is null or length(btrim(location)) between 2 and 200);

-- ---------------------------------------------------------------------------------------------
-- Invitation tokens. Only a SHA-256 hash is stored; the raw token exists only in the invite link.
-- ---------------------------------------------------------------------------------------------
alter table public.invitations
  add column token_hash text unique check (token_hash is null or token_hash ~ '^[0-9a-f]{64}$');

create or replace function private.token_hash(token text)
returns text
language sql
immutable
set search_path = ''
as $$
  select encode(extensions.digest(convert_to(token, 'UTF8'), 'sha256'), 'hex');
$$;
revoke execute on function private.token_hash(text) from public, anon, authenticated;

-- ---------------------------------------------------------------------------------------------
-- create_workspace(): same as before, plus an optional location.
-- ---------------------------------------------------------------------------------------------
drop function public.create_workspace(text, public.business_type, text);

create function public.create_workspace(
  name          text,
  business_type public.business_type,
  time_zone     text default 'Asia/Kolkata',
  location      text default null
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

  insert into public.organizations (name, business_type, time_zone, location, created_by)
  values (btrim(create_workspace.name), create_workspace.business_type, create_workspace.time_zone,
          nullif(btrim(create_workspace.location), ''), caller)
  returning id into org_id;

  insert into public.memberships (organization_id, user_id, role, status)
  values (org_id, caller, 'owner', 'active');

  return org_id;
end;
$$;

revoke execute on function public.create_workspace(text, public.business_type, text, text) from public, anon;
grant execute on function public.create_workspace(text, public.business_type, text, text) to authenticated;

-- ---------------------------------------------------------------------------------------------
-- invitation_preview(): what the invite page shows before the user accepts.
-- Holding the token is the permission; nothing is returned for an unknown token.
-- ---------------------------------------------------------------------------------------------
create function public.invitation_preview(token text)
returns table (
  organization_name text,
  role              public.membership_role,
  invited_email     text,
  status            text,
  expires_at        timestamptz,
  email_matches     boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select o.name,
         i.role,
         i.email,
         case when i.status = 'pending' and i.expires_at < now() then 'expired' else i.status end,
         i.expires_at,
         lower(i.email) = (select lower(u.email) from auth.users u where u.id = (select auth.uid()))
  from public.invitations i
  join public.organizations o on o.id = i.organization_id
  where i.token_hash = private.token_hash(invitation_preview.token)
    and (select auth.uid()) is not null;
$$;

revoke execute on function public.invitation_preview(text) from public, anon;
grant execute on function public.invitation_preview(text) to authenticated;

-- ---------------------------------------------------------------------------------------------
-- accept_invitation(): join the inviting organization.
--   * token must exist, be pending and not expired
--   * the caller's confirmed email must match the invited email
--   * creates the membership, or re-activates an inactive one with the invited role;
--     an already active membership is left unchanged
--   * marks the invitation accepted
-- Returns the organization id.
-- ---------------------------------------------------------------------------------------------
create function public.accept_invitation(token text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller     uuid := (select auth.uid());
  user_email text;
  confirmed  timestamptz;
  inv        public.invitations%rowtype;
  existing   public.memberships%rowtype;
begin
  if caller is null then
    raise exception 'sign in first' using errcode = '42501';
  end if;

  select u.email, u.email_confirmed_at into user_email, confirmed
  from auth.users u where u.id = caller;
  if confirmed is null then
    raise exception 'confirm your email address before accepting an invitation' using errcode = '42501';
  end if;

  select * into inv
  from public.invitations i
  where i.token_hash = private.token_hash(accept_invitation.token)
  for update;

  if not found then
    raise exception 'this invitation link is not valid' using errcode = 'P0002';
  end if;
  if inv.status <> 'pending' then
    raise exception 'this invitation has already been %', inv.status using errcode = '22023';
  end if;
  if inv.expires_at < now() then
    raise exception 'this invitation has expired' using errcode = '22023';
  end if;
  if inv.email is null or lower(inv.email) <> lower(user_email) then
    raise exception 'this invitation was sent to a different email address' using errcode = '42501';
  end if;

  select * into existing
  from public.memberships m
  where m.organization_id = inv.organization_id and m.user_id = caller;

  if not found then
    insert into public.memberships (organization_id, user_id, role, status)
    values (inv.organization_id, caller, inv.role, 'active');
  elsif existing.status <> 'active' then
    update public.memberships
       set role = inv.role, status = 'active'
     where id = existing.id;
  end if;

  update public.invitations
     set status = 'accepted', accepted_at = now()
   where id = inv.id;

  return inv.organization_id;
end;
$$;

revoke execute on function public.accept_invitation(text) from public, anon;
grant execute on function public.accept_invitation(text) to authenticated;
