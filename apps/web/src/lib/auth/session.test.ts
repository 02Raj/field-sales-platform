import { beforeEach, describe, expect, it, vi } from "vitest";

// next/navigation's redirect() and forbidden() throw to stop rendering; mimic that.
vi.mock("next/navigation", () => ({
  redirect: vi.fn((to: string) => { throw new Error(`REDIRECT ${to}`); }),
  forbidden: vi.fn(() => { throw new Error("FORBIDDEN"); }),
}));
vi.mock("next/headers", () => ({ cookies: vi.fn() }));
vi.mock("../supabase/server", () => ({ supabaseServer: vi.fn() }));

import { requireRole } from "./session";
import type { CurrentMembership } from "./roles";

const membership = (role: CurrentMembership["role"]): CurrentMembership => ({
  organization: { id: "org-a", name: "Org A", business_type: "distributor", time_zone: "Asia/Kolkata", location: null },
  role,
  status: "active",
});

describe("requireRole", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns the membership when the role is allowed", async () => {
    await expect(requireRole(["owner", "admin"], async () => membership("admin"))).resolves.toEqual(membership("admin"));
  });

  it("shows the 403 page for a wrong role", async () => {
    await expect(requireRole(["owner", "admin"], async () => membership("sales"))).rejects.toThrow("FORBIDDEN");
  });

  it("sends users without an active membership to onboarding", async () => {
    await expect(requireRole(["sales"], async () => null)).rejects.toThrow("REDIRECT /onboarding/workspace");
  });

  it("blocks a manager from the field area and a salesperson from the manager area", async () => {
    await expect(requireRole(["sales"], async () => membership("manager"))).rejects.toThrow("FORBIDDEN");
    await expect(requireRole(["manager"], async () => membership("sales"))).rejects.toThrow("FORBIDDEN");
  });
});
