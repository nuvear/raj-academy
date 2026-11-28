/**
 * Only these public values may reach the browser. Never serialize process.env.
 * Firebase web API keys are public client identifiers (restricted by Auth domain).
 */
export function publicPlatformConfig(env: NodeJS.ProcessEnv = process.env) {
  return {
    firebase: {
      apiKey:
        env.FIREBASE_WEB_API_KEY ?? "AIzaSyBf5kCKnr3TCqE5LaQAHOTiCJmEQlVzUGE",
      authDomain:
        env.FIREBASE_AUTH_DOMAIN ?? "rajagobalan-site.firebaseapp.com",
      projectId: env.FIREBASE_PROJECT_ID ?? "rajagobalan-site",
      appId:
        env.FIREBASE_WEB_APP_ID ?? "1:537634522206:web:f97f3b1d15caa018ea60cf",
    },
    basePath: (env.BASE_PATH ?? "").trim() === "/" ? "" : (env.BASE_PATH ?? "").trim(),
  };
}

export function publicPlatformScript(
  env: NodeJS.ProcessEnv = process.env
): string {
  const json = JSON.stringify(publicPlatformConfig(env)).replaceAll(
    "<",
    "\\u003c"
  );
  return `window.__ACADEMY_CONFIG__=${json};`;
}
