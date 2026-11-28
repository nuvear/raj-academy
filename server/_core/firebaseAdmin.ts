import { applicationDefault, getApps, initializeApp } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { ENV } from "./env";

let auth: Auth | null = null;

export function firebaseAuth(): Auth {
  if (auth) return auth;
  if (!getApps().length) {
    initializeApp({
      credential: applicationDefault(),
      projectId: ENV.firebaseProjectId,
    });
  }
  auth = getAuth();
  return auth;
}
