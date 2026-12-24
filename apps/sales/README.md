# @beatline/sales: Salesman app

Expo SDK 58, Expo Router, Android first. Application id `com.fieldsales.sales`.
Product: [docs/PRD/Product_Explanation_Phase1.md](../../docs/PRD/Product_Explanation_Phase1.md).
Why a separate app: [ADR 0012](../../docs/adr/0012-two-apps-and-background-tracking.md).

The salesman starts the day, is tracked in the background **only between Start Day and End Day**,
checks in and out at assigned shops with photos, records outcomes and unvisited reasons, and
registers new shops. Everything works offline through the outbox in `@beatline/mobile-core`.

It runs in an Expo **dev client** (not Expo Go) because of the native `field-guard` module and
background location.

## Environment

Copy `.env.example` from the repo root to `apps/sales/.env` (git-ignored):

| Variable | Value |
| --- | --- |
| `EXPO_PUBLIC_SUPABASE_URL` | Supabase project URL (local: `http://10.0.2.2:54321` from the emulator) |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | The project's anon / publishable key |

Only these two. `EXPO_PUBLIC_` values are bundled into the app: never put a secret here.

## Run

```bash
npm install                            # once, from the repo root (Node 22.13+)
npm run android -w @beatline/sales     # first time: builds and installs the dev client
npm run dev:sales                      # afterwards: Metro for the installed dev client
```

## Background location

- `expo-location` + `expo-task-manager`; task `fieldsales-duty-location` in
  `src/features/tracking/locationTask.ts`, registered from `app/_layout.tsx`.
- Android foreground service of type `location` with a persistent "On duty" notification.
- Permissions: `ACCESS_FINE_LOCATION`, `ACCESS_BACKGROUND_LOCATION`, `FOREGROUND_SERVICE`,
  `FOREGROUND_SERVICE_LOCATION`, `CAMERA`, `POST_NOTIFICATIONS`.
- Started by Start Day, stopped by End Day (story S2.1). Never runs outside a duty session.
- Test on budget phones (Xiaomi, Oppo, Vivo, Realme, Samsung M-series): their battery managers kill
  background apps. The app must guide the salesman to allow "no restrictions" / autostart
  (`field-guard.openBatterySettings()`), and the server records tracking gaps.

## Structure

```
app/
  _layout.tsx           fonts, root stack, registers the location task
  index.tsx             session + role redirect (stub until S1.1)
  (auth)/               login, forgot-password (screens from mobile-core)
  (app)/                today, visit/[id], new-shop, summary
src/
  lib/supabase.ts       client from mobile-core (SecureStore session)
  features/attendance   Start Day / End Day
  features/tracking     background task, location points
  features/visits       check-in/out, outcomes, unvisited reasons; precheck.ts
  features/shops        new shop registration
modules/field-guard     Kotlin Expo module: mock location, root, emulator, Play Integrity, battery settings
```

## Checks

```bash
npm run typecheck -w @beatline/sales
npm run lint -w @beatline/sales
npm run test -w @beatline/sales
(cd apps/sales && npx expo-doctor)
```
