import { useState } from "react";
import { Link } from "expo-router";
import { colors } from "@beatline/ui";
import { Button, ErrorText, Field, Lede, Notice, Screen, Title } from "@/components/ui";
import { supabase } from "@/lib/supabase";

export default function Forgot() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const onSubmit = async () => {
    if (!email.trim()) return setError("Enter your email.");
    setBusy(true);
    setError("");
    const { error: err } = await supabase.auth.resetPasswordForEmail(email.trim());
    setBusy(false);
    if (err) setError(err.message);
    else setNotice("If that email is registered, a reset link is on the way.");
  };

  return (
    <Screen footer={<Button label="Send reset link" onPress={onSubmit} busy={busy} />}>
      <Title>Reset password</Title>
      <Lede>We will email a link to set a new password.</Lede>
      <Field label="Email" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
      <ErrorText>{error}</ErrorText>
      <Notice>{notice}</Notice>
      <Link href="/(auth)/login" style={{ color: colors.brand, fontWeight: "600" }}>Back to sign in</Link>
    </Screen>
  );
}
