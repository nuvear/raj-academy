# Raj Academy — Backend integration handoff

Raj Academy is a business line of Innuir Pte Ltd. This note covers the learning API, migrations, and seed behavior from the Manus handoff.

## API contract

Public/shared shapes are unchanged. All requested namespaces and endpoint names are implemented in `server/learning/router.ts`, composed by `server/routers.ts`. `learning.download` is a **protected query** and works with `utils.learning.download.fetch({courseId,resourceId})`. Public `learning.catalog` and `learning.course` return only published snapshots, with **every resource URL and objectKey stripped** (filename and gate metadata remain). Public revision is the published revision, not a newer unpublished draft revision.

`learning.enroll`, `resume` and `complete` return `LearnerProgress`. `saveProject` and `teacher.review` return `ProjectResponse`. `profile.update` returns `{onboarded:true,goal}`. `admin.setRole` returns `{id,name,email,role}`. Report name/email and submission userName can be null, matching nullable OAuth user fields. Teacher lists return owned drafts; administrators can edit all courses, including the null-owner seeded demo.

Completion uses **explicit `completionRule`, defaulting to manual if absent**. The media rule accepts finite reported percentages from 90 through 100; this is not tamper-proof playback attestation. Submission-rule lessons require a nonempty submitted/reviewed response. Submitting auto-completes and updates resume; redrafting removes submission-rule completion and relocks its resources. Prompt/project responses support private drafts. Editing a reviewed response archives the prior content/status/feedback in an internal revision table, increments revision and clears current feedback; review and save serialize behind course locks.

Draft saves reject duplicate IDs, invalid gate lesson references, unsafe asset URLs, incompatible rule/kind pairs and mismatched resource keys/URLs. Publish additionally requires course description, at least one nonempty module/lesson, instructional prose, prompt text for prompts, media URLs for actual media lessons and resource download assets. HTTPS and safe `/manus-storage/` paths are accepted; arbitrary URLs are never proxied/fetched by the download API.

Upload maximum is exactly 12 MiB decoded. Base64, filename, extension, MIME and reasonable signatures are checked. PDF, ZIP, MP4, common audio formats, PNG/JPEG/GIF/WebP and UTF-8 plain text/Markdown/CSV are supported; HTML/SVG/executables are not. Random-key durable storage objects are recorded in the upload index. Issued file URLs are not DRM. Static workbook sources exist in the archive, while the course's actual download issuance uses durable stored copies.

## Migration and seed

`pnpm exec drizzle-kit generate` produced checked-in `0001_perfect_mad_thinker.sql` (learning tables plus additive user/teacher/admin enum extension) and `0002_lean_vindicator.sql` (safe expansion of response/feedback fields to MEDIUMTEXT so validated multilingual text fits). Both generated migrations were applied once using `pnpm exec drizzle-kit migrate`; no destructive DDL or fabricated user rows.

Explicit `pnpm exec tsx scripts/seed.ts` succeeded. Seeded course id **1**, slug **data-decision-making**, status **published**, revision **1**, `demo=true`, eight exact module names, **40 original reading/prompt/project lessons** and **five real durable resources**. Instructor is blank, not fabricated. Original source videos/audio are absent and no media lessons/play buttons were invented. Resources: ungated course guide, gated ZIP workbook, decision brief, evidence/options toolkit and commit/review toolkit. Four original Markdown sources plus a deterministic ZIP are under `client/public/resources`; regenerate ZIP with `python3 scripts/generate-workbooks.py`.

The second explicit seed run printed that version was already recorded and preserved all edits. The seed version is `data-decision-making-original-demo-v1`. Finite database connections close on success/failure. Demo owner is null because no configured verified administrator owner was available; admin editing is supported.

## Owner setup blocker

**OWNER_OPEN_ID is absent in the actual project environment.** No arbitrary visitor or invented identity was elevated. Login upserts never change any role, including a configured owner, so administratively demoted owners do not silently regain access.

Bootstrap requires a nonempty configured `OWNER_OPEN_ID`, matching explicit `--open-id`, and an existing authenticated OAuth user. Run:

```sh
OWNER_OPEN_ID=<verified-owner-openId> pnpm exec tsx scripts/bootstrap-admin.ts --open-id <same-verified-owner-openId>
```

Observed missing-owner and mismatched-owner invocations both stopped before any role update. Real privileged browser acceptance remains blocked until the owner signs in and the verified owner configuration/bootstrap is completed.

## Readiness and checks

`GET /api/health` remains liveness. `GET /api/ready` returns 200 `{status:"ready"}` only when the database and all learning tables are available; otherwise 503 `{status:"unavailable"}`. Actual read-only readiness helper returned true after migration. Public catalog was checked against stored seed: 8 modules, 40 lessons, 5 resources, no exposed resource addresses, blank instructor.

Final check evidence is in `/tmp/rajlearn-backend-tests-final.log` and `/tmp/rajlearn-backend-check.log`. Unit tests use only isolated mocks/in-memory repositories, never shared production test records. They cover server role/ownership/session restrictions, CAS/snapshots, private responses, archived feedback, completion/resume/gates, URL/schema validation, unavailable DB and upload signature/12-MiB limits. No commits or publishing performed; package.json was not edited by the backend agent. Starter JWT/OAuth/session/nonce checks are preserved.

## Read-only reviewer security fix: storage-key authority

The confirmed cross-teacher key-laundering defect is fixed. `0003_unusual_stardust.sql` adds `course_asset_grants` (generated/applied additive migration). Every relative or absolute `/manus-storage/` reference in lesson media, posters and resources, plus every resource `objectKey`, is extracted centrally. Save **and** publish require the actor's indexed upload ownership, an existing grant for that exact course/key, or an administrator's explicit use of an already registered asset. Even administrators cannot fabricate authority for an arbitrary unregistered key. Only after passing that check does the transaction create a course-scoped grant; failed CAS rolls it back. Download issuance additionally requires a published snapshot, enrollment, completion gate **and an exact course asset grant**, kept under the transaction lock through signing. URL-only storage resources receive the same checks.

The one-time trusted demo asset-grant upgrade records `data-decision-making-original-demo-v1-asset-grants-v1` and accepts only the original seed namespace plus known workbook filename/signature pattern. It registered the five actual original seed resources without changing their documents or revision. Subsequent seed runs preserve all content and grants without reprocessing edits. Original seed now writes its course grants at creation. No fake upload owner or fabricated account was added.

Isolated regressions cover T1 attaching T2 keys via `objectKey`, relative URL, absolute storage URL, media and poster, bypassed-draft publish, missing-grant download, own uploaded assets, explicit admin grants, seeded null-owner grants, unknown keys and CAS grant rollback. File URLs remain shareable once legitimately issued; the fix prevents unauthorized **fresh signing** through a different course and does not claim DRM.

Real durable resource HEAD checks returned HTTP 200 for all five resources (Markdown sizes 2412/992/1488/1241 bytes; ZIP 3675 bytes). No signed addresses or credentials were logged. The final full test suite and typecheck should be read from the final logs noted above; counts supersede earlier intermediate runs.

## Final observed results (28 November 2026)

Full `pnpm test`: **11 test files passed, 112 tests passed**. `pnpm check`: **passed**. Evidence copies: `docs/evidence/backend-final-tests.log`, `docs/evidence/backend-final-typecheck.log`, and focused `docs/evidence/backend-storage-regressions.log`. Seed rerun preserved content and grant-upgrade versions. Read-only actual database check: readiness true, demo revision still 1, all five exact resource grants true. The high-severity storage laundering regression is fixed without weakening ownership checks. The sole remaining setup blocker is configured verified owner identity plus explicit real-user bootstrap for privileged acceptance; no owner was fabricated/promoted.
