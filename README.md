# Beatline

Connected, multi-organization **field sales force automation (SFA)** platform for distribution
businesses. Each organization (distributor, manufacturer, super stockist, wholesaler) runs its own
workspace: it plans field work through territories, beats and tour plans, verifies market visits with
evidence, captures orders, and measures sales execution. Organizations can connect to each other
through explicit, permission-scoped business relationships.

**Core target:** distributors and their field sales teams. Manufacturers, super stockists and
wholesalers/sub-distributors use their own independent workspaces; C&F agents can connect as an
operations participant.

**Not built:** retailer app, login, portal or marketplace (a retailer is a customer record only) ·
payment collection by salespeople (receipts are an Accounts/Finance office task) · full ERP,
accounting, GST, warehouse or manufacturing · phone-call tracking of any kind.

> "Beatline" is a working name. Rename by searching for `beatline` and `@beatline`.

## Start here

1. `docs/README.md`: index of all documents, in reading order
2. `docs/PRD/Connected_SFA_Final_App_Explanation_v2_1.md`: the product definition (source of truth)
3. `docs/OPEN_DECISIONS.md`: what is not decided yet (D1–D9)
4. `docs/flow.html`: open in a browser for architecture and user flows
5. `docs/IMPLEMENTATION_PLAN.md`: what to build, Phase 0 to Phase 3
6. `AGENTS.md`: rules for AI coding tools working in this repo

## Phases

| Phase | Scope |
| --- | --- |
| 0 Foundation | Architecture, data model, roles/permissions, RLS, audit strategy, workflow specs, UX prototype |
| 1 SFA MVP | Org setup, users/roles, customers, territories/beats, tour plans, attendance, visits, verification review, basic orders, dashboards |
| 2 Connected network | Invitations, relationship approval, catalogue/price sharing, primary orders, partner summaries |
| 3 Advanced | Offline hardening, advanced visit signals, follow-ups, targets, advanced reports, finance receipts, integrations |
| Later | C&F dispatch, warehouse, accounting/GST, manufacturing, retailer apps, marketplace (only if validated separately) |

## Repo map

| Path | What |
| --- | --- |
| `apps/web` | Next.js app for Owner/Admin, Sales Manager and Accounts/Finance (and the field app if D1 = PWA) |
| `apps/mobile` | React Native (Expo dev client) field app for Sales Executives, used if D1 = native |
| `apps/mobile/modules/field-guard` | Native Android (Kotlin) module: mock location, device integrity (D1 = native only) |
| `packages/types` | Shared domain types and enums |
| `packages/geo` | Geofence and distance maths, shared by field app and Edge Functions |
| `packages/validation` | Shared Zod schemas for events and payloads |
| `packages/supabase-client` | Typed Supabase client factory |
| `packages/ui` | Design tokens (colour, type, spacing) |
| `supabase/` | Migrations, RLS, Edge Functions, seed, platform-admin SQL |
| `docs/` | Product definition, architecture, plan, database, design system, ADRs, flow.html |
| `scripts/` | Setup and dev scripts |
| `agent/` | Reserved for later AI features |

## Quick start

```bash
nvm use                       # Node 20
npm install
npx supabase start            # local Postgres, Auth, Storage (needs Docker)
npx supabase db reset         # runs migrations + seed
npm run db:types              # writes packages/supabase-client/src/database.types.ts
cp .env.example apps/web/.env.local
npm run dev:web               # http://localhost:3000
```

The native field app needs an Android dev build because of native modules. See `apps/mobile/README.md`.

## GitHub repository

This folder is its own Git repository. `origin` points to
`https://github.com/02Raj/field-sales-platform.git`. Commit changes here, then push `main`
when you are ready:

```bash
git push -u origin main
```

Keep local `.env` files and signing keys out of commits; use `.env.example` as a template.

## Status

Scaffold. Folder structure, shared packages and app shells are in place. The database migrations
were written for PRD v1.2 (single organization per user); the changes needed for the connected
multi-organization model are planned in `docs/SCHEMA_CHANGES_NEEDED.md`. Feature work follows
`docs/IMPLEMENTATION_PLAN.md`, starting with Phase 0.
