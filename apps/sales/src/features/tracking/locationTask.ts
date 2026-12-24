import * as Location from "expo-location";
import * as TaskManager from "expo-task-manager";
import { toLocationPoints, type RawLocation } from "./points";

// Background tracking between Start Day and End Day only (ADR 0012).
// Android runs it as a foreground service of type "location" with a persistent notification,
// so OEM battery managers are less likely to kill it. Wiring to Start/End Day: story S2.1 (Sprint 2).
export const LOCATION_TASK = "fieldsales-duty-location";

// Must be defined at module load (imported from app/_layout.tsx), before any task fires.
TaskManager.defineTask<{ locations: RawLocation[] }>(LOCATION_TASK, async ({ data, error }) => {
  if (error || !data) return;
  // TODO(S2.1): read battery + network state, write to location_buffer, batch into the outbox.
  toLocationPoints(data.locations, { offline: false, batteryPct: null });
});

export async function startDutyTracking(): Promise<void> {
  await Location.startLocationUpdatesAsync(LOCATION_TASK, {
    accuracy: Location.Accuracy.High,
    timeInterval: 30_000,
    distanceInterval: 25,
    pausesUpdatesAutomatically: false,
    foregroundService: {
      notificationTitle: "On duty",
      notificationBody: "Location is recorded until you tap End Day.",
      killServiceOnDestroy: false,
    },
  });
}

export async function stopDutyTracking(): Promise<void> {
  if (await TaskManager.isTaskRegisteredAsync(LOCATION_TASK)) {
    await Location.stopLocationUpdatesAsync(LOCATION_TASK);
  }
}
