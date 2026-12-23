# @beatline/mobile

Sales executive app. React Native with Expo **dev client** (not Expo Go), because it needs
native code: background location, mock-location detection and Play Integrity.

## Run

```bash
npm run android        # first time: builds the dev client on a device or emulator
npm run start          # then just start Metro
```

Test on real budget phones (Xiaomi, Oppo, Vivo, Realme, Samsung M-series). Emulators hide the
battery and background-kill problems this app must survive.

## Structure

```
app/                       expo-router screens
  (auth)/login.tsx         phone OTP sign-in
  (tabs)/index.tsx         Home: attendance, today's counts, Start route
  (tabs)/route.tsx         Today's route (customers in sequence)
  visit/[customerId].tsx   Check-in -> activity -> check-out
src/
  features/attendance/     punch-in / punch-out
  features/tracking/       background location task (working hours only)
  features/visits/         check-in, evidence, outcome, check-out
  features/sync/           outbox: offline queue, idempotent upload
  lib/db/                  local SQLite schema
  lib/supabase.ts          client
modules/field-guard/       native Kotlin module (mock location, root, Play Integrity, OEM battery)
```

## Golden rules

1. Every write goes into the **outbox** first (SQLite), then syncs. The UI never waits for the network.
2. Every outbox event has a UUID created on the device. The server ignores duplicates.
3. The app never decides a visit is verified. It sends evidence; `verify-visit` decides.
4. Tracking starts at punch-in and stops at punch-out. Nothing is collected off duty.
