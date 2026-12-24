import { createMobileSupabase } from "@beatline/mobile-core";

// Only these two public values (README). Never the service role key.
export const supabase = createMobileSupabase(
  process.env.EXPO_PUBLIC_SUPABASE_URL,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
);
