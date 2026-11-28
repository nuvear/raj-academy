# Evidence directory

`environment.txt`, `install.log`, `types.log`, `tests.log`, and `build.log` contain the final clean-source verification from Node v22.23.4 / pnpm 10.18.0. The separate `clean-install.log` records installation into a new source directory that had no node_modules. Full client/server outputs were verified. `fix-regressions.log` is the final affected-path retest; the earlier in-progress fixture failures were superseded after explicit authorization grants were added, not by weakening checks.

`backend-final-*` and `backend-storage-regressions.log` are delegated actual test evidence. `backend-preparation.md` records actual managed migration/seed/storage observations without credentials or signed addresses. `http-summary.log`, `http-anonymous.log`, and `workbook.log` capture anonymous health/readiness/catalog/route/security and ZIP checks.

Terminal ANSI formatting, trailing whitespace and HTTP header carriage returns are normalized for source control. Commands, test counts, meaningful result text and exit status are retained. Logs use UTC timestamps; the local document date is 28 November 2026.

Unit tests use synthetic fixtures and controlled mocks. These logs do not establish a real deployed user session, live teacher/student browser flow, provider expiry, isolated Docker/staging deployment, screen-reader/mobile/zoom review, or complete acceptance of all scenarios. Consult `../VALIDATION_REPORT.md` and `../ACCEPTANCE_TESTS.md` for the remaining prerequisites and signoff boundaries.
