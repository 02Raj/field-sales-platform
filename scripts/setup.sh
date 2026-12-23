#!/usr/bin/env bash
# First-time local setup.
set -euo pipefail
npm install
npx supabase start
npx supabase db reset
bash scripts/gen-types.sh
[ -f apps/web/.env.local ] || cp .env.example apps/web/.env.local
[ -f apps/mobile/.env ] || cp .env.example apps/mobile/.env
echo "Setup done. Run: npm run dev:web"
