import { useEffect, useRef, useState } from "react";
import { Image, Linking, View } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { router, useLocalSearchParams } from "expo-router";
import { distanceM, isWithinGeofence } from "@beatline/geo";
import { colors } from "@beatline/ui";
import { Button, Card, ChipRow, Choice, ErrorText, Field, Lede, Notice, Pill, Screen, Title } from "@/components/ui";
import { useSession } from "@/features/auth/session";
import { enqueue, newId, pendingRows, syncNow } from "@/features/sync/engine";
import { metres } from "@/lib/dates";
import { cacheGet, cacheSet } from "@/lib/local";
import { getFix, type Fix } from "@/lib/location";
import { supabase } from "@/lib/supabase";

const OUTCOMES = [
  { id: "order_placed", label: "Order placed" },
  { id: "follow_up_needed", label: "Follow-up needed" },
  { id: "shop_closed", label: "Shop closed" },
  { id: "owner_not_available", label: "Owner not available" },
  { id: "not_interested", label: "Not interested" },
  { id: "other", label: "Other" },
] as const;

type Shop = { name: string; lat: number | null; lng: number | null; radius_m: number; address: string | null };

export default function SalesVisit() {
  const { shopId, item } = useLocalSearchParams<{ shopId: string; item?: string }>();
  const { membership, session } = useSession();
  const camera = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [shop, setShop] = useState<Shop | null>(null);
  const [visit, setVisit] = useState<{ id: string; status: string } | null>(null);
  const [blockedBy, setBlockedBy] = useState<string | null>(null);
  const [fix, setFix] = useState<Fix | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [showCam, setShowCam] = useState(false);
  const [outcome, setOutcome] = useState<(typeof OUTCOMES)[number]["id"]>("follow_up_needed");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const refresh = async () => {
    const { data } = await supabase.from("shops").select("name, lat, lng, radius_m, address").eq("id", shopId).maybeSingle();
    if (data) {
      setShop(data);
      await cacheSet(`shop:${shopId}`, data);
    } else {
      setShop(await cacheGet<Shop>(`shop:${shopId}`));
    }

    if (session && membership) {
      const { data: open } = await supabase
        .from("visits")
        .select("id, status, shop_id")
        .eq("salesperson_id", session.user.id)
        .eq("status", "in_progress")
        .maybeSingle();
      const pending = await pendingRows();
      const localHere = pending.find((r) => r.type === "check_in" && r.payload.shopId === shopId);
      const localOther = pending.find((r) => r.type === "check_in" && r.payload.shopId !== shopId
        && !pending.some((o) => o.type === "check_out" && o.payload.visitId === r.id));
      const localOut = pending.find((r) => r.type === "check_out" && r.payload.shopId === shopId);

      if (localOut) setVisit(null);
      else if (open?.shop_id === shopId) setVisit({ id: open.id, status: open.status });
      else if (localHere) setVisit({ id: localHere.id, status: "in_progress" });
      else setVisit(null);

      if (open && open.shop_id !== shopId) setBlockedBy("another shop");
      else if (localOther) setBlockedBy("another shop");
      else setBlockedBy(null);
    }

    try {
      setFix(await getFix());
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Location failed");
    }
  };

  useEffect(() => { refresh(); }, [shopId]);

  const dist = fix && shop?.lat != null && shop.lng != null ? distanceM(fix, { lat: shop.lat, lng: shop.lng }) : null;
  const inside = dist != null && shop ? isWithinGeofence({ distanceM: dist, accuracyM: fix?.accuracyM ?? 0, radiusM: shop.radius_m }) : false;
  const noGps = shop != null && (shop.lat == null || shop.lng == null);

  const takePhoto = async () => {
    if (!permission?.granted) {
      const res = await requestPermission();
      if (!res.granted) {
        setError("Camera permission is required for the check-in photo.");
        return;
      }
    }
    setShowCam(true);
  };

  const snap = async () => {
    const pic = await camera.current?.takePictureAsync({ quality: 0.6 });
    if (pic?.uri) {
      setPhoto(pic.uri);
      setShowCam(false);
    }
  };

  const checkIn = async () => {
    if (!membership || !photo) {
      setError("Take a live photo before check-in.");
      return;
    }
    if (blockedBy) {
      setError("Finish the open visit first.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const here = await getFix();
      if (here.isMock) throw new Error("Mock location is on. Turn it off to check in.");
      const id = newId();
      await enqueue("check_in", {
        orgId: membership.organization_id,
        shopId,
        planItemId: item ?? null,
        deviceAt: here.recordedAt,
        lat: here.lat,
        lng: here.lng,
        accuracyM: here.accuracyM,
        isMock: here.isMock,
        localPhotoUri: photo,
      }, id);
      const result = await syncNow();
      if (result.failed) setError("Saved on this phone. It will sync when the network is back.");
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Check-in failed");
    } finally {
      setBusy(false);
    }
  };

  const checkOut = async () => {
    if (!membership || !visit) return;
    setBusy(true);
    setError("");
    try {
      const here = await getFix();
      if (here.isMock) throw new Error("Mock location is on. Turn it off to check out.");
      await enqueue("check_out", {
        visitId: visit.id,
        shopId,
        orgId: membership.organization_id,
        deviceAt: here.recordedAt,
        lat: here.lat,
        lng: here.lng,
        accuracyM: here.accuracyM,
        isMock: here.isMock,
        outcome,
        notes,
      });
      await syncNow();
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Check-out failed");
    } finally {
      setBusy(false);
    }
  };

  if (showCam) {
    return (
      <View style={{ flex: 1, backgroundColor: "#000" }}>
        <CameraView ref={camera} style={{ flex: 1 }} facing="back" />
        <View style={{ padding: 16, gap: 8, backgroundColor: colors.paper }}>
          <Button label="Capture photo" onPress={snap} />
          <Button label="Cancel" kind="secondary" onPress={() => setShowCam(false)} />
        </View>
      </View>
    );
  }

  return (
    <Screen
      footer={
        visit ? (
          <>
            <Button label="Take order" kind="secondary" onPress={() => router.push(`/(sales)/order/${shopId}?visit=${visit.id}`)} />
            <Button label="Check out" onPress={checkOut} busy={busy} />
          </>
        ) : (
          <>
            {!photo ? <Button label="Take live photo" kind="secondary" onPress={takePhoto} /> : null}
            <Button label="Check in" onPress={checkIn} busy={busy} disabled={!inside || !photo || Boolean(blockedBy) || noGps} />
          </>
        )
      }
    >
      <Title>{shop?.name ?? "Shop"}</Title>
      {shop?.address ? <Lede>{shop.address}</Lede> : null}
      <Card>
        <Lede>Distance {metres(dist)}</Lede>
        <Lede>GPS accuracy {metres(fix?.accuracyM)}</Lede>
        {noGps ? (
          <Pill label="This shop has no saved GPS. Ask the owner to capture location." tone="warn" />
        ) : (
          <Pill
            label={inside ? "You are near the shop. You can check in." : "Move closer to the shop to check in."}
            tone={inside ? "ok" : "warn"}
          />
        )}
      </Card>
      <Button label="Refresh location" kind="secondary" onPress={() => refresh()} />
      {shop?.lat != null && shop.lng != null ? (
        <Button
          label="Directions"
          kind="secondary"
          onPress={() => Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${shop.lat},${shop.lng}`)}
        />
      ) : null}
      {photo ? <Image source={{ uri: photo }} style={{ width: "100%", height: 200, borderRadius: 4 }} /> : null}
      {!visit && !photo ? <Notice>Check-in needs a live camera photo. Gallery photos are not allowed.</Notice> : null}
      {blockedBy ? <Notice>Finish the open visit before checking in here.</Notice> : null}
      <ErrorText>{error}</ErrorText>
      {visit ? (
        <>
          <Lede>What happened at this shop?</Lede>
          <ChipRow>
            {OUTCOMES.map((o) => (
              <Choice key={o.id} label={o.label} selected={outcome === o.id} onPress={() => setOutcome(o.id)} />
            ))}
          </ChipRow>
          <Field label="Notes (optional)" value={notes} onChangeText={setNotes} />
        </>
      ) : null}
    </Screen>
  );
}
