import type { Viewport } from "next";
import { FieldShell } from "@/components/area-shell/AreaShell";
import { AREA_ROLES } from "@/lib/auth/areas";
import { requireRole } from "@/lib/auth/session";

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#1f5546" };

export default async function FieldLayout({ children }: { children: React.ReactNode }) {
  const current = await requireRole(AREA_ROLES.field);
  return <FieldShell current={current}>{children}</FieldShell>;
}
