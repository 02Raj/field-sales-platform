-- Daily routes, visits and their evidence. The heart of the product.

create table public.daily_routes (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  route_date date not null,
  beat_id uuid references public.beats(id),
  created_at timestamptz not null default now(),
  unique (user_id, route_date)
);

create table public.route_stops (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  route_id uuid not null references public.daily_routes(id) on delete cascade,
  customer_id uuid not null references public.customers(id),
  sequence int not null,
  status public.visit_status not null default 'planned',
  deviation_reason text,
  unique (route_id, customer_id)
);

create table public.visits (
  id uuid primary key,                          -- client UUID (idempotent)
  org_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references public.profiles(id),
  customer_id uuid not null references public.customers(id),
  route_stop_id uuid references public.route_stops(id),
  device_id text not null,

  status public.visit_status not null default 'in_progress',
  risk public.risk_level,
  risk_reasons text[] not null default '{}',
  distance_m real,

  check_in_at_device timestamptz not null,
  check_in_at_server timestamptz not null default now(),
  check_in_location geography(Point, 4326) not null,
  check_in_accuracy_m real not null,
  check_in_is_mock boolean not null default false,

  check_out_at_device timestamptz,
  check_out_at_server timestamptz,
  check_out_location geography(Point, 4326),

  outcome text,
  notes text,
  follow_up_date date,

  decided_by text not null default 'engine' check (decided_by in ('engine', 'manager')),
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  review_note text,
  created_at timestamptz not null default now()
);
create index visits_user_day on public.visits (user_id, check_in_at_server);
create index visits_review_queue on public.visits (org_id, status) where status in ('pending_review', 'rejected');
create index visits_customer on public.visits (customer_id, check_in_at_server desc);

-- Raw event log from the device outbox. Lets us replay and audit any visit.
create table public.visit_events (
  id uuid primary key,                          -- outbox row id
  org_id uuid not null references public.organizations(id) on delete cascade,
  visit_id uuid not null references public.visits(id) on delete cascade,
  type text not null,
  payload jsonb not null,
  at_device timestamptz not null,
  at_server timestamptz not null default now()
);

create table public.visit_evidence (
  id uuid primary key,
  org_id uuid not null references public.organizations(id) on delete cascade,
  visit_id uuid not null references public.visits(id) on delete cascade,
  kind text not null default 'photo',
  storage_path text not null,
  sha256 text not null,
  captured_at_device timestamptz not null,
  location geography(Point, 4326),
  created_at timestamptz not null default now()
);
-- Reused-photo check: same hash seen on another visit in the same org.
create index visit_evidence_hash on public.visit_evidence (org_id, sha256);

create table public.visit_appeals (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  visit_id uuid not null references public.visits(id) on delete cascade,
  raised_by uuid not null references public.profiles(id),
  reason text not null,
  photo_path text,
  status public.request_status not null default 'pending',
  decided_by uuid references public.profiles(id),
  decided_at timestamptz,
  decision_note text,
  created_at timestamptz not null default now(),
  unique (visit_id)
);
