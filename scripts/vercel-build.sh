#!/usr/bin/env bash
# Vercel build command: `pnpm vercel-build`.
# Production: run checks, apply migrations, seed owners from ADMIN_EMAILS and the starter content (once), then build.
# Preview: the session already ran the checks; migrate and seed the preview branch only if it has its own DATABASE_URL.
set -euo pipefail

if [[ "${VERCEL_ENV:-}" == "production" ]]; then
  pnpm check
  pnpm db:migrate
  pnpm db:seed
else
  # Preview deployments use their own Neon branch (never production), so migrating and seeding it is safe.
  # The seed loads the starter content once per branch, so previews show real lifts, trails and the snow report.
  if [[ -n "${DATABASE_URL:-}" ]]; then
    pnpm db:migrate
    pnpm db:seed
  fi
fi

pnpm build
