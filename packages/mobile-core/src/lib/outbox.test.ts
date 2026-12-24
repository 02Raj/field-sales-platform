import { newEvent, sortForUpload, UPLOAD_ORDER } from "./outbox";

jest.mock("expo-crypto", () => {
  let n = 0;
  return { randomUUID: () => `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}` };
});

describe("outbox", () => {
  it("gives every event a UUID and marks offline events", () => {
    const a = newEvent("check_in", {});
    const b = newEvent("check_in", {}, { offline: true });
    expect(a.id).not.toBe(b.id);
    expect(a.source).toBe("online");
    expect(b.source).toBe("offline");
  });

  it("uploads in dependency order, then by device time", () => {
    const rows = [
      { ...newEvent("check_out", {}), createdAtDevice: "2026-12-24T10:30:00Z" },
      { ...newEvent("duty_start", {}), createdAtDevice: "2026-12-24T09:00:00Z" },
      { ...newEvent("check_in", {}), createdAtDevice: "2026-12-24T10:05:00Z" },
      { ...newEvent("check_in", {}), createdAtDevice: "2026-12-24T10:00:00Z" },
    ];
    const sorted = sortForUpload(rows);
    expect(sorted.map((r) => r.type)).toEqual(["duty_start", "check_in", "check_in", "check_out"]);
    expect(sorted[1]!.createdAtDevice).toBe("2026-12-24T10:00:00Z");
  });

  it("starts with duty_start and ends with duty_end", () => {
    expect(UPLOAD_ORDER[0]).toBe("duty_start");
    expect(UPLOAD_ORDER[UPLOAD_ORDER.length - 1]).toBe("duty_end");
  });
});
