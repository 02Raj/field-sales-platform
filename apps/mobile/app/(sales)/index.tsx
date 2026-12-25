import { useCallback, useState } from "react";
import { Linking } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { distanceM } from "@beatline/geo";
import { Button, Empty, ErrorText, Lede, Pill, Row, Screen, StatStrip, Title } from "@/components/ui";
import { useSession } from "@/features/auth/session";
import { enqueue, newId, pendingRows, syncNow, syncSummary } from "@/features/sync/engine";
import { todayKolkata, metres } from "@/lib/dates";
import { cacheGet, cacheSet, kvGet, kvSet } from "@/lib/local";
import { getFix, type Fix } from "@/lib/location";
import { supabase } from "@/lib/supabase";

type Stop = {
  itemId: string;
  shopId: string;
  name: string;
  lat: number | null;
  lng: number | null;
  address: string | null;
  radiusM: number;
  visitStatus: string | null;
};

export default function SalesToday() {
  const { membership, session } = useSession();
  const [started, setStarted] = useState(false);
  const [ended, setEnded] = useState(false);
  const [stops, setStops] = useState<Stop[]>([]);
  const [fix, setFix] = useState<Fix | null>(null);
  const [syncText, setSyncText] = useState("Synced");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!membership || !session) return;
    const day = todayKolkata();
    const cacheKey = `plan:${membership.organization_id}:${session.user.id}:${day}`;
    const localDay = await kvGet(`day:${day}`);
    const localStarted = localDay === "started" || localDay === "ended";
    const localEnded = localDay === "ended";

    const { data: att } = await supabase
      .from("attendance_days")
      .select("id, ended_at_server")
      .eq("organization_id", membership.organization_id)
      .eq("user_id", session.user.id)
      .eq("work_date", day)
      .maybeSingle();
    setStarted(Boolean(att) || localStarted);
    setEnded(Boolean(att?.ended_at_server) || localEnded);

    const { data: plan } = await supabase
      .from("visit_plans")
      .select("id, visit_plan_items(id, shop_id, sequence, shops(name, lat, lng, address, radius_m))")
      .eq("organization_id", membership.organization_id)
      .eq("salesperson_id", session.user.id)
      .eq("plan_date", day)
      .maybeSingle();

    const { data: visits } = await supabase
      .from("visits")
      .select("shop_id, status")
      .eq("organization_id", membership.organization_id)
      .eq("salesperson_id", session.user.id)
      .gte("checked_in_at_server", `${day}T00:00:00+05:30`);

    const pending = await pendingRows();
    const pendingIn = pending.filter((r) => r.type === "check_in");
    const pendingOut = pending.filter((r) => r.type === "check_out");

    type Item = {
      id: string; shop_id: string; sequence: number;
      shops: { name: string; lat: number | null; lng: number | null; address: string | null; radius_m: number } | null;
    };
    let items = ((plan?.visit_plan_items as unknown[]) ?? []) as Item[];
    if (items.length > 0) {
      await cacheSet(cacheKey, items);
      for (const it of items) {
        if (it.shops) await cacheSet(`shop:${it.shop_id}`, it.shops);
      }
    } else {
      items = (await cacheGet<Item[]>(cacheKey)) ?? [];
    }
    items.sort((a, b) => a.sequence - b.sequence);

    const nextStops = items.map((it) => {
      const server = visits?.find((v) => v.shop_id === it.shop_id)?.status ?? null;
      const localDone = pendingOut.some((r) => r.payload.shopId === it.shop_id);
      const localOpen = pendingIn.some((r) => r.payload.shopId === it.shop_id) && !localDone;
      const visitStatus = localDone ? "completed" : server === "completed" ? "completed" : server ?? (localOpen ? "in_progress" : null);
      return {
        itemId: it.id,
        shopId: it.shop_id,
        name: it.shops?.name ?? "Shop",
        lat: it.shops?.lat ?? null,
        lng: it.shops?.lng ?? null,
        address: it.shops?.address ?? null,
        radiusM: it.shops?.radius_m ?? 100,
        visitStatus,
      };
    });
    setStops(nextStops);
    await cacheSet(`stops:${day}`, nextStops);

    try { setFix(await getFix()); } catch { /* distance stays blank */ }
    await syncNow();
    const s = await syncSummary();
    setSyncText(s.failed ? `Failed: ${s.lastError}` : s.pending ? `${s.pending} pending` : "Synced");
  }, [membership, session]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const startDay = async () => {
    if (!membership) return;
    setBusy(true);
    setError("");
    try {
      const here = await getFix();
      if (here.isMock) throw new Error("Mock location is on. Turn it off to start the day.");
      await enqueue("start_day", {
        orgId: membership.organization_id,
        workDate: todayKolkata(),
        deviceAt: here.recordedAt,
        lat: here.lat,
        lng: here.lng,
        accuracyM: here.accuracyM,
      }, newId());
      await kvSet(`day:${todayKolkata()}`, "started");
      await syncNow();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start day");
    } finally {
      setBusy(false);
    }
  };

  const done = stops.filter((s) => s.visitStatus === "completed").length;
  const open = stops.filter((s) => s.visitStatus === "in_progress").length;
  const openShop = stops.find((s) => s.visitStatus === "in_progress");

  return (
    <Screen
      footer={!started ? <Button label="Start day" onPress={startDay} busy={busy} /> : undefined}
    >
      <Lede>{membership?.org_name}</Lede>
      <Title>Today’s visits</Title>
      <Pill label={syncText} tone={syncText === "Synced" ? "ok" : syncText.startsWith("Failed") ? "bad" : "mute"} />
      {started ? <Pill label={ended ? "Day ended" : "Day started"} tone={ended ? "mute" : "brand"} /> : (
        <Lede>Start the day before you check in at a shop.</Lede>
      )}
      <StatStrip items={[
        { label: "Shops", value: stops.length },
        { label: "Done", value: done },
        { label: "Open", value: open },
      ]} />
      {syncText !== "Synced" ? <Button label="Retry sync" kind="secondary" onPress={() => load()} /> : null}
      <ErrorText>{error}</ErrorText>
      {stops.length === 0 ? (
        <Empty title="No shops assigned" body="Your owner has not assigned shops for today." />
      ) : stops.map((s) => {
        const dist = fix && s.lat != null && s.lng != null ? distanceM(fix, { lat: s.lat, lng: s.lng }) : null;
        const label = s.visitStatus === "completed" ? "Done" : s.visitStatus === "in_progress" ? "In visit" : "Pending";
        return (
          <Row
            key={s.itemId}
            title={s.name}
            subtitle={`${s.address ?? "No address"} · ${s.lat == null ? "No GPS" : metres(dist)}`}
            right={<Pill label={label} tone={label === "Done" ? "ok" : label === "In visit" ? "info" : "mute"} />}
            onPress={() => {
              if (!started || ended) {
                setError(ended ? "The day is already ended." : "Start the day first.");
                return;
              }
              if (openShop && openShop.shopId !== s.shopId) {
                setError(`Finish the visit at ${openShop.name} first.`);
                return;
              }
              router.push(`/(sales)/visit/${s.shopId}?item=${s.itemId}`);
            }}
          />
        );
      })}
      {stops.some((s) => s.lat != null) ? (
        <Button
          label="Open next shop in Maps"
          kind="secondary"
          onPress={() => {
            const next = stops.find((s) => s.visitStatus !== "completed" && s.lat != null && s.lng != null);
            if (next) Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${next.lat},${next.lng}`);
          }}
        />
      ) : null}
    </Screen>
  );
}
