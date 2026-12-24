import { Placeholder } from "../components/Placeholder";

// Shared by both apps: app/(auth)/login.tsx and forgot-password.tsx re-export these.
// Email + password (Supabase Auth); phone OTP is open decision D10.

export function LoginScreen({ appName }: { appName: string }) {
  return (
    <Placeholder
      title={`Sign in to ${appName}`}
      story="S1.1"
      note="Email and password. The role on your membership decides which app you can use."
    />
  );
}

export function ForgotPasswordScreen() {
  return <Placeholder title="Reset password" story="S1.1" note="We email you a link to set a new password." />;
}
