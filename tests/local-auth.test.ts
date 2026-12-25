import { beforeEach, describe, expect, it, vi } from "vitest";

const mockState = vi.hoisted(() => ({
  storage: new Map<string, string>(),
  user: null as { id: number; openId: string } | null,
}));

vi.mock("expo-secure-store", () => ({
  getItemAsync: vi.fn(async (key: string) => mockState.storage.get(key) ?? null),
  setItemAsync: vi.fn(async (key: string, value: string) => {
    mockState.storage.set(key, value);
  }),
  deleteItemAsync: vi.fn(async (key: string) => {
    mockState.storage.delete(key);
  }),
}));

vi.mock("react-native", () => ({
  Platform: { OS: "android" },
}));

vi.mock("@/lib/_core/auth", () => ({
  getUserInfo: vi.fn(async () => mockState.user),
  setUserInfo: vi.fn(async (user: { id: number; openId: string }) => {
    mockState.user = user;
  }),
  clearUserInfo: vi.fn(async () => {
    mockState.user = null;
  }),
}));

import {
  isLocalLoggedIn,
  loginLocal,
  logoutLocal,
} from "../lib/_core/local-auth";

describe("local demo authentication", () => {
  beforeEach(() => {
    mockState.storage.clear();
    mockState.user = null;
    vi.clearAllMocks();
  });

  it("rejects incorrect credentials", async () => {
    await expect(loginLocal("admin", "wrong")).resolves.toBe(false);
    expect(mockState.storage.has("warehouse_local_demo_session")).toBe(false);
    expect(mockState.user).toBeNull();
  });

  it("accepts the demo credentials and saves the user", async () => {
    await expect(loginLocal("admin", "123456")).resolves.toBe(true);

    expect(mockState.storage.get("warehouse_local_demo_session")).toBe("active");
    expect(mockState.user).toMatchObject({
      id: -1,
      openId: "warehouse-local-demo-admin",
    });
  });

  it("restores the user when a saved session exists", async () => {
    mockState.storage.set("warehouse_local_demo_session", "active");

    await expect(isLocalLoggedIn()).resolves.toBe(true);

    expect(mockState.user).toMatchObject({
      id: -1,
      openId: "warehouse-local-demo-admin",
    });
  });

  it("clears the local session and user on logout", async () => {
    mockState.storage.set("warehouse_local_demo_session", "active");
    mockState.user = { id: -1, openId: "warehouse-local-demo-admin" };

    await logoutLocal();

    expect(mockState.storage.has("warehouse_local_demo_session")).toBe(false);
    expect(mockState.user).toBeNull();
    await expect(isLocalLoggedIn()).resolves.toBe(false);
  });
});
