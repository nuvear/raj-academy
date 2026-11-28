import { normalizeBasePath } from "../../shared/basePath";

/** Runtime configuration — Manus credentials are no longer used. */
export const ENV = {
  get firebaseProjectId() {
    return process.env.FIREBASE_PROJECT_ID ?? "rajagobalan-site";
  },
  get databaseUrl() {
    return process.env.DATABASE_URL ?? "";
  },
  /** Firebase Auth uid of the verified initial administrator (not email). */
  get ownerUid() {
    return process.env.OWNER_UID ?? process.env.OWNER_OPEN_ID ?? "";
  },
  get isProduction() {
    return process.env.NODE_ENV === "production";
  },
  get gcsBucket() {
    return process.env.GCS_BUCKET ?? "rajagobalan-site-academy-private";
  },
  /** "" at root; "/academy" when hosted under www.rajagobalan.com/academy. */
  get basePath() {
    return normalizeBasePath(process.env.BASE_PATH);
  },
  get publicOrigin() {
    return (process.env.PUBLIC_ORIGIN ?? "").replace(/\/$/, "");
  },
  get sessionDays() {
    const n = Number(process.env.SESSION_DAYS ?? "7");
    return Number.isFinite(n) && n > 0 && n <= 14 ? n : 7;
  },
};
