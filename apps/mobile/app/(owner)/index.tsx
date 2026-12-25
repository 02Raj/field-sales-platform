import { useCallback, useState } from "react";
import { router, useFocusEffect } from "expo-router";
import { Button, Empty, Lede, Pill, Row, Screen, StatStrip, Title } from "@/components/ui";
import { useSession } from "@/features/auth/session";
import { supabase } from "@/lib/supabase";
import { formatTime, pretty, resultTone, todayKolkata } from "@/lib/dates";

type PlanItem = { id: string; shop_id: string; shops: { name: string } | null };
type VisitRow = {
  id: string;
  status: string;
  current_result: string | null;
  shop_id: string;
  salesperson_id: string;
  outcome: string | null;
  checked_in_at_server: string;
  shops: { name: string } | null;
};

export default function OwnerHome() {
  const { membership } = useSession();
  const [planned, setPlanned] = useState(0);
  const [visited, setVisited] = useState(0);
  const [open, setOpen] = useState(0);
  const [onDuty, setOnDuty] = useState(0);
  const [missed, setMissed] = useState<{ shop: string; salesperson: string; userId: string }[]>([]);
  const [visits, setVisits] = useState<(VisitRow & { salesperson: string })[]>([]);
  const [followUps, setFollowUps] = useState(0);

  const load = useCallback(async () => {
    if (!membership) return;
    const day = todayKolkata();
    const { data: plans } = await supabase
      .from("visit_plans")
      .select("id, salesperson_id, visit_plan_items(id, shop_id, shops(name))")
      .eq("organization_id", membership.organization_id)
      .eq("plan_date", day);

    const { data: members } = await supabase
      .from("memberships")
      .select("user_id")
      .eq("organization_id", membership.organization_id);
    const ids = (members ?? []).map((m) => m.user_id as string);
    const { data: profiles } = ids.length
      ? await supabase.from("profiles").select("id, full_name").in("id", ids)
      : { data: [] };
    const nameOf = (id: string) => (profiles ?? []).find((p) => p.id === id)?.full_name || "Salesperson";

    const { data: days } = await supabase
      .from("attendance_days")
      .select("user_id, ended_at_server")
      .eq("organization_id", membership.organization_id)
      .eq("work_date", day);
    setOnDuty((days ?? []).filter((d) => !d.ended_at_server).length);

    const start = `${day}T00:00:00+05:30`;
    const { data } = await supabase
      .from("visits")
      .select("id, status, current_result, shop_id, salesperson_id, outcome, checked_in_at_server, shops(name)")
      .eq("organization_id", membership.organization_id)
      .gte("checked_in_at_server", start)
      .order("checked_in_at_server", { ascending: false });
    const rows = (data ?? []) as unknown as VisitRow[];
    setVisits(rows.map((v) => ({ ...v, salesperson: nameOf(v.salesperson_id) })));
    setVisited(rows.filter((v) => v.status === "completed").length);
    setOpen(rows.filter((v) => v.status === "in_progress").length);
    setFollowUps(rows.filter((v) => v.outcome === "follow_up_needed").length);

    const items: { shopId: string; shop: string; salesperson: string; userId: string }[] = [];
    for (const plan of plans ?? []) {
      const planItems = (plan.visit_plan_items ?? []) as unknown as PlanItem[];
      for (const item of planItems) {
        items.push({
          shopId: item.shop_id,
          shop: item.shops?.name ?? "Shop",
          salesperson: nameOf(plan.salesperson_id as string),
          userId: plan.salesperson_id as string,
        });
      }
    }
    setPlanned(items.length);
    const visitedKeys = new Set(rows.map((v) => `${v.salesperson_id}:${v.shop_id}`));
    setMissed(items.filter((i) => !visitedKeys.has(`${i.userId}:${i.shopId}`)));
  }, [membership]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  return (
    <Screen>
      <Lede>{membership?.org_name}</Lede>
      <Title>Today</Title>
      <StatStrip
        items={[
          { label: "Planned", value: planned },
          { label: "Visited", value: visited },
          { label: "Open", value: open },
          { label: "Pending", value: missed.length },
        ]}
      />
      <Lede>{onDuty} salesperson(s) on duty</Lede>
      <Button label="Assign today’s shops" onPress={() => router.push("/(owner)/plan-new")} />
      <Button label="Team activity" kind="secondary" onPress={() => router.push("/(owner)/activity")} />
      <Button label="Last seen" kind="secondary" onPress={() => router.push("/(owner)/live")} />
      <Button label="Orders" kind="secondary" onPress={() => router.push("/(owner)/orders")} />
      <Button label="Targets" kind="secondary" onPress={() => router.push("/(owner)/targets")} />
      {followUps > 0 ? <Lede>{followUps} visit(s) need follow-up</Lede> : null}
      {visits.map((v) => (
        <Row
          key={v.id}
          title={v.shops?.name ?? "Shop"}
          subtitle={`${v.salesperson} · ${formatTime(v.checked_in_at_server)}${v.outcome ? ` · ${pretty(v.outcome)}` : ""}`}
          right={<Pill label={pretty(v.current_result) === "—" ? (v.status === "in_progress" ? "In visit" : "Pending") : pretty(v.current_result)} tone={resultTone(v.current_result, v.status)} />}
          onPress={() => router.push(`/(owner)/visit/${v.id}`)}
        />
      ))}
      {missed.length > 0 ? <Lede>Not visited yet</Lede> : null}
      {missed.map((m) => (
        <Row
          key={`${m.userId}-${m.shop}`}
          title={m.shop}
          subtitle={m.salesperson}
          right={<Pill label="Pending" tone="mute" />}
          onPress={() => router.push(`/(owner)/person/${m.userId}`)}
        />
      ))}
      {visits.length === 0 && missed.length === 0 ? (
        <Empty title="Nothing planned yet" body="Add shops, invite a salesperson, then assign today’s visits." />
      ) : null}
    </Screen>
  );
}
