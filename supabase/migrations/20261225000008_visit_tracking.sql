-- 0008 visit tracking: shops, daily plans, attendance, visits, evidence, verification.
-- Location is evidence collected at start/end day and check-in/out. The server decides.

-- ---------------------------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------------------------
create type public.shop_status as enum ('active', 'inactive', 'pending_approval');
create type public.location_status as enum ('unverified', 'verified');
create type public.visit_status as enum ('in_progress', 'completed', 'cancelled');
create type public.visit_outcome as enum (
  'order_placed', 'follow_up_needed', 'shop_closed', 'owner_not_available', 'not_interested', 'other'
);
create type public.verification_result as enum ('verified', 'needs_review', 'low_confidence', 'rejected');
create type public.evidence_kind as enum ('check_in', 'check_out', 'photo', 'attendance_start', 'attendance_end');

-- ---------------------------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------------------------
create or replace function private.haversine_m(lat1 float8, lng1 float8, lat2 float8, lng2 float8)
returns float8
language sql
immutable
set search_path = ''
as $$
  select 6371000 * 2 * asin(sqrt(
    power(sin(radians(lat2 - lat1) / 2), 2) +
    cos(radians(lat1)) * cos(radians(lat2)) * power(sin(radians(lng2 - lng1) / 2), 2)
  ));
$$;

create or replace function private.setting_int(org uuid, key text, fallback int)
returns int
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((o.settings ->> key)::int, fallback)
  from public.organizations o
  where o.id = org;
$$;

create or replace function private.setting_bool(org uuid, key text, fallback boolean)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((o.settings ->> key)::boolean, fallback)
  from public.organizations o
  where o.id = org;
$$;

create or replace function private.my_membership(org uuid)
returns public.memberships
language sql
stable
security definer
set search_path = ''
as $$
  select m.*
  from public.memberships m
  where m.organization_id = org
    and m.user_id = (select auth.uid())
    and m.status = 'active'
  limit 1;
$$;

-- ---------------------------------------------------------------------------------------------
-- shops (retailer / customer records; never deleted)
-- ---------------------------------------------------------------------------------------------
create table public.shops (
  id                uuid primary key default gen_random_uuid(),
  organization_id   uuid not null references public.organizations (id) on delete cascade,
  name              text not null check (length(btrim(name)) between 1 and 120),
  owner_name        text check (owner_name is null or length(owner_name) <= 120),
  phone             text check (phone is null or length(phone) <= 20),
  address           text check (address is null or length(address) <= 300),
  area              text check (area is null or length(area) <= 80),
  lat               double precision check (lat is null or lat between -90 and 90),
  lng               double precision check (lng is null or lng between -180 and 180),
  radius_m          integer not null default 100 check (radius_m between 20 and 1000),
  location_status   public.location_status not null default 'unverified',
  status            public.shop_status not null default 'active',
  photo_path        text,
  created_by        uuid references auth.users (id) on delete set null,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  unique (id, organization_id)
);
create index shops_org_idx on public.shops (organization_id, status);
create index shops_org_name_idx on public.shops (organization_id, lower(name));

-- ---------------------------------------------------------------------------------------------
-- visit plans
-- ---------------------------------------------------------------------------------------------
create table public.visit_plans (
  id                uuid primary key default gen_random_uuid(),
  organization_id   uuid not null references public.organizations (id) on delete cascade,
  salesperson_id    uuid not null,
  plan_date         date not null,
  notes             text,
  created_by        uuid references auth.users (id) on delete set null,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  unique (organization_id, salesperson_id, plan_date),
  unique (id, organization_id),
  foreign key (organization_id, salesperson_id) references public.memberships (organization_id, user_id)
);
create index visit_plans_org_date_idx on public.visit_plans (organization_id, plan_date);

create table public.visit_plan_items (
  id                uuid primary key default gen_random_uuid(),
  organization_id   uuid not null,
  plan_id           uuid not null,
  shop_id           uuid not null,
  sequence          integer not null default 1 check (sequence >= 1),
  created_at        timestamptz not null default now(),
  unique (plan_id, shop_id),
  unique (id, organization_id),
  foreign key (plan_id, organization_id) references public.visit_plans (id, organization_id) on delete cascade,
  foreign key (shop_id, organization_id) references public.shops (id, organization_id)
);
create index visit_plan_items_plan_idx on public.visit_plan_items (plan_id, sequence);

-- ---------------------------------------------------------------------------------------------
-- attendance
-- ---------------------------------------------------------------------------------------------
create table public.attendance_days (
  id                    uuid primary key,
  organization_id       uuid not null references public.organizations (id) on delete cascade,
  user_id               uuid not null,
  work_date             date not null,
  started_at_device     timestamptz not null,
  started_at_server     timestamptz not null default now(),
  start_lat             double precision,
  start_lng             double precision,
  start_accuracy_m      double precision,
  ended_at_device       timestamptz,
  ended_at_server       timestamptz,
  end_lat               double precision,
  end_lng               double precision,
  end_accuracy_m        double precision,
  created_at            timestamptz not null default now(),
  unique (organization_id, user_id, work_date),
  foreign key (organization_id, user_id) references public.memberships (organization_id, user_id)
);
create index attendance_days_org_date_idx on public.attendance_days (organization_id, work_date);

-- ---------------------------------------------------------------------------------------------
-- visits
-- ---------------------------------------------------------------------------------------------
create table public.visits (
  id                      uuid primary key,
  organization_id         uuid not null references public.organizations (id) on delete cascade,
  shop_id                 uuid not null,
  plan_item_id            uuid,
  salesperson_id          uuid not null,
  attendance_id           uuid references public.attendance_days (id),
  status                  public.visit_status not null default 'in_progress',
  outcome                 public.visit_outcome,
  notes                   text check (notes is null or length(notes) <= 1000),
  checked_in_at_device    timestamptz not null,
  checked_in_at_server    timestamptz not null default now(),
  checked_out_at_device   timestamptz,
  checked_out_at_server   timestamptz,
  duration_seconds        integer,
  check_in_distance_m     double precision,
  check_out_distance_m    double precision,
  current_result          public.verification_result,
  created_at              timestamptz not null default now(),
  unique (id, organization_id),
  foreign key (shop_id, organization_id) references public.shops (id, organization_id),
  foreign key (plan_item_id, organization_id) references public.visit_plan_items (id, organization_id),
  foreign key (organization_id, salesperson_id) references public.memberships (organization_id, user_id)
);
create index visits_org_sales_idx on public.visits (organization_id, salesperson_id, checked_in_at_server desc);
create unique index visits_one_open_idx on public.visits (organization_id, salesperson_id)
  where status = 'in_progress';

create table public.visit_evidence (
  id                uuid primary key,
  organization_id   uuid not null,
  visit_id          uuid,
  attendance_id     uuid references public.attendance_days (id),
  kind              public.evidence_kind not null,
  lat               double precision,
  lng               double precision,
  accuracy_m        double precision,
  distance_m        double precision,
  is_mock           boolean not null default false,
  photo_path        text,
  photo_sha256      text,
  recorded_at_device timestamptz not null,
  recorded_at_server timestamptz not null default now(),
  created_by        uuid not null,
  created_at        timestamptz not null default now(),
  foreign key (visit_id, organization_id) references public.visits (id, organization_id)
);
create index visit_evidence_visit_idx on public.visit_evidence (visit_id, kind);

create table public.visit_verifications (
  id                uuid primary key default gen_random_uuid(),
  organization_id   uuid not null,
  visit_id          uuid not null,
  result            public.verification_result not null,
  reasons           text[] not null default '{}',
  engine_version    text not null default 'visit-1',
  decided_by        uuid,
  override_reason   text,
  created_at        timestamptz not null default now(),
  foreign key (visit_id, organization_id) references public.visits (id, organization_id)
);
create index visit_verifications_visit_idx on public.visit_verifications (visit_id, created_at desc);

-- invited display name
alter table public.invitations
  add column if not exists invited_name text check (invited_name is null or length(invited_name) <= 120);

-- updated_at
do $$
declare t text;
begin
  foreach t in array array['shops', 'visit_plans'] loop
    execute format(
      'create trigger %I before update on public.%I for each row execute function private.set_updated_at()',
      t || '_set_updated_at', t);
  end loop;
end $$;

create trigger shops_audit after insert or update on public.shops
  for each row execute function private.audit_row();
create trigger visit_plans_audit after insert or update or delete on public.visit_plans
  for each row execute function private.audit_row();

-- evidence and verifications are append-only
create or replace function private.forbid_mutation()
returns trigger language plpgsql set search_path = '' as $$
begin
  raise exception 'this record cannot be changed' using errcode = '42501';
end;
$$;
create trigger visit_evidence_immutable before update or delete on public.visit_evidence
  for each row execute function private.forbid_mutation();
create trigger visit_verifications_immutable before update or delete on public.visit_verifications
  for each row execute function private.forbid_mutation();

-- ---------------------------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------------------------
alter table public.shops enable row level security;
alter table public.visit_plans enable row level security;
alter table public.visit_plan_items enable row level security;
alter table public.attendance_days enable row level security;
alter table public.visits enable row level security;
alter table public.visit_evidence enable row level security;
alter table public.visit_verifications enable row level security;

create policy shops_select on public.shops for select to authenticated
  using ((select private.is_member(organization_id)));
create policy shops_insert on public.shops for insert to authenticated
  with check (
    (select private.has_role(organization_id, array['owner', 'admin', 'manager']))
    or (
      (select private.has_role(organization_id, array['sales']))
      and created_by = (select auth.uid())
      and status = 'pending_approval'
    )
  );
create policy shops_update on public.shops for update to authenticated
  using ((select private.has_role(organization_id, array['owner', 'admin', 'manager'])))
  with check ((select private.has_role(organization_id, array['owner', 'admin', 'manager'])));

create policy visit_plans_select on public.visit_plans for select to authenticated
  using (
    (select private.has_role(organization_id, array['owner', 'admin', 'manager']))
    or salesperson_id = (select auth.uid())
  );
create policy visit_plans_insert on public.visit_plans for insert to authenticated
  with check ((select private.has_role(organization_id, array['owner', 'admin', 'manager'])));
create policy visit_plans_update on public.visit_plans for update to authenticated
  using ((select private.has_role(organization_id, array['owner', 'admin', 'manager'])))
  with check ((select private.has_role(organization_id, array['owner', 'admin', 'manager'])));
create policy visit_plans_delete on public.visit_plans for delete to authenticated
  using ((select private.has_role(organization_id, array['owner', 'admin', 'manager'])));

create policy visit_plan_items_select on public.visit_plan_items for select to authenticated
  using (
    (select private.has_role(organization_id, array['owner', 'admin', 'manager']))
    or exists (
      select 1 from public.visit_plans p
      where p.id = plan_id and p.salesperson_id = (select auth.uid())
    )
  );
create policy visit_plan_items_insert on public.visit_plan_items for insert to authenticated
  with check ((select private.has_role(organization_id, array['owner', 'admin', 'manager'])));
create policy visit_plan_items_delete on public.visit_plan_items for delete to authenticated
  using ((select private.has_role(organization_id, array['owner', 'admin', 'manager'])));

create policy attendance_select on public.attendance_days for select to authenticated
  using (
    (select private.has_role(organization_id, array['owner', 'admin', 'manager']))
    or user_id = (select auth.uid())
  );

create policy visits_select on public.visits for select to authenticated
  using (
    (select private.has_role(organization_id, array['owner', 'admin', 'manager']))
    or salesperson_id = (select auth.uid())
  );

create policy visit_evidence_select on public.visit_evidence for select to authenticated
  using (
    (select private.has_role(organization_id, array['owner', 'admin', 'manager']))
    or created_by = (select auth.uid())
  );

create policy visit_verifications_select on public.visit_verifications for select to authenticated
  using ((select private.is_member(organization_id)));

-- ---------------------------------------------------------------------------------------------
-- Grants (AGENTS.md rule 19)
-- ---------------------------------------------------------------------------------------------
revoke all on public.shops, public.visit_plans, public.visit_plan_items, public.attendance_days,
              public.visits, public.visit_evidence, public.visit_verifications
  from anon, authenticated;

grant select, insert, update on public.shops to authenticated;
grant select, insert, update, delete on public.visit_plans to authenticated;
grant select, insert, delete on public.visit_plan_items to authenticated;
grant select on public.attendance_days to authenticated;
grant select on public.visits to authenticated;
grant select on public.visit_evidence to authenticated;
grant select on public.visit_verifications to authenticated;

grant all on public.shops, public.visit_plans, public.visit_plan_items, public.attendance_days,
             public.visits, public.visit_evidence, public.visit_verifications
  to service_role;

-- ---------------------------------------------------------------------------------------------
-- Verification
-- ---------------------------------------------------------------------------------------------
create or replace function private.write_verification(p_visit public.visits)
returns public.verification_result
language plpgsql
security definer
set search_path = ''
as $$
declare
  reasons text[] := '{}';
  result public.verification_result := 'verified';
  poor int := private.setting_int(p_visit.organization_id, 'poor_accuracy_m', 50);
  short_s int := private.setting_int(p_visit.organization_id, 'short_visit_seconds', 180);
  shop public.shops%rowtype;
  ev public.visit_evidence%rowtype;
  gap interval;
begin
  select * into shop from public.shops where id = p_visit.shop_id;
  select * into ev from public.visit_evidence
    where visit_id = p_visit.id and kind = 'check_in'
    order by recorded_at_server desc limit 1;

  if shop.location_status <> 'verified' or shop.lat is null then
    reasons := reasons || 'Shop location is not verified';
    result := 'low_confidence';
  end if;
  if ev.accuracy_m is not null and ev.accuracy_m > poor then
    reasons := reasons || format('GPS accuracy was %s m', round(ev.accuracy_m));
    result := 'low_confidence';
  end if;
  if ev.is_mock then
    reasons := reasons || 'Mock location was reported';
    result := 'needs_review';
  end if;
  if p_visit.check_in_distance_m is not null and shop.radius_m is not null
     and p_visit.check_in_distance_m > shop.radius_m then
    reasons := reasons || format('Checked in %s m from the shop', round(p_visit.check_in_distance_m));
    result := 'needs_review';
  end if;
  if p_visit.duration_seconds is not null and p_visit.duration_seconds < short_s then
    reasons := reasons || format('Visit lasted %s seconds', p_visit.duration_seconds);
    result := 'needs_review';
  end if;
  if p_visit.checked_out_at_device is not null then
    gap := abs(p_visit.checked_in_at_server - p_visit.checked_in_at_device);
    if gap > interval '10 minutes' then
      reasons := reasons || 'Device time and server time differ by more than 10 minutes';
      result := 'needs_review';
    end if;
  end if;
  if p_visit.status = 'completed' and p_visit.checked_out_at_server is null then
    reasons := reasons || 'Check-out time is missing';
    result := 'low_confidence';
  end if;

  insert into public.visit_verifications (organization_id, visit_id, result, reasons)
  values (p_visit.organization_id, p_visit.id, result, reasons);

  update public.visits set current_result = result where id = p_visit.id;
  return result;
end;
$$;

-- ---------------------------------------------------------------------------------------------
-- RPCs
-- ---------------------------------------------------------------------------------------------
create or replace function public.create_sales_invite(
  org uuid,
  invite_email text,
  invite_phone text default null,
  invite_name text default null
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  token text;
  caller uuid := (select auth.uid());
begin
  if caller is null then
    raise exception 'sign in first' using errcode = '42501';
  end if;
  if not private.has_role(org, array['owner', 'admin', 'manager']) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  if invite_email is null or invite_email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'enter a valid email' using errcode = '22023';
  end if;

  token := upper(substr(encode(extensions.gen_random_bytes(8), 'hex'), 1, 10));

  insert into public.invitations (organization_id, email, phone, role, invited_by, token_hash, invited_name)
  values (org, lower(invite_email), invite_phone, 'sales', caller, private.token_hash(token), nullif(btrim(invite_name), ''));

  return token;
end;
$$;

create or replace function public.start_day(
  p_id uuid,
  p_org uuid,
  p_work_date date,
  p_device_at timestamptz,
  p_lat float8,
  p_lng float8,
  p_accuracy float8
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller uuid := (select auth.uid());
  existing uuid;
begin
  if caller is null or not private.is_member(p_org) then
    raise exception 'not allowed' using errcode = '42501';
  end if;

  select id into existing from public.attendance_days
    where organization_id = p_org and user_id = caller and work_date = p_work_date;
  if existing is not null then
    return existing;
  end if;

  insert into public.attendance_days (
    id, organization_id, user_id, work_date, started_at_device, start_lat, start_lng, start_accuracy_m
  ) values (
    p_id, p_org, caller, p_work_date, p_device_at, p_lat, p_lng, p_accuracy
  ) on conflict (id) do nothing;

  insert into public.visit_evidence (
    id, organization_id, attendance_id, kind, lat, lng, accuracy_m, recorded_at_device, created_by
  ) values (
    p_id, p_org, p_id, 'attendance_start', p_lat, p_lng, p_accuracy, p_device_at, caller
  ) on conflict (id) do nothing;

  return p_id;
end;
$$;

create or replace function public.end_day(
  p_org uuid,
  p_work_date date,
  p_device_at timestamptz,
  p_lat float8,
  p_lng float8,
  p_accuracy float8
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller uuid := (select auth.uid());
  day public.attendance_days%rowtype;
begin
  if caller is null or not private.is_member(p_org) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  if exists (
    select 1 from public.visits
    where organization_id = p_org and salesperson_id = caller and status = 'in_progress'
  ) then
    raise exception 'check out of the open visit first' using errcode = '22023';
  end if;

  update public.attendance_days
     set ended_at_device = p_device_at,
         ended_at_server = now(),
         end_lat = p_lat,
         end_lng = p_lng,
         end_accuracy_m = p_accuracy
   where organization_id = p_org and user_id = caller and work_date = p_work_date
     and ended_at_server is null
  returning * into day;

  if day.id is null then
    raise exception 'start the day first' using errcode = '22023';
  end if;
  return day.id;
end;
$$;

create or replace function public.check_in(
  p_id uuid,
  p_org uuid,
  p_shop_id uuid,
  p_plan_item_id uuid,
  p_device_at timestamptz,
  p_lat float8,
  p_lng float8,
  p_accuracy float8,
  p_is_mock boolean,
  p_photo_path text,
  p_photo_sha256 text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller uuid := (select auth.uid());
  shop public.shops%rowtype;
  day public.attendance_days%rowtype;
  dist float8;
  radius int;
  block_outside boolean;
  visit public.visits%rowtype;
  v_work_date date := (timezone('Asia/Kolkata', now()))::date;
begin
  if caller is null or not private.is_member(p_org) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  if p_is_mock then
    raise exception 'Mock location is on. Turn it off to check in.' using errcode = '22023';
  end if;
  if p_photo_path is null or length(p_photo_path) < 8 then
    raise exception 'a live check-in photo is required' using errcode = '22023';
  end if;

  select * into visit from public.visits where id = p_id;
  if found then
    return visit.id;
  end if;

  select * into day from public.attendance_days
    where organization_id = p_org and user_id = caller and attendance_days.work_date = v_work_date and ended_at_server is null;
  if not found then
    raise exception 'start the day first' using errcode = '22023';
  end if;

  if exists (
    select 1 from public.visits
    where organization_id = p_org and salesperson_id = caller and status = 'in_progress'
  ) then
    raise exception 'finish the open visit first' using errcode = '22023';
  end if;

  select * into shop from public.shops
    where id = p_shop_id and organization_id = p_org and status = 'active';
  if not found then
    raise exception 'shop not found' using errcode = 'P0002';
  end if;
  if shop.lat is null or shop.lng is null then
    raise exception 'this shop has no saved location' using errcode = '22023';
  end if;

  if p_plan_item_id is not null and not exists (
    select 1
    from public.visit_plan_items i
    join public.visit_plans p on p.id = i.plan_id
    where i.id = p_plan_item_id
      and i.shop_id = p_shop_id
      and p.organization_id = p_org
      and p.salesperson_id = caller
      and p.plan_date = v_work_date
  ) then
    raise exception 'this shop is not on today''s plan' using errcode = '42501';
  end if;

  dist := private.haversine_m(p_lat, p_lng, shop.lat, shop.lng);
  radius := coalesce(shop.radius_m, private.setting_int(p_org, 'geofence_radius_m', 100));
  block_outside := private.setting_bool(p_org, 'block_outside_geofence', true);

  if block_outside and (dist - least(greatest(coalesce(p_accuracy, 0), 0), 100)) > radius then
    raise exception 'You are % m from the shop. Move closer to check in.', round(dist) using errcode = '22023';
  end if;

  insert into public.visits (
    id, organization_id, shop_id, plan_item_id, salesperson_id, attendance_id,
    checked_in_at_device, check_in_distance_m
  ) values (
    p_id, p_org, p_shop_id, p_plan_item_id, caller, day.id, p_device_at, dist
  ) on conflict (id) do nothing;

  insert into public.visit_evidence (
    id, organization_id, visit_id, kind, lat, lng, accuracy_m, distance_m, is_mock,
    photo_path, photo_sha256, recorded_at_device, created_by
  ) values (
    p_id, p_org, p_id, 'check_in', p_lat, p_lng, p_accuracy, dist, coalesce(p_is_mock, false),
    p_photo_path, p_photo_sha256, p_device_at, caller
  ) on conflict (id) do nothing;

  select * into visit from public.visits where id = p_id;
  perform private.write_verification(visit);
  return p_id;
end;
$$;

create or replace function public.check_out(
  p_visit_id uuid,
  p_org uuid,
  p_device_at timestamptz,
  p_lat float8,
  p_lng float8,
  p_accuracy float8,
  p_is_mock boolean,
  p_outcome public.visit_outcome,
  p_notes text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller uuid := (select auth.uid());
  visit public.visits%rowtype;
  shop public.shops%rowtype;
  dist float8;
  evidence_id uuid := gen_random_uuid();
begin
  if caller is null or not private.is_member(p_org) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  if p_is_mock then
    raise exception 'Mock location is on. Turn it off to check out.' using errcode = '22023';
  end if;

  select * into visit from public.visits
    where id = p_visit_id and organization_id = p_org and salesperson_id = caller;
  if not found then
    raise exception 'visit not found' using errcode = 'P0002';
  end if;
  if visit.status = 'completed' then
    return visit.id;
  end if;
  if visit.status <> 'in_progress' then
    raise exception 'this visit cannot be checked out' using errcode = '22023';
  end if;

  select * into shop from public.shops where id = visit.shop_id;
  dist := private.haversine_m(p_lat, p_lng, shop.lat, shop.lng);

  update public.visits
     set status = 'completed',
         outcome = p_outcome,
         notes = nullif(btrim(p_notes), ''),
         checked_out_at_device = p_device_at,
         checked_out_at_server = now(),
         duration_seconds = greatest(0, extract(epoch from (now() - checked_in_at_server))::int),
         check_out_distance_m = dist
   where id = visit.id
  returning * into visit;

  insert into public.visit_evidence (
    id, organization_id, visit_id, kind, lat, lng, accuracy_m, distance_m, is_mock,
    recorded_at_device, created_by
  ) values (
    evidence_id, p_org, visit.id, 'check_out', p_lat, p_lng, p_accuracy, dist, coalesce(p_is_mock, false),
    p_device_at, caller
  );

  perform private.write_verification(visit);
  return visit.id;
end;
$$;

create or replace function public.override_visit(
  p_visit_id uuid,
  p_result public.verification_result,
  p_reason text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller uuid := (select auth.uid());
  visit public.visits%rowtype;
  row_id uuid;
begin
  if caller is null then
    raise exception 'sign in first' using errcode = '42501';
  end if;
  if p_reason is null or length(btrim(p_reason)) < 4 then
    raise exception 'a reason is required' using errcode = '22023';
  end if;

  select * into visit from public.visits where id = p_visit_id;
  if not found then
    raise exception 'visit not found' using errcode = 'P0002';
  end if;
  if not private.has_role(visit.organization_id, array['owner', 'admin', 'manager']) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  if visit.salesperson_id = caller then
    raise exception 'you cannot override your own visit' using errcode = '42501';
  end if;

  insert into public.visit_verifications (organization_id, visit_id, result, reasons, decided_by, override_reason)
  values (visit.organization_id, visit.id, p_result, array[btrim(p_reason)], caller, btrim(p_reason))
  returning id into row_id;

  update public.visits set current_result = p_result where id = visit.id;

  insert into public.audit_logs (organization_id, table_name, record_id, action, actor_id, new_data)
  values (visit.organization_id, 'visit_verifications', row_id, 'INSERT', caller,
          jsonb_build_object('visit_id', visit.id, 'result', p_result, 'reason', p_reason));

  return row_id;
end;
$$;

revoke execute on function public.create_sales_invite(uuid, text, text, text) from public, anon;
revoke execute on function public.start_day(uuid, uuid, date, timestamptz, float8, float8, float8) from public, anon;
revoke execute on function public.end_day(uuid, date, timestamptz, float8, float8, float8) from public, anon;
revoke execute on function public.check_in(uuid, uuid, uuid, uuid, timestamptz, float8, float8, float8, boolean, text, text) from public, anon;
revoke execute on function public.check_out(uuid, uuid, timestamptz, float8, float8, float8, boolean, public.visit_outcome, text) from public, anon;
revoke execute on function public.override_visit(uuid, public.verification_result, text) from public, anon;

grant execute on function public.create_sales_invite(uuid, text, text, text) to authenticated;
grant execute on function public.start_day(uuid, uuid, date, timestamptz, float8, float8, float8) to authenticated;
grant execute on function public.end_day(uuid, date, timestamptz, float8, float8, float8) to authenticated;
grant execute on function public.check_in(uuid, uuid, uuid, uuid, timestamptz, float8, float8, float8, boolean, text, text) to authenticated;
grant execute on function public.check_out(uuid, uuid, timestamptz, float8, float8, float8, boolean, public.visit_outcome, text) to authenticated;
grant execute on function public.override_visit(uuid, public.verification_result, text) to authenticated;
