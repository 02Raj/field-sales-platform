import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { Button, ChipRow, Choice, ErrorText, Lede, Screen, Title } from "@/components/ui";
import { useSession } from "@/features/auth/session";
import { supabase } from "@/lib/supabase";
import { addDays, todayKolkata } from "@/lib/dates";

export default function Reports() {
  const { membership } = useSession();
  const today = todayKolkata();
  const [from, setFrom] = useState(today);
  const [to, setTo] = useState(today);
  const [salesperson, setSalesperson] = useState("");
  const [people, setPeople] = useState<{ id: string; name: string }[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const loadPeople = useCallback(async () => {
    if (!membership) return;
    const { data: members } = await supabase
      .from("memberships")
      .select("user_id")
      .eq("organization_id", membership.organization_id)
      .eq("role", "sales");
    const ids = (members ?? []).map((m) => m.user_id as string);
    const { data: profiles } = ids.length
      ? await supabase.from("profiles").select("id, full_name").in("id", ids)
      : { data: [] };
    setPeople(ids.map((id) => ({
      id,
      name: (profiles ?? []).find((p) => p.id === id)?.full_name || "Salesperson",
    })));
  }, [membership]);

  useFocusEffect(useCallback(() => { loadPeople(); }, [loadPeople]));

  const exportCsv = async () => {
    if (!membership) return;
    setBusy(true);
    setError("");
    let query = supabase
      .from("visits")
      .select("shop_id, checked_in_at_server, checked_out_at_server, duration_seconds, check_in_distance_m, outcome, notes, current_result, status, shops(name), salesperson_id")
      .eq("organization_id", membership.organization_id)
      .gte("checked_in_at_server", `${from}T00:00:00+05:30`)
      .lte("checked_in_at_server", `${to}T23:59:59+05:30`)
      .order("checked_in_at_server");
    if (salesperson) query = query.eq("salesperson_id", salesperson);
    const { data, error: err } = await query;
    if (err) {
      setBusy(false);
      setError(err.message);
      return;
    }
    const ids = [...new Set((data ?? []).map((v) => v.salesperson_id as string))];
    const { data: profiles } = ids.length
      ? await supabase.from("profiles").select("id, full_name").in("id", ids)
      : { data: [] };
    const header = "shop,salesperson,check_in,check_out,duration_s,distance_m,outcome,notes,result,status";
    const lines = (data ?? []).map((v) => {
      const shop = (v.shops as { name?: string } | null)?.name ?? "";
      const person = (profiles ?? []).find((p) => p.id === v.salesperson_id)?.full_name ?? "";
      return [shop, person, v.checked_in_at_server, v.checked_out_at_server, v.duration_seconds, v.check_in_distance_m, v.outcome, v.notes, v.current_result, v.status]
        .map((x) => `"${String(x ?? "").replaceAll('"', '""')}"`)
        .join(",");
    });

    let planQuery = supabase
      .from("visit_plans")
      .select("plan_date, salesperson_id, visit_plan_items(shop_id, shops(name))")
      .eq("organization_id", membership.organization_id)
      .gte("plan_date", from)
      .lte("plan_date", to);
    if (salesperson) planQuery = planQuery.eq("salesperson_id", salesperson);
    const { data: plans } = await planQuery;
    const visited = new Set((data ?? []).map((v) => {
      const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(v.checked_in_at_server as string));
      return `${v.salesperson_id}:${day}:${v.shop_id}`;
    }));

    const missedHeader = "missed_shop,salesperson,plan_date";
    const missedLines: string[] = [];
    const planPeople = [...new Set((plans ?? []).map((p) => p.salesperson_id as string))];
    const { data: planProfiles } = planPeople.length
      ? await supabase.from("profiles").select("id, full_name").in("id", planPeople)
      : { data: [] };
    for (const plan of plans ?? []) {
      const person = (planProfiles ?? []).find((p) => p.id === plan.salesperson_id)?.full_name ?? "";
      for (const item of (plan.visit_plan_items ?? []) as { shop_id: string; shops: { name?: string } | null }[]) {
        if (!visited.has(`${plan.salesperson_id}:${plan.plan_date}:${item.shop_id}`)) {
          missedLines.push([item.shops?.name ?? "", person, plan.plan_date].map((x) => `"${String(x).replaceAll('"', '""')}"`).join(","));
        }
      }
    }

    const path = `${FileSystem.cacheDirectory}visit-report-${from}-${to}.csv`;
    await FileSystem.writeAsStringAsync(path, [header, ...lines, "", missedHeader, ...missedLines].join("\n"));
    setBusy(false);
    if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(path);
  };

  return (
    <Screen footer={<Button label="Export CSV" onPress={exportCsv} busy={busy} />}>
      <Title>Daily report</Title>
      <Lede>Share visits and missed shops. Open the file in Excel.</Lede>
      <ChipRow>
        <Choice label="Today" selected={from === today && to === today} onPress={() => { setFrom(today); setTo(today); }} />
        <Choice label="Yesterday" selected={from === addDays(today, -1) && to === addDays(today, -1)} onPress={() => { const d = addDays(today, -1); setFrom(d); setTo(d); }} />
        <Choice label="Last 7 days" selected={from === addDays(today, -6) && to === today} onPress={() => { setFrom(addDays(today, -6)); setTo(today); }} />
      </ChipRow>
      <Lede>Salesperson</Lede>
      <ChipRow>
        <Choice label="All" selected={!salesperson} onPress={() => setSalesperson("")} />
        {people.map((p) => (
          <Choice key={p.id} label={p.name} selected={salesperson === p.id} onPress={() => setSalesperson(p.id)} />
        ))}
      </ChipRow>
      <ErrorText>{error}</ErrorText>
    </Screen>
  );
}
