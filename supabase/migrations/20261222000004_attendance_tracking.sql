-- Attendance, location samples (partitioned by month), leave and holidays.

create table public.attendance (
  id uuid primary key,                         -- client UUID (idempotent)
  org_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  work_date date not null,
  punch_in_at_device timestamptz not null,
  punch_in_at_server timestamptz not null default now(),
  punch_in_location geography(Point, 4326),
  punch_out_at_device timestamptz,
  punch_out_at_server timestamptz,
  punch_out_location geography(Point, 4326),
  device_id text not null,
  unique (user_id, work_date)
);

-- High-volume table: ~60k rows per 500-executive org per day. Partition by month.
create table public.location_samples (
  id bigint generated always as identity,
  org_id uuid not null,
  user_id uuid not null,
  recorded_at timestamptz not null,           -- device clock
  received_at timestamptz not null default now(),
  location geography(Point, 4326) not null,
  accuracy_m real,
  speed_mps real,
  battery_pct smallint,
  is_mock boolean not null default false,
  primary key (id, recorded_at)
) partition by range (recorded_at);

create index location_samples_user_time on public.location_samples (user_id, recorded_at);

create table public.location_samples_default partition of public.location_samples default;

-- Creates the partition for the month that contains p_month.
create or replace function public.create_location_partition(p_month date)
returns void language plpgsql as $$
declare
  start_d date := date_trunc('month', p_month)::date;
  end_d date := (date_trunc('month', p_month) + interval '1 month')::date;
  tbl text := format('location_samples_%s', to_char(start_d, 'YYYY_MM'));
begin
  execute format(
    'create table if not exists public.%I partition of public.location_samples for values from (%L) to (%L)',
    tbl, start_d, end_d);
end;
$$;

select public.create_location_partition(current_date);
select public.create_location_partition((current_date + interval '1 month')::date);

create table public.leaves (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  from_date date not null,
  to_date date not null,
  reason text,
  status public.request_status not null default 'pending',
  decided_by uuid references public.profiles(id),
  decided_at timestamptz,
  check (to_date >= from_date)
);
create index leaves_user_dates on public.leaves (user_id, from_date, to_date);

create table public.holidays (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  holiday_date date not null,
  name text not null,
  territory_id uuid references public.territories(id)   -- null = whole company
);
create index holidays_org_date on public.holidays (org_id, holiday_date);
