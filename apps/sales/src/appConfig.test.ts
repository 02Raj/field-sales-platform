// Smoke test: the Sales app is the only app that asks for background location (ADR 0012).
import config from "../app.json";

describe("Sales app config", () => {
  const android = config.expo.android;

  it("has its own application id", () => {
    expect(android.package).toBe("com.fieldsales.sales");
  });

  it("requests background location with a location foreground service", () => {
    expect(android.permissions).toEqual(
      expect.arrayContaining(["ACCESS_BACKGROUND_LOCATION", "FOREGROUND_SERVICE", "FOREGROUND_SERVICE_LOCATION"]),
    );
    const loc = config.expo.plugins.find((p) => Array.isArray(p) && p[0] === "expo-location") as [string, Record<string, unknown>];
    expect(loc[1]).toMatchObject({ isAndroidBackgroundLocationEnabled: true, isAndroidForegroundServiceEnabled: true });
  });
});
