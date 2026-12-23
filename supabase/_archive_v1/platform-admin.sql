-- Platform owner (Super Admin) setup. Run once in production with the service role.
-- Super Admins manage organisations, plans and seat limits. They are NOT members of any org
-- and do not see org data through normal RLS policies.

create table if not exists public.platform_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.platform_admins enable row level security;

create or replace function public.is_platform_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.platform_admins where user_id = auth.uid());
$$;

create policy platform_admins_self on public.platform_admins for select using (user_id = auth.uid());

create policy organizations_platform_all on public.organizations for all
  using (public.is_platform_admin()) with check (public.is_platform_admin());

-- Add the first platform admin (replace with your auth user id):
-- insert into public.platform_admins (user_id) values ('<auth-user-uuid>');
