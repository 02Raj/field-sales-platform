# @beatline/admin: Admin / Distributor app

Expo SDK 58, Expo Router, Android first. Application id `com.fieldsales.admin`.
Product: [docs/PRD/Product_Explanation_Phase1.md](../../docs/PRD/Product_Explanation_Phase1.md).
Why a separate app: [ADR 0012](../../docs/adr/0012-two-apps-and-background-tracking.md).

Used by owners, admins and managers to set up the team, shops, territories and beats, assign
shops for the day, approve new shops and unvisited reasons, watch salesmen on a live map and read
reports. It **never asks for location permission**: the device's own location is not needed, so
the Play Store background-location review applies only to the Sales app.

## Environment

Copy `.env.example` from the repo root to `apps/admin/.env` (git-ignored) and fill in
`EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`. Nothing else, and never a secret.

## Run

```bash
npm install                            # once, from the repo root (Node 22.13+)
npm run android -w @beatline/admin     # first time: builds and installs the dev client
npm run dev:admin                      # afterwards
```

## Structure

```
app/
  _layout.tsx         fonts, root stack
  index.tsx           session + role redirect (stub until S1.1)
  (auth)/             login, forgot-password (screens from mobile-core)
  (app)/              tabs: dashboard, team, shops, beats, approvals, reports
src/
  lib/supabase.ts     client from mobile-core (SecureStore session)
  features/           team, shops, beats, approvals, reports
```

Every screen is a placeholder that names the story that builds it.
