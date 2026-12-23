import { describe, expect, it } from "vitest";
import { decideAccess, homePath, pickMembership, ROLE_HOME, safeNext, type CurrentMembership, type OrganizationSummary } from "./roles";

const org = (id: string): OrganizationSummary => ({
  id, name: `Org ${id}`, business_type: "distributor", time_zone: "Asia/Kolkata", location: null,
});
const m = (id: string, role: CurrentMembership["role"], status = "active") => ({ organization: org(id), role, status });

describe("pickMembership (getCurrentMembership logic)", () => {
  it("returns null when the user has no memberships", () => {
    expect(pickMembership([], null)).toEqual({ current: null, all: [], staleCookie: false });
  });

  it("ignores inactive and invited memberships", () => {
    const r = pickMembership([m("a", "owner", "inactive"), m("b", "sales", "invited")], null);
    expect(r.current).toBeNull();
    expect(r.all).toHaveLength(0);
  });

  it("uses the first active membership when there is no cookie", () => {
    const r = pickMembership([m("a", "manager"), m("b", "owner")], undefined);
    expect(r.current?.organization.id).toBe("a");
    expect(r.current?.role).toBe("manager");
    expect(r.all.map((x) => x.organization.id)).toEqual(["a", "b"]);
  });

  it("uses the organization named by the cookie", () => {
    const r = pickMembership([m("a", "manager"), m("b", "owner")], "b");
    expect(r.current).toEqual({ organization: org("b"), role: "owner", status: "active" });
    expect(r.staleCookie).toBe(false);
  });

  it("flags a cookie that points to an organization without an active membership", () => {
    const r = pickMembership([m("a", "sales"), m("b", "owner", "inactive")], "b");
    expect(r.current?.organization.id).toBe("a");
    expect(r.staleCookie).toBe(true);
  });

  it("flags a cookie for an unknown organization", () => {
    expect(pickMembership([m("a", "sales")], "zzz").staleCookie).toBe(true);
  });

  it("skips rows whose organization is not visible", () => {
    const r = pickMembership([{ organization: null, role: "owner", status: "active" }, m("b", "sales")], null);
    expect(r.current?.organization.id).toBe("b");
  });
});

describe("decideAccess (requireRole logic)", () => {
  const as = (role: CurrentMembership["role"]): CurrentMembership => ({ organization: org("a"), role, status: "active" });

  it("asks for onboarding when there is no membership", () => {
    expect(decideAccess(null, ["owner"])).toBe("no-membership");
  });

  it.each([
    ["owner", ["owner", "admin"], "ok"],
    ["admin", ["owner", "admin"], "ok"],
    ["manager", ["owner", "admin"], "forbidden"],
    ["sales", ["sales"], "ok"],
    ["sales", ["owner", "admin", "manager"], "forbidden"],
    ["accounts", ["accounts"], "ok"],
    ["accounts", ["sales"], "forbidden"],
  ] as const)("%s with %j → %s", (role, allowed, expected) => {
    expect(decideAccess(as(role), allowed)).toBe(expected);
  });
});

describe("homePath", () => {
  it("routes each role to its area", () => {
    expect(ROLE_HOME).toEqual({ owner: "/admin", admin: "/admin", manager: "/manager", sales: "/field", accounts: "/finance" });
  });
  it("sends users without a workspace to onboarding", () => {
    expect(homePath(null)).toBe("/onboarding/workspace");
  });
});

describe("safeNext", () => {
  it.each([
    ["/admin", "/admin"],
    ["/invite/abc?x=1", "/invite/abc?x=1"],
    [null, "/"],
    ["", "/"],
    ["https://evil.example", "/"],
    ["//evil.example", "/"],
    ["/\\evil.example", "/"],
    ["admin", "/"],
  ])("%s → %s", (input, expected) => {
    expect(safeNext(input)).toBe(expected);
  });
});
