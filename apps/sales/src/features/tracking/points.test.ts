import { toLocationPoints } from "./points";

describe("toLocationPoints", () => {
  const raw = [
    { timestamp: Date.UTC(2026, 11, 24, 4, 30), mocked: false, coords: { latitude: 23.2599, longitude: 77.4126, accuracy: 12, speed: 1.5 } },
    { timestamp: Date.UTC(2026, 11, 24, 4, 31), mocked: true, coords: { latitude: 23.26, longitude: 77.413, accuracy: null, speed: -1 } },
    { timestamp: Date.UTC(2026, 11, 24, 4, 32), coords: { latitude: Number.NaN, longitude: 77.41, accuracy: 5, speed: 0 } },
  ];

  it("keeps valid fixes, flags mock locations and drops unusable ones", () => {
    const pts = toLocationPoints(raw, { offline: true, batteryPct: 64 });
    expect(pts).toHaveLength(2);
    expect(pts[0]).toMatchObject({ recordedAt: "2026-12-24T04:30:00.000Z", accuracyM: 12, speedMps: 1.5, isMock: false, source: "offline", batteryPct: 64 });
    expect(pts[1]).toMatchObject({ isMock: true, accuracyM: null, speedMps: null });
  });
});
