-- accept_invitation(), invitation_preview() and create_workspace(location) (F1.1, F1.2).
-- Run with: npx supabase test db
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(20);

-- ---------------------------------------------------------------------------------------------
-- Fixtures (as postgres)
-- ---------------------------------------------------------------------------------------------
insert into auth.users (instance_id, id, aud, role, email, email_confirmed_at) values
  ('00000000-0000-0000-0000-000000000000', 'a1a1a1a1-0000-0000-0000-000000000001', 'authenticated', 'authenticated', 'owner.a@test.local',   now()),
  ('00000000-0000-0000-0000-000000000000', 'a1a1a1a1-0000-0000-0000-000000000002', 'authenticated', 'authenticated', 'Invitee@Test.local',   now()),
  ('00000000-0000-0000-0000-000000000000', 'a1a1a1a1-0000-0000-0000-000000000003', 'authenticated', 'authenticated', 'unconfirmed@test.local', null),
  ('00000000-0000-0000-0000-000000000000', 'a1a1a1a1-0000-0000-0000-000000000004', 'authenticated', 'authenticated', 'returning@test.local', now()),
  ('00000000-0000-0000-0000-000000000000', 'a1a1a1a1-0000-0000-0000-000000000005', 'authenticated', 'authenticated', 'founder@test.local',   now()),
  ('00000000-0000-0000-0000-000000000000', 'b1b1b1b1-0000-0000-0000-000000000001', 'authenticated', 'authenticated', 'owner.b@test.local',   now());

insert into public.organizations (id, name, business_type) values
  ('a0a0a0a0-0000-0000-0000-00000000000a', 'Org A Distributors', 'distributor'),
  ('b0b0b0b0-0000-0000-0000-00000000000b', 'Org B Distributors', 'distributor');

insert into public.memberships (organization_id, user_id, role, status) values
  ('a0a0a0a0-0000-0000-0000-00000000000a', 'a1a1a1a1-0000-0000-0000-000000000001', 'owner',   'active'),
  ('a0a0a0a0-0000-0000-0000-00000000000a', 'a1a1a1a1-0000-0000-0000-000000000004', 'sales',   'inactive'),
  ('b0b0b0b0-0000-0000-0000-00000000000b', 'b1b1b1b1-0000-0000-0000-000000000001', 'owner',   'active');

insert into public.invitations (organization_id, email, role, status, expires_at, token_hash) values
  ('a0a0a0a0-0000-0000-0000-00000000000a', 'invitee@test.local',     'sales',   'pending',  now() + interval '7 days', private.token_hash('tok-valid')),
  ('b0b0b0b0-0000-0000-0000-00000000000b', 'invitee@test.local',     'sales',   'pending',  now() - interval '1 day',  private.token_hash('tok-expired')),
  ('a0a0a0a0-0000-0000-0000-00000000000a', 'invitee@test.local',     'sales',   'revoked',  now() + interval '7 days', private.token_hash('tok-revoked')),
  ('a0a0a0a0-0000-0000-0000-00000000000a', 'someone.else@test.local','admin',   'pending',  now() + interval '7 days', private.token_hash('tok-other')),
  ('a0a0a0a0-0000-0000-0000-00000000000a', 'unconfirmed@test.local', 'sales',   'pending',  now() + interval '7 days', private.token_hash('tok-unconfirmed')),
  ('a0a0a0a0-0000-0000-0000-00000000000a', 'returning@test.local',   'manager', 'pending',  now() + interval '7 days', private.token_hash('tok-returning'));

-- ---------------------------------------------------------------------------------------------
-- Invitee (email differs only in case from the invitation)
-- ---------------------------------------------------------------------------------------------
set local role authenticated;
set local request.jwt.claims to '{"sub": "a1a1a1a1-0000-0000-0000-000000000002", "role": "authenticated"}';

select results_eq(
  $$ select organization_name, role::text, status, email_matches from public.invitation_preview('tok-valid') $$,
  $$ values ('Org A Distributors'::text, 'sales'::text, 'pending'::text, true) $$,
  'preview shows organization, role and that the email matches');
select is_empty($$ select * from public.invitation_preview('no-such-token') $$, 'preview returns nothing for an unknown token');

select throws_ok($$ select public.accept_invitation('tok-other') $$,   '42501', null, 'a token sent to another email is refused');
select throws_ok($$ select public.accept_invitation('tok-expired') $$, '22023', null, 'an expired token is refused');
select throws_ok($$ select public.accept_invitation('tok-revoked') $$, '22023', null, 'a revoked token is refused');
select throws_ok($$ select public.accept_invitation('no-such-token') $$, 'P0002', null, 'an unknown token is refused');
select throws_ok(
  $$ insert into public.memberships (organization_id, user_id, role)
     values ('b0b0b0b0-0000-0000-0000-00000000000b', 'a1a1a1a1-0000-0000-0000-000000000002', 'sales') $$,
  '42501', null, 'nobody can join another organization without an invitation');

select is(public.accept_invitation('tok-valid'), 'a0a0a0a0-0000-0000-0000-00000000000a'::uuid,
  'a valid token is accepted and returns the organization');
select throws_ok($$ select public.accept_invitation('tok-valid') $$, '22023', null, 'a used token cannot be accepted again');
select results_eq($$ select id from public.organizations $$,
  $$ values ('a0a0a0a0-0000-0000-0000-00000000000a'::uuid) $$,
  'after accepting, the invitee sees only the inviting organization');

-- ---------------------------------------------------------------------------------------------
-- Unconfirmed email
-- ---------------------------------------------------------------------------------------------
set local request.jwt.claims to '{"sub": "a1a1a1a1-0000-0000-0000-000000000003", "role": "authenticated"}';
select throws_ok($$ select public.accept_invitation('tok-unconfirmed') $$, '42501', null,
  'an unconfirmed email cannot accept an invitation');

-- ---------------------------------------------------------------------------------------------
-- Inactive member invited back
-- ---------------------------------------------------------------------------------------------
set local request.jwt.claims to '{"sub": "a1a1a1a1-0000-0000-0000-000000000004", "role": "authenticated"}';
select lives_ok($$ select public.accept_invitation('tok-returning') $$, 'an inactive member can accept a new invitation');

-- ---------------------------------------------------------------------------------------------
-- Owner sign-up with location
-- ---------------------------------------------------------------------------------------------
set local request.jwt.claims to '{"sub": "a1a1a1a1-0000-0000-0000-000000000005", "role": "authenticated"}';
select lives_ok($$ select public.create_workspace('Founder Traders', 'wholesaler', 'Asia/Kolkata', 'Bhopal, MP') $$,
  'create_workspace accepts a location');

-- ---------------------------------------------------------------------------------------------
-- Anonymous callers
-- ---------------------------------------------------------------------------------------------
reset role;
set local role anon;
select throws_ok($$ select public.accept_invitation('tok-valid') $$, '42501', null, 'anon cannot call accept_invitation');
select throws_ok($$ select * from public.invitation_preview('tok-valid') $$, '42501', null, 'anon cannot call invitation_preview');

-- ---------------------------------------------------------------------------------------------
-- Results (as postgres)
-- ---------------------------------------------------------------------------------------------
reset role;
select results_eq(
  $$ select role::text, status::text from public.memberships
     where user_id = 'a1a1a1a1-0000-0000-0000-000000000002' $$,
  $$ values ('sales'::text, 'active'::text) $$,
  'the invitee is an active sales member of organization A only');
select results_eq(
  $$ select status from public.invitations where token_hash = private.token_hash('tok-valid') $$,
  $$ values ('accepted'::text) $$,
  'the invitation is marked accepted');
select results_eq(
  $$ select role::text, status::text from public.memberships
     where user_id = 'a1a1a1a1-0000-0000-0000-000000000004' $$,
  $$ values ('manager'::text, 'active'::text) $$,
  'the returning member is re-activated with the invited role');
select ok(
  exists (select 1 from public.audit_logs
          where table_name = 'memberships' and action = 'INSERT'
            and actor_id = 'a1a1a1a1-0000-0000-0000-000000000002'
            and organization_id = 'a0a0a0a0-0000-0000-0000-00000000000a'),
  'invite acceptance is in the audit log with the invitee as actor');
select ok(
  exists (select 1 from public.audit_logs a join public.organizations o on o.id = a.organization_id
          where a.table_name = 'organizations' and a.action = 'INSERT'
            and a.actor_id = 'a1a1a1a1-0000-0000-0000-000000000005'
            and o.location = 'Bhopal, MP'),
  'workspace creation is in the audit log with the founder as actor, location saved');

select * from finish();
rollback;
