import { Redirect } from "expo-router";
import { canUseApp, type Role } from "@beatline/mobile-core";

// Session + role redirect stub. Story S1.1 replaces it: no session -> login (or owner sign-up);
// owner/admin/manager -> Dashboard; sales -> "use the Field Sales app" message.
const STUB_SESSION: { role: Role } | null = null;

export default function Index() {
  if (!STUB_SESSION || !canUseApp("admin", STUB_SESSION.role)) return <Redirect href="/(auth)/login" />;
  return <Redirect href="/(app)/dashboard" />;
}
