-- 0009: managers can see pending invites and deactivate salespeople.
-- create_sales_invite already allows manager; invitations and memberships RLS did not.

drop policy if exists invitations_select on public.invitations;
create policy invitations_select on public.invitations
  for select to authenticated
  using ((select private.has_role(organization_id, array['owner', 'admin', 'manager'])));

drop policy if exists memberships_update on public.memberships;
create policy memberships_update on public.memberships
  for update to authenticated
  using (
    (select private.has_role(organization_id, array['owner']))
    or ((select private.has_role(organization_id, array['admin'])) and role <> 'owner')
    or ((select private.has_role(organization_id, array['manager'])) and role = 'sales')
  )
  with check (
    (select private.has_role(organization_id, array['owner']))
    or ((select private.has_role(organization_id, array['admin'])) and role <> 'owner')
    or ((select private.has_role(organization_id, array['manager'])) and role = 'sales')
  );
