# Architecture

Product definition for the first version: [PRD/Visit_Tracking_Core_Features.md](PRD/Visit_Tracking_Core_Features.md).
Decision record: [ADR 0011](adr/0011-mobile-only-visit-tracking.md) (one mobile app, web is marketing only).
Open questions (D2–D10): [OPEN_DECISIONS.md](OPEN_DECISIONS.md).

The earlier version of this document (web admin + field PWA, connected organizations, orders) is in
git history at commit `ba9d83a`. Its multi-organization and security rules still apply and are kept
below; the parts about the PWA, the web admin and background tracking are superseded.

## 1. Shape of the system

```
 Owner / manager and salesperson (same app, role decides screens)        Visitors
 ┌──────────────────────────────────────────────┐         ┌───────────────────────────┐
 │ apps/mobile  React Native, Expo SDK 58        │         │ apps/web  Next.js          │
 │  Expo Router: (auth) (owner) (sales)          │         │  marketing site only:      │
 │  SQLite outbox (offline), secure-store session│         │  landing, features,        │
 │  field-guard (Kotlin): mock location          │         │  pricing, contact, legal   │
 └──────────────────────┬───────────────────────┘         │  no login, no Supabase     │
                        │ HTTPS · anon key + user JWT      └───────────────────────────┘
 ┌──────────────────────▼───────────────────────────────────────────────────────┐
 │ Supabase                                                                       │
 │  Auth (email + password now; phone OTP later, D10)                             │
 │  PostgreSQL + PostGIS, Row Level Security on every table, explicit grants      │
 │  Storage (private bucket for visit photos)                                     │
 │  Edge Functions: check-in / check-out (recompute distance, apply rules, flags) │
 └────────────────────────────────────────────────────────────────────────────────┘
```

## 2. Roles and screens

| Role (`memberships.role`) | App area | Screens |
| --- | --- | --- |
| owner, admin, manager | `app/(owner)` | home (planned / visited / missed), salespeople, shops, plans, visits (detail with proof), daily report |
| sales | `app/(sales)` | today (start/end day, assigned shops), visit/[id] (check-in, photo, check-out) |
| accounts | none yet | not used in the first version |

The redirect after login lives in `apps/mobile/src/features/auth/roleHome.ts`. The database decides
access (RLS); hiding a screen is never the control.

## 3. Organizations and memberships

Unchanged from migrations 0001–0006:

- Every company is a **separate workspace in the same database**. Every owned row has
  `organization_id`; RLS checks an active membership on every read and write.
- A **user** (one Supabase Auth account) can hold memberships in several organizations; role and
  status live on the membership. The app runs in one active organization at a time.
- Workspace creation and membership changes write to `audit_logs` (append-only).

Connected organizations (ADR 0006) and orders/payments (ADR 0008) are later phases and are not
built in the first version.

## 4. Key decisions (details in `adr/`)

| Decision | Choice | Why |
| --- | --- | --- |
| Repo | npm-workspaces monorepo | Shared types and maths between the app and Edge Functions |
| Backend | Supabase (no custom API server) | Auth, Postgres, storage out of the box; small team |
| Tenancy | Shared DB, organization id on every owned row, RLS + explicit grants | Isolation enforced by the database |
| Client | One React Native app, Android first ([ADR 0011](adr/0011-mobile-only-visit-tracking.md)) | Mock-location detection, live camera, owners work from a phone |
| Web | Marketing site only | No second client to keep in sync |
| Location | Only at start/end of day, check-in and check-out | Battery, Android background limits, Play review, staff privacy |
| Offline | SQLite outbox + client UUIDs ([ADR 0004](adr/0004-offline-outbox.md)) | Indian networks; no lost or duplicate visits |
| Verification | Server recomputes distance and applies the rules table ([ADR 0005](adr/0005-server-side-verification.md)) | The phone can be tampered with |

## 5. Mobile app layout

```
apps/mobile/
  app/                 Expo Router screens: (auth) (owner) (sales), index.tsx = role redirect
  src/lib/             supabase.ts (session in expo-secure-store), outbox.ts, secureStorage.ts
  src/theme/           Ledger tokens: colors, tones, spacing, IBM Plex
  src/features/<name>/ auth, shops, plans, attendance, visits
  src/components/      shared UI
  modules/field-guard  Kotlin Expo module (mock location, root, emulator, Play Integrity)
```

Rule: a feature folder may import from `packages/*`, `src/lib`, `src/theme` and `src/components`,
never from another feature.

Shared packages used by the app: `@beatline/geo`, `@beatline/types`, `@beatline/validation`,
`@beatline/supabase-client`. They compile without DOM or Node types so they run in React Native.
`@beatline/ui` is web-only.

## 6. Data flow of one visit

1. The salesperson starts the day: time and location are queued as an `attendance` event.
2. At the shop the app reads a fresh fix and pre-checks the radius with `@beatline/geo` (instant
   feedback only). `field-guard` reports mock location; if it is on, check-in is refused.
3. The app takes a live camera photo and queues `check_in` (client UUID, device time, GPS, accuracy)
   and `photo`.
4. Check-out queues the outcome (order placed, follow-up needed, shop closed, owner not available,
   not interested), an optional note, time and GPS. Only one visit can be open at a time.
5. Sync uploads in order: attendance → check_in → photo → check_out. The server stores its own time,
   recomputes the distance and applies the rules:

| Rule | Starting value | Result |
| --- | --- | --- |
| Distance from shop | within 100 m | outside: blocked, or allowed with a flag (owner setting) |
| GPS accuracy | worse than 50 m | flag "low accuracy" |
| Visit duration | under 3 minutes | flag "short visit" |
| Mock location | detected | check-in refused |
| Device vs server time | gap over 10 minutes | flag "time mismatch" |

6. The owner sees planned / visited / missed and every flagged visit. Nothing is deleted automatically.

## 7. Offline baseline

- Every event carries a **client-generated UUID**; server writes are idempotent upserts.
- **Retry with backoff** (5 s, 30 s, 2 min, 10 min); after 10 failures the item shows as
  "Not synced" on the Today screen. Nothing is dropped silently.
- **Two clocks**: device time is stored, server time is trusted.

## 8. Security baseline

- Organization id on every owned record; RLS on every table plus explicit grants (AGENTS rule 19).
- The app uses only `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`. The service role
  key exists only in Edge Functions, never in the app bundle or the website.
- The session is stored in `expo-secure-store` (Android Keystore), not AsyncStorage.
- A deactivated salesperson cannot sync or check in (membership status checked by RLS).
- Photos live in a private bucket; the owner sees them through short-lived signed URLs.

## 9. Environments

| Env | Supabase | Mobile app | Website |
| --- | --- | --- | --- |
| Local | `supabase start` (Docker) | dev client on an emulator or phone | `next dev` |
| Staging | staging project (Singapore) | EAS `preview` build, internal testing track | Vercel preview |
| Production | separate project (Mumbai region) | Play Store | Vercel production |
