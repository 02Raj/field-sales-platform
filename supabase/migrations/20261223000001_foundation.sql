-- 0001 foundation: extensions, private schema, shared enums and helpers.
-- Phase 0 only. Business tables (shops, products, plans, visits, orders) arrive with their own stories.

create extension if not exists postgis with schema extensions;
create extension if not exists pgcrypto with schema extensions;

-- Helpers used by RLS policies and triggers live here. This schema is not exposed by the Data API.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated, service_role;

create type public.membership_role as enum ('owner', 'admin', 'manager', 'sales', 'accounts');
create type public.membership_status as enum ('invited', 'active', 'inactive');

-- Keeps updated_at current on every UPDATE.
create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
