-- Schema guard (AGENTS.md rule 19). Fails when a new table forgets RLS or grants.
-- Every ordinary table in "public" must:
--   1. have row level security enabled
--   2. grant at least SELECT to authenticated (new Supabase projects do not auto-grant)
--   3. grant nothing to anon
-- Each check reports the offending tables, so the failure message says what to fix.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(3);

select is(
  (select coalesce(string_agg(c.relname, ', ' order by c.relname), '')
     from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind in ('r', 'p') and not c.relrowsecurity),
  '',
  'every public table has row level security enabled');

select is(
  (select coalesce(string_agg(c.relname, ', ' order by c.relname), '')
     from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind in ('r', 'p')
      and not has_table_privilege('authenticated', c.oid, 'SELECT')),
  '',
  'every public table grants SELECT to authenticated');

select is(
  (select coalesce(string_agg(c.relname, ', ' order by c.relname), '')
     from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind in ('r', 'p')
      and (has_table_privilege('anon', c.oid, 'SELECT')
        or has_table_privilege('anon', c.oid, 'INSERT')
        or has_table_privilege('anon', c.oid, 'UPDATE')
        or has_table_privilege('anon', c.oid, 'DELETE'))),
  '',
  'no public table grants anything to anon');

select * from finish();
rollback;
