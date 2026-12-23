import { AreaShell } from "@/components/area-shell/AreaShell";
import { ADMIN_NAV, AREA_ROLES } from "@/lib/auth/areas";
import { requireRole } from "@/lib/auth/session";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const current = await requireRole(AREA_ROLES.admin);
  return <AreaShell current={current} nav={ADMIN_NAV}>{children}</AreaShell>;
}
