"use server";
// Server actions for authentication and organization context.
// Uses the anon key with the user's session; RLS and the database RPCs do the authorization.
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { getMembershipChoice, getUser } from "@/lib/auth/session";
import { ACTIVE_ORG_COOKIE, ROLE_HOME, ROLES, safeNext, type BusinessType, type Role } from "@/lib/auth/roles";
import { Constants } from "@beatline/supabase-client";

export interface FormState {
  error?: string;
  message?: string;
  fields?: Record<string, string>;
}

const ORG_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 24 * 365,
};

const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim();
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const MIN_PASSWORD = 8;

async function siteOrigin() {
  const h = await headers();
  const origin = h.get("origin");
  if (origin) return origin;
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

/** Turns Supabase Auth errors into plain sentences (docs/DESIGN_SYSTEM.md: Copy). */
function authMessage(error: { code?: string; message: string; status?: number }): string {
  switch (error.code) {
    case "invalid_credentials":
      return "Email or password is incorrect.";
    case "email_not_confirmed":
      return "Confirm your email address first. Open the link we sent you, then sign in.";
    case "user_already_exists":
    case "email_exists":
      return "An account with this email already exists. Sign in instead.";
    case "weak_password":
      return `Choose a stronger password (at least ${MIN_PASSWORD} characters, not a common one).`;
    case "same_password":
      return "The new password must be different from the old one.";
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "Too many attempts. Wait a few minutes and try again.";
    case "signup_disabled":
      return "New sign-ups are switched off for this project.";
    default:
      return error.status && error.status >= 500
        ? "The sign-in service is not responding. Try again in a minute."
        : error.message;
  }
}

async function setActiveOrgCookie(orgId: string) {
  (await cookies()).set(ACTIVE_ORG_COOKIE, orgId, ORG_COOKIE_OPTIONS);
}

// ---------------------------------------------------------------------------------------------
// Sign in / sign up / password
// ---------------------------------------------------------------------------------------------

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  const email = text(form, "email").toLowerCase();
  const password = String(form.get("password") ?? "");
  const next = safeNext(text(form, "next"));
  if (!EMAIL_RE.test(email) || !password) {
    return { error: "Enter your email address and password.", fields: { email } };
  }
  const supabase = await supabaseServer();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: authMessage(error), fields: { email } };
  redirect(next);
}

export async function signUp(_: FormState, form: FormData): Promise<FormState> {
  const fullName = text(form, "full_name");
  const email = text(form, "email").toLowerCase();
  const password = String(form.get("password") ?? "");
  const next = safeNext(text(form, "next"), "/onboarding/workspace");
  const fields = { full_name: fullName, email };

  if (fullName.length < 2) return { error: "Enter your full name.", fields };
  if (!EMAIL_RE.test(email)) return { error: "Enter a valid email address.", fields };
  if (password.length < MIN_PASSWORD) return { error: `Password must be at least ${MIN_PASSWORD} characters.`, fields };

  const supabase = await supabaseServer();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
      emailRedirectTo: `${await siteOrigin()}/auth/callback?next=${encodeURIComponent(next)}`,
    },
  });
  if (error) return { error: authMessage(error), fields };
  // With email confirmation on, an existing address comes back as a user without identities.
  if (data.user && data.user.identities?.length === 0) {
    return { error: "An account with this email already exists. Sign in instead.", fields };
  }
  if (data.session) redirect(next);
  return { message: `We sent a confirmation link to ${email}. Open it on this device to continue.` };
}

export async function requestPasswordReset(_: FormState, form: FormData): Promise<FormState> {
  const email = text(form, "email").toLowerCase();
  if (!EMAIL_RE.test(email)) return { error: "Enter a valid email address.", fields: { email } };
  const supabase = await supabaseServer();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${await siteOrigin()}/auth/callback?next=${encodeURIComponent("/reset-password")}`,
  });
  // Same answer whether or not the account exists, so the form cannot be used to find accounts.
  if (error && (error.code === "over_email_send_rate_limit" || (error.status ?? 0) >= 500)) {
    return { error: authMessage(error), fields: { email } };
  }
  return { message: `If an account exists for ${email}, a reset link is on its way. Open it on this device.` };
}

export async function updatePassword(_: FormState, form: FormData): Promise<FormState> {
  const password = String(form.get("password") ?? "");
  const confirm = String(form.get("confirm") ?? "");
  if (password.length < MIN_PASSWORD) return { error: `Password must be at least ${MIN_PASSWORD} characters.` };
  if (password !== confirm) return { error: "The two passwords do not match." };
  const supabase = await supabaseServer();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: authMessage(error) };
  redirect("/");
}

export async function signOut() {
  const supabase = await supabaseServer();
  await supabase.auth.signOut();
  (await cookies()).delete(ACTIVE_ORG_COOKIE);
  redirect("/login");
}

// ---------------------------------------------------------------------------------------------
// Workspace and organization context
// ---------------------------------------------------------------------------------------------

export async function createWorkspace(_: FormState, form: FormData): Promise<FormState> {
  // Temporarily commented out — UI remains active in WorkspaceForm.
  void form;
  return { error: "Create workspace service is temporarily disabled." };
  /*
  const name = text(form, "name");
  const businessType = text(form, "business_type") as BusinessType;
  const location = text(form, "location");
  const timeZone = text(form, "time_zone") || "Asia/Kolkata";
  const fields = { name, business_type: businessType, location, time_zone: timeZone };

  if (name.length < 2 || name.length > 120) return { error: "Workspace name must be 2 to 120 characters.", fields };
  if (!Constants.public.Enums.business_type.includes(businessType)) return { error: "Choose a business type.", fields };
  if (location && (location.length < 2 || location.length > 200)) return { error: "Location must be 2 to 200 characters.", fields };

  if (!(await getUser())) redirect("/login?next=/onboarding/workspace");
  const supabase = await supabaseServer();
  const { data: orgId, error } = await supabase.rpc("create_workspace", {
    name,
    business_type: businessType,
    time_zone: timeZone,
    location: location || undefined,
  });
  if (error || !orgId) {
    return { error: error?.message === "unknown time zone: " + timeZone ? "Choose a time zone from the list." : "Could not create the workspace. Try again.", fields };
  }
  await setActiveOrgCookie(orgId);
  redirect(ROLE_HOME.owner);
  */
}

/* Temporarily commented out — service and UI disabled.
export async function setActiveOrganization(form: FormData) {
  const orgId = text(form, "organization_id");
  const { all } = await getMembershipChoice();
  const target = all.find((m) => m.organization.id === orgId);
  if (!target) redirect("/");
  await setActiveOrgCookie(target.organization.id);
  redirect(ROLE_HOME[target.role]);
}
*/

// ---------------------------------------------------------------------------------------------
// Invitations
// ---------------------------------------------------------------------------------------------

/* Temporarily commented out — service and UI disabled.
export async function acceptInvitation(_: FormState, form: FormData): Promise<FormState> {
  const token = text(form, "token");
  if (!token) return { error: "This invitation link is not valid." };
  if (!(await getUser())) redirect(`/login?next=${encodeURIComponent(`/invite/${token}`)}`);

  const supabase = await supabaseServer();
  const { data: orgId, error } = await supabase.rpc("accept_invitation", { token });
  if (error || !orgId) {
    // The database raises plain-language messages for each refusal (expired, used, wrong email…).
    const msg = error?.message ?? "";
    return { error: msg ? msg.charAt(0).toUpperCase() + msg.slice(1) + "." : "Could not accept the invitation." };
  }

  await setActiveOrgCookie(orgId);
  const { data: row } = await supabase
    .from("memberships")
    .select("role")
    .eq("organization_id", orgId)
    .eq("user_id", (await getUser())!.id)
    .single();
  const role = (row?.role ?? "sales") as Role;
  redirect(ROLES.includes(role) ? ROLE_HOME[role] : "/");
}
*/
