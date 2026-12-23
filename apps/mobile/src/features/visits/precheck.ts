import { distanceM, isWithinGeofence, STALE_FIX_SECONDS } from "@beatline/geo";
import type { LocationFix } from "@beatline/types";

/**
 * Instant on-device feedback only ("You are 240 m away"). The server repeats the
 * same check with more signals and has the final say.
 */
export function precheckCheckIn(fix: LocationFix, customer: { lat: number; lng: number; radiusM: number }) {
  const ageS = (Date.now() - new Date(fix.recordedAt).getTime()) / 1000;
  const d = distanceM(fix, customer);
  return {
    distanceM: Math.round(d),
    stale: ageS > STALE_FIX_SECONDS,
    eligible: isWithinGeofence({ distanceM: d, accuracyM: fix.accuracyM, radiusM: customer.radiusM }),
  };
}
