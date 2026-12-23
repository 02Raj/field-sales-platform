// Local SQLite schema. The device keeps its own copy of today's work so the app runs offline.
export const LOCAL_SCHEMA = `
create table if not exists outbox (
  id text primary key,            -- client UUID = server idempotency key
  type text not null,             -- check_in | check_out | photo | outcome | order | location_batch | attendance
  payload text not null,          -- JSON
  created_at_device text not null,
  attempts integer not null default 0,
  last_error text,
  synced_at text
);
create index if not exists outbox_pending on outbox(synced_at) where synced_at is null;

create table if not exists route_stops_cache (
  id text primary key, route_date text, customer_id text, sequence integer,
  customer_name text, lat real, lng real, radius_m integer, status text
);

create table if not exists location_buffer (
  recorded_at text primary key, lat real, lng real, accuracy_m real, speed_mps real, is_mock integer
);
`;
