import { AuthFrame } from "@/components/auth-frame/AuthFrame";
import { SignupForm } from "@/features/auth/components/forms";
import { safeNext } from "@/lib/auth/roles";

export const metadata = { title: "Create account" };

export default async function SignupPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const next = sp.next ? safeNext(sp.next) : undefined;
  const invited = next?.startsWith("/invite/");
  return (
    <AuthFrame
      title={invited ? "Create your account" : "Create your workspace"}
      lede={invited
        ? "Use the email address the invitation was sent to. You join the team right after."
        : "Business owners start here. Staff join through the invitation link from their company."}
    >
      <SignupForm next={next} />
    </AuthFrame>
  );
}
