import * as Crypto from "expo-crypto";

// Offline queue. Mnemonic "Write local, Ship later, Never twice":
//  - Write local: every user action is stored in SQLite first.
//  - Ship later: a sync loop uploads pending rows when the network is back.
//  - Never twice: each row has a device UUID; the server upserts on that id.
// Moved from src/features/sync/outbox.ts. Background location batches were removed (ADR 0011).

export type OutboxType = "attendance" | "check_in" | "photo" | "check_out";

export interface OutboxRow {
  id: string;
  type: OutboxType;
  payload: unknown;
  createdAtDevice: string;
}

export function newEvent(type: OutboxType, payload: unknown): OutboxRow {
  return { id: Crypto.randomUUID(), type, payload, createdAtDevice: new Date().toISOString() };
}

/**
 * Upload order matters: attendance -> check_in -> photo -> check_out.
 * Retry with backoff (5 s, 30 s, 2 min, 10 min). Never drop a row silently:
 * after 10 failures surface it on the Today screen as "Not synced".
 */
export const UPLOAD_ORDER: readonly OutboxType[] = ["attendance", "check_in", "photo", "check_out"];
export const BACKOFF_SECONDS = [5, 30, 120, 600];
export const MAX_ATTEMPTS_BEFORE_ALERT = 10;

/** Local SQLite schema (expo-sqlite). The phone keeps today's work so the app runs offline. */
export const LOCAL_SCHEMA = `
create table if not exists outbox (
  id text primary key,            -- client UUID = server idempotency key
  type text not null,             -- attendance | check_in | photo | check_out
  payload text not null,          -- JSON
  created_at_device text not null,
  attempts integer not null default 0,
  last_error text,
  synced_at text
);
create index if not exists outbox_pending on outbox(synced_at) where synced_at is null;

create table if not exists plan_cache (
  id text primary key, plan_date text, shop_id text, sequence integer,
  shop_name text, lat real, lng real, radius_m integer, status text
);
`;
