import { useState } from "react";
import { Link, router } from "expo-router";
import { colors } from "@beatline/ui";
import { Brand, Button, ErrorText, Field, Lede, Screen, Title } from "@/components/ui";
import { supabase } from "@/lib/supabase";
import { useSession } from "@/features/auth/session";

export default function Login() {
  const { refresh } = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onSubmit = async () => {
    if (!email.trim() || !password) {
      setError("Enter email and password.");
      return;
    }
    setBusy(true);
    setError("");
    const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (err) {
      setError(err.message);
      return;
    }
    await refresh();
    router.replace("/");
  };

  return (
    <Screen
      footer={
        <>
          <Button label="Sign in" onPress={onSubmit} busy={busy} />
          <Link href="/(auth)/forgot" style={{ color: colors.brand, fontWeight: "600", textAlign: "center" }}>
            Forgot password
          </Link>
        </>
      }
    >
      <Brand />
      <Title>Sign in</Title>
      <Lede>Owner and salesperson use the same app. Your role opens the right screens.</Lede>
      <Field label="Email" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
      <Field label="Password" secureTextEntry value={password} onChangeText={setPassword} />
      <ErrorText>{error}</ErrorText>
      <Link href="/(auth)/signup" style={{ color: colors.brand, fontWeight: "600" }}>Create owner account</Link>
      <Link href="/(auth)/join" style={{ color: colors.brand, fontWeight: "600" }}>Join with invite code</Link>
    </Screen>
  );
}
