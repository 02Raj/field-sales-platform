import { redirect } from "next/navigation";
import { Constants } from "@beatline/supabase-client";
import { AuthFrame } from "@/components/auth-frame/AuthFrame";
import { WorkspaceForm } from "@/features/auth/components/forms";
import { BUSINESS_TYPE_LABEL, homePath } from "@/lib/auth/roles";
import { getCurrentMembership, requireUser } from "@/lib/auth/session";
import { signOut } from "@/features/auth/actions";
import form from "@/components/form/form.module.css";

export const metadata = { title: "Set up your workspace" };

function timeZones(): string[] {
  let all: string[] = [];
  try {
    all = Intl.supportedValuesOf("timeZone");
  } catch {
    all = [];
  }
  return ["Asia/Kolkata", ...all.filter((tz) => tz !== "Asia/Kolkata" && tz !== "Asia/Calcutta")];
}

export default async function WorkspaceOnboardingPage() {
  const user = await requireUser("/onboarding/workspace");
  const current = await getCurrentMembership();
  if (current) redirect(homePath(current));

  const businessTypes = Constants.public.Enums.business_type.map((value) => ({ value, label: BUSINESS_TYPE_LABEL[value] }));
  return (
    <AuthFrame
      title="Set up your workspace"
      lede={<>Signed in as <strong>{user.email}</strong>. You become the owner of this workspace. Joining a company instead? Open the invitation link they sent you.</>}
      footer={
        <form action={signOut}>
          <button type="submit" className={form.textButton}>Sign out</button>
        </form>
      }
    >
      <WorkspaceForm businessTypes={businessTypes} timeZones={timeZones()} />
    </AuthFrame>
  );
}
