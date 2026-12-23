import { Stack } from "expo-router";
import { colors } from "@beatline/ui";

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.ink,
        contentStyle: { backgroundColor: colors.paper },
        headerShadowVisible: false,
      }}
    />
  );
}
