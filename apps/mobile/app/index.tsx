import { Redirect } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { colors } from "@beatline/ui";
import { isOwnerRole, useSession } from "@/features/auth/session";

export default function Index() {
  const { ready, session, membership } = useSession();
  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.paper }}>
        <ActivityIndicator color={colors.brand} />
      </View>
    );
  }
  if (!session) return <Redirect href="/(auth)/login" />;
  if (!membership) return <Redirect href="/(auth)/workspace" />;
  if (isOwnerRole(membership.role)) return <Redirect href="/(owner)" />;
  return <Redirect href="/(sales)" />;
}
