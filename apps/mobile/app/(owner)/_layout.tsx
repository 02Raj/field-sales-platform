import { Tabs } from "expo-router";
import { Text } from "react-native";
import { colors } from "@beatline/ui";

function TabLabel({ label, focused }: { label: string; focused: boolean }) {
  return <Text style={{ color: focused ? colors.brand : colors.ink3, fontSize: 11, fontWeight: "600" }}>{label}</Text>;
}

export default function OwnerLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.ink,
        headerShadowVisible: false,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.line },
        tabBarActiveTintColor: colors.brand,
        tabBarInactiveTintColor: colors.ink3,
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Today", tabBarLabel: ({ focused }) => <TabLabel label="Today" focused={focused} /> }} />
      <Tabs.Screen name="shops" options={{ title: "Shops", tabBarLabel: ({ focused }) => <TabLabel label="Shops" focused={focused} /> }} />
      <Tabs.Screen name="team" options={{ title: "Team", tabBarLabel: ({ focused }) => <TabLabel label="Team" focused={focused} /> }} />
      <Tabs.Screen name="plans" options={{ title: "Plans", tabBarLabel: ({ focused }) => <TabLabel label="Plans" focused={focused} /> }} />
      <Tabs.Screen name="more" options={{ title: "More", tabBarLabel: ({ focused }) => <TabLabel label="More" focused={focused} /> }} />
      <Tabs.Screen name="reports" options={{ href: null, title: "Reports" }} />
      <Tabs.Screen name="activity" options={{ href: null, title: "Team activity" }} />
      <Tabs.Screen name="live" options={{ href: null, title: "Last seen" }} />
      <Tabs.Screen name="person/[id]" options={{ href: null, title: "Salesperson" }} />
      <Tabs.Screen name="shop-new" options={{ href: null, title: "Add shop" }} />
      <Tabs.Screen name="shop/[id]" options={{ href: null, title: "Shop" }} />
      <Tabs.Screen name="plan-new" options={{ href: null, title: "Assign shops" }} />
      <Tabs.Screen name="visit/[id]" options={{ href: null, title: "Visit proof" }} />
      <Tabs.Screen name="products" options={{ href: null, title: "Products" }} />
      <Tabs.Screen name="orders" options={{ href: null, title: "Orders" }} />
      <Tabs.Screen name="order/[id]" options={{ href: null, title: "Order" }} />
      <Tabs.Screen name="targets" options={{ href: null, title: "Targets" }} />
    </Tabs>
  );
}
