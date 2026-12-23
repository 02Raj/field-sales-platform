-- Territories, beats, customers (distributors, dealers, retailers, B2B).

create table public.territories (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  parent_id uuid references public.territories(id),
  name text not null,
  level_name text,                       -- Zone / Region / Area / Territory
  boundary geography(MultiPolygon, 4326),
  manager_id uuid references public.profiles(id),
  created_at timestamptz not null default now()
);
create index territories_org_idx on public.territories (org_id, parent_id);
create index territories_boundary_gist on public.territories using gist (boundary);

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  type public.customer_type not null,
  name text not null,
  owner_name text,
  phone text,
  address text,
  city text,
  area text,
  parent_distributor_id uuid references public.customers(id),   -- retailer -> its distributor
  territory_id uuid references public.territories(id),
  location geography(Point, 4326),
  location_status public.location_status not null default 'unverified',
  geofence_m int check (geofence_m between 25 and 500),         -- null = org default
  visit_frequency_days int check (visit_frequency_days > 0),
  custom_fields jsonb not null default '{}',
  is_active boolean not null default true,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index customers_org_type_idx on public.customers (org_id, type);
create index customers_location_gist on public.customers using gist (location);
create index customers_phone_idx on public.customers (org_id, phone);
create trigger customers_touch before update on public.customers
for each row execute function public.touch_updated_at();

create table public.beats (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  territory_id uuid references public.territories(id),
  name text not null,
  assigned_to uuid references public.profiles(id),
  weekdays smallint[] not null default '{1,2,3,4,5,6}',   -- ISO weekday numbers
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create index beats_assignee_idx on public.beats (org_id, assigned_to);

create table public.beat_customers (
  beat_id uuid not null references public.beats(id) on delete cascade,
  customer_id uuid not null references public.customers(id) on delete cascade,
  org_id uuid not null references public.organizations(id) on delete cascade,
  sequence int not null default 0,
  primary key (beat_id, customer_id)
);
-- PRD module 3: a customer sits in one active beat unless a multi-visit schedule is approved.
-- Enforced in the app layer + this index on the default case.
create unique index beat_customers_one_beat on public.beat_customers (customer_id);

-- First-location capture and later corrections both go through manager approval.
create table public.customer_location_requests (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  customer_id uuid not null references public.customers(id) on delete cascade,
  requested_by uuid not null references public.profiles(id),
  is_first_capture boolean not null,
  location geography(Point, 4326) not null,
  accuracy_m real not null,
  photo_path text not null,                  -- live outlet photo, required
  status public.request_status not null default 'pending',
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create index location_requests_pending on public.customer_location_requests (org_id) where status = 'pending';
