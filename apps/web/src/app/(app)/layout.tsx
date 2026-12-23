import { AreaShell } from "@/components/area-shell/AreaShell";
import { AREA_ROLES, OFFICE_NAV } from "@/lib/auth/areas";
import { requireRole } from "@/lib/auth/session";

// Office screens (PRD section 7). Owners, admins and managers only; sales users get the 403 page.
export default async function OfficeLayout({ children }: { children: React.ReactNode }) {
  const current = await requireRole(AREA_ROLES.office);
  return <AreaShell current={current} nav={OFFICE_NAV}>{children}</AreaShell>;
}
