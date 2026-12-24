import { Stack } from "expo-router";
import { Placeholder } from "@/components/Placeholder";

export default function ShopsScreen() {
  return (
    <>
      <Stack.Screen options={{ title: "Shops" }} />
      <Placeholder title="Shops" story="F2.1" note="Shop list with location, import and capture on site." />
    </>
  );
}
