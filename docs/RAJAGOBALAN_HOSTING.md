# Raj Academy on www.rajagobalan.com

**Live URL:** https://www.rajagobalan.com/academy  
**GCP project:** `rajagobalan-site` · **Region:** `us-central1`  
**Cloud Run service:** `raj-academy`  
**Database:** Cloud SQL MySQL instance `raj-academy-mysql`, database `raj_academy`  
**Private media:** GCS bucket `rajagobalan-site-academy-private`  
**Hosting:** `/academy` + `/academy/**` rewrites to Cloud Run.

## Architecture

Firebase Hosting rewrites `/academy` and `/academy/**` to Cloud Run `raj-academy`. The app uses `BASE_PATH=/academy`, Firebase Auth (Google), session cookie `__session` (Path=/academy, SameSite=Lax, HttpOnly), and private GCS with V4 signed URLs via `/media/<key>` (legacy `/manus-storage/<key>` still resolves after import).

`users.openId` stores the Firebase Auth uid. Administrator bootstrap uses `OWNER_UID` (that uid) after the owner has signed in once — never promote an arbitrary first visitor.

## External gates

| Gate | Status |
| --- | --- |
| GCP project / Cloud SQL / GCS IAM | Confirmed for coding environment |
| Firebase Auth authorized domains include `www.rajagobalan.com` | Operator confirm before go-live |
| Cloud Run runtime SA: Cloud SQL client + GCS objectAdmin + tokenCreator | Required for sessions + signed URLs |
| Verified `OWNER_UID` bootstrap | After first real Google login |

Do not mock authentication or promote an arbitrary first visitor.

## Secrets / env (names only)

- `DATABASE_URL` (Secret Manager: `raj-academy-database-url`)
- `FIREBASE_PROJECT_ID` (`rajagobalan-site`)
- `OWNER_UID` (Firebase Auth uid of the verified owner)
- `GCS_BUCKET` (`rajagobalan-site-academy-private`)
- `BASE_PATH` (`/academy`)
- `PUBLIC_ORIGIN` (`https://www.rajagobalan.com`)
- `SESSION_DAYS` (optional, default 7, max 14)

ADC on Cloud Run provides Firebase Admin and GCS credentials. No `MANUS_*` variables.

## Release checklist

1. Build image with `BASE_PATH=/academy`; deploy digest to `raj-academy` with the env/secrets above (drop all `MANUS_*`).
2. Confirm Firebase Auth Google provider + authorized domains.
3. Run migrate (+ later: seed / data import) against Cloud SQL.
4. Verify `/api/health`, `/academy/api/ready`, Google sign-in → `__session`, private APIs 401 when anonymous.
5. Regression: `/`, `/diary`, `/100days`.

## Rollback

- App: shift Cloud Run traffic to prior revision.
- Hosting: release previous Hosting version, or clone latest and remove only `/academy` rewrites.
- Keep Cloud SQL / GCS data unless deletion was requested.
