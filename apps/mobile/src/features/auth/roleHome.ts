import type { Database } from "@beatline/supabase-client";

export type Role = Database["public"]["Enums"]["membership_role"];

/** Route group each role lands in after login. */
export type RoleArea = "/(owner)/home" | "/(sales)/today";

/**
 * Role-based redirect: owner/admin/manager use the owner screens, sales uses the field screens.
 * accounts has no mobile area yet; null means "show the not-supported message".
 */
export function areaForRole(role: Role | null | undefined): RoleArea | null {
  switch (role) {
    case "owner":
    case "admin":
    case "manager":
      return "/(owner)/home";
    case "sales":
      return "/(sales)/today";
    default:
      return null;
  }
}
