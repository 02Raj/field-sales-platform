-- Organisations, configurable hierarchy, people and devices.

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  kind public.org_kind not null,
  plan text not null default 'starter',
  seat_limit int not null default 15,
  default_geofence_m int not null default 100 check (default_geofence_m between 25 and 500),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Level names per company, 2 to 6 levels (e.g. National Head ... Sales Executive).
create table public.hierarchy_levels (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  depth smallint not null check (depth between 1 and 6),
  name text not null,
  unique (org_id, depth)
);

-- One row per user. path is an ltree of ancestor ids, so "everyone under me" is one index lookup.
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  org_id uuid not null references public.organizations(id) on delete cascade,
  full_name text not null,
  phone text,
  email text,
  role public.app_role not null,
  level_id uuid references public.hierarchy_levels(id),
  manager_id uuid references public.profiles(id),
  path ltree,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index profiles_org_idx on public.profiles (org_id);
create index profiles_path_gist on public.profiles using gist (path);

create or replace function public.profile_label(p_id uuid)
returns ltree language sql immutable as $$
  select text2ltree('u' || replace(p_id::text, '-', '_'));
$$;

-- Maintains path = manager.path + own label. Re-paths the subtree when a manager changes.
create or replace function public.set_profile_path()
returns trigger language plpgsql as $$
declare
  parent_path ltree;
  old_path ltree := old.path;
begin
  if new.manager_id is null then
    new.path := public.profile_label(new.id);
  else
    select path into parent_path from public.profiles where id = new.manager_id;
    new.path := parent_path || public.profile_label(new.id);
  end if;

  if tg_op = 'UPDATE' and old_path is distinct from new.path then
    update public.profiles
       set path = new.path || subpath(path, nlevel(old_path))
     where path <@ old_path and id <> new.id;
  end if;
  return new;
end;
$$;

create trigger profiles_path
before insert or update of manager_id on public.profiles
for each row execute function public.set_profile_path();

create trigger profiles_touch before update on public.profiles
for each row execute function public.touch_updated_at();

-- Who reported to whom, and when. Targets and sales of a past period stay with the old manager.
create table public.reporting_history (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  manager_id uuid references public.profiles(id),
  valid_from date not null,
  valid_to date,
  check (valid_to is null or valid_to >= valid_from)
);
create index reporting_history_user_idx on public.reporting_history (user_id, valid_from);

-- One active device per executive (first fraud control).
create table public.devices (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  device_id text not null,
  model text,
  os_version text,
  is_active boolean not null default true,
  registered_at timestamptz not null default now(),
  deactivated_at timestamptz
);
create unique index devices_one_active_per_user on public.devices (user_id) where is_active;
create index devices_device_id_idx on public.devices (org_id, device_id);
