import { useEffect, useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { Button, ErrorText, Field, Notice, Screen, Title } from "@/components/ui";
import { getFix } from "@/lib/location";
import { supabase } from "@/lib/supabase";

export default function ShopDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [name, setName] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [area, setArea] = useState("");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [status, setStatus] = useState("active");
  const [creditDays, setCreditDays] = useState("0");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.from("shops").select("*").eq("id", id).maybeSingle().then(({ data }) => {
      if (!data) return;
      setName(data.name ?? "");
      setOwnerName(data.owner_name ?? "");
      setPhone(data.phone ?? "");
      setAddress(data.address ?? "");
      setArea(data.area ?? "");
      setLat(data.lat != null ? String(data.lat) : "");
      setLng(data.lng != null ? String(data.lng) : "");
      setStatus(data.status ?? "active");
      setCreditDays(data.credit_days != null ? String(data.credit_days) : "0");
    });
  }, [id]);

  const save = async () => {
    setBusy(true);
    const { error: err } = await supabase.from("shops").update({
      name: name.trim(),
      owner_name: ownerName.trim() || null,
      phone: phone.trim() || null,
      address: address.trim() || null,
      area: area.trim() || null,
      lat: lat ? Number(lat) : null,
      lng: lng ? Number(lng) : null,
      location_status: lat && lng ? "verified" : "unverified",
      status,
      credit_days: Number(creditDays) || 0,
    }).eq("id", id);
    setBusy(false);
    if (err) setError(err.message);
    else router.back();
  };

  return (
    <Screen footer={<Button label="Save shop" onPress={save} busy={busy} />}>
      <Title>Edit shop</Title>
      <Field label="Shop name" value={name} onChangeText={setName} />
      <Field label="Owner name" value={ownerName} onChangeText={setOwnerName} />
      <Field label="Phone" value={phone} onChangeText={setPhone} />
      <Field label="Address" value={address} onChangeText={setAddress} />
      <Field label="Area" value={area} onChangeText={setArea} />
      <Field label="Credit days" keyboardType="number-pad" value={creditDays} onChangeText={setCreditDays} hint="Used for the order due date after accept." />
      <Button label="Use current location" kind="secondary" onPress={async () => {
        try {
          const fix = await getFix();
          setLat(fix.lat.toFixed(6));
          setLng(fix.lng.toFixed(6));
        } catch (err) {
          setError(err instanceof Error ? err.message : "Could not read location");
        }
      }} />
      {lat && lng ? <Notice>{`GPS: ${lat}, ${lng}`}</Notice> : null}
      <Field label="Latitude" value={lat} onChangeText={setLat} />
      <Field label="Longitude" value={lng} onChangeText={setLng} />
      <Button
        label={status === "active" ? "Mark inactive" : "Mark active"}
        kind="secondary"
        onPress={() => setStatus(status === "active" ? "inactive" : "active")}
      />
      <Notice>{status === "active" ? "This shop is active." : "This shop is inactive and will not be assigned."}</Notice>
      <ErrorText>{error}</ErrorText>
    </Screen>
  );
}
