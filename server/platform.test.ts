import { afterEach, describe, expect, it, vi } from "vitest";
import {
  publicPlatformConfig,
  publicPlatformScript,
} from "./_core/publicConfig";
import { getSessionCookieOptions } from "./_core/cookies";
import { COOKIE_NAME } from "../shared/const";
import { notifyOwner } from "./_core/notification";
import { storageKeyFromUrl } from "./learning/assets";
import { safeAssetUrl } from "./learning/validation";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("academy platform hard-cut", () => {
  it("exposes only named public Firebase configuration", () => {
    const env = {
      FIREBASE_PROJECT_ID: "project-test",
      DATABASE_URL: "db-only-test",
      FIREBASE_WEB_API_KEY: "public-browser-test",
      OWNER_UID: "owner-secret-should-not-leak",
    };
    expect(publicPlatformConfig(env)).toMatchObject({
      firebase: {
        projectId: "project-test",
        apiKey: "public-browser-test",
      },
    });
    const script = publicPlatformScript(env);
    expect(script).toContain("__ACADEMY_CONFIG__");
    expect(script).not.toContain("__MANUS_CONFIG__");
    expect(script).not.toContain(env.DATABASE_URL);
    expect(script).not.toContain(env.OWNER_UID);
  });

  it("uses the Firebase-compatible __session cookie with Path scoping", () => {
    expect(COOKIE_NAME).toBe("__session");
    vi.stubEnv("BASE_PATH", "");
    vi.stubEnv("NODE_ENV", "production");
    expect(
      getSessionCookieOptions({
        protocol: "http",
        headers: {},
        get: () => undefined,
      } as never)
    ).toMatchObject({
      secure: true,
      httpOnly: true,
      sameSite: "lax",
      path: "/",
    });
    vi.stubEnv("BASE_PATH", "/academy");
    expect(
      getSessionCookieOptions({
        protocol: "https",
        headers: {},
        get: () => undefined,
      } as never)
    ).toMatchObject({
      secure: true,
      httpOnly: true,
      sameSite: "lax",
      path: "/academy",
    });
  });

  it("retires owner notification without calling external services", async () => {
    const request = vi.fn();
    vi.stubGlobal("fetch", request);
    await expect(
      notifyOwner({ title: "Hello", content: "World" })
    ).resolves.toBe(false);
    expect(request).not.toHaveBeenCalled();
  });

  it("accepts /media/ and legacy /manus-storage/ asset paths", () => {
    expect(safeAssetUrl("/media/learning/a.mp4")).toBe(true);
    expect(safeAssetUrl("/academy/media/learning/a.mp4")).toBe(true);
    expect(safeAssetUrl("/manus-storage/learning/a.mp4")).toBe(true);
    expect(storageKeyFromUrl("/academy/media/learning/a.mp4")).toBe(
      "learning/a.mp4"
    );
    expect(storageKeyFromUrl("/manus-storage/learning/a.mp4")).toBe(
      "learning/a.mp4"
    );
  });
});
