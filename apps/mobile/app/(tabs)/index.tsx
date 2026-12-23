import { Pressable, Text, View } from "react-native";
import { colors, radius, space } from "@beatline/ui";

// MVP-0 step 3 (attendance) + step 4 (route). Values are placeholders.
export default function Home() {
  return (
    <View style={{ flex: 1, padding: space[4], gap: space[4] }}>
      <View style={{ backgroundColor: colors.surface, borderColor: colors.line, borderWidth: 1, borderRadius: radius, padding: space[4] }}>
        <Text style={{ color: colors.ink3, fontSize: 12, letterSpacing: 0.6 }}>TODAY</Text>
        <Text style={{ color: colors.ink, fontSize: 20, fontWeight: "600", marginTop: 4 }}>Bairagarh beat · 20 customers</Text>
        <Text style={{ color: colors.ink2, marginTop: 4 }}>8 verified · 2 pending · 10 to go</Text>
      </View>

      <Pressable
        style={{ backgroundColor: colors.brand, borderRadius: radius, paddingVertical: 16, alignItems: "center" }}
        accessibilityRole="button"
      >
        <Text style={{ color: "#fff", fontSize: 16, fontWeight: "600" }}>Resume route</Text>
      </Pressable>
    </View>
  );
}
