import * as Crypto from "expo-crypto";

// Outbox pattern, mnemonic "Write local, Ship later, Never twice":
//  - Write local: every user action is stored in SQLite first.
//  - Ship later: a sync loop uploads pending rows when the network is back.
//  - Never twice: each row has a device UUID; the server upserts on that id.

export type OutboxType = "attendance" | "check_in" | "check_out" | "photo" | "outcome" | "order" | "location_batch";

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
 * Upload order matters: attendance -> check_in -> photo -> outcome/order -> check_out.
 * Retry with backoff (5 s, 30 s, 2 min, 10 min). Never drop a row silently:
 * after 10 failures surface it on the Home screen as "Not synced".
 */
export const BACKOFF_SECONDS = [5, 30, 120, 600];
export const MAX_ATTEMPTS_BEFORE_ALERT = 10;
