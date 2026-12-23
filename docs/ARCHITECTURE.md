# Architecture

Product definition: [PRD/Connected_SFA_Final_App_Explanation_v2_1.md](PRD/Connected_SFA_Final_App_Explanation_v2_1.md).
Open questions referenced here (D1–D9): [OPEN_DECISIONS.md](OPEN_DECISIONS.md).

## 1. Shape of the system

```
 Sales executive (field app, per D1)        Owner/Admin · Manager · Accounts (browser)
 ┌──────────────────────────────────┐       ┌──────────────────────────────────┐
 │ D1 option A: PWA in apps/web     │       │ Next.js web app (Vercel)         │
 │   IndexedDB queue, check-in/out  │       │  App Router, Server Components   │
 │ D1 option B: React Native        │       │  role-aware layouts per org      │
 │   apps/mobile, SQLite outbox,    │       │  server actions for mutations    │
 │   background route trail,        │       └────────────────┬─────────────────┘
 │   field-guard (Kotlin)           │                        │ HTTPS · cookie session
 └────────────────┬─────────────────┘                        │
                  │ HTTPS · anon key + user JWT              │
 ┌────────────────▼──────────────────────────────────────────▼──────────────────┐
 │ Supabase                                                                       │
 │  Auth (phone OTP, email)          Storage (private buckets, permission-checked)│
 │  PostgreSQL + PostGIS + ltree, Row Level Security on every table               │
 │  Edge Functions: verify-visit, import-customers, relationship-invite, notify   │
 │  pg_cron (day close, payment status, partitions)                               │
 └────────────────────────────────────────────────────────────────────────────────┘
```

Every organization (Manufacturer, Super Stockist, Distributor, Wholesaler, C&F) is a **separate
workspace in the same database**. Workspaces never see each other's rows unless a business
relationship grants a specific, scoped permission.

## 2. Multi-organization model

Three relationships that must never be mixed up:

| Concept | Table | Meaning | Example |
| --- | --- | --- | --- |
| Membership | `memberships` | A person works in an organization with a role, and reports to a manager inside it | Rahul is a Sales Executive at Shree Balaji Distributors, reporting to Amit |
| Business relationship | `org_relationships` | Two organizations trade with each other, with scoped sharing | Manufacturer X supplies Shree Balaji Distributors |
| Customer assignment | `customer_assignments` | Which salesperson is responsible for which outlet | Rahul covers Sharma General Store |

- A **user** (one Supabase Auth account, one `profiles` row) can hold **memberships in more than
  one organization**. The web app shows an organization switcher; every request runs against one
  *active organization*.
- The **employee hierarchy** is per membership (`memberships.manager_id`, `memberships.path` ltree),
  so "everyone under me" is one indexed query inside one organization.
- A company can play **different roles in different relationships** (a Super Stockist is a buyer
  towards the manufacturer and a seller towards distributors). The relationship row stores the roles;
  the organization row stores only a self-declared business type, used for display and discovery.
- **There is no supply-chain tree.** Relationships form a graph of pairs; nothing walks it to
  grant access.
- **Retailers are customers, not organizations.** They live in the owning organization's
  `customers` table. Each organization has its own customer master; there is no shared retailer
  identity. See [ADR 0010](adr/0010-no-retailer-user-no-field-collection.md).

Details: [CONNECTED_ORGANIZATIONS.md](CONNECTED_ORGANIZATIONS.md), [ADR 0006](adr/0006-connected-organizations.md),
[ADR 0007](adr/0007-membership-model.md).

## 3. Roles

| Role | Works in | Main job |
| --- | --- | --- |
| Owner / Admin | web | Organization setup, users, master data, settings, relationships |
| Sales Manager / Supervisor | web (mobile-friendly) | Tour plans, team monitoring, visit review queue |
| Sales Executive | field app (D1) | Attendance, today's plan, visits, outcomes, order capture |
| Accounts / Finance | web | Receipts, allocations, payment status, outstanding (see D6 for timing) |
| Connected partner user | web, in their own workspace | Sees only what an Active relationship shares |

Roles are rows in `roles` with permission keys in `role_permissions`, seeded per organization from
these four system roles. Full matrix: [ROLES_PERMISSIONS.md](ROLES_PERMISSIONS.md).

## 4. Key decisions (details in `adr/`)

| Decision | Choice | Why |
| --- | --- | --- |
| Repo | npm-workspaces monorepo | Shared types/maths between web, field app, functions |
| Backend | Supabase (no custom API server) | Auth, Postgres, storage, realtime out of the box; small team |
| Tenancy | Shared DB, organization id on every owned row, RLS | Isolation enforced by the database, not by app code |
| Membership | User ↔ organization many-to-many, role per membership | One person can work for or administer several organizations |
| Connected orgs | Explicit relationship + purpose-specific permissions | Connection never means access to everything |
| Hierarchy | `ltree` path on memberships | "Everyone under me" is one indexed query, any depth |
| Field app | **Open: D1** (PWA or native Android) | Trade-off between simplicity and route-trail evidence |
| Offline | Local queue + client idempotency keys | Indian networks; no lost or duplicate visits and orders |
| Verification | Server-side Edge Function, append-only results | Device can be tampered with; server cannot |
| Orders vs payments | Two independent state machines | An order can be Fulfilled while Unpaid |
| Pricing | Effective-dated price lists, snapshot on each order | Later price changes never rewrite history |

## 5. Field app (depends on D1)

Both options share the same server contract: the same tables, the same idempotent upserts, the same
`verify-visit` function. Only the client and the evidence collected differ.

| | D1 option A: PWA | D1 option B: native Android |
| --- | --- | --- |
| Where | `apps/web`, mobile layout under `/field` | `apps/mobile` (React Native, Expo dev client) |
| Offline store | IndexedDB queue (service worker for app shell) | SQLite outbox |
| Location | Fix at attendance start/end and at check-in/out, while the app is open | Same, plus background route trail between start and end of day with permission and a visible notification |
| Device signals | Browser-reported accuracy only | Mock location, root/emulator, Play Integrity (`field-guard`) |
| What we may claim | "Location is recorded when you start your day and check in or out." | "Location is recorded during working hours, between Start day and End day." |

The product never claims continuous GPS tracking unless option B is chosen and the user has granted
background permission.

## 6. Layers inside each app (feature-first)

```
apps/web/src/
  app/            routes only (thin), grouped per role area
  features/X/     queries.ts · actions.ts · components/
  components/     shared primitives
  lib/            supabase clients, active-org context, utils

apps/mobile/src/  (only if D1 = native)
  features/X/     screens' logic, hooks
  features/sync/  outbox + sync loop
  lib/db/         SQLite schema
```

Rule: a feature folder may import from `packages/*`, `lib/` and `components/`, never from another feature.

## 7. Data flow of one visit

1. App reads a fresh location fix and pre-checks the geofence with `@beatline/geo` (instant feedback only).
2. App queues `check_in` locally with a new client UUID and device time, then returns control to the user.
3. Sync uploads: upsert `visits` + raw `visit_evidence` rows (coordinates, accuracy, distance, timestamps).
4. Optional photo uploads to the private bucket; the evidence row stores path + SHA-256.
5. Outcome and order (if any) are queued with their own UUIDs. **No payment step.**
6. On `check_out`, the server runs `verify-visit` once the evidence is received.
7. `verify-visit` writes a new `visit_verifications` row: Verified, Needs Review, Low Confidence or
   Rejected, with plain-language reasons. Raw evidence is never changed.
8. Until that row exists the visit shows as *pending verification* (offline or not yet synced).
9. Managers review Needs Review / Low Confidence visits. An override appends another
   `visit_verifications` row with reason, actor and time; nothing is overwritten.

Details: [VERIFICATION_ENGINE.md](VERIFICATION_ENGINE.md).

## 8. Offline baseline

- Every queued event, visit and order carries a **client-generated idempotency key** (UUID primary key).
- Server writes are upserts: `on conflict (id) do nothing`. Retries never duplicate.
- **Retry with backoff** (5 s, 30 s, 2 min, 10 min, then every 10 min); the event stays queued until
  the server confirms it.
- **Sync state is visible**: Synced, Pending, Failed (with reason). Failed items stay on screen; they
  are never silently dropped.
- **Conflicts**: field events (check-in, outcome, new order) are append-only and cannot conflict.
  Edits to shared records (customer details, a submitted order) carry the version they were based on;
  if the server version moved on, the edit is rejected and shown to the user for review.
- **Server is the source of truth after sync.** Device time is stored (`*_at_device`) but ordering and
  reports use server time (`*_at_server`).

See [ADR 0004](adr/0004-offline-outbox.md). The local store is IndexedDB or SQLite depending on D1;
the rules above are the same.

## 9. Security baseline

- **Organization id on every owned record** (column `org_id`). No exceptions for "small" tables.
- **Membership + role checks in RLS and on the server.** RLS checks that the caller has an active
  membership in the row's organization and holds the permission for the action
  (`has_permission(org_id, 'order.create')`). Server actions and Edge Functions repeat the check;
  hiding a button is never the control.
- **Shared data** is readable by a partner organization only through an Active relationship with the
  matching permission scope (`has_relationship_scope(...)`); see [DATABASE.md](DATABASE.md#rls-model).
- **Service role never reaches the browser.** It exists only in Edge Functions and server-only code.
  Apps use the anon key + user JWT.
- **Sensitive mutations are audited**: role and membership changes, relationship and permission
  changes, visit verification overrides, order status changes and cancellations, price list changes,
  receipts and allocations, customer status/location changes. `audit_logs` is append-only.
- **File access is permission-checked.** Photos and documents live in private buckets; the server
  checks permission and returns short-lived signed URLs.
- Clients can insert visits but never a verification result (restrictive policy).

## 10. Scaling notes

- If D1 = native: `location_samples` partitioned monthly; raw points kept per D9, then summarised.
- Dashboard aggregates computed by SQL views first; move to materialised views when an org passes ~200 reps.
- Partner summaries are pre-aggregated views; partners never query raw rows.
- Modular monolith: split Edge Functions into a separate service only if a function's load requires it.

## 11. Environments

| Env | Supabase | Web | Field app |
| --- | --- | --- | --- |
| Local | `supabase start` (Docker) | `next dev` | D1-A: `next dev` on a phone over LAN · D1-B: dev client on a real phone |
| Staging | Supabase project `beatline-staging` | Vercel preview | D1-A: Vercel preview · D1-B: EAS `preview` build, internal testing track |
| Production | Supabase project `beatline-prod` (Mumbai region) | Vercel production | D1-A: Vercel production · D1-B: Play Store production |

Monitoring: error reporting on web and field app, audit logs, database monitoring, backups with a
tested restore, alerting on failed sync rates and Edge Function errors.
