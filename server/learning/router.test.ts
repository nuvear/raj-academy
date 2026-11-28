import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("../db", () => ({ getDb: vi.fn().mockResolvedValue(null) }));
import { appRouter } from "../routers";
import type { TrpcContext } from "../_core/context";
import { getDb } from "../db";
import { testUser } from "./testing";
import { learningReady } from "./readiness";
function caller(user: TrpcContext["user"] = null) {
  return appRouter.createCaller({
    user,
    req: { headers: {} } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  });
}
afterEach(() => vi.clearAllMocks());
describe("tRPC security and fail closed", () => {
  it("allows public router entry but does not fabricate an empty catalog when DB is unavailable", async () => {
    await expect(caller().learning.catalog()).rejects.toMatchObject({
      code: "SERVICE_UNAVAILABLE",
    });
    await expect(
      caller().learning.course({ slug: "data-decision-making" })
    ).rejects.toMatchObject({ code: "SERVICE_UNAVAILABLE" });
  });
  it("requires a real session before private reads or mutations reach the DB", async () => {
    const api = caller();
    for (const action of [
      () => api.learning.progress({ courseId: 1 }),
      () => api.learning.enroll({ courseId: 1 }),
      () => api.learning.projects({ courseId: 1 }),
      () => api.learning.download({ courseId: 1, resourceId: "guide" }),
      () => api.profile.get(),
      () => api.teacher.list(),
      () => api.admin.users(),
    ])
      await expect(action()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    expect(getDb).not.toHaveBeenCalled();
  });
  it("authenticated calls still fail closed without a configured DB", async () => {
    await expect(
      caller(testUser(1)).learning.enroll({ courseId: 1 })
    ).rejects.toMatchObject({ code: "SERVICE_UNAVAILABLE" });
    await expect(
      caller(testUser(4, "admin")).admin.users()
    ).rejects.toMatchObject({ code: "SERVICE_UNAVAILABLE" });
    expect(await learningReady()).toBe(false);
  });
  it("rejects out-of-range media percentages and malformed IDs before writes", async () => {
    const api = caller(testUser(1));
    for (const percent of [-1, 101, Infinity])
      await expect(
        api.learning.complete({
          courseId: 1,
          lessonId: "lesson",
          mediaPercent: percent,
        })
      ).rejects.toMatchObject({ code: "BAD_REQUEST" });
    await expect(
      api.learning.resume({ courseId: -1, lessonId: "../bad" })
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect(getDb).not.toHaveBeenCalled();
  });
});
