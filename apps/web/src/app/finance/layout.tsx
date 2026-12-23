import { AreaShell } from "@/components/area-shell/AreaShell";
import { AREA_ROLES, FINANCE_NAV } from "@/lib/auth/areas";
import { requireRole } from "@/lib/auth/session";

export default async function FinanceLayout({ children }: { children: React.ReactNode }) {
  const current = await requireRole(AREA_ROLES.finance);
  return <AreaShell current={current} nav={FINANCE_NAV}>{children}</AreaShell>;
}
