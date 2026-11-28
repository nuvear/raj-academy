import "dotenv/config";

const required = [
  "DATABASE_URL",
  "FIREBASE_PROJECT_ID",
  "OWNER_UID",
  "GCS_BUCKET",
  "BASE_PATH",
  "PUBLIC_ORIGIN",
];
let failures = 0;
for (const name of required) {
  const value = process.env[name] ?? (name === "OWNER_UID" ? process.env.OWNER_OPEN_ID : undefined);
  if (!value || value.includes("STAGING_")) {
    console.error(`Missing or placeholder setting: ${name}`);
    failures++;
  } else console.log(`Configured: ${name}`);
}
if (process.env.PUBLIC_ORIGIN) {
  try {
    const url = new URL(process.env.PUBLIC_ORIGIN);
    if (url.protocol !== "https:" || url.username || url.password)
      throw new Error();
  } catch {
    console.error("Invalid HTTPS endpoint: PUBLIC_ORIGIN");
    failures++;
  }
}
if (process.env.DATABASE_URL) {
  try {
    const url = new URL(process.env.DATABASE_URL);
    if (url.protocol !== "mysql:") throw new Error();
  } catch {
    console.error("DATABASE_URL must be a MySQL connection URL.");
    failures++;
  }
}
console.log(
  "This checks configuration shape only; it does not test connectivity, Auth domains, or credentials."
);
process.exitCode = failures ? 1 : 0;
