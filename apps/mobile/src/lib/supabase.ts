import { createBeatlineClient } from "@beatline/supabase-client";
import { chunkedStorage } from "./secureStorage";

// Only these two public values are needed (see README). Never put the service role key in the app.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  throw new Error("Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY in apps/mobile/.env");
}

/** Session is kept in expo-secure-store (Android Keystore), not AsyncStorage. */
export const supabase = createBeatlineClient(url, anonKey, chunkedStorage());
