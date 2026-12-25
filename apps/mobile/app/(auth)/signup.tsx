import { useState } from "react";
import { Link, router } from "expo-router";
import { colors } from "@beatline/ui";
import { Brand, Button, ErrorText, Field, Lede, Notice, Screen, Title } from "@/components/ui";
import { supabase } from "@/lib/supabase";
import { useSession } from "@/features/auth/session";

export default function Signup() {
  const { refresh } = useSession();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const onSubmit = async () => {
    if (fullName.trim().length < 2) return setError("Enter your name.");
    if (!email.trim()) return setError("Enter your email.");
    if (password.length < 8) return setError("Password must be at least 8 characters.");
    setBusy(true);
    setError("");
    const { data, error: err } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { full_name: fullName.trim() } },
    });
    setBusy(false);
    if (err) {
      setError(err.message);
      return;
    }
    if (!data.session) {
      setNotice("Check your email to confirm the account, then sign in.");
      return;
    }
    await supabase.from("profiles").update({ full_name: fullName.trim() }).eq("id", data.user!.id);
    await refresh();
    router.replace("/(auth)/workspace");
  };

  return (
    <Screen footer={<Button label="Create account" onPress={onSubmit} busy={busy} />}>
      <Brand />
      <Title>Create owner account</Title>
      <Lede>Next you will name the company workspace.</Lede>
      <Field label="Your name" value={fullName} onChangeText={setFullName} />
      <Field label="Email" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
      <Field label="Password" secureTextEntry value={password} onChangeText={setPassword} hint="At least 8 characters" />
      <ErrorText>{error}</ErrorText>
      <Notice>{notice}</Notice>
      <Link href="/(auth)/login" style={{ color: colors.brand, fontWeight: "600" }}>Already have an account</Link>
    </Screen>
  );
}
