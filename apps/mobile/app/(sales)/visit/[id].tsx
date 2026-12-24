import { Stack, useLocalSearchParams } from "expo-router";
import { Placeholder } from "@/components/Placeholder";

export default function VisitScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <>
      <Stack.Screen options={{ title: "Visit" }} />
      <Placeholder title={`Visit ${id ?? ""}`.trim()} story="F6.1" note="Check-in near the shop with a live photo, then check-out with an outcome." />
    </>
  );
}
