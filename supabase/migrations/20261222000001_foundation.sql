-- Extensions, enums and shared helpers.

create extension if not exists postgis;
create extension if not exists ltree;
create extension if not exists pgcrypto;

create type public.org_kind as enum ('manufacturer', 'distributor');
create type public.app_role as enum ('company_admin', 'manager', 'sales_executive', 'back_office');
create type public.customer_type as enum ('distributor', 'dealer', 'retailer', 'b2b');
create type public.location_status as enum ('unverified', 'verified', 'correction_pending');
create type public.visit_status as enum (
  'planned', 'in_progress', 'verified', 'pending_review', 'rejected',
  'missed', 'rescheduled', 'exception', 'not_required'
);
create type public.risk_level as enum ('low', 'medium', 'high');
create type public.request_status as enum ('pending', 'approved', 'rejected');
create type public.order_type as enum ('direct', 'primary', 'secondary');

-- Keeps updated_at current on any table that has the column.
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
