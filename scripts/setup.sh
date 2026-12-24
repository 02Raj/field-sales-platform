#!/usr/bin/env bash
# First-time local setup.
set -euo pipefail
npm install
npx supabase start
npx supabase db reset
bash scripts/gen-types.sh

[ -f apps/mobile/.env ] || cp .env.example apps/mobile/.env
echo "Setup done. Fill in apps/mobile/.env, then run: npm run android -w @beatline/mobile"
