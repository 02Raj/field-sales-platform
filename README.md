# Field Sales Platform

**Salesman tracking and verified shop visits for distributors.**

Two Android apps on one backend answer the owner's questions: *where did my salesman go during duty
hours, which assigned shops did he really visit, and what went wrong?* The owner sets up salesmen,
shops, territories and beats and assigns the day's shops. The salesman starts the day (tracking
begins, with a visible notification), checks in inside the shop's radius with a photo, checks out
inside the radius with another photo and an outcome, gives a reason for every shop not visited, and
ends the day. The owner sees the live map, the route, verified visits, exceptions and reports.

- Product source of truth (Phase 1): [docs/PRD/Product_Explanation_Phase1.md](docs/PRD/Product_Explanation_Phase1.md)
- Architecture decision: [docs/adr/0012-two-apps-and-background-tracking.md](docs/adr/0012-two-apps-and-background-tracking.md)
- Later phases (orders, connected organizations):
  [docs/PRD/Connected_SFA_Final_App_Explanation_v2_1.md](docs/PRD/Connected_SFA_Final_App_Explanation_v2_1.md)

---

## What we are building

| Part | What it is |
| --- | --- |
| `apps/admin` | **Admin / Distributor app** (Expo, Android): dashboard, team, shops, beats, approvals, reports, live map. Owner, admin and manager roles. Never asks for location. |
| `apps/sales` | **Salesman app** (Expo, Android): Today, visit check-in/out, new shop, day summary. Background location **only between Start Day and End Day**, with a foreground-service notification. |
| `packages/mobile-core` | Shared by both apps: Supabase client (SecureStore session), Ledger theme, auth screens, role check, offline outbox. |
| `apps/web` | **Marketing website only**: landing, features, pricing, contact, privacy policy (needed for the Play listing), terms. No login. |
| `supabase/` | Backend: Postgres + PostGIS with Row Level Security, Auth, Storage, Realtime, Edge Functions. |

### Phase 1 scope

| Sprint | Stories |
| --- | --- |
| **Sprint 1** (to 29 Dec 2026) | Auth and roles · salesman management + device binding · shops (owner-created) · territories and beats · daily assignment · Start/End Day · check-in with photo · check-out with radius + photo · outcomes · unvisited reasons · offline outbox · basic owner visit list |
| **Sprint 2** | Background tracking + live map · route history + distance · exception log + alerts · new shop registration + approval + duplicates · daily/weekly/monthly reports · unvisited reason review |

**Phase 2 (not now):** product catalogue, orders, pricing, payments, targets. The schema leaves room
for them ([docs/DATABASE.md](docs/DATABASE.md#phase-2-hooks-orders-pricing-payments-targets)).

### Rules the server enforces

| Rule | Starting value (org setting) | Result |
| --- | --- | --- |
| Distance from shop | `distance − min(accuracy, 20 m) ≤ shop radius`; radius never below the org minimum (20 m recommended, D12) | outside: check-in / check-out refused |
| GPS accuracy | worse than 50 m | refused, "move to open sky and retry" |
| Check-out | 60 s single-use token, photo, fresh fix inside the radius | otherwise refused |
| Device | only the salesman's registered phone | unregistered device refused |
| Mock location | detected on Android | refused and logged |
| Offline events | kept with `source = offline` | at best "verified offline", never "real-time verified" |
| Gaps, jumps, impossible speed, app closed, long stays | see [docs/VERIFICATION_ENGINE.md](docs/VERIFICATION_ENGINE.md#exception-types) | logged as exceptions for the owner |

## Technology

| Technology | Responsibility |
| --- | --- |
| React Native 0.88, Expo SDK 58, Expo Router (dev client) | Both apps, Android first |
| expo-location + expo-task-manager | Duty-hours background location in the Sales app (foreground service) |
| expo-sqlite outbox | Offline queue with client UUIDs: write local, ship later, never twice |
| expo-secure-store | Session storage on the phone |
| `field-guard` (Kotlin Expo module, Sales app) | Mock-location detection, device integrity, battery settings |
| Supabase Auth, Postgres + PostGIS, RLS, Storage, Realtime, Edge Functions | Accounts, data isolation per company, photos, live map, server-side checks |
| Next.js | Marketing website on Vercel |

Details: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

### Decisions

| ID | Decision |
| --- | --- |
| D1 | **Native, two apps** (Admin and Salesman, Expo, Android first); background tracking on duty only. [ADR 0012](docs/adr/0012-two-apps-and-background-tracking.md), 24 Dec 2026 |
| Login | Email + password in Sprint 1; phone OTP later (open **D10**: SMS provider and DLT registration) |
| D11 | Open: road distance provider (Google Roads / Mapbox / OSRM), a cost decision |
| D12 | Open: minimum geofence radius (recommend 20 m) |
| D13 | Open: website kept only for the privacy policy and Play listing |
| D2–D9 | See [docs/OPEN_DECISIONS.md](docs/OPEN_DECISIONS.md) |

---

## Documentation

| Document | What it answers |
| --- | --- |
| [docs/README.md](docs/README.md) | Index of every document, in reading order |
| [docs/PRD/Product_Explanation_Phase1.md](docs/PRD/Product_Explanation_Phase1.md) | What Phase 1 does |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | How it is built |
| [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md) | Sprint 1 / Sprint 2 stories and done criteria |
| [docs/DATABASE.md](docs/DATABASE.md) | Phase 1 table design, Phase 2 hooks |
| [docs/VERIFICATION_ENGINE.md](docs/VERIFICATION_ENGINE.md) | Geofence, check-out token, exception types |
| [docs/OPEN_DECISIONS.md](docs/OPEN_DECISIONS.md) | Questions not decided yet |
| [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) | "Ledger" design system |
| [docs/adr/](docs/adr/) | Architecture decision records 0001–0012 |
| [AGENTS.md](AGENTS.md) | Rules for AI coding tools working in this repo |

## Repo map

| Path | What |
| --- | --- |
| `apps/admin` | Admin app (Expo Router): `app/(auth)`, `app/(app)` tabs; `src/lib`, `src/features` |
| `apps/sales` | Salesman app (Expo Router): `app/(auth)`, `app/(app)` today, visit/[id], new-shop, summary; `src/features/tracking` |
| `apps/sales/modules/field-guard` | Native Android (Kotlin) module: mock location, device integrity |
| `apps/web` | Marketing website (static pages) |
| `packages/mobile-core` | Shared mobile code: client, theme, auth screens, outbox |
| `packages/types` | Shared domain types and enums |
| `packages/geo` | Distance and geofence maths, shared by the apps and Edge Functions |
| `packages/validation` | Shared Zod schemas for events and payloads |
| `packages/supabase-client` | Typed Supabase client factory and generated database types |
| `packages/ui` | Design tokens for the website (web only) |
| `supabase/` | Migrations, RLS, storage policies, pgTAP tests, `config.toml`; old v1 drafts in `_archive_v1/` |
| `docs/` | Product definition, architecture, plan, design system, ADRs |
| `scripts/` | Setup and dev scripts |

## Run the project

### What you need

| Tool | Needed for | Notes |
| --- | --- | --- |
| **Node.js 22.13+** | everything | `.npmrc` has `engine-strict=true`; Expo SDK 58 needs 22.13 or newer. `nvm install 22` then `nvm use` |
| Git | everything | |
| Android Studio (SDK + emulator) and JDK 17 | mobile apps | Or a real Android phone with USB debugging |
| Docker Desktop | local database only | Not needed if you work against the staging Supabase project |

### 1. Install

```bash
git clone https://github.com/02Raj/field-sales-platform.git
cd field-sales-platform
nvm use            # reads .nvmrc -> Node 22
npm install        # installs every workspace and the Supabase CLI
```

### 2. Run the mobile apps

Copy `.env.example` to `apps/admin/.env` **and** `apps/sales/.env` and fill in the two values
(staging: *Dashboard → Project Settings → API Keys*; local: `npx supabase status`):

```bash
EXPO_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co   # local: http://10.0.2.2:54321 from the emulator
EXPO_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
```

These are the only variables the apps need. `EXPO_PUBLIC_` values are bundled into the app: never
put the service role key or any other secret there.

Both apps run in an Expo **dev client** (Expo Go will not work: the Sales app has a native module and
background location):

```bash
npm run android -w @beatline/admin   # first time: builds and installs the Admin dev client
npm run android -w @beatline/sales   # first time: builds and installs the Salesman dev client
npm run dev:admin                    # next times: Metro for the Admin app
npm run dev:sales                    # next times: Metro for the Salesman app
```

More in [apps/admin/README.md](apps/admin/README.md) and [apps/sales/README.md](apps/sales/README.md)
(background location, OEM battery settings).

### 3. Run the website

```bash
npm run dev:web    # http://localhost:3000, no environment variables needed
```

### 4. Local database (optional, Docker)

```bash
npm run db:start   # starts Postgres, Auth, Storage in Docker
npm run db:reset   # applies supabase/migrations and seed.sql
npm run db:test    # runs the pgTAP tests in supabase/tests
```

### 5. Checks before a pull request

CI runs five jobs: **web** (lint, typecheck, build), **mobile-core** (shared packages typecheck,
vitest, mobile-core jest), **admin** and **sales** (typecheck, lint, jest, expo-doctor) and
**database** (pgTAP).

```bash
npm run typecheck              # apps and shared packages
npm run lint                   # admin, sales and web (ESLint 9)
npm test                       # shared package tests (vitest)
npm run test:mobile            # mobile-core, admin and sales tests (jest-expo)
npm run build -w @beatline/web # website build
(cd apps/admin && npx expo-doctor)
(cd apps/sales && npx expo-doctor)
npm run db:test                # database tests, needs Docker (CI always runs them)
```

### Database changes

```bash
npx supabase migration new <name>   # new file in supabase/migrations; never edit an applied one
npm run db:reset && npm run db:test # check locally (Docker)
npm run db:types                    # or db:types:linked for the staging project
```

Every new table needs RLS **and** grants for `authenticated` in the same migration (AGENTS.md rule 19).
Pushing to staging is done by the project owner after review.

### Common problems

| Problem | Fix |
| --- | --- |
| `npm error EBADENGINE` | Switch to Node 22.13 or newer: `nvm use` |
| App shows "No development build" | Run `npm run android -w @beatline/admin` (or `@beatline/sales`) once to build the dev client |
| Tracking stops with the screen off | Allow "No restrictions" battery use and autostart for the Sales app (see [apps/sales/README.md](apps/sales/README.md)) |
| `permission denied for table …` | The migration is missing a `grant … to authenticated` (AGENTS.md rule 19) |
| `supabase start` fails | Start Docker Desktop first; if port 54322 is busy, run `npx supabase stop` |
| Two React versions after an Expo upgrade | Pin `react` and `react-dom` in `apps/web` to the exact version Expo requires (see ADR 0011) |

Keep `.env` files and signing keys out of commits; use `.env.example` as a template.

## Status

- **Database:** multi-organization foundation (migrations 0001–0006) is on the staging Supabase
  project: organizations, profiles, memberships, invitations, audit log, RLS, private storage and
  `create_workspace()`. Migration 0007 (auth and invites) is in the repo but **not on staging**.
  Phase 1 tables are designed in [docs/DATABASE.md](docs/DATABASE.md), not migrated yet.
- **Apps:** `apps/admin` and `apps/sales` on Expo SDK 58 with Expo Router; every screen is a
  placeholder that names its story. The Sales app has the background-location task wired but not
  started. Next: S1.1 auth and roles.
- **Website:** placeholder marketing pages and privacy policy.
- **CI:** web, mobile-core, admin, sales and database jobs.
