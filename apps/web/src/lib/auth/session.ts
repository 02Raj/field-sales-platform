// Server-only helpers for the signed-in user and the organization the request runs in.
// RLS still applies to every query here (anon key + user session, never the service role).
import { cache } from "react";
import { cookies } from "next/headers";
import { forbidden, redirect } from "next/navigation";
import { supabaseServer } from "../supabase/server";
import {
  ACTIVE_ORG_COOKIE,
  decideAccess,
  pickMembership,
  type CurrentMembership,
  type MembershipChoice,
  type Role,
} from "./roles";

/** The signed-in user (verified with the Auth server), or null. Cached per request. */
export const getUser = cache(async () => {
  const supabase = await supabaseServer();
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
});

/** All of the user's memberships with their organization, oldest first. */
export const listMemberships = cache(async () => {
  const user = await getUser();
  if (!user) return [];
  const supabase = await supabaseServer();
  const { data, error } = await supabase
    .from("memberships")
    .select("role, status, created_at, organization:organizations(id, name, business_type, time_zone, location)")
    .eq("user_id", user.id)
    .eq("status", "active")
    .order("created_at", { ascending: true });
  if (error) throw new Error(`Could not load memberships: ${error.message}`);
  return data ?? [];
});

/** The user's active memberships and the one this request runs in (from the active-org cookie). */
export const getMembershipChoice = cache(async (): Promise<MembershipChoice> => {
  const store = await cookies();
  return pickMembership(await listMemberships(), store.get(ACTIVE_ORG_COOKIE)?.value);
});

/** { organization, role, status } for the current request, or null when the user has no active membership. */
export async function getCurrentMembership(): Promise<CurrentMembership | null> {
  return (await getMembershipChoice()).current;
}

/** Sends signed-out users to /login (middleware normally does this first). */
export async function requireUser(next = "/") {
  const user = await getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return user;
}

/**
 * Gate for a role area. Call it at the top of the area's layout.
 * - no active membership → /onboarding/workspace
 * - wrong role → 403 page
 * `load` is injectable for unit tests.
 */
export async function requireRole(
  roles: readonly Role[],
  load: () => Promise<CurrentMembership | null> = getCurrentMembership,
): Promise<CurrentMembership> {
  const current = await load();
  const decision = decideAccess(current, roles);
  if (decision === "no-membership") redirect("/onboarding/workspace");
  if (decision === "forbidden") forbidden();
  return current as CurrentMembership;
}
