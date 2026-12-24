import { Stack } from "expo-router";
import { Placeholder } from "@/components/Placeholder";

export default function HomeScreen() {
  return (
    <>
      <Stack.Screen options={{ title: "Home" }} />
      <Placeholder title="Home" story="F8.3" note="Planned, visited and missed visits for today." />
    </>
  );
}
