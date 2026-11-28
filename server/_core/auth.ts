import { parse as parseCookieHeader } from "cookie";
import type { Request } from "express";
import { ForbiddenError } from "@shared/_core/errors";
import { COOKIE_NAME } from "@shared/const";
import type { User } from "../../drizzle/schema";
import * as db from "../db";
import { firebaseAuth } from "./firebaseAdmin";

/**
 * Authenticate from Firebase Admin session cookie (__session).
 * Manus JWTs and Bearer Preview tokens are intentionally rejected.
 */
export async function authenticateRequest(req: Request): Promise<User> {
  const cookies = parseCookieHeader(req.headers.cookie ?? "");
  const sessionCookie = cookies[COOKIE_NAME];
  if (!sessionCookie) {
    throw ForbiddenError("Invalid session cookie");
  }

  let decoded;
  try {
    decoded = await firebaseAuth().verifySessionCookie(sessionCookie, true);
  } catch {
    throw ForbiddenError("Invalid session cookie");
  }

  const openId = decoded.uid;
  if (!openId) throw ForbiddenError("Invalid session cookie");

  const signedInAt = new Date();
  let user = await db.getUserByOpenId(openId);
  if (!user) {
    await db.upsertUser({
      openId,
      name: decoded.name || null,
      email: decoded.email ?? null,
      loginMethod:
        typeof decoded.firebase?.sign_in_provider === "string"
          ? decoded.firebase.sign_in_provider
          : "google.com",
      lastSignedIn: signedInAt,
    });
    user = await db.getUserByOpenId(openId);
  }

  if (!user) throw ForbiddenError("User not found");

  await db.upsertUser({ openId: user.openId, lastSignedIn: signedInAt });
  return user;
}
