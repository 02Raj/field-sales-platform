# Beatline mobile

One React Native (Expo) app for owner/manager and salesperson.

## Run

```bash
# apps/mobile/.env needs EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY
npm run start -w @beatline/mobile
```

Use a development build or Expo Go for this release. Background location is not used.

## Golden rules

1. Field writes go into the SQLite outbox first, then sync.
2. Every event has a client UUID. The server ignores duplicates.
3. The phone never decides verification. `check_in` / `check_out` do.
4. Location is collected at start/end day and check-in/out only.
