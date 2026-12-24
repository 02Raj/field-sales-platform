import { Stack } from "expo-router";
import { Placeholder } from "@beatline/mobile-core";

export default function SummaryScreen() {
  return (
    <>
      <Stack.Screen options={{ title: "Summary" }} />
      <Placeholder title="Summary" story="S1.11" note="Today's visits, unvisited shops, distance and sync status." />
    </>
  );
}
