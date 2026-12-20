#!/usr/bin/env bash
# Vercel build command: `pnpm vercel-build`.
#
# Every deployment: lint, typecheck and unit tests must pass, or nothing ships.
# Production: apply migrations, seed owners from ADMIN_EMAILS and the starter content (once), then build.
# Preview: migrate and seed the preview branch only if it has its own DATABASE_URL.
set -euo pipefail

# Checks: every deployment, preview and production. A pull request's preview build is
# its independent check, so a failure shows on the pull request before it is merged.
# All three run even when one fails, so a single build log lists everything to fix.
failed=()
run_check() {
  local name="$1"
  shift
  echo ""
  echo "▸ Check: ${name} ($*)"
  if "$@"; then
    echo "✓ ${name} passed"
  else
    echo "✗ ${name} failed"
    failed+=("${name}")
  fi
}

run_check "lint" pnpm lint
run_check "typecheck" pnpm typecheck
run_check "unit tests" pnpm test

if (( ${#failed[@]} > 0 )); then
  echo ""
  echo "✗ Build stopped. Failed checks: ${failed[*]}"
  echo "  Each failure is printed above with its file and line."
  echo "  Reproduce locally with: pnpm check"
  exit 1
fi

echo ""
if [[ "${VERCEL_ENV:-}" == "production" ]]; then
  echo "▸ Production: migrating and seeding"
  pnpm db:migrate
  pnpm db:seed
elif [[ -n "${DATABASE_URL:-}" ]]; then
  # Preview deployments use their own Neon branch (never production), so migrating and seeding it is safe.
  # The seed loads the starter content once per branch, so previews show real lifts, trails and the snow report.
  echo "▸ Preview: migrating and seeding its own database branch"
  pnpm db:migrate
  pnpm db:seed
else
  echo "▸ No DATABASE_URL: no database changes"
fi

echo ""
echo "▸ Build"
pnpm build
