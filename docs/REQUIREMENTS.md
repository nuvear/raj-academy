# Raj Academy — Requirements Specification

**Baseline:** Approved plan of 27 November 2026; documentation prepared 28 November 2026. Product naming updated to Raj Academy (a business line of Innuir Pte Ltd).  
**Purpose:** Define the agreed product and a testable signoff baseline, not attest that the implementation already meets it.  
**Internal sources:** `plan.md`, `TODO.md`, `shared/learning.ts`, and the supplied review evidence from the local 50-second screen walkthrough. The original recording remains outside the repository and source handoff.

## 1. Scope and evidence boundaries

The website is a branded educational learning experience for **Raj Academy**, a business line of Innuir Pte Ltd, using managed React/TypeScript/Vite, Express/tRPC, and MySQL/Drizzle. Its learner interface follows the supplied walkthrough's ivory, near-black, and lime editorial design, with **Raj Academy replacing the reference M branding** (lime seal retains the italic "Raj" wordmark). Authentication, onboarding, teacher authoring, publishing, reports, private projects, review, and administrator role management are approved additions that were not demonstrated by the recording.

Evidence labels below mean:

- **Observed:** A screen or interaction visible in the reviewed walkthrough. Visibility does not establish its original backend behavior.
- **Required addition:** An approved capability absent from the recording, including the persistence and security needed to make the demonstrated experience real.
- **Approved design/technical constraint:** A decision in the approved plan or shared model, not a claim about the source course.

The recording supplies neither complete teaching scripts nor the actual full teaching videos, audio, or workbook. The eight-module structure will use **original, clearly identified demonstration content**. This is not the licensed source course, and unavailable source material must not be represented as recreated or supplied.

Payments, subscriptions, live AI chat, external SSO providers beyond the approved Manus authentication integration, exams, certificates, social/community systems, and public publishing or external staging deployment are outside this scope. AI activities are copyable prompts and original instructional material, not an AI inference service. Observed discussion-oriented lesson presentation does not authorize a forum, public feed, or learner-to-learner messaging system.

## 2. Actors and screen inventory

A **visitor** can reach the branded authentication entry points and any deliberately public course description, but cannot receive private learner data or protected resources. A **learner** is an authenticated account represented by the shared role `user`. A **teacher** manages their own authorized courses and the enrolled learners' records needed for reports and review. An **administrator** manages roles and may perform authorized cross-course administration. No collaborative author-assignment feature is implied.

The required screen families are:

1. **Login, signup, and onboarding** — Raj Academy branding (Innuir Pte Ltd attribution), Manus authentication entry, initial learner profile setup, clear failure/retry and logout states. Required addition.
2. **Overview** — Course description, original-demo notice, enrollment or resume action, and progress summary. Overview navigation is observed; authenticated enrollment and persistence are additions.
3. **Course/lesson workspace** — Near-black rail, collapsible syllabus drawer, module counts, progress bar, media/reading/activity content, previous/next controls, and bottom lime completion banner. Observed presentation with added durable behavior.
4. **Toolkit** — Resource cards, locked/unlocked states, and workbook ZIP/download action. Observed presentation; server-issued authorized links and durable asset handling are additions.
5. **Projects** — Private response drafts, submission state, and teacher feedback. Projects navigation is observed; private persistence and review are additions.
6. **Teacher workspace** — Course list/status, authoring/editor, module and lesson ordering, asset/gate configuration, draft preview, publish/unpublish, reporting, and submission review. Required addition.
7. **Administrator role management** — Authorized role changes and configured-owner bootstrap procedures. Required addition.

## 3. Numbered requirements

### Content, design, and learner navigation

### R-001 — Honest course identity and retained structure

**Basis:** Observed module names; approved content boundary. The initial course must retain these module titles in this order:

1. Own the Decision
2. Read Reality
3. Untangle Your Decision
4. Expand—Generate Options
5. Contract—Narrow Options
6. Act—Commit to a Direction
7. Close the Loop
8. Activate Your Decision OS With AI

Teaching content and supplied sample resources must be original and clearly labeled as demonstration material (`CourseDocument.demo`). Missing licensed videos, audio, lesson scripts, and workbook must not be presented as source-course assets or as an exact reconstruction. All included lesson text must be meaningful original demo content rather than an unsupported claim of course completeness.

### R-002 — Screen coverage and information architecture

**Basis:** Observed plus required additions. Provide all seven screen families in section 2. The learner navigation uses **Overview / Course / Toolkit / Projects**, with an identifiable active destination. Login/signup, teacher, reporting/review, and administrator screens must not be misrepresented as observed in the video. Deep links must resolve to the intended screen or an actionable not-found/authorization state, not a blank application.

### R-003 — Editorial visual system and Raj Academy branding

**Basis:** Observed palette/layout; approved design constraint. Use warm ivory `#f4eadb`, near-black `#211f19`, and electric lime `#d8ff00`, generous reading space, a narrow reading column, fine separators, and prominent serif headings with restrained sans-serif controls. Replace M with a consistently used, slightly tilted lime Raj seal/italic "Raj" editorial wordmark and the product name Raj Academy (a business line of Innuir Pte Ltd). Use Instrument Serif for display, Georgia for prose, and DM Sans for controls with safe fallbacks. Teacher screens may use a wider surface while retaining the same identity. Match the reference's visual character without claiming pixel-exact reproduction of unavailable views.

### R-004 — Syllabus and progress presentation

**Basis:** Observed. The course workspace provides an openable/closable syllabus drawer and expandable modules containing ordered lessons. Show each module's completed/total lesson count, overall progress, and the active lesson. Drawer and accordion controls must remain usable when the syllabus is longer than the viewport.

### R-005 — Lesson types and instructional presentation

**Basis:** Observed video, reading, discussion/activity, and project presentations; approved shared model. Support `reading`, `video`, `audio`, `prompt`, and `project` lesson kinds. Reading uses large, legible serif text; video/audio use appropriate media controls; prompts can be copied with a visible outcome; project activities lead to private response handling. Discussion-oriented demo instructions may appear as reading/prompt/project content; a separate community/discussion backend is not required. The lesson title, description, estimated minutes, and instructional content must be available without relying solely on a media thumbnail.

### R-006 — Media playback and honest missing-media states

**Basis:** Observed audio player speed and media presentation; required operational behavior. Playable sample video/audio must have usable native or equivalent controls, including audio playback-speed selection. Mark sample media as original/demo. An absent or failed media asset must show an explicit unavailable/error state and retry where appropriate, rather than a false playback/completion success. Do not claim unavailable full teaching media was supplied. Playback is not evidence of identity verification or anti-cheating protection.

### R-007 — Lesson navigation and completion banner

**Basis:** Observed. Previous/next actions follow the published module/lesson order, handle the first/last lesson without broken links, and identify the next available action. A lime bottom completion/banner treatment shows completion or the applicable completion action. It must not report completion before the relevant server write succeeds.

### Authentication, authorization, and enrollment

### R-008 — Real authentication, signup, and logout

**Basis:** Required addition. Branded login and signup entry points must use actual configured Manus authentication rather than local mock credentials. A valid authenticated session is required for enrollment, durable progress, private projects, and protected resources. Logout invalidates the current browser session/cookie; a subsequent private request must not reuse authenticated client state. Authentication failure or cancellation is visible and recoverable.

### R-009 — OAuth state and session-token validation

**Basis:** Approved security constraint. Validate the browser OAuth nonce/state against the initiating browser, rejecting missing, mismatched, expired, or otherwise invalid callback state without creating a session. Validate project session JWT integrity, expiration, and expected application identity; malformed, expired, tampered, or wrong-application tokens must not authenticate. Production cross-site HTTPS cookies require appropriate Secure, HttpOnly, and SameSite configuration. Identity, role, and ownership must not come from a client-supplied role claim or form field.

### R-010 — Safe roles and administrator bootstrap

**Basis:** Required addition. New accounts receive learner role `user`. Only an authorized administrator may grant/revoke `teacher` or `admin`. Browser/API callers cannot select or elevate their own role. Administrator bootstrap is an explicit configured project-owner operation; the first arbitrary visitor must never become admin. Missing/mismatched owner configuration must fail safely, and bootstrap/seed must not silently promote unrelated accounts.

### R-011 — Server-side ownership and private-data authorization

**Basis:** Required addition. Each protected read/mutation verifies authenticated identity, role, course ownership/authorization, and enrollment where applicable on the server. A learner accesses only their own progress, responses, and feedback. A teacher accesses only courses they own/are explicitly authorized to manage, and only relevant enrolled learners' reports/submissions. Administrators have authorized management access. Changing course, learner, lesson, submission, or resource IDs cannot disclose another user's private data or permit unauthorized writes. Hidden navigation is not a security control.

### R-012 — Learner onboarding

**Basis:** Required addition. New learners receive a concise onboarding flow with validated required profile fields and a clear path into the course. Persist onboarding state, preserve entered information across recoverable errors, and avoid repeated completed onboarding after reauthentication. Onboarding does not grant teacher access or collect payment details.

### R-013 — Authenticated enrollment and repeat-safe writes

**Basis:** Required addition. Enroll only authenticated learners into an available published course. Enrollment is durable and unique per learner/course. Refresh, double-click, or retry must not create duplicate enrollment or duplicate logical completion records. Non-enrolled users cannot mutate course progress/projects or obtain protected resources. An unpublished or never-published course must not accept new enrollment.

### R-014 — Durable progress, resume, and current-version calculation

**Basis:** Observed progress UI; required persistence. Store completion and last-lesson/resume state per learner/course. Compute course percentage from the current published lesson IDs using the shared definition: round the fraction of current lessons completed, count each lesson once, and show zero for an empty course. Removed/stale IDs cannot inflate progress; unknown lesson IDs cannot be written as current progress. Resume points to an existing current lesson or a safe current-course fallback. Module counts and course bar must agree with these rules and survive logout/reauthentication.

### R-015 — Rule-based completion

**Basis:** Required addition; shared `completionRule`. Support `manual`, `media`, and `submission`, with a missing rule treated consistently as manual. Manual completion requires the learner's explicit action. Media completion requires a video/audio playback position of at least 90% followed by successful authorized completion persistence, not merely opening it or an API request without the required media signal. Submission completion requires a successfully persisted project submission, not draft save or feedback review. Invalid kind/rule combinations must be rejected during authoring/publishing. Client media events are a learning UX signal, not tamper-proof proof of watching; seeking or a fabricated client percentage cannot be ruled out by this mechanism. Server authorization and current-lesson/rule checks apply to all completion paths.

### R-016 — Private projects and review states

**Basis:** Observed Projects navigation; required addition. Learners can draft/save private text responses, submit them, and see feedback. Persist the `draft`, `submitted`, and `reviewed` states and update timestamp. Empty/invalid submissions fail validation without discarding a saved draft. Review is an authorized teacher/admin operation on the appropriate submission; feedback is visible only to the submitting learner and authorized staff. Reviewed content/feedback must survive reload. No public learner project gallery is in scope.

### Resources and uploads

### R-017 — Toolkit cards, workbook, and completion gates

**Basis:** Observed toolkit unlock after video completion and workbook ZIP download. Show clear locked/unlocked resource cards. Configure a resource's optional required lesson ID; a linked video-gated item unlocks only once that current lesson is completed. An ungated resource still requires authenticated enrollment. The server verifies enrollment, course availability, resource membership, and completion when issuing a download link; direct API calls must not bypass a locked card. Any workbook ZIP supplied is an original/demo asset, not the unavailable source workbook.

### R-018 — Durable uploads and validation

**Basis:** Approved durable-storage constraint; required authoring addition. Authorized course managers may attach supported media/download assets using durable object storage, not ephemeral server-local files. Enforce the **12 MiB maximum per uploaded file** on the server (12 × 1,024 × 1,024 bytes); exactly the limit may be accepted when otherwise valid, and larger files must be rejected. Apply an explicit supported MIME/extension policy appropriate to media, PDF, and workbook ZIP use; reject executable/unsupported types, inconsistent declarations, unsafe filenames/keys, empty files, and unauthorized uploads. Do not trust a browser-only size/type check. A failed upload must not create a usable attachment or a false saved/published state. This limit constrains sample uploads and is not a promise to host large source-course videos.

### R-019 — Download-link security limits

**Basis:** Approved constraint. Issue storage-backed download links only after R-017 authorization, using configured signed/issued links and documenting their lifetime/provider behavior. Do not expose storage credentials or unrestricted object access through metadata. A link already issued may remain usable/shareable until it expires or the provider revokes it; gates control issuance, **not DRM**, and do not prevent screenshots, copying, or redistribution. Unpublishing/relocking prevents new issuance but is not guaranteed to invalidate existing links. Author-supplied external media links are not equivalent to protected object downloads, and their protection limitations must be explicit.

### Teacher authoring and publishing

### R-020 — Authorized course authoring

**Basis:** Required addition. Provide teacher/admin course create/edit, module and lesson creation/editing, titles/descriptions/instructional text, supported lesson kinds, media/download attachments, and completion/resource-gate configuration. Preserve stable IDs for existing entities where applicable. Reject malformed documents, duplicate entity IDs, invalid references, unsafe content/URL schemes, and incompatible completion rules. Rendering must not execute learner/author-supplied script. Validation failures preserve editable input and identify the problem.

### R-021 — Ordering and draft preview

**Basis:** Required addition. Authorized managers can arrange module and lesson order and preview the draft before publication. Preview includes the learner layout, lesson content, and gate configuration while clearly indicating draft mode. Reordering controls are keyboard-operable. Draft preview is not a public learner publication and must not leak draft content to visitors or ordinary enrolled learners.

### R-022 — Separate immutable published snapshots

**Basis:** Approved publishing model. Store editable draft JSON separately from the immutable published snapshot. Saving a draft does not change the learner-facing published version. Publish validates and atomically promotes a consistent draft snapshot; subsequent draft edits do not mutate that snapshot. New publication changes the current version as one consistent unit. Unpublish prevents learner access/new enrollment/new download issuance while preserving retained draft, enrollment, progress, submissions, and feedback for authorized management and later republishing. Course status is represented as `draft`, `published`, or `unpublished`.

### R-023 — Optimistic revision checks

**Basis:** Approved concurrency model. Draft saves and publication must include/check the expected revision so stale concurrent writes cannot silently overwrite a newer draft or publish unintended content. A conflict gives an explicit reload/reconcile action and preserves the editor's unsaved work where possible. A failed/conflicting save or publish must not be shown as successful. The current revision returned to the editor must match persisted state.

### R-024 — Enrollment/progress reporting

**Basis:** Required addition. Authorized teacher/admin reports show course publication status, enrolled learners, and progress computed against the current published lessons. Results must reflect persisted records rather than invented sample metrics. Provide clear empty/loading/error states. Report scope follows R-011; a teacher may not enumerate another teacher's unrelated learners/courses.

### R-025 — Submission review and feedback

**Basis:** Required addition. Authorized staff can locate relevant submitted projects, inspect the saved response/status, enter/save feedback, and transition a valid submission to reviewed. The learner can see their own review outcome. Learners cannot write teacher feedback or review state, and unauthorized teachers cannot review another course's submission. Review feedback must be stored durably with a clear success/error outcome.

### Resilience, accessibility, and delivery

### R-026 — Actionable failures and unavailable services

**Basis:** Approved operational constraint. Handle authentication, database, storage, network, validation, conflict, missing-course/lesson, and media failures with an actionable, non-sensitive message and a retry/recovery path where appropriate. Distinguish empty data from unavailable data. Do not fabricate successful enrollment, saving, uploading, publication, or completion when the service is unavailable. Preserve unsaved text where feasible. Error responses/logs must not expose credentials, JWTs, private responses, or unrelated learner data.

### R-027 — Loading, retries, and navigation safety

**Basis:** Approved interaction constraint. Show loading/disabled states for in-flight actions; prevent accidental double submission while maintaining server repeat-safety. Retrying enrollment/completion/draft-save/submission after a timeout must not create duplicate logical records or bypass revision/security checks. Browser reload/back/forward and direct course/lesson links must recover legitimate persisted state. Copying a prompt reports success only if the clipboard operation succeeds, otherwise offers a usable fallback.

### R-028 — Keyboard and assistive-technology access

**Basis:** Approved accessibility constraint. Provide meaningful page headings, labels, landmarks, button names, active-navigation cues, visible focus, non-color-only lock/completion indicators, and readable contrast. All drawer, accordion, media, form, navigation, ordering, and completion controls must be keyboard-operable. Overlay focus behavior must be logical, close with Escape, and restore focus to the opener. Announce validation/save outcomes accessibly. Content must remain usable at 200% zoom; do not imply captions/transcripts for source media that was not supplied.

### R-029 — Responsive behavior and reduced motion

**Basis:** Approved design constraint. At narrow mobile widths, collapse navigation into a compact rail/header, present a closable syllabus overlay, stack editor fields, and avoid horizontal page overflow. Maintain usable desktop reading/editor layouts. Drawer/page arrival motion may use the approved 160–240 ms range and must respect reduced-motion preferences. Font failures must fall back without hiding text or breaking navigation.

### R-030 — Managed architecture and persistence

**Basis:** Approved technical constraint. Use the managed React/TypeScript/Vite frontend, Express/tRPC backend, MySQL/Drizzle persistence, and durable external object storage. Keep learner, teacher, shared models, server authorization/content/storage, migrations, and scripts separated according to the approved structure. Browser state alone cannot be the source of truth for enrollment, progress, publication, projects, roles, or asset metadata. Migrations must be additive and reviewed; receiving-team staging must not target the shared Manus development/published database.

### R-031 — Explicit, repeat-safe seed and bootstrap

**Basis:** Approved handoff constraint. Supply explicit one-time demo seed and configured-owner admin bootstrap commands, not automatic seeding/promotion on arbitrary visits. Re-running either command must not duplicate the demo course/enrollments/entities, overwrite teacher edits, or elevate an unrelated user. Missing database/owner configuration must return an actionable failure without partial privileged changes. Identify demo records and ensure the eight original-demo modules are produced.

### R-032 — Full-code handoff and dependency disclosure

**Basis:** Approved delivery constraint. Deliver source with lockfile, additive migrations, explicit seed/admin commands, an environment example without secrets, Docker deployment definition, and staging runbook covering install, database, authentication, object storage, health/smoke checks, and rollback. Exclude credentials, `.env` secrets, dependency folders, build caches, and the original recording from the source archive. Explain Manus OAuth and storage dependencies, required credentials/provider settings, and allowed callback/origin configuration. Do not claim arbitrary staging origins work automatically or imply the application is self-contained without those services.

### R-033 — Build and validation evidence

**Basis:** Approved signoff constraint. Verify dependency installation from the lockfile, TypeScript checking, automated tests, and the actual full server/client build, not only a static frontend build. Capture command, environment, exit status, and relevant output. Maintain acceptance evidence separately from requirements; a written scenario is not an executed test. Incomplete/manual/staging checks remain explicitly pending until performed.

### R-034 — Staging boundaries and manual signoff

**Basis:** Approved authorization constraint. Deliver staging instructions and readiness checks; public publication and external staging deployment are not authorized by this task. A receiving-team staging review needs separate authorization, an isolated database, approved OAuth callbacks/origins, and configured storage. Require manual review of reference fidelity, learner flow, teacher publication/review, security boundaries, and accessibility on the final candidate. Record blockers or deviations, including unavailable teaching assets, instead of declaring unconditional readiness.

## 4. Shared-model alignment and interpretation

`shared/learning.ts` is the cross-layer vocabulary: lesson kinds are reading/video/audio/prompt/project; roles are user/teacher/admin; course status is draft/published/unpublished; response state is draft/submitted/reviewed. A resource may have a required lesson ID and stored object key/file name. Progress contains enrollment, completed IDs, and last lesson. The shared completion calculation counts only IDs found in the supplied current course document; the shared resource helper describes the completion condition, **not the entire enrollment/authorization policy**. Server enforcement remains required even when a UI helper returns unlocked.

A published course document and its revision must be interpreted consistently by learner reads, completion, resource gates, and reports. The document specifies expected behavior; implementation review must verify how that behavior is achieved and must not assume a helper alone establishes security.

## 5. Acceptance and change control

`ACCEPTANCE_TESTS.md` traces the requirements to executable scenarios. All initial execution statuses are **Not run — pending execution**. The implementation owner adds actual evidence after running checks; document preparation makes no pass claim.

Signoff requires recorded successful results for the applicable candidate, resolution or explicitly approved disposition of failures, and transparent listing of pending checks and external dependencies. New functionality or changed policy requires explicit approval rather than being inferred from a familiar learning-platform pattern.
