import { AuthFrame } from "@/components/auth-frame/AuthFrame";
import { ForgotPasswordForm } from "@/features/auth/components/forms";

export const metadata = { title: "Reset password" };

export default function ForgotPasswordPage() {
  return (
    <AuthFrame title="Reset your password" lede="We email you a link to choose a new password.">
      <ForgotPasswordForm />
    </AuthFrame>
  );
}
