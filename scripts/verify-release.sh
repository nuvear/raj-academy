#!/usr/bin/env bash
set -uo pipefail
# Run from the project root. These checks do not seed or mutate the live database.
mkdir -p docs/evidence
printf 'Release verification UTC: %s\nNode: %s\npnpm: %s\n' "$(date -u +%FT%TZ)" "$(node --version)" "$(pnpm --version)" | tee docs/evidence/environment.txt
failures=0
run_check() {
  local label="$1"; shift
  printf '\nRunning %s\n' "$label"
  "$@" >"docs/evidence/${label}.log" 2>&1
  local result=$?
  printf '%s exit=%s\n' "$label" "$result" | tee -a docs/evidence/environment.txt
  tail -n 18 "docs/evidence/${label}.log"
  if [ "$result" -ne 0 ]; then failures=$((failures + 1)); fi
}
run_check install pnpm install --frozen-lockfile
run_check types pnpm check
run_check tests pnpm test
run_check build pnpm build
if [ ! -s dist/index.js ] || [ ! -s dist/public/index.html ]; then
  printf 'Full-build artifacts missing\n' | tee -a docs/evidence/environment.txt
  failures=$((failures + 1))
else
  printf 'Full-build artifacts: dist/index.js and dist/public/index.html exist\n' | tee -a docs/evidence/environment.txt
fi
printf 'Verification failed checks: %s\n' "$failures" | tee -a docs/evidence/environment.txt
[ "$failures" -eq 0 ]
