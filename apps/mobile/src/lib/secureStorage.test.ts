import { chunkedStorage, type SecureStoreLike } from "./secureStorage";

jest.mock("expo-secure-store", () => ({}));

function memoryStore(): SecureStoreLike & { keys: () => string[] } {
  const m = new Map<string, string>();
  return {
    getItemAsync: async (k) => m.get(k) ?? null,
    setItemAsync: async (k, v) => void m.set(k, v),
    deleteItemAsync: async (k) => void m.delete(k),
    keys: () => [...m.keys()],
  };
}

describe("chunkedStorage", () => {
  it("round-trips a session larger than one SecureStore value", async () => {
    const store = memoryStore();
    const s = chunkedStorage(store);
    const big = "x".repeat(5000);
    await s.setItem("sb-abc-auth-token", big);
    expect(await s.getItem("sb-abc-auth-token")).toBe(big);
    expect(store.keys().length).toBe(4); // 3 chunks + count
  });

  it("removes every chunk and returns null after removal", async () => {
    const store = memoryStore();
    const s = chunkedStorage(store);
    await s.setItem("k", "y".repeat(4000));
    await s.setItem("k", "short");
    expect(await s.getItem("k")).toBe("short");
    await s.removeItem("k");
    expect(await s.getItem("k")).toBeNull();
    expect(store.keys()).toEqual([]);
  });
});
