import { AreaHome } from "@/components/area-home/AreaHome";
import { getCurrentMembership } from "@/lib/auth/session";

export const metadata = { title: "Manager" };

export default async function ManagerHome() {
  const current = (await getCurrentMembership())!;
  return (
    <AreaHome
      area="Manager"
      title={current.organization.name}
      lede="Your team's day at a glance. Live data arrives with the attendance and visit stories."
      cards={[
        { title: "Live map", note: "Where your team is now", href: "/live" },
        { title: "Visit review", note: "Approve or reject flagged visits", href: "/visits" },
        { title: "Dashboard", note: "Planned vs completed visits", href: "/dashboard" },
      ]}
    />
  );
}
