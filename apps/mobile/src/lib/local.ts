import { getDb } from "./db";

export async function kvGet(key: string): Promise<string | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ value: string }>("select value from kv where key = ?", key);
  return row?.value ?? null;
}

export async function kvSet(key: string, value: string) {
  const db = await getDb();
  await db.runAsync("insert or replace into kv (key, value) values (?, ?)", key, value);
}

export async function kvDel(key: string) {
  const db = await getDb();
  await db.runAsync("delete from kv where key = ?", key);
}

export async function cacheSet(key: string, value: unknown) {
  await kvSet(key, JSON.stringify(value));
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  const raw = await kvGet(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}
