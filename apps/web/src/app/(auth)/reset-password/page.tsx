import { AuthFrame } from "@/components/auth-frame/AuthFrame";
import { ResetPasswordForm } from "@/features/auth/components/forms";
import { requireUser } from "@/lib/auth/session";

export const metadata = { title: "Choose a new password" };

// Reached from the email link via /auth/callback, which signs the user in first.
export default async function ResetPasswordPage() {
  const user = await requireUser("/reset-password");
  return (
    <AuthFrame title="Choose a new password" lede={<>For <strong>{user.email}</strong></>}>
      <ResetPasswordForm />
    </AuthFrame>
  );
}
