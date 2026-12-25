import { useCallback, useMemo, useState } from "react";
import { router, useFocusEffect } from "expo-router";
import { Button, ChipRow, Choice, Empty, Lede, Pill, Row, Screen, StatStrip, Title } from "@/components/ui";
import { useSession } from "@/features/auth/session";
import { addDays, formatTime, pretty, todayKolkata } from "@/lib/dates";
import { supabase } from "@/lib/supabase";

type Person = {
  userId: string;
  name: string;
  planned: number;
  visited: number;
  missed: number;
  followUps: number;
  day: "Not started" | "On duty" | "Day ended";
  lastShop: string;
  lastAt: string | null;
};

export default function Activity() {
  const { membership } = useSession();
  const today = todayKolkata();
  const [from, setFrom] = useState(today);
  const [to, setTo] = useState(today);
  const [people, setPeople] = useState<Person[]>([]);
  const [followUps, setFollowUps] = useState<{ id: string; shop: string; person: string; at: string }[]>([]);

  const load = useCallback(async () => {
    if (!membership) return;
    const { data: members } = await supabase
      .from("memberships")
      .select("user_id")
      .eq("organization_id", membership.organization_id)
      .eq("role", "sales")
      .eq("status", "active");
    const ids = (members ?? []).map((m) => m.user_id as string);
    const { data: profiles } = ids.length
      ? await supabase.from("profiles").select("id, full_name").in("id", ids)
      : { data: [] };
    const nameOf = (id: string) => (profiles ?? []).find((p) => p.id === id)?.full_name || "Salesperson";

    const { data: plans } = await supabase
      .from("visit_plans")
      .select("salesperson_id, plan_date, visit_plan_items(shop_id)")
      .eq("organization_id", membership.organization_id)
      .gte("plan_date", from)
      .lte("plan_date", to);

    const { data: visits } = await supabase
      .from("visits")
      .select("id, salesperson_id, shop_id, status, outcome, checked_in_at_server, shops(name)")
      .eq("organization_id", membership.organization_id)
      .gte("checked_in_at_server", `${from}T00:00:00+05:30`)
      .lte("checked_in_at_server", `${to}T23:59:59+05:30`)
      .order("checked_in_at_server", { ascending: false });

    const { data: days } = await supabase
      .from("attendance_days")
      .select("user_id, work_date, started_at_server, ended_at_server")
      .eq("organization_id", membership.organization_id)
      .gte("work_date", from)
      .lte("work_date", to);

    const visitRows = visits ?? [];
    setFollowUps(
      visitRows
        .filter((v) => v.outcome === "follow_up_needed")
        .map((v) => ({
          id: v.id as string,
          shop: (v.shops as { name?: string } | null)?.name ?? "Shop",
          person: nameOf(v.salesperson_id as string),
          at: v.checked_in_at_server as string,
        })),
    );

    setPeople(ids.map((userId) => {
      const plannedItems: string[] = [];
      for (const plan of plans ?? []) {
        if (plan.salesperson_id !== userId) continue;
        for (const item of (plan.visit_plan_items ?? []) as { shop_id: string }[]) {
          plannedItems.push(`${plan.plan_date}:${item.shop_id}`);
        }
      }
      const mine = visitRows.filter((v) => v.salesperson_id === userId);
      const visitedKeys = new Set(mine.map((v) => {
        const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(v.checked_in_at_server as string));
        return `${day}:${v.shop_id}`;
      }));
      const att = (days ?? []).filter((d) => d.user_id === userId);
      const latest = att.sort((a, b) => String(b.work_date).localeCompare(String(a.work_date)))[0];
      const last = mine[0];
      return {
        userId,
        name: nameOf(userId),
        planned: plannedItems.length,
        visited: mine.filter((v) => v.status === "completed").length,
        missed: plannedItems.filter((k) => !visitedKeys.has(k)).length,
        followUps: mine.filter((v) => v.outcome === "follow_up_needed").length,
        day: (!latest ? "Not started" : latest.ended_at_server ? "Day ended" : "On duty") as Person["day"],
        lastShop: (last?.shops as { name?: string } | null)?.name ?? "No visit yet",
        lastAt: (last?.checked_in_at_server as string) ?? null,
      };
    }).sort((a, b) => b.missed - a.missed || a.name.localeCompare(b.name)));
  }, [membership, from, to]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const totals = useMemo(() => ({
    planned: people.reduce((n, p) => n + p.planned, 0),
    visited: people.reduce((n, p) => n + p.visited, 0),
    missed: people.reduce((n, p) => n + p.missed, 0),
    onDuty: people.filter((p) => p.day === "On duty").length,
  }), [people]);

  return (
    <Screen>
      <Title>Team activity</Title>
      <Lede>See who started the day, who visited shops, and who still has follow-ups.</Lede>
      <ChipRow>
        <Choice label="Today" selected={from === today && to === today} onPress={() => { setFrom(today); setTo(today); }} />
        <Choice label="Yesterday" selected={from === addDays(today, -1) && to === addDays(today, -1)} onPress={() => { const d = addDays(today, -1); setFrom(d); setTo(d); }} />
        <Choice label="Last 7 days" selected={from === addDays(today, -6) && to === today} onPress={() => { setFrom(addDays(today, -6)); setTo(today); }} />
      </ChipRow>
      <StatStrip items={[
        { label: "On duty", value: totals.onDuty },
        { label: "Visited", value: totals.visited },
        { label: "Missed", value: totals.missed },
      ]} />
      {people.length === 0 ? (
        <Empty title="No salesperson" body="Invite a salesperson from Team first." />
      ) : people.map((p) => (
        <Row
          key={p.userId}
          title={p.name}
          subtitle={`${p.day} · ${p.visited}/${p.planned} shops · last ${p.lastShop}${p.lastAt ? ` at ${formatTime(p.lastAt)}` : ""}`}
          right={<Pill label={p.missed ? `${p.missed} missed` : p.day} tone={p.missed ? "warn" : p.day === "On duty" ? "ok" : "mute"} />}
          onPress={() => router.push(`/(owner)/person/${p.userId}?date=${to}`)}
        />
      ))}
      {followUps.length > 0 ? <Lede>Follow-up needed</Lede> : null}
      {followUps.map((f) => (
        <Row
          key={f.id}
          title={f.shop}
          subtitle={`${f.person} · ${formatTime(f.at)}`}
          right={<Pill label="Follow-up" tone="warn" />}
          onPress={() => router.push(`/(owner)/visit/${f.id}`)}
        />
      ))}
      <Button label="Export report" kind="secondary" onPress={() => router.push("/(owner)/reports")} />
    </Screen>
  );
}
