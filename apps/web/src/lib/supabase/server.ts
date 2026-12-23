import { createServerClient, type CookieOptions } from "@supabase/ssr";

type CookieToSet = { name: string; value: string; options: CookieOptions };
import { cookies } from "next/headers";
import type { Database } from "@beatline/supabase-client";

/** Server Components, Route Handlers and Server Actions. Uses the anon key: RLS applies. */
export async function supabaseServer() {
  const store = await cookies();
  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => store.getAll(),
        setAll: (list: CookieToSet[]) => list.forEach(({ name, value, options }) => store.set(name, value, options)),
      },
    },
  );
}
