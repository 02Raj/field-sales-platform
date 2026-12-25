-- 0010 orders and monthly targets.
-- Price list only (D5 A). Discount is always 0. Payment status stays Unpaid (D6 A).
-- Due date = accepted_at + shop credit_days (D7 A). Decline = Cancelled with reason (D8 A).

alter table public.shops
  add column if not exists credit_days integer not null default 0
  check (credit_days between 0 and 365);

create type public.order_status as enum (
  'draft', 'submitted', 'accepted', 'processing', 'partially_fulfilled', 'fulfilled', 'cancelled'
);
create type public.payment_status as enum (
  'unpaid', 'partially_paid', 'paid', 'overdue', 'disputed'
);

create table public.products (
  id                uuid primary key default gen_random_uuid(),
  organization_id   uuid not null references public.organizations (id) on delete cascade,
  sku               text check (sku is null or length(sku) <= 40),
  name              text not null check (length(btrim(name)) between 1 and 120),
  unit              text not null default 'pcs' check (length(btrim(unit)) between 1 and 20),
  tax_rate          numeric(5,2) not null default 0 check (tax_rate between 0 and 100),
  is_active         boolean not null default true,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  unique (id, organization_id)
);
create index products_org_idx on public.products (organization_id, is_active);

create table public.price_lists (
  id                uuid primary key default gen_random_uuid(),
  organization_id   uuid not null references public.organizations (id) on delete cascade,
  name              text not null default 'Default',
  effective_from    date not null default (timezone('Asia/Kolkata', now()))::date,
  effective_to      date,
  is_default        boolean not null default true,
  created_at        timestamptz not null default now(),
  unique (id, organization_id)
);
create unique index price_lists_one_default_idx on public.price_lists (organization_id) where is_default;

create table public.price_list_items (
  id                uuid primary key default gen_random_uuid(),
  organization_id   uuid not null,
  price_list_id     uuid not null,
  product_id        uuid not null,
  price             numeric(14,2) not null check (price >= 0),
  created_at        timestamptz not null default now(),
  unique (price_list_id, product_id),
  foreign key (price_list_id, organization_id) references public.price_lists (id, organization_id) on delete cascade,
  foreign key (product_id, organization_id) references public.products (id, organization_id)
);

create table public.orders (
  id                      uuid primary key,
  organization_id         uuid not null references public.organizations (id) on delete cascade,
  shop_id                 uuid not null,
  visit_id                uuid,
  salesperson_id          uuid not null,
  status                  public.order_status not null default 'submitted',
  payment_status          public.payment_status not null default 'unpaid',
  price_list_id           uuid,
  subtotal                numeric(14,2) not null default 0,
  discount_total          numeric(14,2) not null default 0,
  tax_total               numeric(14,2) not null default 0,
  grand_total             numeric(14,2) not null default 0,
  due_date                date,
  cancel_reason           text,
  created_at_device       timestamptz not null,
  submitted_at            timestamptz not null default now(),
  accepted_at             timestamptz,
  created_at              timestamptz not null default now(),
  unique (id, organization_id),
  foreign key (shop_id, organization_id) references public.shops (id, organization_id),
  foreign key (visit_id, organization_id) references public.visits (id, organization_id),
  foreign key (organization_id, salesperson_id) references public.memberships (organization_id, user_id)
);
create index orders_org_sales_idx on public.orders (organization_id, salesperson_id, submitted_at desc);

create table public.order_items (
  id                uuid primary key default gen_random_uuid(),
  organization_id   uuid not null,
  order_id          uuid not null,
  product_id        uuid not null,
  qty               numeric(14,3) not null check (qty > 0),
  unit_price        numeric(14,2) not null,
  discount          numeric(14,2) not null default 0,
  tax_rate          numeric(5,2) not null default 0,
  line_total        numeric(14,2) not null,
  price_snapshot    jsonb not null,
  foreign key (order_id, organization_id) references public.orders (id, organization_id) on delete cascade,
  foreign key (product_id, organization_id) references public.products (id, organization_id)
);

create table public.order_status_history (
  id                uuid primary key default gen_random_uuid(),
  organization_id   uuid not null,
  order_id          uuid not null,
  from_status       public.order_status,
  to_status         public.order_status not null,
  reason            text,
  actor_id          uuid not null,
  created_at        timestamptz not null default now(),
  foreign key (order_id, organization_id) references public.orders (id, organization_id)
);

create table public.targets (
  id                uuid primary key default gen_random_uuid(),
  organization_id   uuid not null references public.organizations (id) on delete cascade,
  user_id           uuid not null,
  month             date not null,
  amount            numeric(14,2) not null check (amount >= 0),
  created_by        uuid references auth.users (id) on delete set null,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  unique (organization_id, user_id, month),
  foreign key (organization_id, user_id) references public.memberships (organization_id, user_id),
  check (month = date_trunc('month', month)::date)
);

create trigger products_audit after insert or update on public.products
  for each row execute function private.audit_row();
create trigger orders_audit after insert or update on public.orders
  for each row execute function private.audit_row();
create trigger targets_audit after insert or update on public.targets
  for each row execute function private.audit_row();

alter table public.products enable row level security;
alter table public.price_lists enable row level security;
alter table public.price_list_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_status_history enable row level security;
alter table public.targets enable row level security;

create policy products_select on public.products for select to authenticated
  using ((select private.is_member(organization_id)));
create policy products_insert on public.products for insert to authenticated
  with check ((select private.has_role(organization_id, array['owner', 'admin', 'manager'])));
create policy products_update on public.products for update to authenticated
  using ((select private.has_role(organization_id, array['owner', 'admin', 'manager'])))
  with check ((select private.has_role(organization_id, array['owner', 'admin', 'manager'])));

create policy price_lists_select on public.price_lists for select to authenticated
  using ((select private.is_member(organization_id)));
create policy price_lists_insert on public.price_lists for insert to authenticated
  with check ((select private.has_role(organization_id, array['owner', 'admin', 'manager'])));
create policy price_lists_update on public.price_lists for update to authenticated
  using ((select private.has_role(organization_id, array['owner', 'admin', 'manager'])))
  with check ((select private.has_role(organization_id, array['owner', 'admin', 'manager'])));

create policy price_list_items_select on public.price_list_items for select to authenticated
  using ((select private.is_member(organization_id)));
create policy price_list_items_insert on public.price_list_items for insert to authenticated
  with check ((select private.has_role(organization_id, array['owner', 'admin', 'manager'])));
create policy price_list_items_update on public.price_list_items for update to authenticated
  using ((select private.has_role(organization_id, array['owner', 'admin', 'manager'])))
  with check ((select private.has_role(organization_id, array['owner', 'admin', 'manager'])));

create policy orders_select on public.orders for select to authenticated
  using (
    (select private.has_role(organization_id, array['owner', 'admin', 'manager']))
    or salesperson_id = (select auth.uid())
  );
create policy order_items_select on public.order_items for select to authenticated
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id
        and (
          (select private.has_role(o.organization_id, array['owner', 'admin', 'manager']))
          or o.salesperson_id = (select auth.uid())
        )
    )
  );
create policy order_status_history_select on public.order_status_history for select to authenticated
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id
        and (
          (select private.has_role(o.organization_id, array['owner', 'admin', 'manager']))
          or o.salesperson_id = (select auth.uid())
        )
    )
  );

create policy targets_select on public.targets for select to authenticated
  using (
    (select private.has_role(organization_id, array['owner', 'admin', 'manager']))
    or user_id = (select auth.uid())
  );
create policy targets_insert on public.targets for insert to authenticated
  with check ((select private.has_role(organization_id, array['owner', 'admin', 'manager'])));
create policy targets_update on public.targets for update to authenticated
  using ((select private.has_role(organization_id, array['owner', 'admin', 'manager'])))
  with check ((select private.has_role(organization_id, array['owner', 'admin', 'manager'])));

revoke all on public.products, public.price_lists, public.price_list_items, public.orders,
              public.order_items, public.order_status_history, public.targets
  from anon, authenticated;

grant select, insert, update on public.products to authenticated;
grant select, insert, update on public.price_lists to authenticated;
grant select, insert, update on public.price_list_items to authenticated;
grant select on public.orders to authenticated;
grant select on public.order_items to authenticated;
grant select on public.order_status_history to authenticated;
grant select, insert, update on public.targets to authenticated;

grant all on public.products, public.price_lists, public.price_list_items, public.orders,
             public.order_items, public.order_status_history, public.targets
  to service_role;

create or replace function public.submit_field_order(
  p_id uuid,
  p_org uuid,
  p_shop_id uuid,
  p_visit_id uuid,
  p_device_at timestamptz,
  p_items jsonb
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
  list public.price_lists%rowtype;
  item jsonb;
  prod public.products%rowtype;
  price_row public.price_list_items%rowtype;
  qty numeric(14,3);
  line_tax numeric(14,2);
  line_total numeric(14,2);
  subtotal numeric(14,2) := 0;
  tax_total numeric(14,2) := 0;
  existing uuid;
begin
  if caller is null or not private.is_member(p_org) then
    raise exception 'not allowed' using errcode = '42501';
  end if;

  select id into existing from public.orders where id = p_id;
  if existing is not null then
    return existing;
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'add at least one product' using errcode = '22023';
  end if;

  select * into visit from public.visits
    where id = p_visit_id and organization_id = p_org and salesperson_id = caller and shop_id = p_shop_id;
  if not found then
    raise exception 'check in at this shop before taking an order' using errcode = '22023';
  end if;

  select * into shop from public.shops where id = p_shop_id and organization_id = p_org;
  if not found then
    raise exception 'shop not found' using errcode = 'P0002';
  end if;

  select * into list from public.price_lists
    where organization_id = p_org and is_default
      and effective_from <= (timezone('Asia/Kolkata', now()))::date
      and (effective_to is null or effective_to >= (timezone('Asia/Kolkata', now()))::date)
    limit 1;
  if not found then
    raise exception 'no default price list' using errcode = '22023';
  end if;

  insert into public.orders (
    id, organization_id, shop_id, visit_id, salesperson_id, status, payment_status,
    price_list_id, created_at_device
  ) values (
    p_id, p_org, p_shop_id, p_visit_id, caller, 'submitted', 'unpaid', list.id, p_device_at
  ) on conflict (id) do nothing;

  for item in select * from jsonb_array_elements(p_items)
  loop
    qty := (item ->> 'qty')::numeric;
    if qty is null or qty <= 0 then
      raise exception 'quantity must be more than 0' using errcode = '22023';
    end if;
    select * into prod from public.products
      where id = (item ->> 'product_id')::uuid and organization_id = p_org and is_active;
    if not found then
      raise exception 'product not found' using errcode = 'P0002';
    end if;
    select * into price_row from public.price_list_items
      where price_list_id = list.id and product_id = prod.id;
    if not found then
      raise exception 'No price for this product' using errcode = '22023';
    end if;
    line_tax := round(price_row.price * qty * prod.tax_rate / 100, 2);
    line_total := round(price_row.price * qty + line_tax, 2);
    subtotal := subtotal + round(price_row.price * qty, 2);
    tax_total := tax_total + line_tax;
    insert into public.order_items (
      organization_id, order_id, product_id, qty, unit_price, discount, tax_rate, line_total, price_snapshot
    ) values (
      p_org, p_id, prod.id, qty, price_row.price, 0, prod.tax_rate, line_total,
      jsonb_build_object('price_list_id', list.id, 'price_list_item_id', price_row.id, 'price', price_row.price)
    );
  end loop;

  update public.orders
     set subtotal = subtotal,
         discount_total = 0,
         tax_total = tax_total,
         grand_total = subtotal + tax_total
   where id = p_id;

  insert into public.order_status_history (organization_id, order_id, from_status, to_status, actor_id)
  values (p_org, p_id, null, 'submitted', caller);

  return p_id;
end;
$$;

create or replace function public.transition_order(
  p_order_id uuid,
  p_to public.order_status,
  p_reason text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller uuid := (select auth.uid());
  ord public.orders%rowtype;
  shop public.shops%rowtype;
  allowed boolean := false;
begin
  if caller is null then
    raise exception 'sign in first' using errcode = '42501';
  end if;
  select * into ord from public.orders where id = p_order_id;
  if not found then
    raise exception 'order not found' using errcode = 'P0002';
  end if;
  if not private.has_role(ord.organization_id, array['owner', 'admin', 'manager']) then
    raise exception 'not allowed' using errcode = '42501';
  end if;

  allowed :=
    (ord.status = 'submitted' and p_to in ('accepted', 'cancelled'))
    or (ord.status = 'accepted' and p_to in ('processing', 'cancelled'))
    or (ord.status = 'processing' and p_to in ('partially_fulfilled', 'fulfilled', 'cancelled'))
    or (ord.status = 'partially_fulfilled' and p_to in ('fulfilled', 'cancelled'));
  if not allowed then
    raise exception 'this order cannot move to that status' using errcode = '22023';
  end if;
  if p_to = 'cancelled' and (p_reason is null or length(btrim(p_reason)) < 4) then
    raise exception 'a cancel reason is required' using errcode = '22023';
  end if;

  select * into shop from public.shops where id = ord.shop_id;

  update public.orders
     set status = p_to,
         cancel_reason = case when p_to = 'cancelled' then btrim(p_reason) else cancel_reason end,
         accepted_at = case when p_to = 'accepted' then now() else accepted_at end,
         due_date = case
           when p_to = 'accepted' then ((timezone('Asia/Kolkata', now()))::date + coalesce(shop.credit_days, 0))
           else due_date
         end
   where id = ord.id;

  insert into public.order_status_history (organization_id, order_id, from_status, to_status, reason, actor_id)
  values (ord.organization_id, ord.id, ord.status, p_to, nullif(btrim(p_reason), ''), caller);

  insert into public.audit_logs (organization_id, table_name, record_id, action, actor_id, new_data)
  values (ord.organization_id, 'orders', ord.id, 'UPDATE', caller,
          jsonb_build_object('status', p_to, 'reason', p_reason));

  return ord.id;
end;
$$;

revoke execute on function public.submit_field_order(uuid, uuid, uuid, uuid, timestamptz, jsonb) from public, anon;
revoke execute on function public.transition_order(uuid, public.order_status, text) from public, anon;
grant execute on function public.submit_field_order(uuid, uuid, uuid, uuid, timestamptz, jsonb) to authenticated;
grant execute on function public.transition_order(uuid, public.order_status, text) to authenticated;
