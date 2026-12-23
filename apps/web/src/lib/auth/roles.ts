// Pure role and organization-context logic. No Next.js or Supabase imports, so it is unit-tested
// directly (roles.test.ts). Server wiring lives in session.ts.
import type { Database } from "@beatline/supabase-client";

export type Role = Database["public"]["Enums"]["membership_role"];
export type BusinessType = Database["public"]["Enums"]["business_type"];

export const ROLES: readonly Role[] = ["owner", "admin", "manager", "sales", "accounts"];

/** Where each role lands after sign-in. Plan B2: one home per kind of user. */
export const ROLE_HOME: Record<Role, string> = {
  owner: "/admin",
  admin: "/admin",
  manager: "/manager",
  sales: "/field",
  accounts: "/finance",
};

export const ROLE_LABEL: Record<Role, string> = {
  owner: "Owner",
  admin: "Admin",
  manager: "Sales manager",
  sales: "Sales executive",
  accounts: "Accounts",
};

export const BUSINESS_TYPE_LABEL: Record<BusinessType, string> = {
  distributor: "Distributor",
  manufacturer: "Manufacturer",
  super_stockist: "Super stockist",
  wholesaler: "Wholesaler / sub-distributor",
  cnf_agent: "C&F agent",
};

export const ACTIVE_ORG_COOKIE = "fsp_org";

export interface OrganizationSummary {
  id: string;
  name: string;
  business_type: BusinessType;
  time_zone: string;
  location: string | null;
}

/** One of the signed-in user's memberships. Only active memberships ever reach the app. */
export interface CurrentMembership {
  organization: OrganizationSummary;
  role: Role;
  status: "active";
}

export interface MembershipChoice {
  /** The membership the request runs in, or null when the user has no active membership. */
  current: CurrentMembership | null;
  /** All active memberships, for the organization switcher. */
  all: CurrentMembership[];
  /** True when the active-org cookie names an organization the user is not an active member of. */
  staleCookie: boolean;
}

/**
 * Picks the organization the request runs in.
 * - Only active memberships count (inactive or invited ones are ignored).
 * - The cookie wins when it names one of them.
 * - Otherwise the first membership (oldest first, as listed) is used.
 */
export function pickMembership(
  memberships: ReadonlyArray<{ organization: OrganizationSummary | null; role: Role; status: string }>,
  cookieOrgId: string | null | undefined,
): MembershipChoice {
  const all: CurrentMembership[] = memberships
    .filter((m): m is { organization: OrganizationSummary; role: Role; status: "active" } =>
      m.status === "active" && m.organization !== null)
    .map((m) => ({ organization: m.organization, role: m.role, status: "active" as const }));

  const fromCookie = cookieOrgId ? all.find((m) => m.organization.id === cookieOrgId) : undefined;
  return {
    current: fromCookie ?? all[0] ?? null,
    all,
    staleCookie: Boolean(cookieOrgId) && !fromCookie,
  };
}

export type AccessDecision = "ok" | "no-membership" | "forbidden";

/** Server-side gate used by every role area layout (see requireRole in session.ts). */
export function decideAccess(current: CurrentMembership | null, allowed: readonly Role[]): AccessDecision {
  if (!current) return "no-membership";
  return allowed.includes(current.role) ? "ok" : "forbidden";
}

/** Home path for the signed-in user: their role area, or onboarding when they have no workspace yet. */
export function homePath(current: CurrentMembership | null): string {
  return current ? ROLE_HOME[current.role] : "/onboarding/workspace";
}

/**
 * Only same-site relative paths are allowed as a return target ("?next="), so a crafted link
 * cannot send the user to another site after sign-in.
 */
export function safeNext(next: string | null | undefined, fallback = "/"): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  return next;
}
