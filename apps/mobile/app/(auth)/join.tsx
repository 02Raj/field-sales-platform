import { useState } from "react";
import { Link, router } from "expo-router";
import { colors } from "@beatline/ui";
import { Button, ErrorText, Field, Lede, Notice, Screen, Title } from "@/components/ui";
import { supabase } from "@/lib/supabase";
import { useSession } from "@/features/auth/session";

export default function Join() {
  const { refresh, session } = useSession();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const onSubmit = async () => {
    if (!code.trim()) return setError("Enter the invite code.");
    setBusy(true);
    setError("");
    setNotice("");
    try {
      if (!session) {
        if (!email.trim() || password.length < 8) throw new Error("Enter email and a password of at least 8 characters.");
        const { data, error: signErr } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { full_name: fullName.trim() } },
        });
        if (signErr) throw signErr;
        if (!data.session) {
          setNotice("Confirm your email, sign in, then enter the invite code again.");
          return;
        }
        if (data.user) {
          await supabase.from("profiles").update({ full_name: fullName.trim() }).eq("id", data.user.id);
        }
      }
      const { error: joinErr } = await supabase.rpc("accept_invitation", { token: code.trim().toUpperCase() });
      if (joinErr) throw joinErr;
      await refresh();
      router.replace("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not join");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen footer={<Button label="Join workspace" onPress={onSubmit} busy={busy} />}>
      <Title>Join as salesperson</Title>
      <Lede>Use the same email your owner entered, then type the invite code.</Lede>
      {!session && (
        <>
          <Field label="Your name" value={fullName} onChangeText={setFullName} />
          <Field label="Email" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
          <Field label="Password" secureTextEntry value={password} onChangeText={setPassword} />
        </>
      )}
      <Field label="Invite code" autoCapitalize="characters" value={code} onChangeText={setCode} />
      <ErrorText>{error}</ErrorText>
      <Notice>{notice}</Notice>
      <Link href="/(auth)/login" style={{ color: colors.brand, fontWeight: "600" }}>Back to sign in</Link>
    </Screen>
  );
}
