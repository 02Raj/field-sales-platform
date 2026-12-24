import { Stack } from "expo-router";
import { Placeholder } from "@/components/Placeholder";

export default function VisitsScreen() {
  return (
    <>
      <Stack.Screen options={{ title: "Visits" }} />
      <Placeholder title="Visits" story="F8.1" note="Visit detail with proof: time, distance, photo, outcome, flags." />
    </>
  );
}
