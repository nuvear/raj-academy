# Raj Academy — Acceptance Tests and Signoff

**Baseline:** `REQUIREMENTS.md`, approved `plan.md` and `TODO.md`, shared learning model.  
**Prepared:** 28 November 2026.  
**Execution summary:** 112 automated tests passed; type check and full build passed. End-to-end scenarios below remain pending full execution, with partial evidence in sections 4–5.

This document combines the scenario/signoff baseline with actual partial development evidence. Automated tests, source review and selected anonymous HTTP checks do not establish complete real-account, browser or staging acceptance. Record each full scenario's actual results when executed. Public publishing and external staging deployment are not authorized by the current task.

## 1. How to execute and record results

Use an isolated disposable development/test database and test object-storage namespace. Do not run destructive/fault-injection checks on the shared Manus development/published database or on real learner records. External staging checks require separate authorization and provider configuration first.

Record once per execution batch: candidate commit/checkpoint or source-archive identifier; date/time; executor; application URL/environment; OS/Node/pnpm versions; database/migration version; auth/storage configuration identifiers without secrets; browser/device/viewport; test fixture version. Retest on the final candidate when intervening fixes affect a result.

For each scenario, replace the initial status with Pass, Fail, Blocked, or an explicitly justified Not applicable only after execution. Append: **Actual result**, **Evidence** (command output, screenshot, sanitized request/response, or log reference), **Executor/date**, and **Defect/retest reference**. Evidence must not contain session tokens, secrets, or private learner text. A blocked provider integration is not a pass. Automated tests may support a result but do not substitute for visual/manual checks.

### Shared fixtures

Prepare the following in the isolated environment using documented setup commands or authorized administrator operations:

- Visitor browser with no session; learner A and learner B (`user`); teacher T1 and teacher T2; configured-owner administrator ADM. New-user N is registered during authentication tests.
- T1-owned course C1 and T2-owned course C2. C1 is published and enrolls A and B. T1 has no ownership/authorization for C2. C2 has an enrolled learner and a submitted project to test cross-course denial.
- A separate original-demo course with all eight required module titles. Do not assume temporary fixture courses retain the initial course's structure.
- C1 lessons L-manual (manual reading), L-video (media video), L-audio (media audio), L-prompt (copyable prompt), and L-project (submission project), with playable original sample media where required. R-open is an ungated resource and R-video is a resource gated on L-video. Both use valid test storage objects; a clearly labeled original-demo workbook ZIP is available.
- Published C1 version P1 and a separate editable draft D1 with a known revision. Record stable IDs, initial completion state, and database counts so repeat/concurrency checks are meaningful.

Where an asset, account, script, or configured provider is unavailable, record the unmet prerequisite as **Blocked** when execution is attempted; do not invent playback, download, or authentication evidence.

## 2. Scenarios

### AT-001 — Original-demo identity and reference visual review

**Requirements:** R-001, R-003, R-034.  
**Prerequisites:** Final candidate; original-demo course; supplied recording available locally for authorized review; desktop viewport 1440 × 900.

**Steps:**

1. Open the demo overview and syllabus. Read the original-demo notice and inspect all eight module names and their order against R-001.
2. Compare overview, course reading/media, and toolkit screens with the reviewed walkthrough. Inspect ivory/near-black/lime use, rail, reading width, serif headings, fine rules, and completion treatment.
3. Inspect branding on the rail, authentication pages, and mobile header. Read sample lesson/resource descriptions and missing-media notices.

**Expected results:** Exact required module titles/order; meaningful original-demo content; Raj Academy branding (Raj seal wordmark; Innuir Pte Ltd business line) replaces M consistently; the editorial design closely matches the reference character. No claim that unavailable source videos/audio/workbook/scripts were reproduced, and no claim this is the licensed source course. Record visual deviations rather than assuming a screenshot comparison passed.

**Status:** Not run — pending execution.

### AT-002 — Screen inventory, syllabus, and lesson sequence

**Requirements:** R-002, R-004, R-007.  
**Prerequisites:** A enrolled in a published multi-module course with completion data; T1 and ADM accounts.

**Steps:**

1. As A, use Overview, Course, Toolkit, and Projects; verify the active destination and displayed course.
2. Open/close the syllabus, expand/collapse two modules, and scroll through the full lesson list.
3. Open a middle lesson and use previous/next across a module boundary; repeat at the first and last lesson.
4. Open login/signup, teacher course list/editor/preview/reports/review, and administrator roles with appropriate accounts.

**Expected results:** All specified screen families exist; syllabus shows current lesson, accurate completed/total module counts, and overall progress; navigation preserves published order with safe sequence endpoints. Completion banner is lime and reflects persisted completion/action, not an unsaved success. Staff screens are additions, not claims of observed video screens.

**Status:** Not run — pending execution.

### AT-003 — Reading, audio speed, prompt copying, and missing media

**Requirements:** R-005, R-006, R-027.  
**Prerequisites:** A enrolled; readable original lesson, playable sample audio/video, prompt, and an authorized draft/fixture with absent or failing media.

**Steps:**

1. Open the reading lesson and inspect title, description, minutes, and long serif prose.
2. Play/pause/seek the sample video/audio; select a non-default audio playback speed and verify the selected rate actually affects playback.
3. Copy a prompt and paste it into a local text field; repeat with clipboard permission denied.
4. Open the missing/failing media lesson; use retry if provided.

**Expected results:** Supported kinds render meaningful content and usable controls; copied text equals the displayed prompt. Clipboard failure reports failure and offers a usable manual-copy fallback. Missing/failing media is clearly unavailable, with no fabricated playback or completion. No live AI chat or community backend is introduced.

**Status:** Not run — pending execution.

### AT-004 — Real login/signup, learner onboarding, and logout

**Requirements:** R-008, R-010, R-012.  
**Prerequisites:** Configured Manus authentication/callback origin; new account N; a clean browser profile.

**Steps:**

1. Open the branded signup entry, complete the actual provider flow, and return to the application.
2. Submit onboarding with a missing required field, then valid values; finish onboarding.
3. Inspect N's server-recorded role via authorized administration: it must be `user`. Log out and sign in again.
4. Confirm onboarding does not repeat after completion. Log out; revisit a private project URL and make a protected API request.
5. Start login again but cancel or induce a controlled provider error.

**Expected results:** Real provider authentication establishes a session; validation preserves input; onboarding persists; no role choice/elevation or payment collection. Logout removes usable browser authentication, private requests are denied, and stale cached private content is not presented as authenticated data. Cancellation/failure is actionable and recoverable.

**Status:** Not run — pending execution.

### AT-005 — OAuth CSRF state/nonce mismatch rejection

**Requirements:** R-009, R-026.  
**Prerequisites:** Isolated auth test environment or callback test harness; two independent browser profiles; no real tokens included in evidence.

**Steps:**

1. Start legitimate login in browser A and record the initiating state/nonce using a sanitized test harness.
2. Attempt callback completion with a different state, missing state, missing initiating cookie, expired state, and A's state in browser B.
3. Check each response and session-cookie/database effects. Then complete a fresh valid callback in its initiating browser as the control.

**Expected results:** Each invalid/mismatched state is rejected with no authenticated session or privileged account change. A valid fresh callback succeeds. Errors do not disclose credentials or sensitive callback material. Reusing state is not accepted where the provider/application flow marks it consumed.

**Status:** Not run — pending execution.

### AT-006 — JWT application binding, expiry, and secure cookies

**Requirements:** R-008, R-009, R-011.  
**Prerequisites:** Isolated QA token fixtures/harness; valid A session, expired signed token, wrong-application signed token, malformed/tampered token; configured HTTPS environment for cookie inspection.

**Steps:**

1. Make the same protected progress/project request using a valid token as a control.
2. Repeat using each invalid token fixture and with no token.
3. Attempt a client-supplied role/identity override while using an ordinary learner session.
4. Inspect production HTTPS session cookie flags and logout behavior without copying its value into evidence.

**Expected results:** Only the valid expected-application session authenticates. Expired, wrong-app, tampered/malformed, and absent tokens are denied without private data or writes. Client identity/role overrides have no effect. Secure, HttpOnly, and cross-site-compatible SameSite configuration is appropriate for the configured HTTPS authentication flow; logout clears the usable session.

**Status:** Not run — pending execution.

### AT-007 — Role management and configured-owner bootstrap

**Requirements:** R-010, R-011, R-031.  
**Prerequisites:** Isolated database; ADM configured owner; ordinary visitor/learner; documented bootstrap command; role API known from implementation.

**Steps:**

1. With no owner configuration, run the documented bootstrap command and register the first arbitrary visitor. Inspect roles.
2. With mismatched owner configuration, repeat bootstrap for an unrelated account.
3. Configure ADM correctly and run bootstrap twice; inspect affected users.
4. As a learner and as T1, call the role-change API directly to grant teacher/admin, including a self-promotion request.
5. As ADM, grant a test learner teacher access, verify authorization, then revoke it and repeat a teacher mutation.

**Expected results:** Missing/mismatched owner fails safely; first visitor remains learner; only configured owner is bootstrapped and repeats are harmless. Non-admin role changes fail regardless of UI manipulation. Authorized grant/revoke persists and revoked privileges are denied on subsequent protected requests without relying on an old client role cache.

**Status:** Not run — pending execution.

### AT-008 — Negative ownership, membership, and private-record access

**Requirements:** R-011, R-013, R-016, R-024, R-025.  
**Prerequisites:** Shared fixtures; B has private progress/response/feedback; T1 has no C2 authorization; unenrolled learner U.

**Steps:**

1. As A, replace learner/response IDs with B's in progress, response, and feedback reads/updates.
2. As U, directly request C1 progress mutations, project save/submit, and resource issuance without enrollment.
3. As T1, replace C1 IDs with C2 IDs in draft read/save, preview/publish, upload, report, and submission-review operations.
4. Repeat a representative protected read/write as an unauthenticated visitor; use allowed own-course operations as controls.

**Expected results:** Forbidden operations fail server-side, reveal no private data, and leave target records unchanged. Authorized controls succeed. A hidden/visible button does not determine authorization; identifiers alone are insufficient permission.

**Status:** Not run — pending execution.

### AT-009 — Enrollment availability and idempotence

**Requirements:** R-013, R-027.  
**Prerequisites:** Published course not yet joined by A; draft/unpublished course; recorded initial enrollment count.

**Steps:**

1. Attempt enrollment as visitor, then as A into draft/unpublished course.
2. Enroll A into the published course; issue the same request twice and retry after a simulated lost response.
3. Reload and sign out/in; inspect enrollment rows and available resume/learn actions.

**Expected results:** Only authenticated enrollment in the published course succeeds. One logical learner/course enrollment exists after repeats; persisted state survives sessions and no false success appears for denied/unavailable enrollment.

**Status:** Not run — pending execution.

### AT-010 — Durable progress and current published IDs

**Requirements:** R-004, R-014, R-022.  
**Prerequisites:** A enrolled; course with four current lessons, two completed; known last lesson; authorized T1; disposable empty-course shared-model fixture.

**Steps:**

1. Verify two-of-four progress is 50% and module totals agree. Reload and sign out/in to confirm resume and completion persist.
2. Repeat completion for an already completed lesson; attempt an unknown/stale lesson ID through the API.
3. Publish a valid revision removing one completed lesson, retaining another, and adding new lessons; compare progress only against current IDs.
4. Remove the old resume lesson and reload. Check empty-course completion calculation through the shared-model test/harness.

**Expected results:** Duplicate IDs count once; unknown/current-invalid IDs cannot be written; stale stored IDs do not inflate the current percentage. Current-lesson fraction is rounded according to the shared helper; empty course returns zero. Resume uses a surviving lesson or safe fallback rather than a broken route.

**Status:** Not run — pending execution.

### AT-011 — Manual and media completion enforcement

**Requirements:** R-006, R-007, R-015, R-017.  
**Prerequisites:** A enrolled, incomplete L-manual/L-video/L-audio, playable sample media, locked R-video.

**Steps:**

1. Open L-manual without completing it; then explicitly mark complete and reload.
2. Open/play only part of L-video; request manual completion against the media-rule lesson through the API.
3. Play L-video to its supported completion event; inspect persisted progress, banner, and R-video. Repeat the event.
4. Play L-audio to completion and verify persistence. Cause a completion-write failure and retry after restoring service.

**Expected results:** Reading/opening alone does not complete; valid manual action persists. Opening/partial playback/manual-rule bypass does not complete a media-rule lesson. Successful media completion unlocks the linked resource and is repeat-safe. Failed writes show an error, not a completed banner. This validates ordinary UX/rule behavior, not tamper-proof watch tracking.

**Status:** Not run — pending execution.

### AT-012 — Private project draft, submission, and completion

**Requirements:** R-015, R-016, R-027.  
**Prerequisites:** A enrolled with incomplete L-project configured for submission completion; B enrolled separately.

**Steps:**

1. Save A's project text as a draft; reload and verify exact saved text and draft status.
2. Attempt an empty/invalid submission, then submit valid saved text. Repeat submission after a simulated lost response.
3. Verify completion only after successful submission and inspect response row count/status.
4. Sign in as B and request A's response directly; return to A and verify persistence.

**Expected results:** Drafts persist privately but do not complete the lesson. Invalid submission preserves editable/saved work and does not complete. Valid submission is durable, transitions to submitted, completes according to rule, and repeats do not create duplicate logical responses. B cannot view/edit A's response.

**Status:** Not run — pending execution.

### AT-013 — Toolkit gates and demo workbook download

**Requirements:** R-001, R-017, R-019.  
**Prerequisites:** Valid stored R-open, R-video, original-demo workbook ZIP; visitor, unenrolled U, and enrolled A with L-video initially incomplete.

**Steps:**

1. Inspect locked/unlocked cards as A. Directly request both resource links as visitor and U.
2. As A, request R-open and the gated R-video before completion; try a resource ID from another course and a nonexistent ID.
3. Complete L-video through the valid path and request R-video again.
4. Download/open the demo workbook ZIP and compare its filename/content label with the resource description.

**Expected results:** Enrollment is required even for an ungated resource; locked/wrong-course/nonexistent resources cannot issue valid links. The linked video completion unlocks R-video. Download is a real readable original-demo ZIP, not a claim to contain the missing source workbook. Card state and server authorization agree.

**Status:** Not run — pending execution.

### AT-014 — Issued-link expiry and protection limitations

**Requirements:** R-019, R-022, R-032.  
**Prerequisites:** Provider configured to issue signed/time-limited links in isolated test storage; documented lifetime/provider behavior; A authorized for a resource; T1 authorized to unpublish.

**Steps:**

1. Issue and use a link while A is authorized; record provider/lifetime without recording the full sensitive URL.
2. Unpublish or relock the course/resource and request a new link.
3. Test the previously issued link before and after its configured expiration/revocation point.
4. Inspect API metadata and handoff documentation; inspect any author-supplied external media-link warning.

**Expected results:** New issuance is denied after access removal. Existing links follow provider lifetime/revocation behavior and expire when configured; immediate invalidation is not falsely promised. No storage credentials/unrestricted object keys usable as access credentials leak. Documentation clearly says issuance gates are not DRM and external links have different protection limits. A provider that cannot supply the documented expiry behavior is a blocker/deviation, not a silently accepted pass.

**Status:** Not run — pending execution.

### AT-015 — Upload limits, type validation, and ownership

**Requirements:** R-011, R-018, R-026.  
**Prerequisites:** T1-owned draft; configured isolated storage; test fixtures: valid small PDF/ZIP/media, otherwise valid supported file exactly 12 MiB, same type 12 MiB plus one byte, empty file, unsupported executable, MIME/extension mismatch, unsafe filename/key; storage failure injection.

**Steps:**

1. Upload valid supported samples and the valid exactly-limit fixture as T1; save/reload the attachment metadata and retrieve through an authorized path.
2. Submit oversized, empty, executable/unsupported, MIME-mismatched, and unsafe-name/key files directly to the upload API, bypassing browser validation.
3. Repeat a valid upload as learner A, visitor, and T2 against T1's course.
4. Simulate storage write failure during an otherwise valid upload; inspect document and object metadata after recovery.

**Expected results:** Valid supported uploads at or below 12 MiB persist durably. Oversize/invalid/unauthorized uploads are rejected server-side with no usable attachment or false success. The approved allowlist and exact 12 × 1,024 × 1,024-byte boundary are enforced. Storage failure is actionable and does not leave a published attachment pointing to a falsely successful upload.

**Status:** Not run — pending execution.

### AT-016 — Authoring fields and invalid-document rejection

**Requirements:** R-005, R-015, R-020, R-026.  
**Prerequisites:** T1-owned draft; course editor and direct draft-save/publish API available.

**Steps:**

1. Create/edit a course, module, and each supported lesson kind; set description/text/minutes, media/download metadata, completion rules, and a resource gate; save/reload.
2. Submit malformed documents, duplicate module/lesson/resource IDs, nonexistent gate references, incompatible kind/completion rules, and unsafe URL schemes through the server API.
3. Place inert test script/XSS payloads into author text and learner project text; render them in isolated learner/preview/review screens.

**Expected results:** Valid authored fields persist with stable existing IDs. Invalid combinations/references/documents cannot save/publish as valid content, and errors preserve editable work. Rendered text does not execute scripts; unsafe URL schemes do not become executable links. Missing completion rules are handled consistently as manual.

**Status:** Not run — pending execution.

### AT-017 — Ordering and private draft preview

**Requirements:** R-011, R-021, R-028.  
**Prerequisites:** T1-owned published P1 with differing draft D1; enrolled A; two modules with multiple lessons.

**Steps:**

1. As T1, reorder modules and lessons using the available controls, including keyboard operation; save and open draft preview.
2. Verify preview order, original draft text/media, completion-rule and gate configuration, and draft-mode label.
3. As visitor, A, and unauthorized T2, attempt the preview URL/API directly; inspect A's ordinary course page.

**Expected results:** Saved draft order appears in a clearly labeled preview and is keyboard-operable. Authorized preview does not promote a publication. Unauthorized callers cannot read D1, and ordinary learners still see P1 until publish.

**Status:** Not run — pending execution.

### AT-018 — Published snapshot isolation, unpublish, and republish

**Requirements:** R-013, R-014, R-017, R-022.  
**Prerequisites:** T1-owned P1; A enrolled with progress/project/feedback; recorded published content/version; T1 can publish/unpublish.

**Steps:**

1. Change D1 title/text/order and save, without publishing; reload A's lesson/course.
2. Publish the valid latest draft with its current revision; verify learner reads and resource gates refer to the same new snapshot.
3. Edit the draft again without publishing; inspect learner content.
4. Unpublish, attempt learner course access/new enrollment/new resource issuance, then republish. Inspect retained enrollment, valid progress, submissions, and feedback.

**Expected results:** Draft saves never mutate P1; publication atomically exposes a consistent new snapshot; later edits cannot mutate it. Unpublished content is unavailable to learners/new enrollment/new link issuance but retained records are not deleted. Authorized staff retain management access. Republish restores access under current-version progress/gate rules.

**Status:** Not run — pending execution.

### AT-019 — Concurrent draft save and stale publication

**Requirements:** R-022, R-023, R-027.  
**Prerequisites:** Two authorized editor tabs/sessions open the same draft at revision r; recorded initial published snapshot.

**Steps:**

1. Tab A changes title and saves with revision r; record returned revision.
2. Tab B changes text and submits its stale revision r. Verify stored draft remains A's saved version.
3. Attempt publish from Tab B using stale revision r; inspect learner snapshot.
4. Use the conflict recovery/reload path, reconcile B's unsaved edit against latest content, and save/publish with the current revision.

**Expected results:** Exactly the current-revision operation succeeds; stale saves/publish fail explicitly without silent overwrite or unintended publication. B receives a reload/reconcile path with recoverable unsaved work where feasible. A later valid save/publish succeeds with a persisted consistent revision and visible truthful outcome.

**Status:** Not run — pending execution.

### AT-020 — Persisted reports and course scope

**Requirements:** R-011, R-014, R-024, R-026.  
**Prerequisites:** C1/C2 fixtures with known enrollment/progress totals; empty teacher-owned course; T1, T2, ADM.

**Steps:**

1. As T1, inspect C1 status, enrollments, and learner progress against recorded database fixtures.
2. Publish a changed lesson set and refresh reports; compare current-version calculation with the learner view.
3. Attempt C2 reports as T1 through URL and API; inspect C2 as its authorized teacher/admin control.
4. View an empty report, then inject a report/database failure.

**Expected results:** Reports show real persisted data and current published progress; unauthorized courses are denied. Empty data is distinguished from unavailable data, with loading/error/retry states rather than invented metrics or a false zero result.

**Status:** Not run — pending execution.

### AT-021 — Authorized submission review and learner feedback

**Requirements:** R-011, R-016, R-025.  
**Prerequisites:** A's valid submitted C1 project; T1/T2/ADM; A and B sessions.

**Steps:**

1. As T1, locate A's submission, inspect text/status, save feedback, and mark reviewed; reload review screen.
2. As A, reload Projects and inspect own feedback/review status.
3. As B, request A's feedback; as A, attempt feedback/review-state mutation; as T2, attempt C1 review mutation.

**Expected results:** Authorized review persists response, feedback, reviewed state, and timestamp; only A and authorized staff can read it. Learners cannot author teacher feedback or review state; unrelated teacher and learner requests fail without target changes. Feedback is not posted to a public gallery.

**Status:** Not run — pending execution.

### AT-022 — Unavailable database, storage, auth, and network

**Requirements:** R-006, R-018, R-026, R-027, R-030.  
**Prerequisites:** Isolated fault-injection setup; unsaved editor/project text; baseline stored records; recoverable provider connections.

**Steps:**

1. Simulate database failure during enrollment, completion, project save, and draft publish; inspect UI and persisted records after recovery.
2. Simulate storage failure during upload/download issuance and media network failure during playback.
3. Simulate authentication provider failure and client network interruption during a protected read/write.
4. Restore each dependency, use the offered retry/recovery path, and inspect sanitized server/client logs.

**Expected results:** Clear non-sensitive failure/loading states and truthful outcomes; no fake enrollment/completion/upload/publish, false empty reports, or discarded unsaved text where preservation is feasible. Restored operations can recover without security bypass or corrupted publication. Logs/errors reveal no credentials/tokens/private responses.

**Status:** Not run — pending execution.

### AT-023 — Timeout retry and duplicate-action safety

**Requirements:** R-013, R-015, R-016, R-023, R-027.  
**Prerequisites:** Isolated harness can persist a write then drop its response; recorded enrollment/completion/response/revision counts.

**Steps:**

1. Double-click enrollment/completion/submit while a request is in flight; inspect loading/disabled behavior.
2. For enrollment, completion, and project submission, persist the first write but suppress its response; retry exactly the same action and inspect row counts/state.
3. Persist a draft save but drop its response; retry with the old revision, then reload/reconcile. Repeat a publish request after uncertain response.

**Expected results:** No duplicate logical enrollment, completion, or project response; in-flight controls prevent accidental repeats. Revision-controlled save/publish repeats either safely return the existing outcome or conflict and offer recovery, never overwrite newer content or create a misleading success. UI reconciles with actual server state after retry.

**Status:** Not run — pending execution.

### AT-024 — Deep links and invalid-route recovery

**Requirements:** R-002, R-007, R-014, R-026, R-027.  
**Prerequisites:** A enrolled; valid course/lesson/project deep links; nonexistent and removed lesson IDs; visitor browser.

**Steps:**

1. Open valid learner deep links directly, reload, then use browser back/forward through lessons and Toolkit/Projects.
2. Open nonexistent course, nonexistent/removed lesson, and unauthorized project URLs.
3. Open a protected deep link as visitor, authenticate, and verify the resulting destination is safe and meaningful.

**Expected results:** Legitimate links recover course/progress state and valid order; bad/stale links show a clear safe fallback/not-found state, not a blank screen or leaked record. Authentication routing does not bypass enrollment/ownership and does not lead to an unsafe external redirect.

**Status:** Not run — pending execution.

### AT-025 — Keyboard, focus, labels, and assistive feedback

**Requirements:** R-021, R-028.  
**Prerequisites:** Final candidate; keyboard-only browser; screen reader or accessibility inspection; learner, teacher, and admin fixtures.

**Steps:**

1. Without a mouse, navigate login/onboarding, rail, drawer, accordions, media, prompt copy, completion, project save/submit, editor ordering, publication, review, and roles.
2. Open the mobile syllabus overlay; test focus order, Escape, and focus return to opener.
3. Inspect heading/landmark/label/control names and announcements for validation, save, and errors; distinguish locked/completed states without color alone.
4. Set browser zoom to 200% and inspect readable contrast and usable forms/navigation.

**Expected results:** Controls are reachable/operable with visible focus; overlay behavior is logical and not trapping unexpectedly; outcomes and validation are perceivable; labels and hierarchy are meaningful. Content remains usable at zoom. Any caption/transcript limitation for unsupplied media is disclosed rather than falsely claimed as delivered.

**Status:** Not run — pending execution.

### AT-026 — Responsive layouts, font fallback, and reduced motion

**Requirements:** R-003, R-004, R-029.  
**Prerequisites:** Final candidate at 375 × 812, 768 × 1024, and 1440 × 900; reduced-motion setting; ability to block web-font requests.

**Steps:**

1. At each viewport inspect overview, long reading, media, Toolkit, Projects, editor, reports, and review.
2. Open/close the narrow-screen syllabus and expand a long module; inspect scrolling and page width.
3. Enable reduced motion and repeat drawer/page transitions; then block font requests and reload.

**Expected results:** Compact mobile navigation/closable overlay, stacked editor fields, no horizontal page overflow, readable desktop columns and usable controls. Normal motion is restrained in the approved range; reduced-motion preference is respected. Safe font fallbacks keep text and navigation available.

**Status:** Not run — pending execution.

### AT-027 — Explicit seed and bootstrap retry safety

**Requirements:** R-001, R-010, R-031.  
**Prerequisites:** Fresh isolated database with migrations; delivered runbook's exact seed/admin commands; configured ADM; recorded course/user counts. Command names must come from the delivered scripts, not be invented by the tester.

**Steps:**

1. Record and run the explicit seed command; inspect original-demo labeling, eight module names, stable records, and roles.
2. Edit a seeded draft through the editor; rerun seed and compare entity counts/content.
3. Run the owner bootstrap command twice; inspect all users for unexpected promotions.
4. Repeat in a fresh isolated database with missing database/owner configuration; record failures and partial-record checks.

**Expected results:** Seed/bootstrap are deliberate, repeat-safe, and documented; no duplicate demo entities, overwritten teacher edits, or unrelated role elevation. Missing dependencies/configuration fail actionably without partial privileged changes. Merely visiting the site never triggers role bootstrap.

**Status:** Not run — pending execution.

### AT-028 — Clean install, type check, automated tests, and full build

**Requirements:** R-030, R-033.  
**Prerequisites:** Fresh source checkout/archive; supported Node environment; pnpm 10.18.0 as specified by `packageManager`; supplied lockfile; required non-secret test/build environment configuration.

**Steps:**

1. From the project root run `pnpm install --frozen-lockfile`.
2. Run `pnpm check`, `pnpm test`, and `pnpm build` separately, capturing each command, exit code, and output.
3. Confirm the full build emits the client bundle and `dist/index.js`; do not substitute `build:static` for the full build.
4. With isolated configured runtime dependencies, start using `pnpm start` and verify the runbook's health/smoke route and one server-backed learner read.

**Expected results:** Locked install, TypeScript check, automated tests, and full client/server build exit successfully without invented test counts. Production start can serve the application and configured backend. Failures and skipped tests are recorded explicitly; a green build alone does not establish manual/staging acceptance.

**Status:** Not run — pending execution.

### AT-029 — Additive migration and durable restart behavior

**Requirements:** R-014, R-016, R-018, R-022, R-030, R-032.  
**Prerequisites:** Isolated pre-migration database with backup and baseline records; delivered additive migrations; configured storage; documented restore/rollback procedure.

**Steps:**

1. Review delivered migration SQL for unexpected drops/destructive changes; apply with `pnpm db:migrate` to the isolated database and record migration state.
2. Save enrollment/progress, project/feedback, draft/published versions, and an uploaded resource; restart the application runtime/container.
3. Reauthenticate and verify all records and authorized resource retrieval after restart.
4. Exercise the documented rollback/restore path only in the disposable environment and verify the restored baseline.

**Expected results:** Migrations are additive/reviewed and preserve existing records; runtime restarts do not lose database or object-storage state. The receiving environment does not reference the shared Manus database. Rollback/restore instructions work for their documented scope and warn about backing up data and release compatibility; do not assume dropping migrations is safe rollback.

**Status:** Not run — pending execution.

### AT-030 — Handoff inspection and authorized staging manual signoff

**Requirements:** R-008, R-009, R-018, R-019, R-032, R-033, R-034.  
**Prerequisites:** Final source archive and runbook. For runtime staging steps only: separate explicit authorization, isolated receiving-team database, approved auth callback/origin, configured storage, and receiving-team reviewer.

**Steps:**

1. Inspect archive for source, lockfile, additive migrations, explicit seed/admin scripts, secret-free environment example, Docker definition, and install/auth/storage/health/smoke/rollback instructions. Check exclusion of secrets, dependencies/caches, and the original recording.
2. Compare every required runtime environment variable with the example/runbook; verify Manus auth/storage credentials and origin/callback registration are disclosed, not assumed automatic.
3. If staging deployment is not separately authorized, stop before deploying and record the staging portion pending/blocked. Do not convert an archive inspection into a staging pass.
4. Once authorized, have the receiving team follow the Docker/runbook setup using its isolated dependencies, then perform real login/signup, learner enrollment/media/progress/download/project, teacher edit/publish/report/review, and admin role smoke checks.
5. Manually review reference fidelity, responsive/accessibility behavior, and the security denial controls on the final staging candidate; record results, deviations, asset limitations, and rollback readiness.

**Expected results:** Complete usable handoff with no secrets/source recording and explicit service dependencies. Arbitrary origins are not claimed automatically accepted. Staging is neither deployed nor declared validated without authorization and execution. Final review records actual evidence and remaining blockers, including unavailable source teaching assets; no automatic public publication occurs.

**Status:** Not run — pending execution.

## 3. Requirement coverage index

This index locates evidence scenarios; it is not a coverage-pass claim.

- R-001: AT-001, AT-013, AT-027.
- R-002: AT-002, AT-024.
- R-003: AT-001, AT-026.
- R-004: AT-002, AT-010, AT-026.
- R-005: AT-003, AT-016.
- R-006: AT-003, AT-011, AT-022.
- R-007: AT-002, AT-011, AT-024.
- R-008: AT-004, AT-006, AT-030.
- R-009: AT-005, AT-006, AT-030.
- R-010: AT-004, AT-007, AT-027.
- R-011: AT-006, AT-007, AT-008, AT-015, AT-017, AT-020, AT-021.
- R-012: AT-004.
- R-013: AT-008, AT-009, AT-018, AT-023.
- R-014: AT-010, AT-018, AT-020, AT-024, AT-029.
- R-015: AT-011, AT-012, AT-016, AT-023.
- R-016: AT-008, AT-012, AT-021, AT-023, AT-029.
- R-017: AT-011, AT-013, AT-018.
- R-018: AT-015, AT-022, AT-029, AT-030.
- R-019: AT-013, AT-014, AT-030.
- R-020: AT-016.
- R-021: AT-017, AT-025.
- R-022: AT-010, AT-014, AT-018, AT-019, AT-029.
- R-023: AT-019, AT-023.
- R-024: AT-008, AT-020.
- R-025: AT-008, AT-021.
- R-026: AT-005, AT-015, AT-016, AT-020, AT-022, AT-024.
- R-027: AT-003, AT-009, AT-012, AT-019, AT-022, AT-023, AT-024.
- R-028: AT-017, AT-025.
- R-029: AT-026.
- R-030: AT-022, AT-028, AT-029.
- R-031: AT-007, AT-027.
- R-032: AT-014, AT-029, AT-030.
- R-033: AT-028, AT-030.
- R-034: AT-001, AT-030.

## 4. Signoff record — complete after execution

**Candidate/environment:** Manus Cloud source candidate; exact saved checkpoint is recorded in the delivery archive's `SOURCE_MANIFEST.json`. Ubuntu / Node v22.23.4 / pnpm 10.18.0.  
**Executed by/date:** Manus implementation checks, 28 November 2026 (UTC evidence logs use 27 November).  
**Overall decision:** Automated development evidence recorded; full acceptance and receiving-team staging signoff remain pending.  
**Passed / failed / blocked / pending scenarios:** No complete end-to-end scenario is declared passed from unit tests alone. The scenario statuses above remain pending full execution; partial evidence below does not override their prerequisites.  
**Open defects, severity, owner, and retest plan:** Seven source-review findings were sent for focused fixes; final remediation and regression evidence are recorded in `VALIDATION_REPORT.md` and `docs/evidence/`. Final live-account retests are pending.  
**External prerequisites and asset limitations:** Manus auth/callback approval, database, durable storage, and receiving-team staging configuration must be verified. Full source-course teaching media/workbook/scripts were not supplied; delivered content is original demo content.  
**Approved deviations and approver:** None recorded.  
**Learner/teacher/admin/security/accessibility reviewers:** Pending.  
**Receiving-team handoff acceptance:** Pending.  
**Deployment authorization:** Not granted by this task; obtain separately before any external staging/public publication.

A final signoff must identify any checks still pending. Archive delivery, successful type/build checks, or a completed visual screenshot review alone is not evidence that every scenario has passed.

## 5. Executed partial evidence — not blanket scenario acceptance

| Related scenarios              | Actual check and result                                                                                                                                                                                                                                                                     | Remaining execution                                                                                                                                            |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AT-001, AT-002, AT-024         | Seeded published catalog has eight required modules, 40 original-demo lessons and five resources. Resolved Preview overview renders authored title and syllabus without the earlier missing-schema course error. Static manifest contains 13 page routes and is checked against App routes. | Full reference visual comparison, authenticated screen inventory and deep-link flow.                                                                           |
| AT-005, AT-006, AT-008         | Actual anonymous progress request returns 401. Callback with invalid synthetic state/no nonce cookie returns 403 before identity creation. Session/unit authorization tests supplement these checks.                                                                                        | Full valid-provider callback, expiry/cookie/multi-account negative controls.                                                                                   |
| AT-004, AT-007                 | Real Continue with Manus was attempted in the automated browser; it reached about:blank without a valid application session. OWNER_OPEN_ID was not configured; no arbitrary visitor was elevated.                                                                                           | Real user provider completion and verified owner-bootstrap/browser role flows.                                                                                 |
| AT-011–AT-023                  | Automated service/validation/upload/teacher/draft tests and focused storage-grant regressions exercise synthetic unit fixtures. In-memory repositories and stubbed provider calls are explicitly not live deployed accounts.                                                                | Real persistence, playback, upload/download expiry, teacher publishing/review, fault injection and multi-account UI flows in isolated receiving-team services. |
| AT-013, AT-015, AT-027, AT-029 | Real original workbook ZIP integrity checked. Explicit migration/seed output and repeat evidence appear in backend preparation logs; protected asset grants have an additive migration. Docker ZIP exclusion was corrected.                                                                 | Authenticated ZIP issuance/opening, exact live upload boundaries, isolated restart/rollback rehearsal.                                                         |
| AT-025, AT-026                 | Source review confirms focus/reduced-motion/responsive styling and controls.                                                                                                                                                                                                                | Keyboard/screen-reader/200% zoom/mobile browser signoff.                                                                                                       |
| AT-028                         | Frozen dependency installation, TypeScript, standard tests and full client/server build are captured separately in the latest `docs/evidence/environment.txt` and logs.                                                                                                                     | Production startup with isolated dependencies and real-account smoke checks.                                                                                   |
| AT-030                         | Source packaging and service-dependent staging instructions supplied; source/archive checksum identifies the candidate.                                                                                                                                                                     | External staging deployment is not authorized or performed; receiving-team provider/asset routing and manual signoff remain pending.                           |

Read `VALIDATION_REPORT.md` for exact evidence boundaries and `STAGING_DEPLOYMENT.md` before any receiving-team execution. Do not translate an individual unit-test pass into an end-to-end scenario pass.
