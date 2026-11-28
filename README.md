# Raj Academy

Raj Academy is a business line of Innuir Pte Ltd. An educational website built from an authorized screen-recording reference: warm ivory reading surfaces, near-black navigation, electric lime accents, editorial serif headings, and a custom Raj seal. Login/signup and teacher authoring/publishing/management are approved additions to the reference.

## Product

The learner application has a catalog, overview, enrollment/resume, collapsible syllabus, reading/video/audio/prompt/project lessons, playback speed, durable completion, private reflections, teacher feedback, and gated toolkit downloads. Teachers create/edit/reorder courses, modules, lessons and resources; preview drafts; publish immutable snapshots; unpublish without deleting learning records; report progress; and review submissions. Administrators manage roles; initial administrator setup is an explicit verified-owner operation.

Demo teaching material is original, not the licensed reference course. Full source teaching media and the original workbook were not supplied. Replace demo material with authorized content before production. AI activities are copyable prompts, not a live AI-chat service.

## Source map

| Location                                                      | Responsibility                                                             |
| ------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `client/src/pages/learning`, `client/src/components/learning` | Reference-themed learner/authentication experience                         |
| `client/src/pages/teacher`, `client/src/components/teacher`   | Authorized teacher/admin interface                                         |
| `shared/learning.ts`                                          | Typed course documents, progress, responses and helpers                    |
| `server/learning`                                             | Validation, authorization, transactions, persistence and asset APIs        |
| `server/_core`                                                | Express, real Manus OAuth, validated JWT sessions and public config        |
| `drizzle`                                                     | MySQL schema, additive migrations and journal                              |
| `scripts`                                                     | Explicit demo seed, verified-owner bootstrap and staging preflight         |
| `docs`                                                        | Requirements, acceptance scenarios/evidence, staging and asset disclosures |

React 19 / TypeScript 5.9 / Vite / Express / tRPC / Drizzle / MySQL. Node 22 is the documented runtime; pnpm is pinned to **10.18.0**. Keep the lockfile, workspace dependency permissions and `patches/`.

## Development with authorized dependencies

```sh
corepack enable
corepack prepare pnpm@10.18.0 --activate
pnpm install --frozen-lockfile
cp .env.example .env
# Configure an isolated database and authorized Manus OAuth/storage credentials.
pnpm staging:check
pnpm db:migrate
pnpm db:seed
pnpm dev
```

The listener defaults to port 3000 and honors `PORT`. Do not copy the managed Manus database DSN to a receiving-team environment. Managed development and publication share a project database; no destructive/fault-injection fixtures should run there.

Real Manus OAuth is required for authenticated learning and staff access. Manus storage is required for durable uploads and signed storage-backed downloads. Runtime secrets belong in secret/environment management, never source control or `VITE_*` variables. `/manus-storage/` routing is supplied by Manus, not Express; external-origin requirements are explicit in the staging runbook.

## Checks and production

```sh
pnpm check
pnpm test
pnpm build
pnpm start
curl -fsS http://127.0.0.1:3000/api/health
```

`pnpm build` emits client `dist/public/` and server `dist/index.js`; `build:static` alone is not the full product. Health confirms process liveness, not provider or database readiness.

Read [Staging Deployment](docs/STAGING_DEPLOYMENT.md), [Requirements](docs/REQUIREMENTS.md), [Acceptance Tests](docs/ACCEPTANCE_TESTS.md), and [Validation Report](docs/VALIDATION_REPORT.md). Command evidence is not blanket acceptance. Real account login, staff workflows, mobile/assistive-technology review, provider behavior and receiving-team staging signoff must be recorded when actually exercised.

Saving a source checkpoint is not publication. This handoff does not authorize public publishing or external staging deployment. The original screen recording and all secrets are excluded from the source archive.
