import type { CookieOptions, Request } from "express";
import { ENV } from "./env";

function isSecure(req: Request) {
  if (req.protocol === "https") return true;
  const get = typeof req.get === "function" ? req.get.bind(req) : null;
  const forwarded = get ? get("x-forwarded-proto") : undefined;
  if (forwarded?.split(",")[0]?.trim() === "https") return true;
  return ENV.isProduction;
}

/**
 * Firebase Hosting only forwards `__session` to Cloud Run.
 * Path must match BASE_PATH so the cookie is scoped to /academy.
 */
export function getSessionCookieOptions(req: Request): CookieOptions {
  const path = ENV.basePath || "/";
  return {
    httpOnly: true,
    path,
    sameSite: "lax",
    secure: isSecure(req),
  };
}
