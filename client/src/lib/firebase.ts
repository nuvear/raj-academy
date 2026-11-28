import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  type Auth,
} from "firebase/auth";

type AcademyConfig = {
  firebase?: {
    apiKey?: string;
    authDomain?: string;
    projectId?: string;
    appId?: string;
  };
};

declare global {
  interface Window {
    __ACADEMY_CONFIG__?: AcademyConfig;
  }
}

const FALLBACK = {
  apiKey: "AIzaSyBf5kCKnr3TCqE5LaQAHOTiCJmEQlVzUGE",
  authDomain: "rajagobalan-site.firebaseapp.com",
  projectId: "rajagobalan-site",
  appId: "1:537634522206:web:f97f3b1d15caa018ea60cf",
};

function firebaseOptions() {
  const fromWindow = window.__ACADEMY_CONFIG__?.firebase;
  return {
    apiKey: fromWindow?.apiKey || FALLBACK.apiKey,
    authDomain: fromWindow?.authDomain || FALLBACK.authDomain,
    projectId: fromWindow?.projectId || FALLBACK.projectId,
    appId: fromWindow?.appId || FALLBACK.appId,
  };
}

let app: FirebaseApp | null = null;
let auth: Auth | null = null;

export function getFirebaseAuth(): Auth {
  if (auth) return auth;
  app = getApps()[0] ?? initializeApp(firebaseOptions());
  auth = getAuth(app);
  return auth;
}

export async function signInWithGoogleIdToken(): Promise<string> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  const result = await signInWithPopup(getFirebaseAuth(), provider);
  return result.user.getIdToken(/* forceRefresh */ true);
}
