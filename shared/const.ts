export {
  normalizeBasePath,
  withBasePath,
  stripBasePath,
} from "./basePath";

// Firebase Hosting forwards only this cookie name to Cloud Run rewrites.
export const COOKIE_NAME = "__session";
export const ONE_YEAR_MS = 1000 * 60 * 60 * 24 * 365;
export const UNAUTHED_ERR_MSG = "Please login (10001)";
export const NOT_ADMIN_ERR_MSG = "You do not have required permission (10002)";
