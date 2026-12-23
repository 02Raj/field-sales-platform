// Visit verification engine (PRD module 6 + 7). Called after a check_in / check_out syncs.
// Input: { visitId }. Output: { status, risk, reasons, distanceM }.
//
// Decision table, mnemonic "HARD-SOFT-OK":
//   HARD signal (mock location, impossible travel, reused photo, unregistered device) -> pending_review, risk high
//   Outside geofence with good accuracy                                                 -> rejected
//   SOFT signal (poor accuracy, stale fix, unverified customer location, short dwell)    -> pending_review, risk medium
//   OK                                                                                   -> verified, risk low
// A high risk is never "misconduct" by itself: a manager decides (PRD 7.7).

import { admin } from "../_shared/admin.ts";
import {
  distanceM, isWithinGeofence, impliedSpeedKmh,
  POOR_ACCURACY_M, STALE_FIX_SECONDS, IMPOSSIBLE_SPEED_KMH,
} from "../../../packages/geo/src/index.ts";

type Reason =
  | "outside_geofence" | "poor_gps_accuracy" | "stale_location" | "mock_location"
  | "device_not_registered" | "impossible_travel" | "reused_photo"
  | "customer_location_unverified" | "short_dwell";

const HARD: Reason[] = ["mock_location", "impossible_travel", "reused_photo", "device_not_registered"];
const MIN_DWELL_SECONDS = 60;

Deno.serve(async (req) => {
  const { visitId } = await req.json();
  const db = admin();

  // TODO(step 5): replace with one RPC `visit_context(visit_id)` returning lat/lng as numbers.
  const { data: v, error } = await db.rpc("visit_context", { p_visit: visitId });
  if (error || !v) return new Response(JSON.stringify({ error: "visit not found" }), { status: 404 });

  const reasons: Reason[] = [];
  const d = distanceM(v.check_in, v.customer);
  const radius = v.customer.geofence_m ?? v.org_default_geofence_m;

  const inside = isWithinGeofence({ distanceM: d, accuracyM: v.check_in.accuracy_m, radiusM: radius });
  if (!inside) reasons.push("outside_geofence");
  if (v.check_in.accuracy_m > POOR_ACCURACY_M) reasons.push("poor_gps_accuracy");
  if (v.fix_age_seconds > STALE_FIX_SECONDS) reasons.push("stale_location");
  if (v.check_in.is_mock) reasons.push("mock_location");
  if (!v.device_registered) reasons.push("device_not_registered");
  if (v.customer.location_status !== "verified") reasons.push("customer_location_unverified");
  if (v.photo_reused) reasons.push("reused_photo");
  if (v.dwell_seconds !== null && v.dwell_seconds < MIN_DWELL_SECONDS) reasons.push("short_dwell");
  if (v.previous && impliedSpeedKmh(v.previous, { ...v.check_in, at: v.check_in.at }) > IMPOSSIBLE_SPEED_KMH) {
    reasons.push("impossible_travel");
  }

  const hard = reasons.some((r) => HARD.includes(r));
  const soft = reasons.length > 0;
  const outsideWithGoodGps = !inside && v.check_in.accuracy_m <= POOR_ACCURACY_M;

  const result = hard
    ? { status: "pending_review", risk: "high" }
    : outsideWithGoodGps
      ? { status: "rejected", risk: "medium" }
      : soft
        ? { status: "pending_review", risk: "medium" }
        : { status: "verified", risk: "low" };

  await db.from("visits").update({
    status: result.status, risk: result.risk, risk_reasons: reasons, distance_m: Math.round(d),
  }).eq("id", visitId).eq("org_id", v.org_id);

  return Response.json({ ...result, reasons, distanceM: Math.round(d) });
});
