// Pure functions with zero imports. Deno Edge Functions import this file by relative
// path, so it must stay dependency-free.

export interface Point {
  lat: number;
  lng: number;
}

const EARTH_RADIUS_M = 6_371_000;
const toRad = (deg: number) => (deg * Math.PI) / 180;

/** Great-circle distance in metres (Haversine). */
export function distanceM(a: Point, b: Point): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(h));
}

/**
 * Accuracy-aware geofence (PRD 6.1): eligible when (distance - accuracy) <= radius.
 * A genuine rep gets the benefit of GPS error, capped at maxAccuracyM so a
 * 500 m "accuracy" cannot unlock a check-in from home.
 */
export function isWithinGeofence(p: {
  distanceM: number;
  accuracyM: number;
  radiusM: number;
  maxAccuracyM?: number;
}): boolean {
  const credit = Math.min(Math.max(p.accuracyM, 0), p.maxAccuracyM ?? 100);
  return p.distanceM - credit <= p.radiusM;
}

/** Accuracy worse than this sends a visit to pending_review instead of rejecting it. */
export const POOR_ACCURACY_M = 60;

/** A fix older than this at check-in is stale. */
export const STALE_FIX_SECONDS = 120;

/** Speed in km/h implied by moving between two timed points. */
export function impliedSpeedKmh(a: Point & { at: string }, b: Point & { at: string }): number {
  const hours = Math.abs(new Date(b.at).getTime() - new Date(a.at).getTime()) / 3_600_000;
  if (hours === 0) return Number.POSITIVE_INFINITY;
  return distanceM(a, b) / 1000 / hours;
}

/** Above this speed between two customer visits we flag impossible travel. */
export const IMPOSSIBLE_SPEED_KMH = 120;
