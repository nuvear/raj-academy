/** Normalize BASE_PATH: "" for root, or "/academy" style (no trailing slash). */
export function normalizeBasePath(raw?: string | null): string {
  const value = (raw ?? "").trim();
  if (!value || value === "/") return "";
  return `/${value.replace(/^\/+|\/+$/g, "")}`;
}

export function withBasePath(basePath: string, path: string): string {
  const base = normalizeBasePath(basePath);
  if (!path.startsWith("/")) return `${base}/${path}`;
  return `${base}${path}`;
}

export function stripBasePath(basePath: string, path: string): string {
  const base = normalizeBasePath(basePath);
  if (!base) return path;
  if (path === base) return "/";
  if (path.startsWith(`${base}/`)) return path.slice(base.length);
  return path;
}
