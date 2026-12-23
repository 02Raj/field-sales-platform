import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

export type BeatlineClient = SupabaseClient<Database>;

/** Browser and mobile client. Anon key only: RLS enforces access. */
export function createBeatlineClient(url: string, anonKey: string, storage?: unknown): BeatlineClient {
  return createClient<Database>(url, anonKey, {
    auth: { persistSession: true, autoRefreshToken: true, storage: storage as never },
  });
}

export type { Database };
export { Constants } from "./database.types";
