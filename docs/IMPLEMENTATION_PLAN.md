# Implementation plan

Scope: [PRD/Product_Explanation_Phase1.md](PRD/Product_Explanation_Phase1.md) (Phase 1, section 15).
Architecture: [ARCHITECTURE.md](ARCHITECTURE.md), [ADR 0012](adr/0012-two-apps-and-background-tracking.md).
Schema: [DATABASE.md](DATABASE.md). Rules: [VERIFICATION_ENGINE.md](VERIFICATION_ENGINE.md).

Earlier plans are superseded for Phase 1 but kept: the visit-tracking plan of ADR 0011 (git history)
and [PRD/Development_Plan_Final.md](PRD/Development_Plan_Final.md) (later phases).

Story IDs below (S1.x, S2.x) are the ones named in the app placeholders ("Coming in story X").

## Done

- **Foundation (migrations 0001–0006, on staging):** organizations, profiles, memberships with roles
  and status, invitations, audit log, RLS helpers, private storage, API grants; pgTAP
  `rls_isolation` and `schema_guard` in CI.
- **Architecture:** `apps/admin` and `apps/sales` (Expo SDK 58, Expo Router) with placeholder
  screens, `packages/mobile-core`, marketing site, CI jobs per app.
- `20261223000007_auth_invites.sql`: written, **not on staging**; S1.1/S1.2 decide what to keep.

## Sprint 1 (to 29 Dec 2026): visits that can be trusted

| Story | App | What | Done when |
| --- | --- | --- | --- |
| **S1.1** Auth and roles | both | Email + password login, forgot password (deep link), session in SecureStore, owner sign-up → `create_workspace`, `canUseApp` redirect ("use the other app" message) | An owner and a salesman each log in on a phone and land on their app's screens |
| **S1.2** Salesman management + device binding | admin, sales | Add salesman by email (Edge Function sends the set-password email; decide 0007 `accept_invitation` vs claim-by-email), edit, activate/deactivate; `devices` table and `bind_device()`; revoke/re-bind | A deactivated salesman or a second phone cannot start duty |
| **S1.3** Shops (owner-created) | admin | `shops` migration; add/edit with exact location (map pick or current location), photo, geofence radius with the org minimum; inactive status | Owner adds 20 shops with locations and radii |
| **S1.4** Territories and beats | admin | `territories`, `beats`, `beat_shops`; add shops to beats in order | A beat with 10 shops exists |
| **S1.5** Daily assignment | admin, sales | `visit_plans`, `visit_plan_items`; assign a beat or shops to a salesman for a date; salesman sees the list, cannot change it | Salesman's Today shows exactly the assigned shops |
| **S1.6** Start / End Day | sales | `duty_sessions`; `start_duty()` / `end_duty()` with location and permission checks; check-in blocked until the day starts. (Tracking itself is S2.1.) | Attendance with start/end location visible to the owner |
| **S1.7** Check-in with photo | sales | `visits` migration; `check_in()` with server distance, accuracy rule, registered device, open duty, in-app camera photo upload | Check-in 100 m away is refused with the distance; at the shop it succeeds with a photo |
| **S1.8** Check-out with radius + photo | sales | `checkout_tokens`; `request_checkout_token()` → photo → `check_out()` (atomic) | Leaving the shop after taking the photo makes check-out fail |
| **S1.9** Outcomes and unvisited reasons | sales | Outcome required at check-out (PRD 9 list); `unvisited_reasons` + `report_unvisited()`; day end sets `not_visited` | Every assigned shop ends the day visited or with a reason |
| **S1.10** Offline outbox | sales | expo-sqlite outbox from mobile-core; upload order, backoff, "Not synced"; `source = offline`; `verified_offline` | A day recorded in airplane mode syncs without duplicates and shows as offline |
| **S1.11** Basic owner visit list | admin | Per salesman and date: assigned, visited, not visited, times, duration, photos, distance from shop, verification result | Owner answers "which shops did Rahul skip today" |

Sprint 1 also needs: `exception_events` table (failures from S1.6–S1.8 are logged from day one), storage
paths for shop and visit photos, pgTAP tests for every new table.

## Sprint 2: the whole day, not just the visits

| Story | App | What | Done when |
| --- | --- | --- | --- |
| **S2.1** Background tracking + live map | sales, admin | Location task on Start Day / End Day with the foreground service; prominent disclosure; battery-optimisation guide; `location_points` (monthly partitions), `ingest_location_batch()`, `live_locations` + Realtime map | Owner watches a salesman move on the map; tracking survives screen-off for a full day on a Xiaomi/Oppo test phone |
| **S2.2** Route history + distance | admin | Route replay per session, stops, GPS distance (estimate); road distance after D11 | Yesterday's route and km per salesman |
| **S2.3** Exception log + alerts | admin | `tracking_gaps` job; jump/speed/mock/short-visit/long-stay detection; exception list with failure vs signal; push alert for failures | Turning GPS off on duty shows up within 5 minutes |
| **S2.4** New shop registration + approval + duplicates | sales, admin | `register_shop()` (pending_approval), duplicate candidates (phone, 50 m + name similarity), approve / reject / edit / fix location / assign to beat | A shop found in the field becomes an approved shop with an audited location |
| **S2.5** Reports | admin | Daily, weekly, monthly per salesman and team: attendance, visits, unvisited, distance, gaps, exceptions; share/export | Owner sends last week's report from the phone |
| **S2.6** Unvisited reason review | admin | Accept / reject with a note; history per salesman | Rejected reasons count against the salesman in reports |

## Pilot gate

- Two Play listings (internal testing): Admin and Sales; Sales has the background-location declaration and video.
- Field test on budget phones (Xiaomi, Oppo, Vivo, Realme, Samsung M-series) for a full duty day.
- Privacy policy live on the website (D13) and matching the in-app disclosure.
- One distributor with at least three salesmen for a week.

## Phase 2 (not now)

Product catalogue, order booking and management, pricing and discounts, payment collection and
outstanding, targets, sales performance reports, product availability, customer sales history. The
schema hooks are in [DATABASE.md](DATABASE.md#phase-2-hooks-orders-pricing-payments-targets).

## Definition of done (every story)

- New migration with RLS **and** grants (AGENTS rule 19) and pgTAP tests; never pushed to staging
  without the owner's approval (dry run first).
- Field writes through RPCs / Edge Functions that re-check on the server; failures logged to
  `exception_events`.
- Typecheck, lint, jest and expo-doctor pass for the touched app; CI green.
- Offline behaviour defined for every field action.
- Screens follow [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) through `@beatline/mobile-core` tokens.
