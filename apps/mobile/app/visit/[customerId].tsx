// MVP-0 step 5. Screen flow:
// 1. Read a fresh fix (<= 120 s old). Pre-check geofence locally with @beatline/geo for instant feedback.
// 2. Create visit UUID, enqueue `check_in` event (fix, deviceId, integrityToken).
// 3. Activity: live photo (expo-camera, no gallery), outcome, notes, order (MVP-1).
// 4. Enqueue `check_out`. Server runs verify-visit and returns status + reasons on next sync.
import { Text } from "react-native";
export default function Visit() {
  return <Text>Visit</Text>;
}
