-- 0005 storage: one private bucket, files namespaced by organization.
-- Path convention: org/<organization_id>/<anything>
--   * active members of that organization read and upload
--   * owner / admin update and delete
-- Any other path in this bucket is denied.

insert into storage.buckets (id, name, public, file_size_limit)
values ('org-files', 'org-files', false, 5242880)   -- 5 MiB, matches config.toml
on conflict (id) do update set public = false;

-- Organization id from "org/<uuid>/...", or null when the path does not follow the convention.
create or replace function private.storage_org_id(object_name text)
returns uuid
language sql
immutable
set search_path = ''
as $$
  select case
    when split_part(object_name, '/', 1) = 'org'
     and split_part(object_name, '/', 2) ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
     and split_part(object_name, '/', 3) <> ''
    then split_part(object_name, '/', 2)::uuid
  end;
$$;

revoke execute on function private.storage_org_id(text) from public, anon;
grant execute on function private.storage_org_id(text) to authenticated, service_role;

create policy org_files_select on storage.objects
  for select to authenticated
  using (bucket_id = 'org-files' and private.is_member(private.storage_org_id(name)));

create policy org_files_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'org-files' and private.is_member(private.storage_org_id(name)));

create policy org_files_update on storage.objects
  for update to authenticated
  using (bucket_id = 'org-files'
         and private.has_role(private.storage_org_id(name), array['owner', 'admin']))
  with check (bucket_id = 'org-files'
         and private.has_role(private.storage_org_id(name), array['owner', 'admin']));

create policy org_files_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'org-files'
         and private.has_role(private.storage_org_id(name), array['owner', 'admin']));
