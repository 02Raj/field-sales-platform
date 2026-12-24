# ADR 0011: One mobile app for visit tracking; web is marketing only

**Status:** accepted, partly superseded by [ADR 0012](0012-two-apps-and-background-tracking.md) (two apps; background tracking on duty) · **Date:** 2026-12-24 · **Supersedes:** [ADR 0009](0009-field-app-technology.md) (closes [D1](../OPEN_DECISIONS.md#d1-field-app-technology))

> Numbered 0011 because 0006 is already taken by
> [connected organizations](0006-connected-organizations.md).

## Context

The product scope changed on 24 Dec 2026 ([PRD/Visit_Tracking_Core_Features.md](../PRD/Visit_Tracking_Core_Features.md)).
The first version answers one question: *did the salesperson really visit the shops assigned to them
today?* The owner assigns shops, the salesperson starts the day, checks in near the shop with a live
photo, checks out with an outcome, and the owner sees planned vs visited vs missed. No live
tracking, orders, invoices or payments.

Until now the plan was a Next.js web app for owners and managers plus a PWA under `/field` for
salespeople (D1 was leaning PWA). Two things in the new scope need native access that a PWA does
not give reliably: mock-location detection (refuse fake-GPS check-ins) and a live camera photo
without a gallery fallback. Owners in the target market run their business from a phone.

## Decision

1. **The product is one React Native app** (`apps/mobile`, Expo SDK 58, Expo Router, dev client,
   Android first) used by both the owner and the salesperson. The role decides the screens:
   owner, admin and manager → `app/(owner)`; sales → `app/(sales)`.
2. **`apps/web` is a marketing website only**: landing, features, pricing, contact (demo request),
   privacy policy, terms. No login and no app screens.
3. **Sprint 1 login is email + password** inside the app (Supabase Auth). The owner adds a
   salesperson by email; the salesperson sets their own password. Phone OTP comes later and needs
   an SMS provider plus DLT registration (new open item D10).
4. **No background or live location.** Location is read at start/end of day, check-in and check-out.
   `backgroundTask.ts` is removed and `ACCESS_BACKGROUND_LOCATION` is blocked in `app.json`.
5. Kept: Supabase backend and migrations 0001–0006, the offline outbox (client UUIDs, retry,
   "never dropped silently"), the Kotlin `field-guard` module, the shared packages `geo`, `types`,
   `validation`, `supabase-client` (all must run in React Native). `packages/ui` is web-only; the app
   has its own copy of the Ledger tokens in `apps/mobile/src/theme`.

## What was removed and why

The removed code is in git history; the last commit on `main` that contains all of it is
**`ba9d83a`** (merge of PR #80).

| Removed | Why |
| --- | --- |
| `apps/web` auth pages: `/login`, `/signup`, `/forgot-password`, `/reset-password`, `/auth/callback` | Login now happens in the app |
| `/onboarding/workspace`, `/invite/[token]` | Workspace creation and joining move to the app |
| Org switcher, role routing (`requireRole`, `getCurrentMembership`), `/admin`, `/manager`, `/field`, `/finance`, 403 page | No app screens on the web |
| Office screens under `apps/web/src/app/(app)` (dashboard, live map, visits, customers, team, territories, settings) | Owner screens live in the app |
| `apps/web/src/middleware.ts`, `lib/supabase/server.ts`, `lib/supabase/browser.ts`, `@supabase/ssr` | The marketing site never talks to Supabase |
| Web unit tests `roles.test.ts`, `session.test.ts` | Their code was removed |
| `apps/mobile/src/features/tracking/backgroundTask.ts`, `location_buffer` table, `location_batch` outbox type, `expo-task-manager` | No live or background tracking in this version |
| Old mobile screens `(tabs)/`, `visit/[customerId]` | Replaced by the `(owner)` / `(sales)` structure |
| `styled-jsx` pin in `apps/web` | Not needed once both apps use the same React (see below) |

Migration `20261223000007_auth_invites.sql` stays in the repo unchanged and is **not** on staging.
Its fit with the mobile flow is reviewed in the PR that introduced this ADR; a follow-up story
decides whether to keep, trim or replace it before it is pushed.

## Consequences

- Phase 1 needs a Play Store release (internal testing track first) and testing on budget Android
  phones (Xiaomi, Oppo, Vivo, Realme, Samsung M-series).
- No iPhone build in the first version.
- One React version across the monorepo: both apps pin `react@19.3.0` (the version Expo SDK 58
  requires), so npm hoists a single copy and Next's built-in pages no longer load a different
  React. Upgrading Expo means upgrading the web app's React in the same PR.
- CI has separate `web`, `mobile` (typecheck, lint, jest, expo-doctor) and `database` jobs.
- Owner dashboards, reports and export (feature 14) are mobile screens; a web admin can come back
  later as a separate decision.
- Older docs that describe the PWA, the web admin or background tracking are marked superseded
  with a link here; they are kept for the later phases (orders, connected organizations).
