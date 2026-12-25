import * as Crypto from "expo-crypto";
import * as FileSystem from "expo-file-system";
import { getDb } from "@/lib/db";
import { supabase } from "@/lib/supabase";

export type OutboxType = "start_day" | "end_day" | "check_in" | "check_out" | "order";

export type OutboxRow = {
  id: string;
  type: OutboxType;
  payload: Record<string, unknown>;
  createdAtDevice: string;
  attempts: number;
  lastError: string | null;
  syncedAt: string | null;
};

export function newId() {
  return Crypto.randomUUID();
}

export async function enqueue(type: OutboxType, payload: Record<string, unknown>, id = newId()) {
  const db = await getDb();
  await db.runAsync(
    "insert or ignore into outbox (id, type, payload, created_at_device) values (?, ?, ?, ?)",
    id,
    type,
    JSON.stringify(payload),
    new Date().toISOString(),
  );
  return id;
}

export async function pendingRows(): Promise<OutboxRow[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{
    id: string;
    type: OutboxType;
    payload: string;
    created_at_device: string;
    attempts: number;
    last_error: string | null;
    synced_at: string | null;
  }>("select * from outbox where synced_at is null order by created_at_device");
  return rows.map((r) => ({
    id: r.id,
    type: r.type,
    payload: JSON.parse(r.payload) as Record<string, unknown>,
    createdAtDevice: r.created_at_device,
    attempts: r.attempts,
    lastError: r.last_error,
    syncedAt: r.synced_at,
  }));
}

async function uploadPhoto(orgId: string, visitId: string, localUri: string) {
  const path = `org/${orgId}/visits/${visitId}/check-in.jpg`;
  const base64 = await FileSystem.readAsStringAsync(localUri, { encoding: FileSystem.EncodingType.Base64 });
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  const { error } = await supabase.storage.from("org-files").upload(path, bytes, {
    contentType: "image/jpeg",
    upsert: false,
  });
  if (error && !/already exists|Duplicate|The resource already exists/i.test(error.message)) {
    throw error;
  }
  return path;
}

async function ship(row: OutboxRow) {
  const p = row.payload;
  if (row.type === "start_day") {
    const { error } = await supabase.rpc("start_day", {
      p_id: row.id,
      p_org: p.orgId,
      p_work_date: p.workDate,
      p_device_at: p.deviceAt,
      p_lat: p.lat,
      p_lng: p.lng,
      p_accuracy: p.accuracyM,
    });
    if (error) throw error;
  }
  if (row.type === "end_day") {
    const { error } = await supabase.rpc("end_day", {
      p_org: p.orgId,
      p_work_date: p.workDate,
      p_device_at: p.deviceAt,
      p_lat: p.lat,
      p_lng: p.lng,
      p_accuracy: p.accuracyM,
    });
    if (error) throw error;
  }
  if (row.type === "check_in") {
    let photoPath = p.photoPath as string | undefined;
    if (!photoPath && typeof p.localPhotoUri === "string") {
      photoPath = await uploadPhoto(String(p.orgId), row.id, p.localPhotoUri);
    }
    const { error } = await supabase.rpc("check_in", {
      p_id: row.id,
      p_org: p.orgId,
      p_shop_id: p.shopId,
      p_plan_item_id: p.planItemId,
      p_device_at: p.deviceAt,
      p_lat: p.lat,
      p_lng: p.lng,
      p_accuracy: p.accuracyM,
      p_is_mock: p.isMock,
      p_photo_path: photoPath,
      p_photo_sha256: null,
    });
    if (error) throw error;
  }
  if (row.type === "order") {
    const { error } = await supabase.rpc("submit_field_order", {
      p_id: row.id,
      p_org: p.orgId,
      p_shop_id: p.shopId,
      p_visit_id: p.visitId,
      p_device_at: p.deviceAt,
      p_items: p.items,
    });
    if (error) throw error;
  }
  if (row.type === "check_out") {
    const { error } = await supabase.rpc("check_out", {
      p_visit_id: p.visitId,
      p_org: p.orgId,
      p_device_at: p.deviceAt,
      p_lat: p.lat,
      p_lng: p.lng,
      p_accuracy: p.accuracyM,
      p_is_mock: p.isMock,
      p_outcome: p.outcome,
      p_notes: p.notes ?? null,
    });
    if (error) throw error;
  }
}

const SHIP_ORDER: Record<OutboxType, number> = {
  start_day: 0,
  check_in: 1,
  order: 2,
  check_out: 3,
  end_day: 4,
};

export async function syncNow(): Promise<{ pending: number; failed: number }> {
  const db = await getDb();
  const rows = (await pendingRows()).sort(
    (a, b) => SHIP_ORDER[a.type] - SHIP_ORDER[b.type] || a.createdAtDevice.localeCompare(b.createdAtDevice),
  );
  let failed = 0;
  for (const row of rows) {
    try {
      await ship(row);
      await db.runAsync("update outbox set synced_at = ?, last_error = null where id = ?", new Date().toISOString(), row.id);
    } catch (err) {
      failed += 1;
      const message = err instanceof Error ? err.message : "Sync failed";
      await db.runAsync(
        "update outbox set attempts = attempts + 1, last_error = ? where id = ?",
        message,
        row.id,
      );
    }
  }
  const left = await pendingRows();
  return { pending: left.length, failed };
}

export async function syncSummary() {
  const rows = await pendingRows();
  return {
    pending: rows.length,
    failed: rows.filter((r) => r.lastError).length,
    lastError: rows.find((r) => r.lastError)?.lastError ?? null,
  };
}
