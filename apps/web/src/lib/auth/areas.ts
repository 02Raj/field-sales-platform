import type { NavItem } from "@/components/area-shell/AreaShell";
import type { Role } from "./roles";

/** Who may open each role area. A user outside the list gets the 403 page. */
export const AREA_ROLES = {
  admin: ["owner", "admin"],
  manager: ["owner", "admin", "manager"],
  field: ["sales"],
  finance: ["owner", "admin", "accounts"],
  // Existing office screens under app/(app): dashboard, live map, visits, customers…
  office: ["owner", "admin", "manager"],
} as const satisfies Record<string, readonly Role[]>;

export const OFFICE_NAV: NavItem[] = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/live", label: "Live map" },
  { href: "/visits", label: "Visits" },
  { href: "/customers", label: "Customers" },
  { href: "/territories", label: "Territories & beats" },
  { href: "/team", label: "Team" },
  { href: "/settings", label: "Settings" },
];

export const ADMIN_NAV: NavItem[] = [{ href: "/admin", label: "Admin home" }, ...OFFICE_NAV];
export const MANAGER_NAV: NavItem[] = [{ href: "/manager", label: "Manager home" }, ...OFFICE_NAV.slice(0, 4)];
export const FINANCE_NAV: NavItem[] = [{ href: "/finance", label: "Finance home" }];
