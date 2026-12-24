import { Stack, useLocalSearchParams } from "expo-router";
import { Placeholder } from "@beatline/mobile-core";

export default function VisitScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <>
      <Stack.Screen options={{ title: "Visit" }} />
      <Placeholder
        title={`Visit ${id ?? ""}`.trim()}
        story="S1.7, S1.8"
        note="Check-in inside the shop radius with a camera photo; check-out with a fresh location, checkout token and photo; outcome."
      />
    </>
  );
}
