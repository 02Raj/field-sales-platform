import { useCallback, useState } from "react";
import { Share, Text } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { Button, Card, Empty, ErrorText, Field, Lede, Notice, Pill, Row, Screen, Title } from "@/components/ui";
import { useSession } from "@/features/auth/session";
import { supabase } from "@/lib/supabase";

type Member = { id: string; user_id: string; role: string; status: string; name: string };
type Invite = { id: string; email: string | null; invited_name: string | null; status: string };

export default function Team() {
  const { membership } = useSession();
  const [members, setMembers] = useState<Member[]>([]);
  const [invites, setInvites] = useState<Invite[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!membership) return;
    const { data } = await supabase
      .from("memberships")
      .select("id, user_id, role, status")
      .eq("organization_id", membership.organization_id);
    const rows = data ?? [];
    const ids = rows.map((m) => m.user_id as string);
    const { data: profiles } = ids.length
      ? await supabase.from("profiles").select("id, full_name, phone").in("id", ids)
      : { data: [] };
    setMembers(rows.map((m) => {
      const profile = (profiles ?? []).find((p) => p.id === m.user_id);
      return {
        id: m.id as string,
        user_id: m.user_id as string,
        role: m.role as string,
        status: m.status as string,
        name: profile?.full_name || profile?.phone || "Member",
      };
    }));
    const { data: pending } = await supabase
      .from("invitations")
      .select("id, email, invited_name, status")
      .eq("organization_id", membership.organization_id)
      .eq("status", "pending");
    setInvites((pending ?? []) as Invite[]);
  }, [membership]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const invite = async () => {
    if (!membership) return;
    if (!email.trim()) return setError("Enter the salesperson email.");
    setBusy(true);
    setError("");
    const { data, error: err } = await supabase.rpc("create_sales_invite", {
      org: membership.organization_id,
      invite_email: email.trim(),
      invite_phone: phone.trim() || null,
      invite_name: name.trim() || null,
    });
    setBusy(false);
    if (err) {
      setError(err.message);
      return;
    }
    setCode(String(data));
    setEmail("");
    setName("");
    setPhone("");
    await load();
  };

  const setStatus = async (id: string, status: "active" | "inactive") => {
    setError("");
    const { error: err } = await supabase.from("memberships").update({ status }).eq("id", id);
    if (err) setError(err.message);
    await load();
  };

  return (
    <Screen>
      <Title>Team</Title>
      <Lede>Add a salesperson. Share the invite code on WhatsApp. They set their own password.</Lede>
      <Field label="Name" value={name} onChangeText={setName} />
      <Field label="Email" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
      <Field label="Phone" keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
      <Button label="Create invite" onPress={invite} busy={busy} />
      {code ? (
        <Card>
          <Lede>Invite code</Lede>
          <Text style={{ fontSize: 28, fontWeight: "700", letterSpacing: 2 }}>{code}</Text>
          <Button label="Share code" kind="secondary" onPress={() => Share.share({ message: `Beatline invite code: ${code}` })} />
        </Card>
      ) : null}
      <ErrorText>{error}</ErrorText>
      {invites.length > 0 ? <Lede>Waiting to join</Lede> : null}
      {invites.map((i) => (
        <Row key={i.id} title={i.invited_name || i.email || "Invite"} subtitle={i.email ?? ""} right={<Pill label="Pending" tone="warn" />} />
      ))}
      <Lede>People</Lede>
      {members.length === 0 ? <Empty title="No members" body="Create an invite for your first salesperson." /> : members.map((m) => (
        <Card key={m.id}>
          <Row
            title={m.name}
            subtitle={m.role}
            right={<Pill label={m.status} tone={m.status === "active" ? "ok" : "mute"} />}
            onPress={m.role === "sales" ? () => router.push(`/(owner)/person/${m.user_id}`) : undefined}
          />
          {m.role === "sales" && m.status === "active" ? (
            <Button label="Deactivate" kind="danger" onPress={() => setStatus(m.id, "inactive")} />
          ) : null}
          {m.role === "sales" && m.status !== "active" ? (
            <Button label="Reactivate" kind="secondary" onPress={() => setStatus(m.id, "active")} />
          ) : null}
        </Card>
      ))}
      <Notice>A deactivated salesperson cannot sign in to this company.</Notice>
    </Screen>
  );
}
