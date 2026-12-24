import type { Database } from "@beatline/supabase-client";

export type Role = Database["public"]["Enums"]["membership_role"];

/** The two mobile apps. Both use the same backend (ADR 0012). */
export type MobileApp = "admin" | "sales";

const APP_ROLES: Record<MobileApp, readonly Role[]> = {
  admin: ["owner", "admin", "manager"],
  sales: ["sales"],
};

/**
 * Whether a membership role may use an app. Owners, admins and managers use the Admin app;
 * salesmen use the Sales app. accounts has no app in Phase 1.
 * This only decides which screens to show; RLS decides what data is visible.
 */
export function canUseApp(app: MobileApp, role: Role | null | undefined): boolean {
  return role != null && APP_ROLES[app].includes(role);
}

/** The other app a user should install, for the "wrong app" message. */
export function appForRole(role: Role | null | undefined): MobileApp | null {
  if (canUseApp("admin", role)) return "admin";
  if (canUseApp("sales", role)) return "sales";
  return null;
}
