import type { IRouter, Request, Response } from "express";
import { validStorageKey } from "./assets";
import { storageGetSignedUrl } from "../storage";
import { learningRepository } from "./repository";
import { ENV } from "../_core/env";
import { withBasePath } from "../../shared/basePath";

/**
 * Proxies private object reads through a short-lived GCS V4 signed GET.
 * Only keys registered as known uploads or course asset grants are signed.
 * Gated toolkit downloads still go through learning.download after enrollment checks.
 * Issuance gates are not DRM.
 */
async function proxyKnownAsset(req: Request, res: Response, rawKey: string) {
  try {
    const key = decodeURIComponent(rawKey).replace(/^\/+/, "");
    if (!key || !validStorageKey(key)) {
      res.status(400).json({ error: "Invalid storage key" });
      return;
    }

    const repo = await learningRepository();
    if (!(await repo.knownAsset(key))) {
      res.status(404).json({ error: "Not found" });
      return;
    }

    const url = await storageGetSignedUrl(key);
    res.set("Cache-Control", "private, no-store");
    res.redirect(302, url);
  } catch (error) {
    console.error(
      "[StorageProxy]",
      error instanceof Error ? error.message : "unknown error"
    );
    res.status(503).json({ error: "Storage unavailable" });
  }
}

export function registerStorageProxy(app: IRouter) {
  app.get(/^\/media\/(.+)$/, (req, res) => {
    const match = req.path.match(/^\/media\/(.+)$/);
    void proxyKnownAsset(req, res, match?.[1] ?? "");
  });

  // Legacy Manus path shape — still resolve after objects are imported into GCS.
  app.get(/^\/manus-storage\/(.+)$/, (req, res) => {
    const match = req.path.match(/^\/manus-storage\/(.+)$/);
    void proxyKnownAsset(req, res, match?.[1] ?? "");
  });
}

/** Public media URL recorded in course documents (path-aware). */
export function publicStorageUrl(objectKey: string): string {
  return withBasePath(ENV.basePath, `/media/${objectKey}`);
}
