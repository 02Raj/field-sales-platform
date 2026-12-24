import { Stack } from "expo-router";
import { Placeholder } from "@beatline/mobile-core";

export default function TodayScreen() {
  return (
    <>
      <Stack.Screen options={{ title: "Today" }} />
      <Placeholder title="Today" story="S1.6" note="Start Day and End Day, assigned shops with status and distance, unvisited reasons." />
    </>
  );
}
