# Architecture

Product definition for this release: [PRD/Visit_Tracking_Phase1.md](PRD/Visit_Tracking_Phase1.md).
Open questions: [OPEN_DECISIONS.md](OPEN_DECISIONS.md). D1 is decided: React Native.

## 1. Shape of the system

```
 Owner / Manager · Salesperson
 ┌──────────────────────────────────┐
 │ React Native (Expo) apps/mobile  │
 │  role-based screens              │
 │  SQLite outbox, SecureStore      │
 │  camera + GPS at visit events    │
 └────────────────┬─────────────────┘
                  │ HTTPS · anon key + user JWT
 ┌────────────────▼─────────────────┐
 │ Supabase                         │
 │  Auth (email + password)         │
 │  PostgreSQL + PostGIS, RLS       │
 │  Storage (private org-files)     │
 │  RPCs: start_day, check_in,      │
 │        check_out, verify,        │
 │        submit_field_order,       │
 │        transition_order          │
 └──────────────────────────────────┘

 Public visitors
 ┌──────────────────────────────────┐
 │ Next.js marketing site apps/web  │
 │  no login, no product screens    │
 └──────────────────────────────────┘
```

Every organization is a separate workspace. A user can belong to several organizations through `memberships`. Every request runs in one active organization.

## 2. Roles in this release

| Role | App area | Main job |
| --- | --- | --- |
| Owner / Admin / Manager | `(owner)` | Team, shops, visit plans, products, orders, targets, dashboard, visit proof, reports |
| Sales | `(sales)` | Start/end day, today’s shops, check-in/out, take order |

Retailers are `shops` rows. They never log in.

## 3. Visit data flow

1. App reads a fresh GPS fix and pre-checks the geofence with `@beatline/geo`.
2. App queues the event locally with a client UUID and device time.
3. Sync calls `check_in` / `check_out`. The server recomputes distance and writes evidence.
4. The server appends a `visit_verifications` row: Verified, Needs Review or Low Confidence.
5. Until that row exists the visit shows as pending verification.

## 4. Offline

- Client-generated UUID primary keys.
- Server writes are idempotent (`on conflict do nothing`).
- Sync state is visible: Synced, Pending, Failed.
- Device time is stored; reports use server time.

## 5. Security

- `organization_id` on every owned record.
- RLS checks active membership and role. RPCs check again.
- Service role never reaches the app.
- Visit evidence is insert-only. Verification rows are append-only.
- Photos live in private `org-files` under `org/<organization_id>/visits/...`.
