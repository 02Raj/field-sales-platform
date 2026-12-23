import { AreaHome } from "@/components/area-home/AreaHome";

export const metadata = { title: "Today" };

export default function FieldHome() {
  return (
    <AreaHome
      area="Today"
      title="Your day"
      lede="Attendance, today's beat and check-in arrive in the next stories."
      cards={[
        { title: "Start day", note: "Mark attendance with location" },
        { title: "Today's plan", note: "Outlets on your beat" },
      ]}
    />
  );
}
