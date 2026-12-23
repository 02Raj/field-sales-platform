import { redirect } from "next/navigation";

// Phase 0: sign-in is not built yet (opens in Phase 1, see docs/IMPLEMENTATION_PLAN.md).
// Until then /login shows the project overview at "/".
export default function LoginPage() {
  redirect("/");
}
