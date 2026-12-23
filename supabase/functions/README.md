# Edge Functions

No functions are deployed in Phase 0. Each function is added with its own story.

The v1 drafts (`verify-visit`, `import-customers` and their `_shared/admin.ts`) were written for the
old single-org schema and now live in `../_archive_v1/functions/` for reference only. Do not deploy them.
When a function is rebuilt, shared maths must still come from `packages/geo/src/index.ts`, so the
field-app pre-check and the server decision use identical formulas.
