# supabase/

| Path | What |
| --- | --- |
| `migrations/` | Ordered SQL. One file per change. Never edit a migration that has been applied anywhere; add a new one. |
| `tests/` | pgTAP tests. Run with `npm run db:test` (needs the local stack). |
| `functions/` | Edge Functions (Deno). Empty in Phase 0; the v1 drafts are in `_archive_v1/functions/`. |
| `_archive_v1/` | The old single-org migrations, test, demo seed, platform-admin SQL and Edge Function drafts. Never applied anywhere. Kept for reference only; Supabase does not read this folder. |
| `seed.sql` | Runs on `supabase db reset` locally. Empty in Phase 0. |

## Migrations (Phase 0)

1. `foundation`: postgis, pgcrypto, `private` schema, `membership_role` and `membership_status` enums
2. `orgs_members`: organizations, profiles (1:1 `auth.users`), memberships, invitations, teams, team_members
3. `audit`: append-only `audit_logs` and the generic `private.audit_row()` trigger
4. `rls`: `private.has_role(org, roles[])`, RLS on every table, `public.create_workspace()` sign-up RPC
5. `storage`: private bucket `org-files`; paths `org/<organization_id>/...` are visible only to active members

Shops, products, plans, visits and orders are added by their own stories.

## Access model in one paragraph

An **active membership** is the only way into an organization's rows. `private.has_role(org, roles)`
checks the calling user's active membership and role. Any active member reads their organization's
rows; owner and admin manage them; only an owner can grant or change the owner role; an organization
always keeps one active owner. Invited and inactive memberships see nothing. Organizations are created
only through `public.create_workspace(name, business_type, time_zone)`, which also makes the caller the owner.

## Commands

```bash
npm run db:start            # local stack (needs Docker)
npm run db:reset            # re-apply migrations + seed locally
npm run db:test             # pgTAP tests
npm run db:types            # types from local
npm run db:types:linked     # types from the linked staging project
```
