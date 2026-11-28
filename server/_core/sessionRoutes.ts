import type { IRouter, Request, Response } from "express";
import { COOKIE_NAME } from "@shared/const";
import * as db from "../db";
import { getSessionCookieOptions } from "./cookies";
import { ENV } from "./env";
import { firebaseAuth } from "./firebaseAdmin";

const SESSION_MS = () => ENV.sessionDays * 24 * 60 * 60 * 1000;

function allowedOrigin(req: Request): boolean {
  const origin = req.get("origin");
  if (!origin) return true; // same-origin navigations may omit Origin
  const allowed = new Set<string>(
    [
      ENV.publicOrigin,
      "https://www.rajagobalan.com",
      "https://rajagobalan.com",
      "http://127.0.0.1:3000",
      "http://localhost:3000",
    ].filter(Boolean)
  );
  return allowed.has(origin);
}

export function registerSessionRoutes(app: IRouter) {
  app.post("/api/session", async (req: Request, res: Response) => {
    try {
      if (!allowedOrigin(req)) {
        res.status(403).json({ error: "Request origin not allowed." });
        return;
      }
      const idToken =
        typeof req.body?.idToken === "string" ? req.body.idToken : "";
      if (!idToken) {
        res.status(400).json({ error: "idToken is required" });
        return;
      }

      const auth = firebaseAuth();
      let claims;
      try {
        claims = await auth.verifyIdToken(idToken, true);
      } catch {
        res.status(401).json({ error: "Please sign in again." });
        return;
      }

      if (
        !Number.isFinite(claims.auth_time) ||
        Date.now() / 1000 - claims.auth_time > 5 * 60
      ) {
        res.status(401).json({
          error: "Please sign in again to start a fresh session.",
        });
        return;
      }

      const provider = claims.firebase?.sign_in_provider;
      if (provider && provider !== "google.com") {
        res.status(403).json({ error: "Sign in with Google to continue." });
        return;
      }
      if (claims.email && claims.email_verified === false) {
        res
          .status(403)
          .json({ error: "Verify your Google email to continue." });
        return;
      }

      const session = await auth.createSessionCookie(idToken, {
        expiresIn: SESSION_MS(),
      });

      await db.upsertUser({
        openId: claims.uid,
        name: claims.name || null,
        email: claims.email ?? null,
        loginMethod: "google.com",
        lastSignedIn: new Date(),
      });

      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAME, session, {
        ...cookieOptions,
        maxAge: SESSION_MS(),
      });
      res.set("Cache-Control", "private, no-store");
      res.json({ ok: true });
    } catch (error) {
      console.error(
        "[Auth] Session create failed",
        error instanceof Error ? error.message : "unknown"
      );
      res.status(500).json({ error: "Could not create session." });
    }
  });

  app.post("/api/logout", (req: Request, res: Response) => {
    const cookieOptions = getSessionCookieOptions(req);
    res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
    res.set("Cache-Control", "private, no-store");
    res.json({ ok: true });
  });
}
