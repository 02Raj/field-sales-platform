import { useCallback, useState } from "react";
import { Linking } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { Button, Empty, Lede, Notice, Pill, Row, Screen, Title } from "@/components/ui";
import { useSession } from "@/features/auth/session";
import { formatTime, todayKolkata } from "@/lib/dates";
import { supabase } from "@/lib/supabase";

type Seen = {
  userId: string;
  name: string;
  status: string;
  place: string;
  at: string | null;
  lat: number | null;
  lng: number | null;
};

export default function LastSeen() {
  const { membership } = useSession();
  const [rows, setRows] = useState<Seen[]>([]);

  const load = useCallback(async () => {
    if (!membership) return;
    const day = todayKolkata();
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

    const { data: days } = await supabase
      .from("attendance_days")
      .select("user_id, started_at_server, ended_at_server, start_lat, start_lng, end_lat, end_lng")
      .eq("organization_id", membership.organization_id)
      .eq("work_date", day);

    const { data: visits } = await supabase
      .from("visits")
      .select("id, salesperson_id, status, checked_in_at_server, checked_out_at_server, shops(name)")
      .eq("organization_id", membership.organization_id)
      .gte("checked_in_at_server", `${day}T00:00:00+05:30`)
      .order("checked_in_at_server", { ascending: false });

    const visitIds = (visits ?? []).map((v) => v.id as string);
    const { data: evidence } = visitIds.length
      ? await supabase
          .from("visit_evidence")
          .select("visit_id, kind, lat, lng, recorded_at_server")
          .in("visit_id", visitIds)
          .in("kind", ["check_in", "check_out"])
      : { data: [] };

    setRows(ids.map((userId) => {
      const name = (profiles ?? []).find((p) => p.id === userId)?.full_name || "Salesperson";
      const att = (days ?? []).find((d) => d.user_id === userId);
      const mine = (visits ?? []).filter((v) => v.salesperson_id === userId);
      const points: { at: string; lat: number | null; lng: number | null; place: string }[] = [];
      if (att?.started_at_server) {
        points.push({ at: att.started_at_server as string, lat: att.start_lat as number | null, lng: att.start_lng as number | null, place: "Day start" });
      }
      for (const visit of mine) {
        const shop = (visit.shops as { name?: string } | null)?.name ?? "Shop";
        const cin = (evidence ?? []).find((e) => e.visit_id === visit.id && e.kind === "check_in");
        const cout = (evidence ?? []).find((e) => e.visit_id === visit.id && e.kind === "check_out");
        if (cin) points.push({ at: (cin.recorded_at_server as string) || (visit.checked_in_at_server as string), lat: cin.lat as number | null, lng: cin.lng as number | null, place: `Check-in · ${shop}` });
        if (cout) points.push({ at: (cout.recorded_at_server as string) || (visit.checked_out_at_server as string), lat: cout.lat as number | null, lng: cout.lng as number | null, place: `Check-out · ${shop}` });
      }
      if (att?.ended_at_server) {
        points.push({ at: att.ended_at_server as string, lat: att.end_lat as number | null, lng: att.end_lng as number | null, place: "Day end" });
      }
      points.sort((a, b) => b.at.localeCompare(a.at));
      const last = points[0];
      const openVisit = mine.find((v) => v.status === "in_progress");
      const status = !att ? "Not started" : att.ended_at_server ? "Day ended" : openVisit ? "In visit" : "On duty";
      return {
        userId,
        name,
        status,
        place: last?.place ?? "No location yet",
        at: last?.at ?? null,
        lat: last?.lat ?? null,
        lng: last?.lng ?? null,
      };
    }));
  }, [membership]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  return (
    <Screen>
      <Title>Last seen</Title>
      <Lede>Latest GPS from start day, check-in, check-out or end day. This is not a live 5-second map.</Lede>
      <Notice>Location is recorded only at those four moments.</Notice>
      {rows.length === 0 ? (
        <Empty title="No salesperson" body="Invite a salesperson from Team first." />
      ) : rows.map((r) => (
        <Row
          key={r.userId}
          title={r.name}
          subtitle={`${r.place}${r.at ? ` · ${formatTime(r.at)}` : ""}`}
          right={<Pill label={r.status} tone={r.status === "On duty" || r.status === "In visit" ? "ok" : "mute"} />}
          onPress={() => router.push(`/(owner)/person/${r.userId}`)}
        />
      ))}
      {rows.filter((r) => r.lat != null && r.lng != null).map((r) => (
        <Button
          key={`map-${r.userId}`}
          label={`Open ${r.name} in Maps`}
          kind="secondary"
          onPress={() => Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${r.lat},${r.lng}`)}
        />
      ))}
    </Screen>
  );
}
