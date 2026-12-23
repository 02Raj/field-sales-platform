"use client";
import { useFormStatus } from "react-dom";
import styles from "./form.module.css";

/** Primary submit button that shows a busy label and blocks double submits while the action runs. */
export function SubmitButton({ children, pending: pendingLabel }: { children: React.ReactNode; pending: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={styles.primary} disabled={pending} aria-busy={pending}>
      {pending ? pendingLabel : children}
    </button>
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      {children}
      {hint && <span className={styles.hint}>{hint}</span>}
    </label>
  );
}

export function FormAlert({ error, message }: { error?: string; message?: string }) {
  if (error) {
    return (
      <p role="alert" className={`${styles.alert} ${styles.alertError}`}>
        {error}
      </p>
    );
  }
  if (message) {
    return (
      <p role="status" className={`${styles.alert} ${styles.alertInfo}`}>
        {message}
      </p>
    );
  }
  return null;
}
