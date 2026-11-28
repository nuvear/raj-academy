import { TRPCError } from "@trpc/server";
import { allLessons, type CourseDocument } from "../../shared/learning";

const STORAGE_MARKERS = ["/media/", "/manus-storage/"] as const;

export function validStorageKey(key: string): boolean {
  return (
    key.length <= 512 &&
    /^[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_.-]+)*$/.test(key) &&
    !key.split("/").some(segment => segment === "." || segment === "..")
  );
}

export function storageKeyFromUrl(url?: string): string | undefined {
  if (!url) return undefined;
  let path = url;
  if (url.startsWith("https://")) {
    const parsed = new URL(url);
    path = parsed.pathname;
    if (
      STORAGE_MARKERS.some(marker => path.includes(marker)) &&
      (parsed.search || parsed.hash)
    )
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "Storage references cannot contain a query or fragment",
      });
  }
  for (const marker of STORAGE_MARKERS) {
    const at = path.indexOf(marker);
    if (at < 0) continue;
    // Accept root or one-segment base prefix: /media/… or /academy/media/…
    if (at > 0 && !/^\/[A-Za-z0-9_-]+$/.test(path.slice(0, at))) continue;
    const key = path.slice(at + marker.length);
    if (!validStorageKey(key))
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "Invalid storage reference",
      });
    return key;
  }
  return undefined;
}

export function documentStorageKeys(document: CourseDocument): string[] {
  const keys = new Set<string>();
  for (const lesson of allLessons(document)) {
    for (const url of [lesson.mediaUrl, lesson.posterUrl]) {
      const key = storageKeyFromUrl(url);
      if (key) keys.add(key);
    }
  }
  for (const resource of document.resources) {
    const derived = storageKeyFromUrl(resource.url);
    if (resource.objectKey) {
      if (
        !validStorageKey(resource.objectKey) ||
        (derived && derived !== resource.objectKey)
      )
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Invalid or inconsistent storage object key",
        });
      keys.add(resource.objectKey);
    }
    if (derived) keys.add(derived);
  }
  return [...keys];
}
