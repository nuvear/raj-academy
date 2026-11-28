export { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";
import { signInWithGoogleIdToken } from "./lib/firebase";

/** Vite base URL including trailing slash (e.g. "/academy/" or "/"). */
export function appBasePath(): string {
  const base = import.meta.env.BASE_URL || "/";
  return base === "/" ? "" : base.replace(/\/$/, "");
}

export function appPath(path: string): string {
  const base = appBasePath();
  if (!path.startsWith("/")) return `${base}/${path}`;
  return `${base}${path}`;
}

/** Google sign-in via Firebase, then exchange the ID token for an HttpOnly __session. */
export async function startLogin(): Promise<void> {
  const idToken = await signInWithGoogleIdToken();
  const response = await fetch(appPath("/api/session"), {
    method: "POST",
    credentials: "include",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ idToken }),
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      error?: string;
    } | null;
    throw new Error(body?.error || "Sign-in failed. Please try again.");
  }
  window.location.assign(appPath("/") || "/");
}
