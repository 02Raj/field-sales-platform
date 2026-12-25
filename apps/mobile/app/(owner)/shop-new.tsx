import { useState } from "react";
import { router } from "expo-router";
import { Button, ErrorText, Field, Lede, Notice, Screen, Title } from "@/components/ui";
import { useSession } from "@/features/auth/session";
import { getFix } from "@/lib/location";
import { supabase } from "@/lib/supabase";

export default function ShopNew() {
  const { membership } = useSession();
  const [name, setName] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [area, setArea] = useState("");
  const [creditDays, setCreditDays] = useState("0");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const capture = async () => {
    try {
      const fix = await getFix();
      setLat(fix.lat.toFixed(6));
      setLng(fix.lng.toFixed(6));
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not read location");
    }
  };

  const save = async () => {
    if (!membership) return;
    if (!name.trim()) return setError("Enter the shop name.");
    setBusy(true);
    setError("");
    const { error: err } = await supabase.from("shops").insert({
      organization_id: membership.organization_id,
      name: name.trim(),
      owner_name: ownerName.trim() || null,
      phone: phone.trim() || null,
      address: address.trim() || null,
      area: area.trim() || null,
      lat: lat ? Number(lat) : null,
      lng: lng ? Number(lng) : null,
      location_status: lat && lng ? "verified" : "unverified",
      credit_days: Number(creditDays) || 0,
      created_by: (await supabase.auth.getUser()).data.user?.id,
    });
    setBusy(false);
    if (err) {
      setError(err.message);
      return;
    }
    router.back();
  };

  return (
    <Screen footer={<Button label="Save shop" onPress={save} busy={busy} />}>
      <Title>Add shop</Title>
      <Lede>Stand at the shop and tap Use current location. Check-in uses this GPS point.</Lede>
      <Field label="Shop name" value={name} onChangeText={setName} />
      <Field label="Owner name" value={ownerName} onChangeText={setOwnerName} />
      <Field label="Phone" keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
      <Field label="Address" value={address} onChangeText={setAddress} />
      <Field label="Area" value={area} onChangeText={setArea} />
      <Field label="Credit days" keyboardType="number-pad" value={creditDays} onChangeText={setCreditDays} hint="Used for the order due date after accept." />
      <Button label="Use current location" kind="secondary" onPress={capture} />
      {lat && lng ? <Notice>{`Location saved: ${lat}, ${lng}`}</Notice> : null}
      <Field label="Latitude" keyboardType="decimal-pad" value={lat} onChangeText={setLat} />
      <Field label="Longitude" keyboardType="decimal-pad" value={lng} onChangeText={setLng} />
      <ErrorText>{error}</ErrorText>
    </Screen>
  );
}
