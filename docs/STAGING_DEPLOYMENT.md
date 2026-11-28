# Raj Academy — Staging Deployment Runbook

**Audience:** The receiving engineering/QA team. **Runtime:** Node 22, pnpm 10.18.0, MySQL-compatible database, HTTPS reverse proxy or container hosting. This document supplies deployment instructions; no external staging or public production deployment has been performed or authorized by this task.

## 1. Go/no-go prerequisites

Use a separate staging database and test-account/data set. Never copy the Manus-managed development/published `DATABASE_URL` into staging: those environments share a project database. Obtain a database backup before migrations against an existing receiving environment, and review the checked-in migration SQL.

This application is **not standalone from Manus identity/storage services**. The authorized project operator must supply the environment values below and confirm that the actual HTTPS staging origin and `/api/oauth/callback` are admitted by the Manus OAuth redirect policy. Arbitrary hostnames or loopback callbacks are not assumed accepted. Before committing to an external host, verify the provider supports and authorizes that host. Do not work around an admission failure with mock login or weakened JWT validation.

Storage uploads and signed downloads use the server-side Manus project service. `/manus-storage/<key>` stable media URLs are resolved by the managed Manus gateway, not by the Express app. An external host must provide a supported asset routing/integration solution or use approved durable absolute HTTPS media URLs. Download issuance of a stored `objectKey` uses the configured presign service; test that the receiving environment can reach it. Do not blindly reverse-proxy privileged storage services or put the server credential in browser code. If external-origin integration is unavailable, host staging through an authorized Manus deployment or separately scope a replacement identity/storage adapter with the product owner. Replacing these services is not a completed feature of this handoff.

## 2. Source and toolchain preparation

Verify the archive checksum supplied with the handoff; unpack it in a new directory. Keep the lockfile, migration metadata, `patches/`, and `pnpm-workspace.yaml`.

```sh
node --version                 # Node 22 recommended
corepack enable
corepack prepare pnpm@10.18.0 --activate
pnpm --version                 # 10.18.0
pnpm install --frozen-lockfile
cp .env.example .env
chmod 600 .env
```

If your organization manages Node/pnpm without Corepack, install the same pinned pnpm through its approved toolchain process. Do not edit dependency versions to bypass a locked-install error. Docker is an alternative build/runtime; it is not required for local checks.

## 3. Environment and secrets

Populate `.env` for CLI work or inject equivalent values through the hosting secret manager. Never commit them. The source archive contains only `.env.example`.

| Setting                            | Purpose                                                                                      |
| ---------------------------------- | -------------------------------------------------------------------------------------------- |
| `NODE_ENV=production`, `PORT=3000` | Production execution and listener; reverse proxy forwards the chosen port.                   |
| `DATABASE_URL`                     | Isolated MySQL URL with appropriate network/TLS permissions. A secret.                       |
| `MANUS_PROJECT_ID`                 | Authorized OAuth application ID; browser-safe public value.                                  |
| `MANUS_OAUTH_PORTAL_URL`           | Approved HTTPS browser authorization service.                                                |
| `MANUS_OAUTH_API_URL`              | HTTPS token exchange/identity service. Server-facing.                                        |
| `MANUS_JWT_SECRET`                 | Authorized project's signing secret for HS256 application sessions. A secret.                |
| `OWNER_OPEN_ID`                    | Explicit, verified initial administrator's actual Manus `openId`, not email or display name. |
| `MANUS_API_URL`, `MANUS_API_KEY`   | Authorized runtime storage service and server-only credential.                               |

`/api/platform/config.js` exposes only named public OAuth settings. Do not create `VITE_DATABASE_URL`, `VITE_MANUS_API_KEY`, or a browser signing secret. Use HTTPS on the browser-visible origin. Session cookie is Firebase-compatible `__session`. On www.rajagobalan.com/academy use `BASE_PATH=/academy`, Path=/academy and SameSite=Lax. Root Manus Preview may still use SameSite=None. OAuth CSRF uses a short-lived signed pending `__session` from `/api/oauth/start` (Hosting strips other cookies).

```sh
pnpm staging:check
```

The preflight checks presence and basic URL/configuration shape without printing secret values. It **does not** establish connectivity, credential validity, redirect admission, asset routing, or readiness.

## 4. Prepare the database and demo data

Stop conflicting schema changes and take the receiving database's approved backup. Apply committed migrations, not `db:push` in release automation:

```sh
pnpm db:migrate
pnpm db:seed
```

`0000_initial_users.sql` creates the initial identity table. The next migration extends the role enum and creates course/profile/enrollment/completion/response/audit-revision/upload/seed-history tables and their indexes/relations. No automatic startup migration or role bootstrap is used. The explicit seed creates a versioned original-demo course; repeats must not overwrite teachers' later edits. A seed may perform approved asset uploads, so configure storage before running it. Inspect output, exit status, and seeded course availability; do not assume a nonempty table means initialization completed.

Do not fabricate accounts or tokens as a substitute for authentication. A fresh setup remains logged out until a real session is established.

## 5. Build and start

### Node process

```sh
pnpm check
pnpm test
pnpm build
pnpm start
```

`pnpm build` includes Vite client output and bundled server entrypoint; both must exist. Run the process under the team's standard supervised container/service manager and secret injection. Container filesystem state is not durable application data.

### Docker

The included Dockerfile pins pnpm, performs a frozen install, compiles client and server, exposes port 3000, and starts `dist/index.js`. The image build needs no database or signing credentials.

```sh
docker build -t raj-academy:staging-candidate .
docker run --name raj-academy-staging --env-file .env \
  -p 127.0.0.1:3000:3000 raj-academy:staging-candidate
```

This is a foreground example; use the team's normal supervisor/orchestrator for deployment. CLI preparation scripts require dev dependencies, retained by this image. Run database/seed/owner preparation explicitly through a controlled job, not on every replica startup. Do not bake `.env` into the image; the delivered `.dockerignore` excludes it. Managed Manus publication replaces its own build-context ignore rules; secrets still must never be committed.

Configure the HTTPS proxy to preserve the application origin, forward `/api/*`, serve SPA paths through the app, support byte-range media delivery where applicable, and permit the upload JSON envelope (base64 expands bytes). The file limit is **12 MiB**; Express allows a larger JSON body solely for encoding overhead. Do not cache authenticated API responses publicly. Do not add headers that prohibit the cross-site Manus Preview iframe. Font loading requires Google Fonts domains in CSP, or bundle appropriately licensed fonts and update the CSS.

## 6. Initial administrator and teachers

Have the intended owner complete actual Manus login once against the configured application, so an OAuth-verified user record exists. Determine the correct `openId` through the authorized identity service or a trusted database operator; it is not an email address. Verify the identity belongs to the intended owner. Configure `OWNER_OPEN_ID` through secret/environment management.

```sh
pnpm admin:bootstrap --open-id '<verified-existing-owner-openId>'
```

The bootstrap must reject a missing configured owner, a mismatching requested identity, or an identity that has never signed in. It promotes only that verified existing owner record and is repeat-safe. It never assigns admin to the first arbitrary visitor. Do not use this script to bypass the application's admin role UI for routine staff management.

The administrator opens `/teacher/users` to grant teacher access. A teacher creates and manages their own courses. Administrators can manage the original-demo course when its owner is unassigned. Refresh the authenticated application after a role change; server permission checks reload database roles rather than trusting client claims.

## 7. Health and smoke checks

```sh
curl -fsS https://YOUR_APPROVED_STAGING_HOST/api/health
curl -fsS https://YOUR_APPROVED_STAGING_HOST/api/ready
curl -fsS https://YOUR_APPROVED_STAGING_HOST/manus-routes.json
curl -fsS 'https://YOUR_APPROVED_STAGING_HOST/api/trpc/learning.catalog'
```

Health is a lightweight liveness endpoint. `/api/ready` returns 200 only when the learning database tables can be queried, otherwise 503; it does not verify OAuth, storage, asset bytes, or seed content. The route manifest must return JSON, not SPA HTML. Catalog should include the explicitly seeded published demo or an authorized team's published course; verify actual data, not just HTTP 200.

In a clean real-account browser, execute the receiving team's acceptance scenarios: signup/login and profile, enrollment, reading/manual completion, supplied demo or teaching media and speed, submission-based completion, private project persistence, gate denial/unlock and real download, logout denial, teacher authoring/draft preview, publish snapshot isolation/conflict recovery, report/review, and admin role grant/revoke. Use two learners and two teachers to test negative ownership boundaries. Record actual results in `ACCEPTANCE_TESTS.md`. Do not write QA fixture identities or destructive fault tests into the Manus-managed shared database.

## 8. Media, resources, and security limits

Teacher uploads enforce role, allowed MIME/extension/signature, safe filename, strict base64, and 12 × 1,024 × 1,024 bytes server-side. Supported formats include PDF, ZIP, safe plain text/Markdown/CSV, common image formats, MP4/WebM, and supported audio. Large production videos need an approved media delivery solution outside the small-upload limit. Adding upload records is not a promise of runtime listing/deletion or malware scanning.

Storage-backed download issuance uses presigned URLs with provider-documented approximately one-hour lifetime. The application verifies enrollment, published availability, resource membership, and any required completion before issuance. Public/static demo files and external URLs have different protection: an already known link can be copied. Gating is **not DRM**. Unpublishing or relocking prevents new issuance but cannot promise immediate revocation of previously issued/downloaded bytes. Stable media paths are not confidential merely because a card is locked.

Durable object keys also require recorded uploader ownership or an explicit course asset grant. Saving/publishing checks storage references in media, posters and resources; issuing a resource checks the published course's grant. Administrators may grant known registered assets, and the explicit demo seed records its own course grants. Knowing another course's storage key is not permission to attach it to an unrelated course or mint a fresh signed link. Apply all delivered additive migrations before startup/seed; do not bypass this registry when migrating asset metadata.

The original reference recording, licensed workbook, and full teaching assets are excluded from the source handoff. The source includes original-demo material and its explicit labels. Captions/transcripts for unavailable source recordings are not supplied. Content teams must review teaching quality, rights, and accessibility before launch.

## 9. Release and rollback

Record candidate Git SHA/archive checksum, image digest, migration journal version, environment identifiers, and smoke evidence without secrets. Keep the prior compatible image and an approved database backup. Back up object metadata and bytes through available authorized operator/storage processes; the runtime API has no listing/deletion/export promise. A database backup alone does not back up assets.

On an application defect, roll back to the prior image/source release only if it remains compatible with the additive schema. Do not automatically reverse/drop tables or migration history: that would destroy retained records and may require separate approval. For data corruption, isolate traffic/writes and use the receiving team's tested restore process; expect loss of changes after its backup point. Restore procedures and fault tests must be rehearsed in a disposable environment, not asserted from this runbook.

Unpublish an individual course through the authorized teacher UI when only its content needs withdrawal; this preserves learner data. Existing issued links may remain usable. Do not delete learning records as a substitute for a rollback.

## 10. Handoff decision

External staging is a **conditional go** only after isolated credentials/database, approved callbacks/origins, external asset routing, verified owner bootstrap, real provider smoke checks, and manual learner/teacher/admin/security/accessibility signoff. The included validation report separates automated evidence from pending checks. A successful source build is not proof of staging deployment or unconditional acceptance.
