import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import { Button, Empty, ErrorText, Field, Lede, Pill, Row, Screen, Title } from "@/components/ui";
import { useSession } from "@/features/auth/session";
import { todayKolkata } from "@/lib/dates";
import { supabase } from "@/lib/supabase";

type RowT = { userId: string; name: string; target: string; progress: number };

export default function Targets() {
  const { membership } = useSession();
  const [rows, setRows] = useState<RowT[]>([]);
  const [error, setError] = useState("");
  const month = `${todayKolkata().slice(0, 7)}-01`;

  const load = useCallback(async () => {
    if (!membership) return;
    const { data: members } = await supabase
      .from("memberships")
      .select("user_id")
      .eq("organization_id", membership.organization_id)
      .eq("role", "sales")
      .eq("status", "active");
    const ids = (members ?? []).map((m) => m.user_id as string);
    const { data: profiles } = ids.length ? await supabase.from("profiles").select("id, full_name").in("id", ids) : { data: [] };
    const { data: targets } = await supabase
      .from("targets")
      .select("user_id, amount")
      .eq("organization_id", membership.organization_id)
      .eq("month", month);
    const start = `${month}T00:00:00+05:30`;
    const { data: orders } = await supabase
      .from("orders")
      .select("salesperson_id, grand_total, status")
      .eq("organization_id", membership.organization_id)
      .gte("submitted_at", start)
      .neq("status", "cancelled");
    setRows(ids.map((userId) => ({
      userId,
      name: (profiles ?? []).find((p) => p.id === userId)?.full_name || "Salesperson",
      target: String((targets ?? []).find((t) => t.user_id === userId)?.amount ?? ""),
      progress: (orders ?? []).filter((o) => o.salesperson_id === userId).reduce((n, o) => n + Number(o.grand_total), 0),
    })));
  }, [membership, month]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const saveAll = async () => {
    if (!membership) return;
    setError("");
    const createdBy = (await supabase.auth.getUser()).data.user?.id;
    for (const row of rows) {
      const { error: err } = await supabase.from("targets").upsert({
        organization_id: membership.organization_id,
        user_id: row.userId,
        month,
        amount: Number(row.target) || 0,
        created_by: createdBy,
      }, { onConflict: "organization_id,user_id,month" });
      if (err) {
        setError(err.message);
        return;
      }
    }
    await load();
  };

  const totalTarget = rows.reduce((n, r) => n + (Number(r.target) || 0), 0);
  const totalProgress = rows.reduce((n, r) => n + r.progress, 0);

  return (
    <Screen>
      <Title>Monthly targets</Title>
      <Lede>{`This month · team Rs ${totalProgress.toFixed(0)} of Rs ${totalTarget.toFixed(0)}`}</Lede>
      <ErrorText>{error}</ErrorText>
      {rows.length === 0 ? <Empty title="No salesperson" body="Invite a salesperson first." /> : rows.map((r) => (
        <Row
          key={r.userId}
          title={r.name}
          subtitle={`Orders Rs ${r.progress.toFixed(0)}`}
          right={<Pill label={r.target ? `${Math.round((r.progress / Number(r.target)) * 100)} pct` : "No target"} tone="brand" />}
        />
      ))}
      {rows.map((r) => (
        <Field
          key={`f-${r.userId}`}
          label={`${r.name} target Rs`}
          keyboardType="decimal-pad"
          value={r.target}
          onChangeText={(v) => setRows((cur) => cur.map((x) => x.userId === r.userId ? { ...x, target: v } : x))}
        />
      ))}
      {rows.length > 0 ? <Button label="Save targets" onPress={saveAll} /> : null}
    </Screen>
  );
}
