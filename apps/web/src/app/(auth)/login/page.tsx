import { AuthFrame } from "@/components/auth-frame/AuthFrame";
import { LoginForm } from "@/features/auth/components/forms";
import { safeNext } from "@/lib/auth/roles";

export const metadata = { title: "Sign in" };

const NOTICES: Record<string, string> = {
  link: "That link has expired or was already used. Request a new one.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const next = sp.next ? safeNext(sp.next) : undefined;
  return (
    <AuthFrame title="Sign in" lede="Use the email address your company registered for you.">
      <LoginForm next={next} notice={sp.error ? NOTICES[sp.error] ?? NOTICES.link : undefined} />
    </AuthFrame>
  );
}
