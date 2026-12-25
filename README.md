# Beatline

**Visit tracking for field sales**

One React Native app for the owner and the salesperson. The owner assigns shops; the salesperson
checks in near the shop with a live photo; the owner sees planned vs visited vs missed.

`apps/web` is the marketing website only. Product source of truth:
[docs/PRD/Visit_Tracking_Phase1.md](docs/PRD/Visit_Tracking_Phase1.md).

> **Important product clarification**
> Retailers are **not** app users. Salespeople capture orders; they do **not** collect retailer
> payments as a standard field workflow.

Product source of truth: [docs/PRD/Connected_SFA_Final_App_Explanation_v2_1.md](docs/PRD/Connected_SFA_Final_App_Explanation_v2_1.md)
(PRD v1.2 is superseded and kept only for history).

**Execution philosophy:** Plan → Track → Verify → Execute → Measure → Improve.

---

## 1. What we are building

Manufacturers, distributors, super stockists, wholesalers and their field sales teams use the
platform to manage their distribution network and sales execution:

- The company manages its employees, customers/outlets, territories, beats and sales plans.
- A manager plans which salesperson visits which shops, in which area, on which day.
- The salesperson visits planned shops from the field app, captures visit evidence and records the
  retailer's order.
- The system compares planned vs actual field activity and highlights exceptions.
- The owner/manager measures team productivity, outlet coverage, order performance and sales trends.

**It is not an ecommerce marketplace.** A retailer never registers, logs in, compares suppliers or
places orders. A retailer is a customer/outlet record managed by the supplier organization.

**It is not a full ERP.** The focus is SFA, field execution, channel relationships and sales order
capture. Full accounting, GST, manufacturing and warehouse management are out of scope.

## 2. Problems we solve

| Business problem today | What the app does |
| --- | --- |
| No visibility of what salespeople do in the field | Daily plans, attendance, GPS-supported visit evidence, activity timeline |
| Planned shops are skipped or falsely reported | Planned vs actual reconciliation, exceptions and manager review |
| Customer/shop data is scattered | Organization-owned customer/outlet master with assignment and history |
| Sales areas and routes are informal | Territory, beat and tour-plan structure |
| Orders arrive on WhatsApp, calls or paper | Structured order capture with products, quantities, price rules and status |
| Managers cannot see employee productivity | Coverage, productive visits, order conversion and team dashboards |
| Coordination with channel partners is fragmented | Permission-controlled organization-to-organization relationships |
| Reports are inconsistent | Standard metric definitions, audit trail, role-based dashboards |

## 3. Who uses it

| Participant | Role in the product | Typical work |
| --- | --- | --- |
| **Distributor** | **Core target organization** | Retailers/wholesalers, salespeople, beats, visits, orders, sales performance |
| Manufacturer | Independent workspace | Own sales team, channel partners, primary orders, permitted channel performance |
| Super Stockist | Independent workspace | Downstream distributors, own sales team, customer accounts, orders |
| Wholesaler / Sub-distributor | Independent workspace | Own retailer customers, sales activity, orders; owner-only or team-based |
| C&F Agent | Optional connected operations participant | Dispatch/logistics coordination. Never forced into beats or visits |
| Owner / Admin | Organization administrator | Organization, users, access, master data, business settings |
| Sales Manager / Supervisor | Internal manager | Territories/beats, field plans, team monitoring, exception review |
| Sales Executive | Field user | Attendance, assigned plan, outlet visits, outcomes, order capture |
| Accounts / Finance | Office user | Receipts, payment status, outstanding |
| Retailer / Shop | Customer record only | **No login, no dashboard, no app, no onboarding** |

## 4. Product principles

- Every organization has its own independent workspace, users, customers, orders and permissions.
- Organizations connect only through an **explicit business relationship**. A connection never
  means automatic access to all data.
- **Supply-chain relationships, employee reporting hierarchy and customer-to-salesperson
  assignment are three separate concepts.** A company can play different roles in different
  relationships; there is no hard-coded supply-chain tree.
- Each organization maintains its own customer records. No cross-supplier retailer identity or
  shared retailer workspace.
- The salesperson's job is visit execution and order capture, **not payment collection**.
- The app records operational sales activity; it is not the accounting ledger.

## 5. Core concepts

| Concept | Meaning | Example |
| --- | --- | --- |
| Organization | A company workspace | Shree Balaji Distributors |
| Employee hierarchy | Who reports to whom internally | Owner → Sales Manager → Sales Executive |
| Business relationship | Connection between two organizations | Manufacturer supplies Distributor |
| Customer / Outlet | A shop or business the organization sells to | Sharma General Store |
| Territory | Geographical sales area | MP Nagar |
| Beat | A defined group/route of outlets | MP Nagar Route 1 |
| Tour plan | Dated assignment of beats/outlets to an employee | Rahul visits 18 outlets on Monday |
| Visit | Field activity at one outlet | Rahul visits Sharma General Store |
| Visit outcome | What happened at the outlet | Order received / no order / shop closed |
| Order | A record of goods sold to a buyer | Retailer orders 12 cases |
| Receipt | Payment received by the business | Accounts records a ₹5,000 UPI receipt |

Territory, beat and tour plan are three different objects in the database.

## 6. How it works

### Organization setup

The owner signs up and creates the workspace, then follows the setup wizard:

**Organization → Team & Roles → Customers → Products & Pricing → Territories & Beats → Tour Plans → Go Live**

Partial setup is allowed; a checklist shows what is still required before a salesperson can
execute a plan.

### Salesperson's day (no payment step)

| # | Salesperson | App |
| --- | --- | --- |
| 1 | Start day | Records time and location evidence; handles GPS permission and accuracy |
| 2 | Review plan | Today's outlets, sequence, priority, pending follow-ups |
| 3 | Travel | Navigation link. No continuous tracking claim unless the field app is native with permission |
| 4 | Check in | Timestamp, coordinates, accuracy, distance from the outlet |
| 5 | Execute visit | Outlet profile and permitted history; the retailer never touches the app |
| 6 | Record outcome | Order received, no order, shop closed, owner unavailable, follow-up required |
| 7 | Capture order | Validates catalogue, units, price list and order rules; stores a price snapshot |
| 8 | Check out | End time and duration; server calculates the verification result |
| 9 | Next outlet | Plan progress and remaining visits |
| 10 | End day | Completed, pending, skipped and review-required activities |

### Visit verification

GPS is evidence, not proof. The server combines signals (distance vs configurable geofence,
accuracy, duration rules per outlet type, impossible travel, repeated coordinates, overlapping
visits) into one of four results:

| Result | Meaning |
| --- | --- |
| Verified | Evidence is consistent |
| Needs Review | Evidence contradicts the visit or matches a suspicious pattern |
| Low Confidence | Nothing suspicious, but the evidence is weak |
| Rejected | A manager reviewed it and decided it did not happen as recorded |

Raw evidence is stored separately and never edited. Offline visits show as *pending verification*
until the server receives them. Manager overrides need a reason and are recorded with actor,
timestamp and an immutable audit history. Details: [docs/VERIFICATION_ENGINE.md](docs/VERIFICATION_ENGINE.md).

### Orders and payments

Orders are created by the salesperson during an assigned visit, or by authorized office users.
Prices come from effective-dated price lists and are **snapshotted on every order**.

Two independent state machines:

| Order status | Payment status (office only) |
| --- | --- |
| Draft → Submitted → Accepted/Confirmed → Processing → Partially Fulfilled → Fulfilled; Cancelled with reason | Unpaid · Partially Paid · Paid · Overdue · Disputed/On Hold |

An order can be Fulfilled while Unpaid. Accounts/Finance records receipts (customer, amount, date,
mode, reference/UTR, receiving account, allocation, created/verified by). Details:
[docs/ORDERS_AND_PAYMENTS.md](docs/ORDERS_AND_PAYMENTS.md).

### Connected organizations (Phase 2)

Search or create a partner lead → propose relationship → invite → accept / reject / request
changes → both confirm sharing permissions → **Active** → suspend or end (history kept).

Sharing is purpose-specific: identity/contact, product catalogue, price list, primary orders, order
status, selected sales summary. Customers, employees, visits and financial data of other customers
are never shared. Shared products are accepted explicitly and keep both the source product ID and
the local SKU. Details: [docs/CONNECTED_ORGANIZATIONS.md](docs/CONNECTED_ORGANIZATIONS.md).

## 7. What each user sees

| User | Primary screens |
| --- | --- |
| Owner / Admin | Business dashboard, organization setup, users & roles, business network, customers, products/prices, territories/beats, orders, finance summary, reports, settings |
| Sales Manager | Team dashboard, attendance, tour plans, outlet assignments, live/last-known field status where supported, visit review queue, orders, targets, reports |
| Sales Executive | Today's Plan, outlet list, outlet profile, check-in/out, visit outcome, order creation, follow-ups, attendance, day summary |
| Accounts / Finance | Orders/receivables, receipt entry/import, payment allocation, reconciliation status, outstanding, audit history |

The field UI is mobile-first and works on weak internet. Office screens are desktop-first and
responsive. Full matrix: [docs/ROLES_PERMISSIONS.md](docs/ROLES_PERMISSIONS.md).

## 8. What management measures

Planned outlets · visited outlets · verified visits · visit coverage % · productive visits ·
order conversion % · order value · average order value · plan adherence · receivables/outstanding.

Every metric has an exact formula, Asia/Kolkata time zone, inclusion rules and drill-down to the
underlying visits/orders: [docs/KPI_DEFINITIONS.md](docs/KPI_DEFINITIONS.md).

## 9. Technology

| Technology | Responsibility |
| --- | --- |
| Next.js App Router + TypeScript | Web app, role-aware layouts, server-side business operations |
| Supabase Auth | Authentication and sessions |
| Supabase PostgreSQL + PostGIS | Organizations, memberships, customers, plans, visits, orders, receipts; distance/geofence |
| Row Level Security | Organization and role access enforced in the database |
| Supabase Storage | Visit photos and documents in private, permission-checked buckets |
| Field app | PWA inside `apps/web` with IndexedDB offline cache and queue (decision D1) |
| Vercel + GitHub | Hosting and preview/staging/production deployments |

**Security baseline:** organization id on every owned record; membership and role checks in RLS and
on the server; service-role secrets never reach the browser; sensitive changes are audited; file
access is permission-checked.

**Offline baseline:** client-generated idempotency key for every queued event/order; retry with
backoff; visible sync state; conflict detection; server is the source of truth after sync.

Details: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/DATABASE.md](docs/DATABASE.md).

## 10. Roadmap

| Phase | Scope | Exit condition |
| --- | --- | --- |
| 0 Foundation | Architecture, data model, roles/permissions matrix, RLS, audit strategy, workflow specs, UX prototype | Security and core workflows reviewed before the schema is locked |
| 1 SFA MVP | Org setup, users/roles, customer master, territory/beat, tour plans, attendance, check-in/out, outcomes, verification review, basic order capture, dashboards | One distributor runs real field sales end-to-end with a small team |
| 2 Connected network | Org discovery/invitations, relationship approval, product/price sharing, primary orders, partner summaries | Two or more organizations connect without leaking private data |
| 3 Advanced operations | Offline hardening, advanced visit signals, follow-ups, targets, advanced reports, finance receipts/outstanding, integrations | Pilot metrics and data reliability meet agreed thresholds |
| Later | C&F dispatch, warehouse, accounting/GST, manufacturing, retailer apps, marketplace | Only if validated as a separate product |

Phase 1 ends with the go-live checklist (tenant isolation, permissions, real-field GPS tests,
offline sync, order totals and snapshots, receipts, backups and monitoring, training, support and
rollback plan). Step-by-step plan: [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md).

### Decisions

D1–D3 were closed by the final development plan ([docs/PRD/Development_Plan_Final.md](docs/PRD/Development_Plan_Final.md), issue #2):

| ID | Decision |
| --- | --- |
| D1 | Field app is a **PWA** inside `apps/web` (location at attendance and check-in/out). No native app in Phase 1 |
| D2 | Targets are **Phase 3** (M3.4) |
| D3 | Phase 1 audience is **one distributor** with a small team |
| D4–D9 | Still open: carried-over v1.2 controls, discounts, receipt timing, due dates, declined orders, data retention. See [docs/OPEN_DECISIONS.md](docs/OPEN_DECISIONS.md) |

### Not built

Retailer app, login, portal or marketplace · payment collection by salespeople · cross-supplier
retailer identity · full ERP, accounting/GST ledger, warehouse or manufacturing · phone-call tracking
of any kind.

---

## Documentation

| Document | What it answers |
| --- | --- |
| [docs/README.md](docs/README.md) | Index of every document, in reading order |
| [docs/PRD/PRD-summary.md](docs/PRD/PRD-summary.md) | One-page product summary |
| [docs/flow.html](docs/flow.html) | Open in a browser: architecture, flows, verification, orders, roadmap |
| [docs/SCHEMA_CHANGES_NEEDED.md](docs/SCHEMA_CHANGES_NEEDED.md) | Gap between current migrations and the target model |
| [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) | "Ledger" design system, status colours, screens per user |
| [docs/adr/](docs/adr/) | Architecture decision records 0001–0010 |
| [AGENTS.md](AGENTS.md) | Rules for AI coding tools working in this repo |

## Repo map

| Path | What |
| --- | --- |
| `apps/web` | Next.js app for Owner/Admin, Sales Manager and Accounts/Finance, plus the field app as a PWA under `/field` (Phase 1, story F5.1) |
| `apps/mobile` | React Native (Expo dev client) prototype of a native field app. **Not used in Phase 1** (the field app is a PWA); kept for a later native app |
| `apps/mobile/modules/field-guard` | Native Android (Kotlin) module: mock location, device integrity (native app only) |
| `packages/types` | Shared domain types and enums |
| `packages/geo` | Geofence and distance maths, shared by field app and Edge Functions |
| `packages/validation` | Shared Zod schemas for events and payloads |
| `packages/supabase-client` | Typed Supabase client factory |
| `packages/ui` | Design tokens (colour, type, spacing) |
| `supabase/` | Migrations, RLS, storage policies, pgTAP tests, `config.toml`; old v1 drafts in `_archive_v1/` |
| `docs/` | Product definition, architecture, plan, database, design system, ADRs, flow.html |
| `scripts/` | Setup and dev scripts |
| `agent/` | Reserved for later AI features |

## Run the project

### What you need

| Tool | Needed for | Notes |
| --- | --- | --- |
| **Node.js 22** | everything | `.npmrc` has `engine-strict=true`, so Node 20 fails with `EBADENGINE`. `nvm install 22` then `nvm use` |
| Git | everything | |
| Docker Desktop | local database only | Not needed if you work against the staging Supabase project |
| Android Studio (SDK + emulator) and JDK 17 | native mobile app only | Or a real Android phone with USB debugging |

### 1. Install

```bash
git clone https://github.com/02Raj/field-sales-platform.git
cd field-sales-platform
nvm use            # reads .nvmrc -> Node 22
npm install        # installs every workspace (web, mobile, packages) and the Supabase CLI
```

### 2. Pick a database

**Option A: staging Supabase (no Docker).** Easiest. Ask the project owner for access, then copy the
values from *Dashboard → Project Settings → API Keys* into `apps/web/.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...   # the publishable key goes in the ANON_KEY variable
SUPABASE_SERVICE_ROLE_KEY=                         # server only, leave empty unless a task needs it
```

**Option B: local Supabase (Docker).** Your own throw-away database with the same migrations.

```bash
npm run db:start   # starts Postgres, Auth, Storage in Docker (first run downloads images)
npm run db:reset   # applies supabase/migrations and seed.sql
npm run db:test    # runs the pgTAP tests in supabase/tests
npx supabase status   # shows the local API URL and keys
```

Put the local values in `apps/web/.env.local` (`NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321`
and the publishable/anon key from `supabase status`). `bash scripts/setup.sh` does steps 1–2 for
option B in one go.

`.env*` files are git-ignored. Never commit keys, and never put the service role key in a
`NEXT_PUBLIC_` or `EXPO_PUBLIC_` variable.

### 3. Run the web app (admin, manager, accounts, and later the field PWA)

```bash
npm run dev:web    # http://localhost:3000
```

Today the web app shows the **Phase 0 project overview**; `/login` and the app pages redirect to it.
Sign-in arrives with story F1.1.

**Open it on a phone** (same Wi-Fi as your computer):

```bash
npm run dev -w @beatline/web -- -H 0.0.0.0   # then open http://<your-computer-IP>:3000 on the phone
```

Browsers give GPS location only on `https://` or `localhost`. For location tests on a real phone use a
Vercel preview URL or an HTTPS tunnel such as `cloudflared tunnel --url http://localhost:3000`.
The installable field app (`/field`) arrives with story F5.1.

### 4. Run the native mobile app (optional, not part of Phase 1)

Phase 1 uses the PWA field app inside `apps/web`. Run `apps/mobile` only if you are working on the
native prototype; its screens are not connected to the new database yet.

It needs an Expo **dev client** build (Expo Go will not work, because of native modules). Create
`apps/mobile/.env`:

```bash
EXPO_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co   # staging
# Local Supabase: http://10.0.2.2:54321 on the Android emulator, http://<your-computer-IP>:54321 on a phone
EXPO_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
```

Then start an emulator (or connect a phone and check `adb devices`):

```bash
npm run android -w @beatline/mobile   # first time: builds and installs the dev client
npm run dev:mobile                    # next times: start Metro and open the installed app
```

More in [apps/mobile/README.md](apps/mobile/README.md).

### 5. Checks before a pull request

These are the same checks CI runs on every PR:

```bash
npm run typecheck
npm run lint         # web: eslint; mobile: expo lint
npm test             # unit tests (vitest)
npm run db:test      # database tests, needs Docker (CI always runs them)
```

If `expo lint` sets up an ESLint config inside `apps/mobile` on your machine, discard those changes
(`git checkout apps/mobile && git clean -fd apps/mobile`); to lint only the web app run
`npm run lint -w @beatline/web`.

### Database changes

```bash
npx supabase migration new <name>   # new file in supabase/migrations; never edit an applied one
npm run db:reset && npm run db:test # check locally (Docker)
npm run db:types                    # or db:types:linked for the staging project
```

Every new table needs RLS **and** grants for `authenticated` in the same migration (AGENTS.md rule 19).
Pushing to staging (`npx supabase db push --linked`) is done by the project owner after review.

### Common problems

| Problem | Fix |
| --- | --- |
| `npm error EBADENGINE` | Switch to Node 22: `nvm use` |
| `permission denied for table …` | The migration is missing a `grant … to authenticated` (AGENTS.md rule 19) |
| `supabase start` fails | Start Docker Desktop first; if port 54322 is busy, run `npx supabase stop` |
| `AccessTokenRequiredError` from the Supabase CLI | Run `npx supabase login` again in your own terminal |
| Port 3000 already in use | `npm run dev -w @beatline/web -- -p 3001` |
| Mobile app shows "No development build" | Run `npm run android -w @beatline/mobile` once to build the dev client |

## GitHub repository

This folder is its own Git repository. `origin` points to
`https://github.com/02Raj/field-sales-platform.git`. Commit changes here, then push `main`
when you are ready:

```bash
git push -u origin main
```

Keep local `.env` files and signing keys out of commits; use `.env.example` as a template.

## Status

**Phase 0 – Foundation, in progress.** Backlog, epics and stories are on the GitHub project
"Field Sales Platform – Development" (Sprint 1 – MVP, 23–29 Dec 2026).

- **Database:** multi-organization foundation is live on the staging Supabase project: organizations,
  profiles, memberships, invitations, teams, audit log, RLS, private `org-files` storage and the
  `create_workspace()` sign-up function. 30 pgTAP tests run in CI on every pull request.
- **Web app:** shows the Phase 0 project overview; sign-in and the setup wizard come next (M1.1).
- **Field app:** PWA inside `apps/web`, starting with story F5.1. `apps/mobile` is a native prototype
  kept for later.
- **CI:** typecheck, lint, unit tests and database tests pass on `main`.
