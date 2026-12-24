import { Stack } from "expo-router";
import { Placeholder } from "@/components/Placeholder";

export default function VisitplansScreen() {
  return (
    <>
      <Stack.Screen options={{ title: "Visit plans" }} />
      <Placeholder title="Visit plans" story="F4.2" note="Assign shops to a salesperson for a date." />
    </>
  );
}
