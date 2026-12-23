#!/usr/bin/env bash
# Regenerates typed database definitions from the local Supabase schema.
set -euo pipefail
npx supabase gen types typescript --local > packages/supabase-client/src/database.types.ts
echo "Wrote packages/supabase-client/src/database.types.ts"
