# Field Sales Platform

**Salesperson visit tracking for distributors and wholesalers.**

One Android app answers one question for the business owner: *did my salesperson really visit the
shops assigned to them today?* The owner assigns shops, the salesperson starts the day, checks in
near the shop with a live photo and checks out with an outcome, and the owner sees planned vs
visited vs missed, with proof.

- Product source of truth: [docs/PRD/Visit_Tracking_Core_Features.md](docs/PRD/Visit_Tracking_Core_Features.md)
- Architecture decision: [docs/adr/0011-mobile-only-visit-tracking.md](docs/adr/0011-mobile-only-visit-tracking.md)
- Long-term direction (orders, connected organizations; later phases):
  [docs/PRD/Connected_SFA_Final_App_Explanation_v2_1.md](docs/PRD/Connected_SFA_Final_App_Explanation_v2_1.md)

---

## What we are building

| Part | What it is |
| --- | --- |
| `apps/mobile` | **The product.** One React Native app (Expo, Android first) for both the owner and the salesperson. The role decides the screens. |
| `apps/web` | **Marketing website only**: landing, features, pricing, contact (demo request), privacy policy, terms. No login, no app screens. |
| `supabase/` | Backend: Postgres with Row Level Security, Auth, Storage, Edge Functions. |

### Core features (first version)

| # | Feature | Who |
| --- | --- | --- |
| 1 | Login with role (email + password; phone OTP later) | Both |
| 2 | Add, edit and deactivate salespeople | Owner |
| 3 | Shop list with location (add, import, capture on site) | Owner |
| 4 | Assign shops to a salesperson as a daily visit plan | Owner |
| 5 | Start day and end day with location (attendance) | Salesperson |
| 6 | Today's visits list | Salesperson |
| 7 | Check-in allowed only near the shop | Salesperson |
| 8 | Live photo at check-in | Salesperson |
| 9 | Check-out with outcome and notes | Salesperson |
| 10 | Visit duration calculated automatically | System |
| 11 | Works offline, syncs later | Salesperson |
| 12 | Visit dashboard: planned, visited, missed | Owner |
| 13 | Visit detail with proof (time, distance, photo, notes, flags) | Owner |
| 14 | Daily summary report with Excel/PDF export | Owner |

**Not in the first version:** live location or route history, geofence alerts, orders, targets,
invoices, payments and collections, expenses, integrations, a web admin panel. There is no
background location tracking: the app reads location only at start/end of day, check-in and
check-out.

### Rules the server enforces

| Rule | Starting value | Result |
| --- | --- | --- |
| Distance from shop | within 100 m | outside: check-in blocked (or allowed with a flag, owner setting) |
| GPS accuracy | worse than 50 m | flag "low accuracy" |
| Visit duration | under 3 minutes | flag "short visit" |
| Mock location | detected on Android | check-in refused |
| Device vs server time | gap over 10 minutes | flag "time mismatch" |

Flagged visits show on the owner's dashboard; nothing is deleted automatically.

## Technology

| Technology | Responsibility |
| --- | --- |
| React Native, Expo SDK 58, Expo Router (dev client) | The app, Android first |
| expo-sqlite outbox | Offline queue with client UUIDs: write local, ship later, never twice |
| expo-secure-store | Session storage on the phone |
| `field-guard` (Kotlin Expo module) | Mock-location detection, device integrity signals |
| Supabase Auth, Postgres + PostGIS, RLS, Storage, Edge Functions | Accounts, data isolation per company, photos, server-side checks |
| Next.js | Marketing website on Vercel |

Details: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Build order

Login and roles → salespeople and shops → visit plans → start/end day → check-in (radius, photo,
mock location) → check-out (outcome, duration) → offline sync → owner dashboard, visit detail and
export. Step-by-step: [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md).

### Decisions

| ID | Decision |
| --- | --- |
| D1 | **Native mobile app** (React Native, Expo, Android first) for owners and salespeople; web is marketing only. [ADR 0011](docs/adr/0011-mobile-only-visit-tracking.md), 24 Dec 2026 |
| Login | Email + password in Sprint 1; phone OTP later (open item **D10**: SMS provider and DLT registration) |
| D2–D10 | See [docs/OPEN_DECISIONS.md](docs/OPEN_DECISIONS.md) |

---

## Documentation

| Document | What it answers |
| --- | --- |
| [docs/README.md](docs/README.md) | Index of every document, in reading order |
| [docs/PRD/Visit_Tracking_Core_Features.md](docs/PRD/Visit_Tracking_Core_Features.md) | What the first version does |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | How it is built |
| [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md) | Build order and done criteria |
| [docs/OPEN_DECISIONS.md](docs/OPEN_DECISIONS.md) | Questions not decided yet |
| [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) | "Ledger" design system |
| [docs/adr/](docs/adr/) | Architecture decision records 0001–0011 |
| [AGENTS.md](AGENTS.md) | Rules for AI coding tools working in this repo |

## Repo map

| Path | What |
| --- | --- |
| `apps/mobile` | The product app (Expo Router): `app/(auth)`, `app/(owner)`, `app/(sales)`; `src/lib`, `src/theme`, `src/features` |
| `apps/mobile/modules/field-guard` | Native Android (Kotlin) module: mock location, device integrity |
| `apps/web` | Marketing website (static pages) |
| `packages/types` | Shared domain types and enums |
| `packages/geo` | Distance and geofence maths, shared by the app and Edge Functions |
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
| Android Studio (SDK + emulator) and JDK 17 | mobile app | Or a real Android phone with USB debugging |
| Docker Desktop | local database only | Not needed if you work against the staging Supabase project |

### 1. Install

```bash
git clone https://github.com/02Raj/field-sales-platform.git
cd field-sales-platform
nvm use            # reads .nvmrc -> Node 22
npm install        # installs every workspace and the Supabase CLI
```

### 2. Run the mobile app

Copy `.env.example` to `apps/mobile/.env` and fill in the two values (staging: *Dashboard → Project
Settings → API Keys*; local: `npx supabase status`):

```bash
EXPO_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co   # local: http://10.0.2.2:54321 from the emulator
EXPO_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
```

These are the only variables the app needs. `EXPO_PUBLIC_` values are bundled into the app: never
put the service role key or any other secret there.

The app runs in an Expo **dev client** (Expo Go will not work because of the native module):

```bash
npm run android -w @beatline/mobile   # first time: builds and installs the dev client
npm run dev:mobile                    # next times: start Metro for the installed app
```

More in [apps/mobile/README.md](apps/mobile/README.md).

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

CI runs three jobs: **web** (lint, typecheck, build), **mobile** (shared packages, typecheck, lint,
jest, expo-doctor) and **database** (pgTAP).

```bash
npm run typecheck              # mobile, web and shared packages
npm run lint                   # mobile and web (ESLint 9)
npm test                       # shared package tests (vitest)
npm run test:mobile            # mobile tests (jest-expo)
npm run build -w @beatline/web # website build
(cd apps/mobile && npx expo-doctor)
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
| Mobile app shows "No development build" | Run `npm run android -w @beatline/mobile` once to build the dev client |
| `permission denied for table …` | The migration is missing a `grant … to authenticated` (AGENTS.md rule 19) |
| `supabase start` fails | Start Docker Desktop first; if port 54322 is busy, run `npx supabase stop` |
| Two React versions after an Expo upgrade | Pin `react` and `react-dom` in `apps/web` to the exact version Expo requires (see ADR 0011) |

Keep `.env` files and signing keys out of commits; use `.env.example` as a template.

## Status

- **Database:** multi-organization foundation (migrations 0001–0006) is on the staging Supabase
  project: organizations, profiles, memberships, invitations, audit log, RLS, private storage and
  `create_workspace()`. Migration 0007 (auth and invites) is in the repo but **not on staging**; it
  is being reviewed for the mobile flow.
- **Mobile app:** Expo SDK 58 with Expo Router; every screen is a placeholder that names its story.
  Next: login and roles (F1.1, F1.2).
- **Website:** placeholder marketing pages.
- **CI:** web, mobile and database jobs.
