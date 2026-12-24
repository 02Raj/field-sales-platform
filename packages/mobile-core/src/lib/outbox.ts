import * as Crypto from "expo-crypto";

// Offline queue. Mnemonic "Write local, Ship later, Never twice":
//  - Write local: every user action is stored in SQLite first.
//  - Ship later: a sync loop uploads pending rows when the network is back.
//  - Never twice: each row has a device UUID; the server upserts on that id.
// Used by the Sales app. Location points from background tracking go through the same queue (ADR 0012).
// Every event keeps source = offline when it was recorded without network; the server never shows
// offline events as real-time verified.

export type OutboxType =
  | "duty_start"
  | "location_batch"
  | "check_in"
  | "photo"
  | "check_out"
  | "unvisited_reason"
  | "new_shop"
  | "exception"
  | "duty_end";

/** online = sent while connected; offline = recorded without network and uploaded later. */
export type EventSource = "online" | "offline";

export interface OutboxRow {
  id: string;
  type: OutboxType;
  payload: unknown;
  createdAtDevice: string;
  source: EventSource;
}

export function newEvent(type: OutboxType, payload: unknown, opts: { offline?: boolean } = {}): OutboxRow {
  return {
    id: Crypto.randomUUID(),
    type,
    payload,
    createdAtDevice: new Date().toISOString(),
    source: opts.offline ? "offline" : "online",
  };
}

/** Sort pending rows for upload: by UPLOAD_ORDER, then by device time. */
export function sortForUpload(rows: readonly OutboxRow[]): OutboxRow[] {
  const rank = (t: OutboxType) => UPLOAD_ORDER.indexOf(t);
  return [...rows].sort((a, b) => rank(a.type) - rank(b.type) || a.createdAtDevice.localeCompare(b.createdAtDevice));
}

/**
 * Upload order matters: duty_start -> location_batch -> check_in -> photo -> check_out
 * -> unvisited_reason / new_shop / exception -> duty_end.
 * Retry with backoff (5 s, 30 s, 2 min, 10 min). Never drop a row silently:
 * after 10 failures surface it on the Today screen as "Not synced".
 */
export const UPLOAD_ORDER: readonly OutboxType[] = [
  "duty_start",
  "location_batch",
  "check_in",
  "photo",
  "check_out",
  "unvisited_reason",
  "new_shop",
  "exception",
  "duty_end",
];
export const BACKOFF_SECONDS = [5, 30, 120, 600];
export const MAX_ATTEMPTS_BEFORE_ALERT = 10;

/** Local SQLite schema (expo-sqlite). The phone keeps today's work so the app runs offline. */
export const LOCAL_SCHEMA = `
create table if not exists outbox (
  id text primary key,            -- client UUID = server idempotency key
  type text not null,             -- see OutboxType
  payload text not null,          -- JSON
  created_at_device text not null,
  source text not null default 'online', -- online | offline
  attempts integer not null default 0,
  last_error text,
  synced_at text
);
create index if not exists outbox_pending on outbox(synced_at) where synced_at is null;

-- Background location points waiting to be batched into the outbox.
create table if not exists location_buffer (
  recorded_at text primary key, lat real, lng real, accuracy_m real, speed_mps real,
  battery_pct real, is_mock integer, source text not null default 'online'
);

create table if not exists plan_cache (
  id text primary key, plan_date text, shop_id text, sequence integer,
  shop_name text, lat real, lng real, radius_m integer, status text
);
`;
