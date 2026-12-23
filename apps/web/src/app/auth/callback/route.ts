import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { supabaseServer } from "@/lib/supabase/server";
import { safeNext } from "@/lib/auth/roles";

/**
 * Target of every Supabase Auth email link (sign-up confirmation, password reset, invitations later).
 * - PKCE links arrive with ?code=… (default email templates)
 * - token links arrive with ?token_hash=…&type=… (custom templates)
 * On success the user is signed in and sent to ?next= (same-site paths only).
 */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const next = safeNext(url.searchParams.get("next"));
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;

  const supabase = await supabaseServer();
  let ok = false;
  if (code) {
    ok = !(await supabase.auth.exchangeCodeForSession(code)).error;
  } else if (tokenHash && type) {
    ok = !(await supabase.auth.verifyOtp({ token_hash: tokenHash, type })).error;
  }

  const target = ok
    ? new URL(type === "recovery" ? "/reset-password" : next, url.origin)
    : new URL("/login?error=link", url.origin);
  return NextResponse.redirect(target);
}
