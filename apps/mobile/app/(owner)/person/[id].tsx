import { useCallback, useState } from "react";
import { Linking } from "react-native";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { Button, ChipRow, Choice, Empty, Lede, Pill, Row, Screen, StatStrip, Title } from "@/components/ui";
import { useSession } from "@/features/auth/session";
import { addDays, formatDuration, formatTime, pretty, resultTone, todayKolkata } from "@/lib/dates";
import { supabase } from "@/lib/supabase";

type Stop = { shopId: string; name: string; status: "Visited" | "In visit" | "Missed"; visitId?: string };
type Visit = {
  id: string;
  status: string;
  outcome: string | null;
  current_result: string | null;
  duration_seconds: number | null;
  checked_in_at_server: string;
  checked_out_at_server: string | null;
  shops: { name: string } | null;
};
type Point = { key: string; title: string; at: string; lat: number | null; lng: number | null };

export default function PersonActivity() {
  const { id, date } = useLocalSearchParams<{ id: string; date?: string }>();
  const { membership } = useSession();
  const today = todayKolkata();
  const [day, setDay] = useState(date || today);
  const [name, setName] = useState("Salesperson");
  const [attendance, setAttendance] = useState("Not started");
  const [startAt, setStartAt] = useState<string | null>(null);
  const [endAt, setEndAt] = useState<string | null>(null);
  const [startLat, setStartLat] = useState<number | null>(null);
  const [startLng, setStartLng] = useState<number | null>(null);
  const [stops, setStops] = useState<Stop[]>([]);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [route, setRoute] = useState<Point[]>([]);

  const load = useCallback(async () => {
    if (!membership || !id) return;
    const { data: profile } = await supabase.from("profiles").select("full_name").eq("id", id).maybeSingle();
    setName(profile?.full_name || "Salesperson");

    const { data: att } = await supabase
      .from("attendance_days")
      .select("started_at_server, ended_at_server, start_lat, start_lng, end_lat, end_lng")
      .eq("organization_id", membership.organization_id)
      .eq("user_id", id)
      .eq("work_date", day)
      .maybeSingle();
    setAttendance(!att ? "Not started" : att.ended_at_server ? "Day ended" : "On duty");
    setStartAt(att?.started_at_server ?? null);
    setEndAt(att?.ended_at_server ?? null);
    setStartLat(att?.start_lat ?? null);
    setStartLng(att?.start_lng ?? null);

    const { data: plan } = await supabase
      .from("visit_plans")
      .select("visit_plan_items(shop_id, shops(name))")
      .eq("organization_id", membership.organization_id)
      .eq("salesperson_id", id)
      .eq("plan_date", day)
      .maybeSingle();

    const { data } = await supabase
      .from("visits")
      .select("id, status, outcome, current_result, duration_seconds, checked_in_at_server, checked_out_at_server, shop_id, shops(name)")
      .eq("organization_id", membership.organization_id)
      .eq("salesperson_id", id)
      .gte("checked_in_at_server", `${day}T00:00:00+05:30`)
      .lte("checked_in_at_server", `${day}T23:59:59+05:30`)
      .order("checked_in_at_server");
    const rows = (data ?? []) as unknown as (Visit & { shop_id: string })[];
    setVisits(rows);

    const items = ((plan?.visit_plan_items as unknown[]) ?? []) as { shop_id: string; shops: { name: string } | null }[];
    setStops(items.map((item) => {
      const visit = rows.find((v) => v.shop_id === item.shop_id);
      return {
        shopId: item.shop_id,
        name: item.shops?.name ?? "Shop",
        status: visit?.status === "completed" ? "Visited" : visit ? "In visit" : "Missed",
        visitId: visit?.id,
      };
    }));

    const visitIds = rows.map((v) => v.id);
    const { data: evidence } = visitIds.length
      ? await supabase
          .from("visit_evidence")
          .select("visit_id, kind, lat, lng, recorded_at_server")
          .in("visit_id", visitIds)
          .in("kind", ["check_in", "check_out"])
      : { data: [] };
    const points: Point[] = [];
    if (att?.started_at_server) {
      points.push({
        key: "start",
        title: "Day start",
        at: att.started_at_server as string,
        lat: att.start_lat as number | null,
        lng: att.start_lng as number | null,
      });
    }
    for (const visit of rows) {
      const shop = visit.shops?.name ?? "Shop";
      const cin = (evidence ?? []).find((e) => e.visit_id === visit.id && e.kind === "check_in");
      const cout = (evidence ?? []).find((e) => e.visit_id === visit.id && e.kind === "check_out");
      points.push({
        key: `${visit.id}-in`,
        title: `Check-in · ${shop}`,
        at: (cin?.recorded_at_server as string) || visit.checked_in_at_server,
        lat: (cin?.lat as number | null) ?? null,
        lng: (cin?.lng as number | null) ?? null,
      });
      if (visit.checked_out_at_server) {
        points.push({
          key: `${visit.id}-out`,
          title: `Check-out · ${shop}`,
          at: (cout?.recorded_at_server as string) || visit.checked_out_at_server,
          lat: (cout?.lat as number | null) ?? null,
          lng: (cout?.lng as number | null) ?? null,
        });
      }
    }
    if (att?.ended_at_server) {
      points.push({
        key: "end",
        title: "Day end",
        at: att.ended_at_server as string,
        lat: att.end_lat as number | null,
        lng: att.end_lng as number | null,
      });
    }
    setRoute(points);
  }, [membership, id, day]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const visited = stops.filter((s) => s.status === "Visited").length;
  const missed = stops.filter((s) => s.status === "Missed").length;

  return (
    <Screen>
      <Title>{name}</Title>
      <ChipRow>
        <Choice label="Today" selected={day === today} onPress={() => setDay(today)} />
        <Choice label="Yesterday" selected={day === addDays(today, -1)} onPress={() => setDay(addDays(today, -1))} />
      </ChipRow>
      <Pill label={attendance} tone={attendance === "On duty" ? "ok" : "mute"} />
      <Lede>Start {formatTime(startAt)} · End {formatTime(endAt)}</Lede>
      {startLat != null && startLng != null ? (
        <Button
          label="Open start location in Maps"
          kind="secondary"
          onPress={() => Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${startLat},${startLng}`)}
        />
      ) : null}
      <StatStrip items={[
        { label: "Planned", value: stops.length },
        { label: "Visited", value: visited },
        { label: "Missed", value: missed },
      ]} />
      {stops.length === 0 ? <Empty title="No plan" body="No shops were assigned for this date." /> : stops.map((s) => (
        <Row
          key={s.shopId}
          title={s.name}
          right={<Pill label={s.status} tone={s.status === "Visited" ? "ok" : s.status === "In visit" ? "info" : "mute"} />}
          onPress={s.visitId ? () => router.push(`/(owner)/visit/${s.visitId}`) : undefined}
        />
      ))}
      {visits.length > 0 ? <Lede>Visit log</Lede> : null}
      {visits.map((v) => (
        <Row
          key={v.id}
          title={v.shops?.name ?? "Shop"}
          subtitle={`${formatTime(v.checked_in_at_server)} · ${formatDuration(v.duration_seconds)} · ${pretty(v.outcome)}`}
          right={<Pill label={pretty(v.current_result) === "—" ? pretty(v.status) : pretty(v.current_result)} tone={resultTone(v.current_result, v.status)} />}
          onPress={() => router.push(`/(owner)/visit/${v.id}`)}
        />
      ))}
      {route.length > 0 ? <Lede>Day route from recorded points</Lede> : null}
      {route.map((p) => (
        <Row
          key={p.key}
          title={p.title}
          subtitle={formatTime(p.at)}
          right={<Pill label={p.lat != null ? "GPS" : "No GPS"} tone={p.lat != null ? "ok" : "mute"} />}
          onPress={p.lat != null && p.lng != null ? () => Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}`) : undefined}
        />
      ))}
    </Screen>
  );
}
