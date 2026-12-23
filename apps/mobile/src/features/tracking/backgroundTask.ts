import * as Location from "expo-location";
import * as TaskManager from "expo-task-manager";

export const TRACKING_TASK = "beatline-tracking";

// Adaptive sampling (PRD module 5): more often when moving, less when still.
// distanceInterval gives "moving" behaviour; timeInterval is the stationary heartbeat.
export const TRACKING_OPTIONS: Location.LocationTaskOptions = {
  accuracy: Location.Accuracy.High,
  timeInterval: 5 * 60 * 1000, // heartbeat every 5 min when still
  distanceInterval: 75, // or every 75 m when moving
  deferredUpdatesInterval: 60 * 1000,
  showsBackgroundLocationIndicator: true,
  foregroundService: {
    notificationTitle: "On duty",
    notificationBody: "Location is recorded until you punch out.",
    notificationColor: "#1f5546",
  },
};

TaskManager.defineTask(TRACKING_TASK, async ({ data, error }) => {
  if (error) return;
  const { locations } = data as { locations: Location.LocationObject[] };
  // TODO(step 3): write each fix to location_buffer; isMock comes from field-guard module.
  void locations;
});

/** Called only from punch-in. */
export async function startTracking() {
  await Location.startLocationUpdatesAsync(TRACKING_TASK, TRACKING_OPTIONS);
}

/** Called from punch-out and on end-of-shift timeout. */
export async function stopTracking() {
  if (await Location.hasStartedLocationUpdatesAsync(TRACKING_TASK)) {
    await Location.stopLocationUpdatesAsync(TRACKING_TASK);
  }
}
