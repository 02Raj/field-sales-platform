import { Stack } from "expo-router";
import { Placeholder } from "@beatline/mobile-core";

export default function NewShopScreen() {
  return (
    <>
      <Stack.Screen options={{ title: "New shop" }} />
      <Placeholder title="New shop" story="S2.4" note="Register a shop you found: details, photo and current location. Saved as pending approval." />
    </>
  );
}
