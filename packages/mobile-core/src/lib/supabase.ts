import { createBeatlineClient, type BeatlineClient } from "@beatline/supabase-client";
import { chunkedStorage } from "./secureStorage";

/**
 * Supabase client for the mobile apps. The session is kept in expo-secure-store (Android Keystore).
 * Each app reads EXPO_PUBLIC_SUPABASE_URL / EXPO_PUBLIC_SUPABASE_ANON_KEY in its own src/lib/supabase.ts
 * (Expo inlines EXPO_PUBLIC_ values only in app code) and passes them here.
 * Never pass the service role key.
 */
export function createMobileSupabase(url: string | undefined, anonKey: string | undefined): BeatlineClient {
  if (!url || !anonKey) {
    throw new Error("Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY in the app's .env");
  }
  return createBeatlineClient(url, anonKey, chunkedStorage());
}
