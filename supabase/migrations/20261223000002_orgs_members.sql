-- 0002 organizations and people: organizations, profiles, memberships, invitations, teams, team_members.
-- A user can belong to several organizations; role and status live on the membership (ADR 0007).

create type public.business_type as enum (
  'distributor', 'manufacturer', 'super_stockist', 'wholesaler', 'cnf_agent'
);

create table public.organizations (
  id            uuid primary key default gen_random_uuid(),
  name          text not null check (length(btrim(name)) between 2 and 120),
  business_type public.business_type not null,
  time_zone     text not null default 'Asia/Kolkata',
  settings      jsonb not null default '{}'::jsonb check (jsonb_typeof(settings) = 'object'),
  created_by    uuid references auth.users (id) on delete set null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- One profile per auth user. Personal data only; org-specific data belongs on memberships.
create table public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  full_name  text check (full_name is null or length(full_name) <= 120),
  phone      text check (phone is null or length(phone) <= 20),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.memberships (
  id              uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  user_id         uuid not null references auth.users (id) on delete cascade,
  role            public.membership_role not null,
  status          public.membership_status not null default 'active',
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (organization_id, user_id)
);
-- Covers has_role() lookups: "my active memberships".
create index memberships_user_idx on public.memberships (user_id, organization_id) where status = 'active';

create table public.invitations (
  id              uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  email           text check (email is null or email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone           text check (phone is null or length(phone) <= 20),
  role            public.membership_role not null,
  status          text not null default 'pending' check (status in ('pending', 'accepted', 'revoked', 'expired')),
  invited_by      uuid references auth.users (id) on delete set null,
  expires_at      timestamptz not null default now() + interval '7 days',
  accepted_at     timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  check (email is not null or phone is not null)
);
create index invitations_org_idx on public.invitations (organization_id);
create unique index invitations_pending_email_uq on public.invitations (organization_id, lower(email))
  where status = 'pending' and email is not null;

create table public.teams (
  id              uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  name            text not null check (length(btrim(name)) between 1 and 80),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (organization_id, name),
  unique (id, organization_id)            -- target for same-org foreign keys
);

-- Team placement and reporting manager. Both people must be members of the same organization.
create table public.team_members (
  id              uuid primary key default gen_random_uuid(),
  organization_id uuid not null,
  team_id         uuid not null,
  user_id         uuid not null,
  reports_to      uuid,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (team_id, user_id),
  check (reports_to is null or reports_to <> user_id),
  foreign key (team_id, organization_id) references public.teams (id, organization_id) on delete cascade,
  foreign key (organization_id, user_id) references public.memberships (organization_id, user_id) on delete cascade,
  foreign key (organization_id, reports_to) references public.memberships (organization_id, user_id) on delete set null (reports_to)
);
create index team_members_org_idx on public.team_members (organization_id);
create index team_members_user_idx on public.team_members (organization_id, user_id);
create index team_members_reports_to_idx on public.team_members (organization_id, reports_to) where reports_to is not null;

-- updated_at triggers
do $$
declare t text;
begin
  foreach t in array array['organizations', 'profiles', 'memberships', 'invitations', 'teams', 'team_members'] loop
    execute format(
      'create trigger %I before update on public.%I for each row execute function private.set_updated_at()',
      t || '_set_updated_at', t);
  end loop;
end $$;

-- Create a profile row for every new auth user.
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (new.id, nullif(new.raw_user_meta_data ->> 'full_name', ''), new.phone)
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();
