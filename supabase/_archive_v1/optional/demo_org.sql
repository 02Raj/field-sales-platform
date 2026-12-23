-- Demo manufacturer with a 3-level hierarchy. Local development only.
-- Users must exist in auth.users first; create them with `supabase auth` or the dashboard,
-- then replace the UUIDs below.

insert into public.organizations (id, name, kind, plan, seat_limit)
values ('00000000-0000-0000-0000-0000000000a1', 'Demo Snacks Pvt Ltd', 'manufacturer', 'business', 60)
on conflict do nothing;

insert into public.hierarchy_levels (org_id, depth, name) values
  ('00000000-0000-0000-0000-0000000000a1', 1, 'National Sales Head'),
  ('00000000-0000-0000-0000-0000000000a1', 2, 'Regional Manager'),
  ('00000000-0000-0000-0000-0000000000a1', 3, 'Sales Executive')
on conflict do nothing;

insert into public.customers (org_id, type, name, city, area, location, location_status)
values
  ('00000000-0000-0000-0000-0000000000a1', 'distributor', 'Bhopal Central Distributors', 'Bhopal', 'MP Nagar',
   'SRID=4326;POINT(77.4337 23.2330)', 'verified'),
  ('00000000-0000-0000-0000-0000000000a1', 'retailer', 'Raj General Store', 'Bhopal', 'Bairagarh',
   'SRID=4326;POINT(77.3486 23.2780)', 'verified')
on conflict do nothing;
