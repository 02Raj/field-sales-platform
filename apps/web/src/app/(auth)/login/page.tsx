// MVP-0 step 1: email + password for admins/managers. Executives sign in on mobile with phone OTP.
export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
      <form
        style={{
          width: 360,
          background: "var(--surface)",
          border: "1px solid var(--line)",
          borderRadius: "var(--radius)",
          padding: "var(--s-6)",
        }}
      >
        <h1 style={{ fontSize: "var(--fs-20)", margin: "0 0 var(--s-5)" }}>Sign in to Beatline</h1>
        {/* TODO(step 1): wire to features/auth/actions.ts -> supabase.auth.signInWithPassword */}
        <label>Email<input name="email" type="email" required /></label>
        <label>Password<input name="password" type="password" required /></label>
        <button type="submit">Sign in</button>
      </form>
    </main>
  );
}
