import { AreaHome } from "@/components/area-home/AreaHome";
import { getCurrentMembership } from "@/lib/auth/session";

export const metadata = { title: "Admin" };

export default async function AdminHome() {
  const current = (await getCurrentMembership())!;
  return (
    <AreaHome
      area="Admin"
      title={current.organization.name}
      lede="Set up the workspace your field team works in. These screens arrive in the next stories."
      cards={[
        { title: "Team", note: "Invite managers and sales executives", href: "/team" },
        { title: "Customers", note: "Add or import outlets", href: "/customers" },
        { title: "Territories & beats", note: "Group customers into routes", href: "/territories" },
        { title: "Settings", note: "Workspace details and verification rules", href: "/settings" },
      ]}
    />
  );
}
