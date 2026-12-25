import { useCallback, useState } from "react";
import { router, useFocusEffect } from "expo-router";
import { Button, Empty, ErrorText, Lede, Pill, Row, Screen, StatStrip, Title } from "@/components/ui";
import { useSession } from "@/features/auth/session";
import { enqueue, pendingRows, syncNow } from "@/features/sync/engine";
import { formatDuration, formatTime, pretty, todayKolkata } from "@/lib/dates";
import { cacheGet, kvGet, kvSet } from "@/lib/local";
import { getFix } from "@/lib/location";
import { supabase } from "@/lib/supabase";

type VisitRow = {
  id: string;
  status: string;
  outcome: string | null;
  duration_seconds: number | null;
  checked_in_at_server: string;
  shop_id: string;
  shops: { name: string } | null;
};

type Stop = { shopId: string; name: string; visitStatus: string | null };

export default function Summary() {
  const { membership, session, signOut } = useSession();
  const [rows, setRows] = useState<VisitRow[]>([]);
  const [missed, setMissed] = useState<Stop[]>([]);
  const [planned, setPlanned] = useState(0);
  const [ended, setEnded] = useState(false);
  const [monthOrders, setMonthOrders] = useState(0);
  const [monthTarget, setMonthTarget] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!membership || !session) return;
    const day = todayKolkata();
    const localEnded = (await kvGet(`day:${day}`)) === "ended";
    const { data: att } = await supabase
      .from("attendance_days")
      .select("ended_at_server")
      .eq("organization_id", membership.organization_id)
      .eq("user_id", session.user.id)
      .eq("work_date", day)
      .maybeSingle();
    setEnded(Boolean(att?.ended_at_server) || localEnded);

    const { data: plan } = await supabase
      .from("visit_plans")
      .select("visit_plan_items(shop_id, shops(name))")
      .eq("organization_id", membership.organization_id)
      .eq("salesperson_id", session.user.id)
      .eq("plan_date", day)
      .maybeSingle();
    const planItems = ((plan?.visit_plan_items as unknown[]) ?? []) as { shop_id: string; shops: { name: string } | null }[];
    const cached = (await cacheGet<Stop[]>(`stops:${day}`)) ?? [];
    const plannedStops = planItems.length
      ? planItems.map((i) => ({ shopId: i.shop_id, name: i.shops?.name ?? "Shop", visitStatus: null }))
      : cached;
    setPlanned(plannedStops.length);

    const { data } = await supabase
      .from("visits")
      .select("id, status, outcome, duration_seconds, checked_in_at_server, shop_id, shops(name)")
      .eq("organization_id", membership.organization_id)
      .eq("salesperson_id", session.user.id)
      .gte("checked_in_at_server", `${day}T00:00:00+05:30`)
      .order("checked_in_at_server");
    const visits = (data ?? []) as unknown as VisitRow[];
    const pending = await pendingRows();
    const localDone = pending.filter((r) => r.type === "check_out").map((r) => String(r.payload.shopId));
    setRows(visits);
    const visited = new Set([...visits.map((v) => v.shop_id), ...localDone]);
    setMissed(plannedStops.filter((s) => !visited.has(s.shopId)));

    const month = `${day.slice(0, 7)}-01`;
    const { data: monthRows } = await supabase
      .from("orders")
      .select("grand_total, status")
      .eq("organization_id", membership.organization_id)
      .eq("salesperson_id", session.user.id)
      .gte("submitted_at", `${month}T00:00:00+05:30`)
      .neq("status", "cancelled");
    setMonthOrders((monthRows ?? []).reduce((n, o) => n + Number(o.grand_total), 0));
    const { data: target } = await supabase
      .from("targets")
      .select("amount")
      .eq("organization_id", membership.organization_id)
      .eq("user_id", session.user.id)
      .eq("month", month)
      .maybeSingle();
    setMonthTarget(target?.amount != null ? Number(target.amount) : null);
  }, [membership, session]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const endDay = async () => {
    if (!membership) return;
    setBusy(true);
    setError("");
    try {
      const here = await getFix();
      if (here.isMock) throw new Error("Mock location is on. Turn it off to end the day.");
      await enqueue("end_day", {
        orgId: membership.organization_id,
        workDate: todayKolkata(),
        deviceAt: here.recordedAt,
        lat: here.lat,
        lng: here.lng,
        accuracyM: here.accuracyM,
      });
      const result = await syncNow();
      if (result.failed) throw new Error("Could not end day yet. Finish any open visit and sync.");
      await kvSet(`day:${todayKolkata()}`, "ended");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not end day");
    } finally {
      setBusy(false);
    }
  };

  const done = rows.filter((r) => r.status === "completed").length;

  return (
    <Screen footer={ended ? undefined : <Button label="End day" onPress={endDay} busy={busy} />}>
      <Title>Day summary</Title>
      {ended ? <Pill label="Day ended" tone="mute" /> : <Lede>End the day after the last shop.</Lede>}
      <StatStrip items={[
        { label: "Planned", value: planned },
        { label: "Done", value: done },
        { label: "Missed", value: missed.length },
      ]} />
      <Lede>
        {monthTarget != null
          ? `This month orders Rs ${monthOrders.toFixed(0)} of target Rs ${monthTarget.toFixed(0)}`
          : `This month orders Rs ${monthOrders.toFixed(0)}`}
      </Lede>
      {rows.length === 0 ? <Empty title="No visits yet" body="Check in at a shop to see it here." /> : rows.map((r) => (
        <Row
          key={r.id}
          title={r.shops?.name ?? "Shop"}
          subtitle={`${formatTime(r.checked_in_at_server)} · ${formatDuration(r.duration_seconds)}`}
          right={<Pill label={r.outcome ? pretty(r.outcome) : r.status === "in_progress" ? "In visit" : r.status} tone={r.status === "completed" ? "ok" : "info"} />}
        />
      ))}
      {missed.length > 0 ? <Lede>Not visited</Lede> : null}
      {missed.map((s) => (
        <Row key={s.shopId} title={s.name} right={<Pill label="Missed" tone="mute" />} />
      ))}
      <ErrorText>{error}</ErrorText>
      <Button label="Sign out" kind="secondary" onPress={() => signOut().then(() => router.replace("/(auth)/login"))} />
    </Screen>
  );
}
