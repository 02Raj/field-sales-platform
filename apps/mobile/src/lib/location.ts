import * as Location from "expo-location";

export type Fix = {
  lat: number;
  lng: number;
  accuracyM: number;
  recordedAt: string;
  isMock: boolean;
};

export async function getFix(): Promise<Fix> {
  const permission = await Location.requestForegroundPermissionsAsync();
  if (permission.status !== "granted") {
    throw new Error("Location permission is required to start the day and check in.");
  }
  const pos = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.High,
  });
  return {
    lat: pos.coords.latitude,
    lng: pos.coords.longitude,
    accuracyM: pos.coords.accuracy ?? 999,
    recordedAt: new Date(pos.timestamp).toISOString(),
    isMock: Boolean((pos as { mocked?: boolean }).mocked),
  };
}
