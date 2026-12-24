import { Redirect } from "expo-router";
import { canUseApp, type Role } from "@beatline/mobile-core";

// Session + role redirect stub. Story S1.1 replaces it: no session -> login;
// role sales -> Today; any other role -> "use the Admin app" message.
const STUB_SESSION: { role: Role } | null = null;

export default function Index() {
  if (!STUB_SESSION || !canUseApp("sales", STUB_SESSION.role)) return <Redirect href="/(auth)/login" />;
  return <Redirect href="/(app)/today" />;
}
