import { useCallback, useMemo, useState } from "react";
import { router, useFocusEffect } from "expo-router";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system";
import { Button, Empty, ErrorText, Field, Pill, Row, Screen, Title } from "@/components/ui";
import { useSession } from "@/features/auth/session";
import { supabase } from "@/lib/supabase";

type Shop = {
  id: string;
  name: string;
  area: string | null;
  status: string;
  location_status: string;
  lat: number | null;
};

export default function Shops() {
  const { membership } = useSession();
  const [shops, setShops] = useState<Shop[]>([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!membership) return;
    const { data, error: err } = await supabase
      .from("shops")
      .select("id, name, area, status, location_status, lat")
      .eq("organization_id", membership.organization_id)
      .order("name");
    if (err) setError(err.message);
    setShops((data ?? []) as Shop[]);
  }, [membership]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return shops;
    return shops.filter((s) => `${s.name} ${s.area ?? ""}`.toLowerCase().includes(q));
  }, [shops, query]);

  const importCsv = async () => {
    if (!membership) return;
    const pick = await DocumentPicker.getDocumentAsync({ type: "text/*", copyToCacheDirectory: true });
    if (pick.canceled || !pick.assets[0]) return;
    const text = await FileSystem.readAsStringAsync(pick.assets[0].uri);
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const rows = lines.slice(1).map((line) => {
      const [name, owner_name, phone, address, area, lat, lng] = line.split(",").map((c) => c.trim());
      return {
        organization_id: membership.organization_id,
        name,
        owner_name: owner_name || null,
        phone: phone || null,
        address: address || null,
        area: area || null,
        lat: lat ? Number(lat) : null,
        lng: lng ? Number(lng) : null,
        location_status: lat && lng ? "verified" : "unverified",
      };
    }).filter((r) => r.name);
    const { error: err } = await supabase.from("shops").insert(rows);
    if (err) setError(err.message);
    await load();
  };

  return (
    <Screen>
      <Title>Shops</Title>
      <Button label="Add shop" onPress={() => router.push("/(owner)/shop-new")} />
      <Button label="Import CSV" kind="secondary" onPress={importCsv} />
      <Field label="Search" value={query} onChangeText={setQuery} placeholder="Shop name or area" />
      <ErrorText>{error}</ErrorText>
      {visible.length === 0 ? (
        <Empty title="No shops" body="Add a shop and save its GPS before assigning visits. CSV: name, owner, phone, address, area, lat, lng." />
      ) : visible.map((s) => (
        <Row
          key={s.id}
          title={s.name}
          subtitle={`${s.area ?? "No area"} · ${s.status}`}
          right={<Pill label={s.lat ? "GPS saved" : "No GPS"} tone={s.lat ? "ok" : "warn"} />}
          onPress={() => router.push(`/(owner)/shop/${s.id}`)}
        />
      ))}
    </Screen>
  );
}
