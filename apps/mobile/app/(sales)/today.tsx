import { Stack } from "expo-router";
import { Placeholder } from "@/components/Placeholder";

export default function TodayScreen() {
  return (
    <>
      <Stack.Screen options={{ title: "Today" }} />
      <Placeholder title="Today" story="F5.3" note="Start day, today's shops with status and distance, end day." />
    </>
  );
}
