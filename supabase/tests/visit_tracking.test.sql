begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(4);

select has_table('public', 'shops', 'shops table exists');
select has_table('public', 'visits', 'visits table exists');
select has_table('public', 'visit_evidence', 'visit_evidence table exists');
select has_function('public', 'check_in', 'check_in rpc exists');

select * from finish();
rollback;
