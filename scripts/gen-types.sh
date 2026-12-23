#!/usr/bin/env bash
# Regenerates typed database definitions.
#   bash scripts/gen-types.sh            # from the local stack (supabase start)
#   bash scripts/gen-types.sh --linked   # from the linked remote project (supabase link)
set -euo pipefail
OUT=packages/supabase-client/src/database.types.ts
SOURCE=--local
if [[ "${1:-}" == "--linked" ]]; then SOURCE=--linked; fi
TMP=$(mktemp)
npx supabase gen types typescript "$SOURCE" --schema public > "$TMP"
mv "$TMP" "$OUT"
echo "Wrote $OUT ($SOURCE)"
