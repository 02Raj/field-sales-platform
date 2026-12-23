-- MVP-1: products, price lists, orders and value targets.

create table public.products (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  sku text not null,
  name text not null,
  category text,
  brand text,
  base_unit text not null default 'piece',
  mrp numeric(12, 2),
  tax_rate numeric(5, 2) not null default 0,
  attributes jsonb not null default '{}',   -- size, colour, model no, pack size...
  is_active boolean not null default true,
  unique (org_id, sku)
);

-- Unit conversions: 1 carton = 24 piece, etc.
create table public.product_units (
  product_id uuid not null references public.products(id) on delete cascade,
  unit text not null,
  factor numeric(12, 4) not null check (factor > 0),
  primary key (product_id, unit)
);

create table public.price_lists (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  customer_type public.customer_type not null,
  is_default boolean not null default true
);
create unique index price_lists_default on public.price_lists (org_id, customer_type) where is_default;

create table public.price_list_items (
  price_list_id uuid not null references public.price_lists(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  price numeric(12, 2) not null check (price >= 0),
  primary key (price_list_id, product_id)
);

create table public.orders (
  id uuid primary key,                          -- client UUID (idempotent)
  org_id uuid not null references public.organizations(id) on delete cascade,
  visit_id uuid references public.visits(id),
  customer_id uuid not null references public.customers(id),
  booked_by uuid not null references public.profiles(id),
  order_type public.order_type not null,
  fulfilled_by_customer_id uuid references public.customers(id),   -- distributor for secondary orders
  status text not null default 'submitted' check (status in ('submitted', 'approved', 'cancelled')),
  total numeric(14, 2) not null default 0,
  created_at_device timestamptz not null,
  created_at timestamptz not null default now()
);
create index orders_booker_day on public.orders (booked_by, created_at);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(id),
  unit text not null,
  qty numeric(12, 3) not null check (qty > 0),
  price numeric(12, 2) not null,
  line_total numeric(14, 2) generated always as (qty * price) stored
);

create table public.targets (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  period_start date not null,
  period_end date not null,
  metric text not null default 'sales_value',
  value numeric(14, 2) not null check (value >= 0),
  parent_target_id uuid references public.targets(id),
  unique (user_id, period_start, metric)
);

-- Achievement rolls up the hierarchy using profiles.path.
create or replace view public.target_achievement as
select t.id as target_id, t.org_id, t.user_id, t.period_start, t.period_end, t.value as target_value,
       coalesce(sum(o.total), 0) as achieved_value
from public.targets t
join public.profiles me on me.id = t.user_id
left join public.profiles team on team.path <@ me.path
left join public.orders o on o.booked_by = team.id
     and o.status <> 'cancelled'
     and o.created_at >= t.period_start and o.created_at < t.period_end + 1
where t.metric = 'sales_value'
group by t.id;
