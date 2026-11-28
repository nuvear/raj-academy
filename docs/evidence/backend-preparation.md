# Backend preparation evidence

Delegated backend execution completed in the managed Manus environment on 28 November 2026. This is a narrative record of actual delegated operations, not a receiving-team staging rehearsal. No synthetic account or private QA fixture was inserted into the shared database.

- Generated and applied checked-in migrations 0001 (learning tables/teacher enum), 0002 (safe MEDIUMTEXT expansion), and 0003 (course asset grants) through Drizzle's migration journal. No destructive DDL.
- Explicit `pnpm exec tsx scripts/seed.ts` created original-demo course id 1, slug `data-decision-making`, published revision 1, eight required modules, 40 original reading/prompt/project lessons, five durable resource objects. Instructor blank and owner null: neither was fabricated.
- Explicit seed repeat reported its recorded version and preserved course edits. The bounded asset-grant upgrade recorded its own one-time version without changing course documents or revision.
- Read-only persisted check: readiness true, course revision still 1, exact grant present for each of five resource keys.
- HEAD against actual stored resources returned 200 for all five; Markdown byte lengths 2412, 992, 1488, 1241; workbook ZIP 3675 bytes. Signed URL values and credentials intentionally omitted.
- Initial owner configuration was absent. Missing-owner and mismatched-owner bootstrap attempts stopped before role changes. No first visitor or fabricated user was elevated.

See `server/learning/BACKEND_HANDOFF.md` and the final tests/type/regression logs for the delegated source handoff. End-to-end real-account and isolated staging cases remain pending.
