import { Storage } from "@google-cloud/storage";
import { ENV } from "./_core/env";
import { withBasePath } from "../shared/basePath";

const storage = new Storage({ projectId: ENV.firebaseProjectId });

function normalizeKey(relKey: string): string {
  return relKey.replace(/^\/+/, "");
}

function appendHashSuffix(relKey: string): string {
  const hash = crypto.randomUUID().replace(/-/g, "").slice(0, 8);
  const lastDot = relKey.lastIndexOf(".");
  if (lastDot === -1) return `${relKey}_${hash}`;
  return `${relKey.slice(0, lastDot)}_${hash}${relKey.slice(lastDot)}`;
}

function publicMediaUrl(key: string): string {
  return withBasePath(ENV.basePath, `/media/${key}`);
}

export async function storagePut(
  relKey: string,
  data: Buffer | Uint8Array | string,
  contentType = "application/octet-stream"
): Promise<{ key: string; url: string }> {
  const bucket = ENV.gcsBucket;
  if (!bucket) throw new Error("GCS_BUCKET is not configured");
  const key = appendHashSuffix(normalizeKey(relKey));
  const buf =
    typeof data === "string" ? Buffer.from(data) : Buffer.from(data);
  await storage.bucket(bucket).file(key).save(buf, {
    resumable: false,
    contentType,
    metadata: {
      cacheControl: "private, max-age=0, no-store",
    },
  });
  return { key, url: publicMediaUrl(key) };
}

export async function storageGet(
  relKey: string
): Promise<{ key: string; url: string }> {
  const key = normalizeKey(relKey);
  return { key, url: publicMediaUrl(key) };
}

/** Short-lived V4 signed GET URL. Issuance gates are not DRM. */
export async function storageGetSignedUrl(relKey: string): Promise<string> {
  const bucket = ENV.gcsBucket;
  if (!bucket) throw new Error("GCS_BUCKET is not configured");
  const key = normalizeKey(relKey);
  const [url] = await storage
    .bucket(bucket)
    .file(key)
    .getSignedUrl({
      version: "v4",
      action: "read",
      expires: Date.now() + 60 * 60 * 1000,
    });
  return url;
}
