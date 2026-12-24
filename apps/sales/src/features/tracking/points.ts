import type { EventSource } from "@beatline/mobile-core";

/** A background location fix as stored in location_buffer and sent in a location_batch event. */
export interface LocationPoint {
  recordedAt: string; // device time, ISO
  lat: number;
  lng: number;
  accuracyM: number | null;
  speedMps: number | null;
  batteryPct: number | null;
  isMock: boolean;
  source: EventSource;
}

/** Shape of the objects expo-location passes to the background task. */
export interface RawLocation {
  timestamp: number;
  mocked?: boolean;
  coords: { latitude: number; longitude: number; accuracy: number | null; speed: number | null };
}

/** Convert raw fixes to points. Fixes without a usable position are dropped here, not on the server. */
export function toLocationPoints(
  raw: readonly RawLocation[],
  opts: { offline: boolean; batteryPct: number | null },
): LocationPoint[] {
  return raw
    .filter((l) => Number.isFinite(l.coords.latitude) && Number.isFinite(l.coords.longitude))
    .map((l) => ({
      recordedAt: new Date(l.timestamp).toISOString(),
      lat: l.coords.latitude,
      lng: l.coords.longitude,
      accuracyM: l.coords.accuracy ?? null,
      speedMps: l.coords.speed != null && l.coords.speed >= 0 ? l.coords.speed : null,
      batteryPct: opts.batteryPct,
      isMock: l.mocked === true,
      source: opts.offline ? "offline" : "online",
    }));
}
