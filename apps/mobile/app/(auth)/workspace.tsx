import { useState } from "react";
import { router } from "expo-router";
import { Button, ErrorText, Field, Lede, Screen, Title } from "@/components/ui";
import { supabase } from "@/lib/supabase";
import { useSession } from "@/features/auth/session";

export default function Workspace() {
  const { refresh, signOut, session } = useSession();
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const create = async () => {
    if (name.trim().length < 2) return setError("Enter the company name.");
    setBusy(true);
    setError("");
    const { error: err } = await supabase.rpc("create_workspace", {
      name: name.trim(),
      business_type: "distributor",
      location: location.trim() || null,
    });
    setBusy(false);
    if (err) {
      setError(err.message);
      return;
    }
    await refresh();
    router.replace("/(owner)");
  };

  const join = async () => {
    setBusy(true);
    setError("");
    const { error: err } = await supabase.rpc("accept_invitation", { token: code.trim().toUpperCase() });
    setBusy(false);
    if (err) {
      setError(err.message);
      return;
    }
    await refresh();
    router.replace("/");
  };

  return (
    <Screen>
      <Title>Set up workspace</Title>
      <Lede>Signed in as {session?.user.email}.</Lede>
      <Field label="Company name" value={name} onChangeText={setName} />
      <Field label="City / area" value={location} onChangeText={setLocation} />
      <Button label="Create company" onPress={create} busy={busy} />
      <Lede>Or join a company with an invite code.</Lede>
      <Field label="Invite code" autoCapitalize="characters" value={code} onChangeText={setCode} />
      <Button label="Join with invite" kind="secondary" onPress={join} busy={busy} />
      <ErrorText>{error}</ErrorText>
      <Button label="Sign out" kind="secondary" onPress={() => signOut().then(() => router.replace("/(auth)/login"))} />
    </Screen>
  );
}
