# @beatline/mobile

The product: one React Native app (Expo SDK 58, Expo Router, Android first) for both the owner and
the salesperson. The role decides which screens appear after login.
See `docs/PRD/Visit_Tracking_Core_Features.md` and `docs/adr/0011-mobile-only-visit-tracking.md`.

It runs in an Expo **dev client**, not Expo Go, because it has a native module
(`modules/field-guard`, mock-location detection).

## Requirements

- Node 22.13 or newer (`.nvmrc`)
- Android Studio with an emulator, or an Android phone with USB debugging
- JDK 17

## Environment

Copy `.env.example` from the repo root to `apps/mobile/.env` (git-ignored) and fill in:

| Variable | Value |
| --- | --- |
| `EXPO_PUBLIC_SUPABASE_URL` | Supabase project URL (local: `http://10.0.2.2:54321` from the emulator) |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | The project's anon / publishable key |

These are the only two. `EXPO_PUBLIC_` values are bundled into the app, so never put the service
role key or any other secret here.

## Run

```bash
npm install                     # once, from the repo root
npm run android -w @beatline/mobile   # first time: builds and installs the dev client
npm run dev:mobile              # afterwards: starts Metro for the installed dev client
```

Cloud builds (needs an Expo account): `npm run build:dev -w @beatline/mobile`.

## Checks

```bash
npm run typecheck -w @beatline/mobile
npm run lint -w @beatline/mobile
npm run test -w @beatline/mobile     # jest-expo
npx expo-doctor                       # from apps/mobile
```

`typescript` is excluded from Expo's version check (`expo.install.exclude`): the monorepo stays on
TypeScript 5.x until web and the shared packages move to 6.x together.

## Structure

```
app/
  _layout.tsx            fonts (IBM Plex), root stack
  index.tsx              role-based redirect (stub until story F1.1)
  (auth)/                login, forgot-password
  (owner)/               home, salespeople, shops, plans, visits   (owner, admin, manager)
  (sales)/               today, visit/[id]                         (sales)
src/
  lib/supabase.ts        Supabase client; session kept in expo-secure-store (chunked)
  lib/secureStorage.ts   SecureStore adapter that splits values over ~2 KB
  lib/outbox.ts          offline queue: write local, ship later, never twice
  theme/                 Ledger tokens: colors, tones, spacing, IBM Plex
  features/<name>/       auth, shops, plans, attendance, visits
  components/            shared UI (Placeholder for now)
modules/field-guard      Kotlin Expo module: mock location, root, emulator, Play Integrity
```

Every screen is a placeholder that names the story that builds it.

No background or live location: the app reads location only at start/end of day, check-in and
check-out. `ACCESS_BACKGROUND_LOCATION` is blocked in `app.json`.

Test on real budget phones (Xiaomi, Oppo, Vivo, Realme, Samsung M-series) as well as the emulator.
