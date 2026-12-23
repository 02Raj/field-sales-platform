import { describe, expect, it } from "vitest";
import { distanceM, isWithinGeofence, impliedSpeedKmh } from "./index";

describe("distanceM", () => {
  it("is about 111 m for 0.001 degrees of latitude", () => {
    const d = distanceM({ lat: 23.25, lng: 77.41 }, { lat: 23.251, lng: 77.41 });
    expect(Math.round(d)).toBe(111);
  });
});

describe("isWithinGeofence", () => {
  it("credits GPS accuracy", () => {
    expect(isWithinGeofence({ distanceM: 140, accuracyM: 50, radiusM: 100 })).toBe(true);
  });
  it("caps the accuracy credit", () => {
    expect(isWithinGeofence({ distanceM: 400, accuracyM: 500, radiusM: 100 })).toBe(false);
  });
});

describe("impliedSpeedKmh", () => {
  it("flags a 30 km jump in 5 minutes", () => {
    const a = { lat: 23.25, lng: 77.41, at: "2026-12-22T10:00:00Z" };
    const b = { lat: 23.52, lng: 77.41, at: "2026-12-22T10:05:00Z" };
    expect(impliedSpeedKmh(a, b)).toBeGreaterThan(120);
  });
});
