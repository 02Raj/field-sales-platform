#!/usr/bin/env bash
# Regenerates typed database definitions.
#   bash scripts/gen-types.sh            # from the local stack (supabase start)
#   bash scripts/gen-types.sh --linked   # from the linked remote project (supabase link)
set -uo pipefail   # no -e: on Windows Git Bash the CLI can exit non-zero after writing valid output
OUT=packages/supabase-client/src/database.types.ts
SOURCE=--local
if [[ "${1:-}" == "--linked" ]]; then SOURCE=--linked; fi
# Prefer the repo's own CLI over whatever npx is first on PATH.
SUPABASE=node_modules/.bin/supabase
[[ -x "$SUPABASE" ]] || SUPABASE="npx supabase"
TMP=$(mktemp)
$SUPABASE gen types typescript "$SOURCE" --schema public < /dev/null > "$TMP"
if ! grep -q "export type Database" "$TMP"; then
  echo "Type generation failed; $OUT left unchanged." >&2
  rm -f "$TMP"
  exit 1
fi
mv "$TMP" "$OUT"
echo "Wrote $OUT ($SOURCE)"
