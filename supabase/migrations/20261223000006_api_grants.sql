-- 0006 API grants.
-- New Supabase projects no longer grant table privileges to anon / authenticated by default,
-- so RLS alone is not enough: the role also needs the privilege. Grant exactly what the
-- policies in 0004 allow; anon gets nothing. RLS still decides which rows.

revoke all on public.organizations, public.profiles, public.memberships, public.invitations,
              public.teams, public.team_members, public.audit_logs
  from anon, authenticated;

-- organizations: created only through create_workspace(); never deleted through the API.
grant select, update                 on public.organizations to authenticated;
grant select, insert, update         on public.profiles      to authenticated;
-- memberships are deactivated, not deleted.
grant select, insert, update         on public.memberships   to authenticated;
grant select, insert, update, delete on public.invitations   to authenticated;
grant select, insert, update, delete on public.teams         to authenticated;
grant select, insert, update, delete on public.team_members  to authenticated;
-- audit_logs: read only; rows are written by the security definer trigger.
grant select                         on public.audit_logs    to authenticated;

grant all on public.organizations, public.profiles, public.memberships, public.invitations,
             public.teams, public.team_members, public.audit_logs
  to service_role;
