import { useEffect } from "react";
import { AppState, Text } from "react-native";
import { Tabs } from "expo-router";
import { colors } from "@beatline/ui";
import { syncNow } from "@/features/sync/engine";

function TabLabel({ label, focused }: { label: string; focused: boolean }) {
  return <Text style={{ color: focused ? colors.brand : colors.ink3, fontSize: 11, fontWeight: "600" }}>{label}</Text>;
}

export default function SalesLayout() {
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") syncNow();
    });
    return () => sub.remove();
  }, []);

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.ink,
        headerShadowVisible: false,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.line },
        tabBarActiveTintColor: colors.brand,
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Today", tabBarLabel: ({ focused }) => <TabLabel label="Today" focused={focused} /> }} />
      <Tabs.Screen name="summary" options={{ title: "Summary", tabBarLabel: ({ focused }) => <TabLabel label="Summary" focused={focused} /> }} />
      <Tabs.Screen name="visit/[shopId]" options={{ href: null, title: "Visit" }} />
      <Tabs.Screen name="order/[shopId]" options={{ href: null, title: "Order" }} />
    </Tabs>
  );
}
