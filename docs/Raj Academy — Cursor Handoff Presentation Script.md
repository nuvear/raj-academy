# Raj Academy — Cursor Handoff Presentation Script

**Audience:** Receiving developers, technical leads, and the product owner.  
**Format:** Speaker-ready narration; this is a script, not a slide deck.  
**Source baseline:** Manus checkpoint `440892c`; the complete SHA is in the source archive’s `SOURCE_MANIFEST.json`.  
**Product:** Raj Academy, a business line of Innuir Pte Ltd (renamed from Raj Decision Learning after the Manus handoff).

## 1. Opening — What we are handing over

Today, I’m handing over Raj Academy to the team that will continue development in Cursor.

The project began with a screen recording of an educational website. Our goal was to turn that reference into a working learning platform, preserve its visual character, and add the essential screens that the recording did not show: login, signup, teacher authoring, publishing, and administration.

Development took place in Manus Cloud. The source has been saved as a checkpoint, but the website has not been publicly published or deployed to an external staging environment.

This handoff includes the application code, product requirements, acceptance tests, deployment instructions, and validation evidence.

## 2. Product experience — What has been built

The learner experience follows the reference’s warm ivory background, near-black navigation rail, electric-lime highlights, and editorial serif typography. The original M branding has been replaced with a custom Raj seal and the Raj Academy product name. Raj Academy is a business line of Innuir Pte Ltd.

Learners have a course overview, enrollment and resume actions, an expandable syllabus, lesson navigation, progress tracking, private reflections, and a toolkit with completion-gated downloads.

The application supports reading, video, audio, copyable AI prompts, and project lessons. The AI activities provide prompts for an approved external assistant; Raj Academy does not include a live AI-chat service.

The seeded course contains eight reference modules, forty original reading, prompt, and project lessons, and five downloadable resources, including an original workbook ZIP.

It is important to distinguish the implementation from the teaching assets. The recording did not supply the full teaching videos, audio, or licensed workbook. We have not represented those missing materials as recreated. The receiving content team will need to supply authorized production teaching media.

## 3. Staff workflow — Authoring and control

The teacher workspace supports creating and editing courses, organizing modules and lessons, attaching supported assets, configuring completion rules, and previewing drafts.

Draft content is kept separate from the learner-facing published snapshot. Saving a draft does not change the published course. Publication uses revision checks, so a stale editor cannot silently overwrite a newer version. Unpublishing withdraws learner access without deleting retained learning records.

Teachers also have progress reports and submission review with private feedback. Administrators manage roles and have authorized cross-course management access.

These permissions are enforced on the server. Resource downloads require enrollment, the applicable completion gate, and an authorized course asset grant. Knowing another course’s storage key does not authorize attaching it or obtaining a freshly signed download link.

## 4. Technical package — How the application fits together

The frontend uses React and TypeScript with Vite. The backend uses Express and tRPC. MySQL data is managed through Drizzle, while authentication and durable object storage use Manus services.

The source is organized into learner pages, teacher pages, shared models, server learning services, database migrations, and operational scripts. This separation lets the receiving team understand and change individual areas without treating the entire application as one large file.

The supported runtime is Node twenty-two, with pnpm pinned to version ten point eighteen.

The archive includes the lockfile, dependency patch files, additive migrations, explicit demo-seed and owner-bootstrap scripts, a Dockerfile, and a secret-free environment example. It excludes credentials, installed dependencies, Git history, and the original reference recording.

## 5. Cursor handover — The first session

To start in Cursor, download and extract the source ZIP, then open the entire Raj-Decision-Learning folder—not only the frontend directory. The on-disk folder name remains historical; the product name is Raj Academy.

The first task should be orientation, not immediate code changes. Ask Cursor to read the README, approved plan, outcome checklist, requirements, acceptance tests, staging runbook, and validation report.

Then ask it to summarize the architecture, external dependencies, and remaining setup requirements. It should preserve the Raj Academy visual identity and real authentication, and propose a detailed plan for approval before modifying code, running database preparation, changing accounts, or deploying.

The normal verification commands are the frozen-lockfile installation, TypeScript check, automated tests, and full build. Those instructions are included in the repository.

## 6. Evidence and limitations — What “validated” means

The final clean-source verification passed dependency installation, TypeScript checking, one hundred and twelve automated tests, and the complete client and server build.

The managed database migrations, demo seed, and durable resource preparation were completed. A read-only review identified concrete security and interface issues, and targeted fixes and regression checks were recorded.

However, these results are not a declaration that every end-to-end acceptance scenario passed. Real-account learner and teacher browser flows, accessibility and mobile review, provider behavior, and receiving-team staging signoff remain pending.

Initial administrator access also remains unconfigured. It requires an existing OAuth-verified account, an explicitly configured owner identity, and the owner-only bootstrap. An arbitrary first visitor must never become administrator.

## 7. Closing — The receiving team’s next steps

The immediate next step is to review the package in Cursor and approve a continuation plan.

Opening the code does not transfer Manus hosting, live database records, account sessions, or storage services. Before running the full application elsewhere, the team must prepare an isolated database, obtain authorized OAuth and storage configuration, confirm callback admission and asset routing, and complete verified-owner setup.

After that, the team can execute the documented real-account and manual acceptance scenarios and decide whether the staging candidate is ready for signoff.

The handoff is therefore a verified development baseline with explicit remaining prerequisites—not an unconditional production release.

---

## Presenter reference — not spoken

**Primary package:** `Raj_Decision_Learning_Source.zip`. Open the extracted `Raj-Decision-Learning` root in Cursor. Editable documentation is included under `docs/`. Product name: Raj Academy (Innuir Pte Ltd).

**Suggested initial Cursor instruction:**

> Read README.md, plan.md, TODO.md, and the documents in docs/. Inspect the complete frontend, backend, shared models, migrations, and scripts. Summarize the architecture and remaining setup requirements. Preserve the Raj Academy theme and real Manus authentication. Do not modify code, run migrations or seed/bootstrap commands, change accounts, or deploy until you present a detailed plan and I approve it. Do not treat automated test results as complete end-to-end acceptance.

**Verification commands:**

```bash
pnpm install --frozen-lockfile
pnpm check
pnpm test
pnpm build
```

These checks are separate from database migration, seeding, administrator activation, or deployment. Consult `docs/STAGING_DEPLOYMENT.md` before runtime preparation.
