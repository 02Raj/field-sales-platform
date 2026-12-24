# Architecture

Product (source of truth for Phase 1): [PRD/Product_Explanation_Phase1.md](PRD/Product_Explanation_Phase1.md).
Decision records: [ADR 0012](adr/0012-two-apps-and-background-tracking.md) (two apps, background
tracking on duty), which supersedes the single-app part of [ADR 0011](adr/0011-mobile-only-visit-tracking.md).
Schema design: [DATABASE.md](DATABASE.md). Server rules: [VERIFICATION_ENGINE.md](VERIFICATION_ENGINE.md).
Open questions (D2–D13): [OPEN_DECISIONS.md](OPEN_DECISIONS.md).

## 1. Shape of the system

```
 Distributor (owner/admin/manager)        Salesman                              Public
 ┌──────────────────────────────┐   ┌──────────────────────────────────┐   ┌──────────────────────┐
 │ apps/admin  (Expo, Android)   │   │ apps/sales  (Expo, Android)       │   │ apps/web  (Next.js)   │
 │ com.fieldsales.admin          │   │ com.fieldsales.sales              │   │ marketing site +      │
 │ Dashboard · Team · Shops ·    │   │ Today · Visit · New shop · Summary│   │ privacy policy URL    │
 │ Beats · Approvals · Reports   │   │ background location (foreground   │   │ for the Play listing  │
 │ live map via Realtime         │   │ service, duty hours only)         │   │ (D13). No login.      │
 │ no location permission        │   │ SQLite outbox, field-guard        │   └──────────────────────┘
 └───────────────┬──────────────┘   └─────────────────┬────────────────┘
                 │    packages/mobile-core (client, theme, auth screens, outbox)
                 │ HTTPS · anon key + user JWT        │
 ┌───────────────▼────────────────────────────────────▼──────────────────────────────────────────┐
 │ Supabase                                                                                        │
 │  Auth: email + password (phone OTP later, D10)                                                  │
 │  Postgres + PostGIS: RLS on every table, explicit grants; location_points partitioned by month  │
 │  RPCs / Edge Functions: start/end duty, ingest_location_batch, check_in, request_checkout_token,│
 │    check_out, register_shop, report_unvisited, reviews; jobs: tracking gaps, day end, partitions │
 │  Storage: private org-files bucket (shop and visit photos)                                      │
 │  Realtime: live_locations to the Admin app                                                      │
 └─────────────────────────────────────────────────────────────────────────────────────────────────┘
```

## 2. Apps and roles

| Role (`memberships.role`) | App | Can do |
| --- | --- | --- |
| owner, admin, manager | Admin | set up salesmen, devices, shops, territories, beats; daily assignment; live map, routes, visits, photos; approve shops and review unvisited reasons; exception log; reports |
| sales | Sales | Start/End Day (tracked while on duty), today's shops, check-in/out with photos, outcomes, unvisited reasons, new shop registration, day summary |
| accounts | none in Phase 1 | |

`canUseApp(app, role)` in `@beatline/mobile-core` decides which app shows screens to whom. Data access is
decided by RLS, not by the app.

## 3. Repository layout

```
apps/
  admin/                Expo Router: (auth), (app) tabs; src/features: team, shops, beats, approvals, reports
  sales/                Expo Router: (auth), (app) today, visit/[id], new-shop, summary
                        src/features: attendance, tracking (background task), visits, shops
                        modules/field-guard (Kotlin): mock location, root/emulator, Play Integrity, battery settings
  web/                  marketing site (static)
packages/
  mobile-core/          Supabase client (SecureStore session), Ledger theme, auth screens, canUseApp, outbox
  geo/                  distance and accuracy-aware geofence (also used by Edge Functions)
  types/ validation/    shared domain types and Zod schemas
  supabase-client/      typed client factory + generated database types
  ui/                   web-only design tokens
supabase/               migrations, tests (pgTAP), config
```

Rules: a feature folder imports from `packages/*`, its app's `src/lib` and `@beatline/mobile-core`,
never from another feature. Shared packages compile without DOM or Node types.

## 4. Key decisions

| Decision | Choice | Why |
| --- | --- | --- |
| Clients | Two Expo apps, Android first ([ADR 0012](adr/0012-two-apps-and-background-tracking.md)) | Background-location permission and Play review only on the Sales app |
| Backend | Supabase, no custom API server ([ADR 0002](adr/0002-supabase-backend.md)) | Auth, Postgres, storage, realtime; small team |
| Tenancy | One database, `organization_id` on every owned row, RLS + grants ([ADR 0003](adr/0003-tenancy-rls.md)) | Isolation enforced by the database |
| Tracking | Foreground service of type `location`, only between Start Day and End Day | Android limits, OEM battery killers, privacy |
| Offline | SQLite outbox, client UUIDs, `source = offline` ([ADR 0004](adr/0004-offline-outbox.md)) | Indian networks; nothing lost or duplicated; offline never shown as real-time verified |
| Verification | Server-side, accuracy-aware geofence, 60 s checkout token ([ADR 0005](adr/0005-server-side-verification.md)) | The phone can be tampered with |
| Device | One registered device per salesman | Stops account sharing and proxy check-ins |
| Web | Marketing site only (D13) | Play Store needs a public privacy-policy URL |

## 5. A salesman's day (data flow)

1. **Start Day.** The app checks permissions (fine + background, notifications), battery
   optimisation and that this is the registered device; gets a fresh fix; calls `start_duty()`; starts
   the background task with the "On duty" notification.
2. **Tracking.** The task writes points (device time, accuracy, speed, battery, `is_mock`) to the
   local `location_buffer`; every minute, or when the network returns, a `location_batch` goes up
   through `ingest_location_batch()`, which stores `received_at`, updates `live_locations` and raises
   exceptions (mock, jump, speed). A server job opens `tracking_gaps` when points stop.
3. **Check-in.** Fresh fix + in-app camera photo → `check_in()`: server distance, accuracy rule,
   device, duty, photo. See [VERIFICATION_ENGINE.md](VERIFICATION_ENGINE.md#check-in).
4. **Check-out.** Fresh fix → `request_checkout_token()` (60 s, single use) → photo → fresh fix →
   `check_out()` re-verifies everything and closes the visit atomically with the outcome.
5. **Unvisited shops.** A reason for each remaining shop → `report_unvisited()`; the office accepts
   or rejects. A reason never marks a shop visited.
6. **New shop.** Details + photo + current location → `register_shop()` → `pending_approval`;
   duplicate candidates shown to the office.
7. **End Day.** Final fix → `end_duty()`; background task stops; at day end the server marks the
   remaining plan items `not_visited`.

## 6. Background tracking on Android

- `expo-location.startLocationUpdatesAsync` with `foregroundService` (persistent notification),
  task registered through `expo-task-manager` at app start.
- Interval about 30 s / 25 m (`tracking_interval_s`), high accuracy while on duty.
- Prominent disclosure screen before asking for background location (Play policy); the Play Console
  location declaration covers only the Sales app.
- OEM battery killers (Xiaomi, Oppo, Vivo, Realme, some Samsung): the app guides the salesman to
  allow autostart / "no restrictions" via `field-guard.openBatterySettings()`. Gaps that still happen
  are recorded (`tracking_gaps`, `app_closed_during_duty`) and shown, never hidden.
- Nothing is recorded outside a duty session. A server job closes sessions left open past the day end.

## 7. Offline baseline

- Every phone event has a client UUID; server writes are idempotent (`on conflict do nothing`;
  location points keyed by `(session_id, recorded_at)`).
- Upload order: duty_start → location_batch → check_in → photo → check_out → unvisited_reason /
  new_shop / exception → duty_end. Retry with backoff; "Not synced" after 10 failures; nothing dropped.
- Two clocks on every event; `source = offline` kept forever; offline visits are at best `verified_offline`.

## 8. Security baseline

- `organization_id` on every owned row; RLS on every table plus explicit grants (AGENTS rule 19).
- Field tables get `select` only; all writes go through security definer RPCs / Edge Functions that
  check membership, role, registered device and open duty.
- The apps use only `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`. The service role
  key lives only in Edge Functions.
- Session in `expo-secure-store`. Photos in the private `org-files` bucket, shown through short-lived
  signed URLs.
- `audit_logs` for setup changes (shops, locations, radius, devices, memberships, approvals);
  `exception_events` for field rule failures and signals. Neither can be changed by a salesman.

## 9. Phase 2 readiness

Orders, pricing, payments and targets are out of Phase 1 but planned: `orders.shop_id → shops`,
`orders.visit_id → visits` (nullable), `visit_outcome` gains `order_placed`, the same outbox and two
clocks. See [DATABASE.md](DATABASE.md#phase-2-hooks-orders-pricing-payments-targets).

## 10. Environments

| Env | Supabase | Admin / Sales apps | Website |
| --- | --- | --- | --- |
| Local | `supabase start` (Docker) | dev client on an emulator or phone | `next dev` |
| Staging | staging project (Singapore) | EAS `preview` builds, Play internal testing (two listings) | Vercel preview |
| Production | separate project (Mumbai region) | Play Store (two listings) | Vercel production |
