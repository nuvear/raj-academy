# Raj Academy Hosting Release — 28 November 2026

## Outcome

**Live path:** https://www.rajagobalan.com/academy  
**Cloud Run:** `raj-academy` revision `raj-academy-00001-88l`  
**Direct URL:** https://raj-academy-olazdd633a-uc.a.run.app  
**Image:** `us-central1-docker.pkg.dev/rajagobalan-site/cloud-run-source-deploy/raj-academy@sha256:58789eda55e1a8ffdd495fe4f3e3f6b40d6c4127453ac3a1b842a1253650abea`  
**Cloud Build:** `4ee81a96-518e-4508-bd7e-d066155a3f81` SUCCESS  

**Hosting:**  
- Previous version: `sites/rajagobalan-site/versions/dea28925fcb28160`  
- Candidate/released version: `sites/rajagobalan-site/versions/c163cba91a809b68`  
- Release: `sites/rajagobalan-site/releases/1795828994218000`  
- Rewrites added: `/academy`, `/academy/**` → `raj-academy`

**Database:** Cloud SQL `raj-academy-mysql` / database `raj_academy`; migrations applied. Demo seed and owner bootstrap **not** completed (Manus secrets still placeholders).

## Live checks performed

| Check | Result |
| --- | --- |
| `https://www.rajagobalan.com/academy/api/health` | 200 `{"status":"ok"}` |
| `https://www.rajagobalan.com/academy/api/ready` | 200 `{"status":"ready"}` |
| Direct Run `/api/health` and `/academy/api/health` | 200 |
| Catalog | 200 empty array (no seed yet) |
| `/`, `/diary`, `/100days` | Respond (307/200/303) — no Hosting wipe |

## Remaining operator actions

1. Replace Secret Manager placeholders with real Manus values (`raj-academy-manus-*`, `raj-academy-owner-open-id`).
2. Admit OAuth origin `https://www.rajagobalan.com` and callback `/academy/api/oauth/callback` in Manus.
3. Re-run `pnpm db:seed` (via Cloud SQL Auth Proxy) once storage credentials work.
4. Owner signs in once; set `OWNER_OPEN_ID`; run `pnpm admin:bootstrap`.
5. Complete real-account acceptance scenarios.

## Rollback

- Hosting: release previous version `dea28925fcb28160` if no later unrelated release; otherwise clone latest and remove only `/academy` rewrites.
- App: route traffic to a prior Cloud Run revision when one exists.
- Retain Cloud SQL data.
