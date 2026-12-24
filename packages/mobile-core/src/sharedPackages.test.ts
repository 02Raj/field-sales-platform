// Smoke test: every shared package loads in the React Native (jest-expo) environment.
import { distanceM, isWithinGeofence } from "@beatline/geo";
import { locationFixSchema } from "@beatline/validation";
import { Constants, createBeatlineClient } from "@beatline/supabase-client";
import type { LocationFix } from "@beatline/types";

describe("shared packages in React Native", () => {
  it("geo computes a distance", () => {
    const d = distanceM({ lat: 23.2599, lng: 77.4126 }, { lat: 23.2609, lng: 77.4126 });
    expect(Math.round(d)).toBe(111);
    expect(isWithinGeofence({ distanceM: d, accuracyM: 20, radiusM: 100 })).toBe(true);
  });

  it("validation parses a location fix", () => {
    const fix: LocationFix = { lat: 23.26, lng: 77.41, accuracyM: 12, recordedAt: "2026-12-24T10:00:00+05:30", isMock: false };
    expect(locationFixSchema.safeParse(fix).success).toBe(true);
  });

  it("supabase-client exposes enums and a client factory", () => {
    expect(Constants.public.Enums.membership_role).toContain("sales");
    expect(typeof createBeatlineClient).toBe("function");
  });
});
