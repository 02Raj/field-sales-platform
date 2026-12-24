"use client";
import Link from "next/link";
import { useActionState } from "react";
import { Field, FormAlert, SubmitButton } from "@/components/form/controls";
import styles from "@/components/form/form.module.css";
import {
  // acceptInvitation,
  createWorkspace,
  requestPasswordReset,
  signIn,
  signUp,
  updatePassword,
  type FormState,
} from "../actions";

const withNext = (path: string, next?: string) => (next ? `${path}?next=${encodeURIComponent(next)}` : path);

export function LoginForm({ next, notice }: { next?: string; notice?: string }) {
  const [state, action] = useActionState<FormState, FormData>(signIn, {});
  return (
    <form action={action} className={styles.form} noValidate>
      <FormAlert error={state.error ?? notice} />
      <input type="hidden" name="next" value={next ?? ""} />
      <Field label="Email">
        <input className={styles.input} name="email" type="email" autoComplete="email" inputMode="email"
          required defaultValue={state.fields?.email} aria-invalid={Boolean(state.error)} />
      </Field>
      <Field label="Password">
        <input className={styles.input} name="password" type="password" autoComplete="current-password" required
          aria-invalid={Boolean(state.error)} />
      </Field>
      <SubmitButton pending="Signing in…">Sign in</SubmitButton>
      <div className={styles.links}>
        <Link href="/forgot-password">Forgot password?</Link>
        <Link href={withNext("/signup", next)}>Create an account</Link>
      </div>
    </form>
  );
}

export function SignupForm({ next }: { next?: string }) {
  const [state, action] = useActionState<FormState, FormData>(signUp, {});
  if (state.message) {
    return (
      <div className={styles.form}>
        <FormAlert message={state.message} />
        <p className={styles.hint}>
          No email after a few minutes? Check spam, or <Link href={withNext("/signup", next)}>try again</Link>.
        </p>
      </div>
    );
  }
  return (
    <form action={action} className={styles.form} noValidate>
      <FormAlert error={state.error} />
      <input type="hidden" name="next" value={next ?? ""} />
      <Field label="Full name">
        <input className={styles.input} name="full_name" autoComplete="name" required defaultValue={state.fields?.full_name} />
      </Field>
      <Field label="Work email">
        <input className={styles.input} name="email" type="email" autoComplete="email" inputMode="email" required
          defaultValue={state.fields?.email} />
      </Field>
      <Field label="Password" hint="At least 8 characters.">
        <input className={styles.input} name="password" type="password" autoComplete="new-password" minLength={8} required />
      </Field>
      <SubmitButton pending="Creating account…">Create account</SubmitButton>
      <div className={styles.links}>
        <span>Already have an account? <Link href={withNext("/login", next)}>Sign in</Link></span>
      </div>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action] = useActionState<FormState, FormData>(requestPasswordReset, {});
  if (state.message) return <FormAlert message={state.message} />;
  return (
    <form action={action} className={styles.form} noValidate>
      <FormAlert error={state.error} />
      <Field label="Email">
        <input className={styles.input} name="email" type="email" autoComplete="email" inputMode="email" required
          defaultValue={state.fields?.email} />
      </Field>
      <SubmitButton pending="Sending link…">Send reset link</SubmitButton>
      <div className={styles.links}>
        <Link href="/login">Back to sign in</Link>
      </div>
    </form>
  );
}

export function ResetPasswordForm() {
  const [state, action] = useActionState<FormState, FormData>(updatePassword, {});
  return (
    <form action={action} className={styles.form} noValidate>
      <FormAlert error={state.error} />
      <Field label="New password" hint="At least 8 characters.">
        <input className={styles.input} name="password" type="password" autoComplete="new-password" minLength={8} required />
      </Field>
      <Field label="Repeat new password">
        <input className={styles.input} name="confirm" type="password" autoComplete="new-password" minLength={8} required />
      </Field>
      <SubmitButton pending="Saving…">Save new password</SubmitButton>
    </form>
  );
}

export function WorkspaceForm({
  businessTypes,
  timeZones,
}: {
  businessTypes: { value: string; label: string }[];
  timeZones: string[];
}) {
  const [state, action] = useActionState<FormState, FormData>(createWorkspace, {});
  const f = state.fields ?? {};
  return (
    <form action={action} className={styles.form} noValidate>
      <FormAlert error={state.error} />
      <Field label="Business name">
        <input className={styles.input} name="name" required maxLength={120} autoComplete="organization"
          placeholder="Shree Balaji Distributors" defaultValue={f.name} />
      </Field>
      <Field label="Business type">
        <select className={styles.select} name="business_type" required defaultValue={f.business_type ?? "distributor"}>
          {businessTypes.map((b) => <option key={b.value} value={b.value}>{b.label}</option>)}
        </select>
      </Field>
      <Field label="Location" hint="City and state, for example Bhopal, Madhya Pradesh.">
        <input className={styles.input} name="location" maxLength={200} autoComplete="address-level2" defaultValue={f.location} />
      </Field>
      <Field label="Time zone" hint="Reports and day boundaries use this time zone.">
        <select className={styles.select} name="time_zone" defaultValue={f.time_zone ?? "Asia/Kolkata"}>
          {timeZones.map((tz) => <option key={tz} value={tz}>{tz}</option>)}
        </select>
      </Field>
      <SubmitButton pending="Creating workspace…">Create workspace</SubmitButton>
    </form>
  );
}

/* Temporarily commented out — acceptInvitation UI and service disabled.
export function AcceptInvitationForm({ token }: { token: string }) {
  const [state, action] = useActionState<FormState, FormData>(acceptInvitation, {});
  return (
    <form action={action} className={styles.form}>
      <FormAlert error={state.error} />
      <input type="hidden" name="token" value={token} />
      <SubmitButton pending="Joining…">Accept and join</SubmitButton>
    </form>
  );
}
*/
