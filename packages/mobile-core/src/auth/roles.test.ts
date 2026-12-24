import { appForRole, canUseApp } from "./roles";

describe("canUseApp", () => {
  it("lets owners, admins and managers use the Admin app only", () => {
    for (const role of ["owner", "admin", "manager"] as const) {
      expect(canUseApp("admin", role)).toBe(true);
      expect(canUseApp("sales", role)).toBe(false);
    }
  });

  it("lets salesmen use the Sales app only", () => {
    expect(canUseApp("sales", "sales")).toBe(true);
    expect(canUseApp("admin", "sales")).toBe(false);
  });

  it("gives accounts and missing roles no app", () => {
    expect(appForRole("accounts")).toBeNull();
    expect(appForRole(null)).toBeNull();
    expect(canUseApp("admin", undefined)).toBe(false);
  });

  it("points each role at its app", () => {
    expect(appForRole("owner")).toBe("admin");
    expect(appForRole("sales")).toBe("sales");
  });
});
