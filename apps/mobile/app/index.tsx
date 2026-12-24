import { Redirect } from "expo-router";
import { areaForRole, type Role } from "@/features/auth";

// Role-based redirect stub. Story F1.1 replaces this with the real session and membership:
//   no session -> /(auth)/login; owner/admin/manager -> /(owner)/home; sales -> /(sales)/today.
const STUB_SESSION: { role: Role } | null = null;

export default function Index() {
  if (!STUB_SESSION) return <Redirect href="/(auth)/login" />;
  const area = areaForRole(STUB_SESSION.role);
  return <Redirect href={area ?? "/(auth)/login"} />;
}
