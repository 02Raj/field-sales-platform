// Smoke test: the Admin app never asks for location (ADR 0012), so Play review of background
// location applies only to the Sales app.
import config from "../app.json";

describe("Admin app config", () => {
  const android = config.expo.android;

  it("has its own application id", () => {
    expect(android.package).toBe("com.fieldsales.admin");
  });

  it("requests no location permission and blocks background location", () => {
    expect(android.permissions.join(",")).not.toMatch(/LOCATION/);
    expect(android.blockedPermissions).toContain("android.permission.ACCESS_BACKGROUND_LOCATION");
    const plugins = config.expo.plugins.map((p) => (Array.isArray(p) ? p[0] : p));
    expect(plugins).not.toContain("expo-location");
  });
});
