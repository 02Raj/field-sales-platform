import { areaForRole } from "./roleHome";

describe("areaForRole", () => {
  it("sends owners, admins and managers to the owner screens", () => {
    expect(areaForRole("owner")).toBe("/(owner)/home");
    expect(areaForRole("admin")).toBe("/(owner)/home");
    expect(areaForRole("manager")).toBe("/(owner)/home");
  });

  it("sends salespeople to the field screens", () => {
    expect(areaForRole("sales")).toBe("/(sales)/today");
  });

  it("has no area for accounts or a missing role", () => {
    expect(areaForRole("accounts")).toBeNull();
    expect(areaForRole(null)).toBeNull();
  });
});
