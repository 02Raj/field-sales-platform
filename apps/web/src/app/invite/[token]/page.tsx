import Link from "next/link";
import { AuthFrame } from "@/components/auth-frame/AuthFrame";
// import { AcceptInvitationForm } from "@/features/auth/components/forms";
import { signOut } from "@/features/auth/actions";
import { ROLE_LABEL, type Role } from "@/lib/auth/roles";
import { getUser } from "@/lib/auth/session";
import { supabaseServer } from "@/lib/supabase/server";
import form from "@/components/form/form.module.css";

export const metadata = { title: "Invitation" };

export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const next = encodeURIComponent(`/invite/${token}`);
  const user = await getUser();

  if (!user) {
    return (
      <AuthFrame title="You have been invited" lede="Sign in or create an account with the email address the invitation was sent to. You join the team right after.">
        <div className={form.form}>
          <Link href={`/signup?next=${next}`} className={form.primary}>Create account</Link>
          <Link href={`/login?next=${next}`} className={form.secondary}>I already have an account</Link>
        </div>
      </AuthFrame>
    );
  }

  const supabase = await supabaseServer();
  const { data } = await supabase.rpc("invitation_preview", { token });
  const invite = data?.[0];

  const signOutLink = (
    <form action={signOut}>
      <button type="submit" className={form.textButton}>Sign out and use another account</button>
    </form>
  );

  if (!invite) {
    return (
      <AuthFrame title="Invitation not found" lede="This link is not valid. Ask your company admin to send a new invitation." footer={<Link href="/">Go to home</Link>}>
        <p />
      </AuthFrame>
    );
  }
  if (invite.status !== "pending") {
    const why = invite.status === "expired" ? "has expired" : `was already ${invite.status}`;
    return (
      <AuthFrame title="Invitation unavailable" lede={<>This invitation to <strong>{invite.organization_name}</strong> {why}. Ask your company admin for a new one.</>} footer={<Link href="/">Go to home</Link>}>
        <p />
      </AuthFrame>
    );
  }
  if (!invite.email_matches) {
    return (
      <AuthFrame
        title="Different email address"
        lede={<>This invitation was sent to <strong>{invite.invited_email}</strong>, but you are signed in as <strong>{user.email}</strong>.</>}
        footer={signOutLink}
      >
        <p />
      </AuthFrame>
    );
  }

  return (
    <AuthFrame
      title={`Join ${invite.organization_name}`}
      lede={<>You are invited as <strong>{ROLE_LABEL[invite.role as Role] ?? invite.role}</strong>. The invitation expires on {new Date(invite.expires_at).toLocaleDateString("en-IN", { dateStyle: "medium" })}.</>}
      footer={signOutLink}
    >
      {/* <AcceptInvitationForm token={token} /> */}
      <p>Invitation acceptance is temporarily disabled.</p>
    </AuthFrame>
  );
}
