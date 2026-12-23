import { AreaShell } from "@/components/area-shell/AreaShell";
import { AREA_ROLES, MANAGER_NAV } from "@/lib/auth/areas";
import { requireRole } from "@/lib/auth/session";

export default async function ManagerLayout({ children }: { children: React.ReactNode }) {
  const current = await requireRole(AREA_ROLES.manager);
  return <AreaShell current={current} nav={MANAGER_NAV}>{children}</AreaShell>;
}
