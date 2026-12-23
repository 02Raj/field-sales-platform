import { AreaHome } from "@/components/area-home/AreaHome";
import { getCurrentMembership } from "@/lib/auth/session";

export const metadata = { title: "Finance" };

export default async function FinanceHome() {
  const current = (await getCurrentMembership())!;
  return (
    <AreaHome
      area="Finance"
      title={current.organization.name}
      lede="Collections and receipts are planned for Phase 3. This area is a placeholder."
      cards={[{ title: "Collections", note: "Phase 3" }, { title: "Receipts", note: "Phase 3" }]}
    />
  );
}
