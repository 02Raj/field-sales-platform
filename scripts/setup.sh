#!/usr/bin/env bash
# First-time local setup.
set -euo pipefail
npm install
npx supabase start
npx supabase db reset
bash scripts/gen-types.sh

[ -f apps/admin/.env ] || cp .env.example apps/admin/.env
[ -f apps/sales/.env ] || cp .env.example apps/sales/.env
echo "Setup done. Fill in apps/admin/.env and apps/sales/.env, then run: npm run android -w @beatline/sales"
