import { useEffect, useState } from "react";
import { Image, Linking, Text } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Button, Card, ErrorText, Field, Lede, Notice, Pill, Screen, Title } from "@/components/ui";
import { formatDuration, formatTime, metres, pretty, resultTone } from "@/lib/dates";
import { supabase } from "@/lib/supabase";

export default function VisitDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [visit, setVisit] = useState<Record<string, unknown> | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [reasons, setReasons] = useState<string[]>([]);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    const { data } = await supabase.from("visits").select("*, shops(name, address)").eq("id", id).maybeSingle();
    setVisit(data);
    const { data: ev } = await supabase
      .from("visit_evidence")
      .select("photo_path, accuracy_m, lat, lng")
      .eq("visit_id", id)
      .eq("kind", "check_in")
      .maybeSingle();
    setAccuracy(ev?.accuracy_m ?? null);
    setLat(ev?.lat ?? null);
    setLng(ev?.lng ?? null);
    if (ev?.photo_path) {
      const { data: signed } = await supabase.storage.from("org-files").createSignedUrl(ev.photo_path, 120);
      setPhoto(signed?.signedUrl ?? null);
    }
    const { data: ver } = await supabase
      .from("visit_verifications")
      .select("reasons")
      .eq("visit_id", id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    setReasons((ver?.reasons as string[] | null) ?? []);
  };

  useEffect(() => { load(); }, [id]);

  const override = async (result: "verified" | "rejected" | "needs_review" | "low_confidence") => {
    const { error: err } = await supabase.rpc("override_visit", { p_visit_id: id, p_result: result, p_reason: reason });
    if (err) setError(err.message);
    else load();
  };

  if (!visit) return <Screen><Lede>Loading visit…</Lede></Screen>;
  const shop = visit.shops as { name?: string; address?: string } | null;

  return (
    <Screen>
      <Title>{shop?.name ?? "Visit"}</Title>
      <Pill
        label={pretty(visit.current_result as string) === "—" ? "Pending verification" : pretty(visit.current_result as string)}
        tone={resultTone(visit.current_result as string, visit.status as string)}
      />
      <Card>
        <Lede>Check-in {formatTime(visit.checked_in_at_server as string)}</Lede>
        <Lede>Check-out {formatTime(visit.checked_out_at_server as string)}</Lede>
        <Lede>Duration {formatDuration(visit.duration_seconds as number)}</Lede>
        <Lede>Distance at check-in {metres(visit.check_in_distance_m as number)}</Lede>
        <Lede>GPS accuracy {metres(accuracy)}</Lede>
        <Lede>Check-in GPS {lat != null && lng != null ? `${lat.toFixed(5)}, ${lng.toFixed(5)}` : "—"}</Lede>
        <Lede>Outcome {pretty(visit.outcome as string)}</Lede>
        {visit.notes ? <Text>{String(visit.notes)}</Text> : null}
      </Card>
      {lat != null && lng != null ? (
        <Button
          label="Open check-in location in Maps"
          kind="secondary"
          onPress={() => Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`)}
        />
      ) : null}
      {reasons.length > 0 ? <Notice>{reasons.join(" · ")}</Notice> : null}
      {photo ? <Image source={{ uri: photo }} style={{ width: "100%", height: 240, borderRadius: 4 }} /> : <Lede>No photo loaded.</Lede>}
      <Field label="Override reason" value={reason} onChangeText={setReason} hint="Required. You cannot override your own visit." />
      <ErrorText>{error}</ErrorText>
      <Button label="Mark verified" onPress={() => override("verified")} />
      <Button label="Mark needs review" kind="secondary" onPress={() => override("needs_review")} />
      <Button label="Mark low confidence" kind="secondary" onPress={() => override("low_confidence")} />
      <Button label="Reject visit" kind="danger" onPress={() => override("rejected")} />
    </Screen>
  );
}
