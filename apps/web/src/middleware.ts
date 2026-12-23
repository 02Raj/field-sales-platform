import { NextResponse, type NextRequest } from "next/server";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import type { Database } from "@beatline/supabase-client";
import { ACTIVE_ORG_COOKIE } from "@/lib/auth/roles";

type CookieToSet = { name: string; value: string; options: CookieOptions };

// Pages anyone can open. Everything else needs a session.
const PUBLIC_PATHS = ["/", "/login", "/signup", "/forgot-password", "/auth/callback"];
const PUBLIC_PREFIXES = ["/invite/"];
// Signed-in users are sent home from these.
const SIGNED_OUT_ONLY = ["/login", "/signup", "/forgot-password"];

const isPublic = (path: string) => PUBLIC_PATHS.includes(path) || PUBLIC_PREFIXES.some((p) => path.startsWith(p));


export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list: CookieToSet[]) => {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );

  const { data } = await supabase.auth.getUser();
  const user = data.user;
  const { pathname, search } = request.nextUrl;

  // A redirect must carry any refreshed session cookies.
  const redirectTo = (url: URL) => {
    const r = NextResponse.redirect(url);
    response.cookies.getAll().forEach((c) => r.cookies.set(c));
    return r;
  };

  if (!user && !isPublic(pathname)) {
    const login = new URL("/login", request.url);
    login.searchParams.set("next", pathname + search);
    return redirectTo(login);
  }

  if (user && SIGNED_OUT_ONLY.includes(pathname)) {
    return redirectTo(new URL("/", request.url));
  }

  const orgCookie = request.cookies.get(ACTIVE_ORG_COOKIE)?.value;
  if (orgCookie && !user) {
    response.cookies.delete(ACTIVE_ORG_COOKIE);
  } else if (orgCookie && user) {
    const { data: rows } = await supabase
      .from("memberships")
      .select("organization_id")
      .eq("user_id", user.id)
      .eq("organization_id", orgCookie)
      .eq("status", "active")
      .limit(1);
    if (!rows || rows.length === 0) {
      request.cookies.delete(ACTIVE_ORG_COOKIE);
      const cleared = NextResponse.next({ request });
      response.cookies.getAll().forEach((c) => cleared.cookies.set(c));
      cleared.cookies.delete(ACTIVE_ORG_COOKIE);
      response = cleared;
    }
  }

  return response;
}

export const config = { matcher: ["/((?!_next|favicon.ico|.*\\.(?:png|svg|jpg|css|woff2?|webmanifest)$).*)"] };
