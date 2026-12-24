# @beatline/mobile-core

Shared code for the two Expo apps, `apps/admin` and `apps/sales` (ADR 0012).

| Export | What |
| --- | --- |
| `createMobileSupabase(url, anonKey)` | Typed Supabase client; session in expo-secure-store (chunked, `lib/secureStorage.ts`) |
| `colors`, `tones`, `space`, `radius`, `touch`, `fonts`, `fontAssets`, `label` | Ledger tokens (docs/DESIGN_SYSTEM.md) |
| `LoginScreen`, `ForgotPasswordScreen` | Auth screens used by both apps' `app/(auth)` routes |
| `canUseApp(app, role)`, `appForRole(role)` | Which membership role may use which app |
| `newEvent`, `sortForUpload`, `LOCAL_SCHEMA`, `UPLOAD_ORDER` | Offline outbox (write local, ship later, never twice) |
| `Placeholder` | Placeholder screen body ("Coming in story X") |

Rules:

- React Native only: no DOM, no Node APIs (`lib: ["ES2022"]`, no Node types).
- Native modules (`expo-secure-store`, `expo-crypto`, fonts) are **peer dependencies**: each app lists
  them in its own `package.json` so Expo autolinking includes them.
- Apps read `EXPO_PUBLIC_*` values themselves and pass them in; Expo inlines them only in app code.

```bash
npm run typecheck -w @beatline/mobile-core
npm run test -w @beatline/mobile-core   # jest-expo
```
