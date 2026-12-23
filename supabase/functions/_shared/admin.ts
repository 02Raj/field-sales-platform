import { createClient } from "jsr:@supabase/supabase-js@2";

/** Service-role client. Edge Functions only. Bypasses RLS, so always filter by org_id. */
export const admin = () =>
  createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false },
  });
