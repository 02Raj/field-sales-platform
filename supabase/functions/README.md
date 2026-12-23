# Edge Functions

| Function | Step | Purpose |
| --- | --- | --- |
| `verify-visit` | MVP-0 step 5 | Computes visit status, risk and reasons |
| `import-customers` | MVP-0 step 2 | Excel import with validation and duplicate checks |
| `notify-manager` | MVP-0 step 6 | Push alerts via FCM (to add) |

Shared maths comes from `packages/geo/src/index.ts` by relative import, so the mobile pre-check
and the server decision use identical formulas.
