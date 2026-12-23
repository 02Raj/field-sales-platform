# supabase/

| Path | What |
| --- | --- |
| `migrations/` | Ordered SQL. One file per change. Never edit an applied file. |
| `functions/` | Edge Functions (Deno): verification engine, imports, alerts |
| `optional/` | Demo seed data; not run in production |
| `platform-admin.sql` | One-time Super Admin setup for the platform owner |
| `seed.sql` | Runs on `supabase db reset` locally; loads optional demo data |

## Migration order

1. `foundation`: extensions, enums, helpers
2. `tenancy`: organisations, hierarchy, profiles, devices
3. `customers_territories`: territories, beats, customers, location requests
4. `attendance_tracking`: attendance, partitioned location samples, leave, holidays
5. `visits`: routes, visits, events, evidence, appeals
6. `orders_targets`: products, price lists, orders, targets (MVP-1)
7. `rls`: row level security for every table
8. `audit_jobs`: audit log triggers and pg_cron jobs

## Multi-tenancy in one sentence

Every row has `org_id`; RLS lets a user see rows of their own org, and for people-owned rows
(visits, attendance, locations) only their own rows and those of people below them in the hierarchy.
