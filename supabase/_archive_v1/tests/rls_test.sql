-- pgTAP tests. Run with `supabase test db`.
begin;
select plan(3);

select has_function('public', 'can_see_user', array['uuid'], 'hierarchy visibility helper exists');
select policies_are('public', 'visits',
  array['visits_read', 'visits_insert_self', 'visits_insert_guard'],
  'visits has exactly the expected policies');
select col_not_null('public', 'visits', 'org_id', 'visits are always tenant-scoped');

select * from finish();
rollback;
