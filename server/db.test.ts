import { afterEach, describe, expect, it, vi } from "vitest";
const state = vi.hoisted(() => ({
  values: vi.fn(),
  update: vi.fn(),
  end: vi.fn().mockResolvedValue(undefined),
}));
vi.mock("mysql2/promise", () => ({
  default: { createPool: () => ({ end: state.end }) },
}));
vi.mock("drizzle-orm/mysql2", () => ({
  drizzle: () => ({
    insert: () => ({
      values: (value: unknown) => {
        state.values(value);
        return {
          onDuplicateKeyUpdate: (value: unknown) => state.update(value),
        };
      },
    }),
  }),
}));
import { closeDb, getDb, upsertUser } from "./db";
afterEach(async () => {
  await closeDb();
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});
describe("login role safety", () => {
  it("leaves new users at the database learner default even if a caller passes a role", async () => {
    vi.stubEnv("DATABASE_URL", "mock-only");
    await upsertUser({ openId: "unit-user", role: "admin" });
    expect(state.values.mock.calls[0][0]).not.toHaveProperty("role");
    expect(state.update.mock.calls[0][0].set).not.toHaveProperty("role");
  });
  it("does not automatically promote or re-promote configured owner on login", async () => {
    vi.stubEnv("DATABASE_URL", "mock-only");
    vi.stubEnv("OWNER_OPEN_ID", "unit-owner");
    await upsertUser({ openId: "unit-owner" });
    expect(state.values.mock.calls[0][0]).not.toHaveProperty("role");
    expect(state.update.mock.calls[0][0].set).not.toHaveProperty("role");
  });
  it("fails closed without DB configuration and releases finite script connections", async () => {
    vi.stubEnv("DATABASE_URL", "");
    expect(await getDb()).toBeNull();
    await expect(upsertUser({ openId: "test" })).rejects.toThrow(
      "not available"
    );
    vi.stubEnv("DATABASE_URL", "mock-only");
    await getDb();
    await closeDb();
    expect(state.end).toHaveBeenCalledOnce();
  });
});
