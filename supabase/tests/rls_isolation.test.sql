-- Tenant isolation tests (issue #4). Run with: npx supabase test db
-- Everything happens in one transaction and is rolled back.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(27);

-- ---------------------------------------------------------------------------------------------
-- Fixtures (as postgres, RLS bypassed)
-- ---------------------------------------------------------------------------------------------
insert into auth.users (instance_id, id, aud, role, email) values
  ('00000000-0000-0000-0000-000000000000', 'aaaaaaaa-0000-0000-0000-000000000001', 'authenticated', 'authenticated', 'a.owner@test.local'),
  ('00000000-0000-0000-0000-000000000000', 'aaaaaaaa-0000-0000-0000-000000000002', 'authenticated', 'authenticated', 'a.sales@test.local'),
  ('00000000-0000-0000-0000-000000000000', 'aaaaaaaa-0000-0000-0000-000000000003', 'authenticated', 'authenticated', 'a.gone@test.local'),
  ('00000000-0000-0000-0000-000000000000', 'bbbbbbbb-0000-0000-0000-000000000001', 'authenticated', 'authenticated', 'b.owner@test.local'),
  ('00000000-0000-0000-0000-000000000000', 'cccccccc-0000-0000-0000-000000000001', 'authenticated', 'authenticated', 'c.new@test.local');

insert into public.organizations (id, name, business_type) values
  ('a0000000-0000-0000-0000-00000000000a', 'Org A Distributors', 'distributor'),
  ('b0000000-0000-0000-0000-00000000000b', 'Org B Distributors', 'distributor');

insert into public.memberships (organization_id, user_id, role, status) values
  ('a0000000-0000-0000-0000-00000000000a', 'aaaaaaaa-0000-0000-0000-000000000001', 'owner',  'active'),
  ('a0000000-0000-0000-0000-00000000000a', 'aaaaaaaa-0000-0000-0000-000000000002', 'sales',  'active'),
  ('a0000000-0000-0000-0000-00000000000a', 'aaaaaaaa-0000-0000-0000-000000000003', 'manager','inactive'),
  ('b0000000-0000-0000-0000-00000000000b', 'bbbbbbbb-0000-0000-0000-000000000001', 'owner',  'active');

insert into public.teams (id, organization_id, name) values
  ('a1000000-0000-0000-0000-00000000000a', 'a0000000-0000-0000-0000-00000000000a', 'Team A'),
  ('b1000000-0000-0000-0000-00000000000b', 'b0000000-0000-0000-0000-00000000000b', 'Team B');

insert into storage.objects (bucket_id, name) values
  ('org-files', 'org/a0000000-0000-0000-0000-00000000000a/visit-a.jpg'),
  ('org-files', 'org/b0000000-0000-0000-0000-00000000000b/visit-b.jpg');


-- ---------------------------------------------------------------------------------------------
-- 1. Owner of A: sees A, never B
-- ---------------------------------------------------------------------------------------------
set local role authenticated;
set local request.jwt.claims to '{"sub": "aaaaaaaa-0000-0000-0000-000000000001", "role": "authenticated"}';

select results_eq($$ select id from public.organizations $$,
  $$ values ('a0000000-0000-0000-0000-00000000000a'::uuid) $$,
  'A owner sees only organization A');
select is((select count(*)::int from public.memberships where organization_id = 'b0000000-0000-0000-0000-00000000000b'), 0,
  'A owner cannot select memberships of B');
select is((select count(*)::int from public.teams where organization_id = 'b0000000-0000-0000-0000-00000000000b'), 0,
  'A owner cannot select teams of B');
select is((select count(*)::int from public.teams), 1, 'A owner sees team A (positive control)');

select throws_ok(
  $$ insert into public.teams (organization_id, name) values ('b0000000-0000-0000-0000-00000000000b', 'Hijack') $$,
  '42501', null, 'A owner cannot insert a team into B');
select throws_ok(
  $$ insert into public.memberships (organization_id, user_id, role)
     values ('b0000000-0000-0000-0000-00000000000b', 'aaaaaaaa-0000-0000-0000-000000000001', 'owner') $$,
  '42501', null, 'A owner cannot add themselves to B');
select is_empty(
  $$ update public.teams set name = 'Renamed' where organization_id = 'b0000000-0000-0000-0000-00000000000b' returning id $$,
  'A owner cannot update teams of B');
select is_empty(
  $$ update public.organizations set name = 'Renamed' where id = 'b0000000-0000-0000-0000-00000000000b' returning id $$,
  'A owner cannot update organization B');
select lives_ok(
  $$ insert into public.teams (organization_id, name) values ('a0000000-0000-0000-0000-00000000000a', 'Team A2') $$,
  'A owner can insert a team into A (positive control)');
select throws_ok(
  $$ insert into public.organizations (name, business_type) values ('Direct insert', 'distributor') $$,
  '42501', null, 'organizations cannot be inserted directly, only via create_workspace');

-- ---------------------------------------------------------------------------------------------
-- 2. Inactive member of A: sees nothing
-- ---------------------------------------------------------------------------------------------
set local role authenticated;
set local request.jwt.claims to '{"sub": "aaaaaaaa-0000-0000-0000-000000000003", "role": "authenticated"}';

select is((select count(*)::int from public.organizations), 0, 'inactive member sees no organization');
select is((select count(*)::int from public.memberships), 0, 'inactive member sees no memberships');
select is((select count(*)::int from public.teams), 0, 'inactive member sees no teams');
select is((select count(*)::int from storage.objects where bucket_id = 'org-files'), 0, 'inactive member sees no files');

-- ---------------------------------------------------------------------------------------------
-- 3. Sales member of A: reads, cannot manage memberships
-- ---------------------------------------------------------------------------------------------
set local role authenticated;
set local request.jwt.claims to '{"sub": "aaaaaaaa-0000-0000-0000-000000000002", "role": "authenticated"}';

select is((select count(*)::int from public.memberships), 3, 'sales member reads memberships of A');
select throws_ok(
  $$ insert into public.memberships (organization_id, user_id, role)
     values ('a0000000-0000-0000-0000-00000000000a', 'cccccccc-0000-0000-0000-000000000001', 'sales') $$,
  '42501', null, 'sales member cannot add memberships');
select is_empty(
  $$ update public.memberships set role = 'admin'
     where user_id = 'aaaaaaaa-0000-0000-0000-000000000002' returning id $$,
  'sales member cannot promote themselves');
select is_empty(
  $$ update public.memberships set status = 'inactive'
     where user_id = 'aaaaaaaa-0000-0000-0000-000000000001' returning id $$,
  'sales member cannot deactivate the owner');
select throws_ok(
  $$ insert into public.teams (organization_id, name) values ('a0000000-0000-0000-0000-00000000000a', 'Sales team') $$,
  '42501', null, 'sales member cannot create teams');
select is((select count(*)::int from public.audit_logs), 0, 'sales member cannot read the audit log');

-- ---------------------------------------------------------------------------------------------
-- 4. Storage: org A cannot read or write org B paths
-- ---------------------------------------------------------------------------------------------
set local role authenticated;
set local request.jwt.claims to '{"sub": "aaaaaaaa-0000-0000-0000-000000000001", "role": "authenticated"}';

select results_eq($$ select name from storage.objects where bucket_id = 'org-files' $$,
  $$ values ('org/a0000000-0000-0000-0000-00000000000a/visit-a.jpg'::text) $$,
  'A owner reads only org A files');
select throws_ok(
  $$ insert into storage.objects (bucket_id, name) values ('org-files', 'org/b0000000-0000-0000-0000-00000000000b/planted.jpg') $$,
  '42501', null, 'A owner cannot upload into org B path');
select throws_ok(
  $$ insert into storage.objects (bucket_id, name) values ('org-files', 'loose-file.jpg') $$,
  '42501', null, 'paths outside org/<id>/ are denied');

-- ---------------------------------------------------------------------------------------------
-- 5. Last owner guard and audit trail
-- ---------------------------------------------------------------------------------------------
select throws_ok(
  $$ update public.memberships set role = 'admin' where user_id = 'aaaaaaaa-0000-0000-0000-000000000001' $$,
  'P0001', null, 'the last active owner cannot be demoted');
select ok((select count(*) > 0 from public.audit_logs where table_name = 'teams'),
  'team insert was written to the audit log');

-- ---------------------------------------------------------------------------------------------
-- 6. create_workspace
-- ---------------------------------------------------------------------------------------------
set local role authenticated;
set local request.jwt.claims to '{"sub": "cccccccc-0000-0000-0000-000000000001", "role": "authenticated"}';
select lives_ok($$ select public.create_workspace('Org C Traders', 'distributor') $$, 'a signed-in user can create a workspace');
select results_eq(
  $$ select m.role::text, m.status::text from public.memberships m join public.organizations o on o.id = m.organization_id
     where o.name = 'Org C Traders' $$,
  $$ values ('owner', 'active') $$,
  'creator becomes the active owner');

select * from finish();
rollback;
