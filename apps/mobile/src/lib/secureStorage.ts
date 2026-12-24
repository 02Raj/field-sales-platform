import * as SecureStore from "expo-secure-store";

// Supabase keeps the session (access + refresh token) through this adapter.
// SecureStore values should stay under ~2 KB, and a session can be larger,
// so values are split into chunks: <key>.n holds the count, <key>.0.. the parts.
const CHUNK = 1800;

export interface KeyValueStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

export interface SecureStoreLike {
  getItemAsync(key: string): Promise<string | null>;
  setItemAsync(key: string, value: string): Promise<void>;
  deleteItemAsync(key: string): Promise<void>;
}

/** SecureStore keys allow only [A-Za-z0-9._-]. */
const safe = (key: string) => key.replace(/[^A-Za-z0-9._-]/g, "_");

export function chunkedStorage(store: SecureStoreLike = SecureStore): KeyValueStorage {
  async function removeItem(key: string) {
    const k = safe(key);
    const count = Number((await store.getItemAsync(`${k}.n`)) ?? 0);
    for (let i = 0; i < count; i++) await store.deleteItemAsync(`${k}.${i}`);
    await store.deleteItemAsync(`${k}.n`);
  }

  return {
    async getItem(key) {
      const k = safe(key);
      const n = await store.getItemAsync(`${k}.n`);
      if (n === null) return null;
      const parts: string[] = [];
      for (let i = 0; i < Number(n); i++) {
        const part = await store.getItemAsync(`${k}.${i}`);
        if (part === null) return null;
        parts.push(part);
      }
      return parts.join("");
    },
    async setItem(key, value) {
      await removeItem(key);
      const k = safe(key);
      const count = Math.max(1, Math.ceil(value.length / CHUNK));
      for (let i = 0; i < count; i++) await store.setItemAsync(`${k}.${i}`, value.slice(i * CHUNK, (i + 1) * CHUNK));
      await store.setItemAsync(`${k}.n`, String(count));
    },
    removeItem,
  };
}
