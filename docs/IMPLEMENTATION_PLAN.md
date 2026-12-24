# Implementation plan

Scope: [PRD/Visit_Tracking_Core_Features.md](PRD/Visit_Tracking_Core_Features.md), the 14 core
features of salesperson visit tracking. Architecture: [ARCHITECTURE.md](ARCHITECTURE.md) and
[ADR 0011](adr/0011-mobile-only-visit-tracking.md).

The previous plan (web admin, field PWA, orders, connected organizations, Phase 0–3) is
**superseded** for the first version. It is kept in git history at commit `ba9d83a` and in
[PRD/Development_Plan_Final.md](PRD/Development_Plan_Final.md); its later phases (orders, targets,
connected network) remain the long-term direction.

Everything below is built in `apps/mobile` plus Supabase. `apps/web` is the marketing site.

## Done

- **Foundation (migrations 0001–0006):** organizations, profiles, memberships with roles and status,
  RLS isolation, audit log, storage bucket, API grants. On staging; pgTAP `rls_isolation` and
  `schema_guard` pass in CI.
- **Architecture cleanup (this change):** mobile app on Expo SDK 58 with Expo Router and placeholder
  screens, marketing website, one React version across the repo, CI jobs for web, mobile and database.
- `20261223000007_auth_invites.sql` is written but **not on staging**; step 1 decides how much of it
  the mobile flow keeps.

## Build order

Each step ends with a feature a pilot owner can use on a phone. Story IDs are those in the
mobile placeholders (`Coming in story Fx.y`).

### 1. Login and roles (F1.1, F1.2) · core features 1, 2
- [ ] Email + password login in the app; forgot password by email link (deep link back into the app).
- [ ] Owner sign-up creates the workspace (`create_workspace`).
- [ ] Owner adds a salesperson by name and email; the salesperson sets their own password.
- [ ] Edit, deactivate and block a salesperson immediately; a deactivated user cannot sync or check in.
- [ ] Role redirect: owner/admin/manager → `(owner)`, sales → `(sales)`.
- **Done when:** an owner and a salesperson can each log in on a phone and land on their screens.

### 2. Salespeople and shops (F2.1, F2.2) · core feature 3
- [ ] Migration: `shops` (name, owner name, phone, address, area, location, location status) with RLS and grants.
- [ ] Add a shop on a map or by address search; import from Excel/CSV with an error report.
- [ ] Salesperson captures the location on the first visit; marked "location unverified" until the owner approves.
- **Done when:** an owner can load 100 shops from a spreadsheet.

### 3. Visit plan assignment (F4.2) · core feature 4
- [ ] Migration: `visit_plans` + `visit_plan_items`; a salesperson reads only their own plan.
- [ ] Owner picks salesperson, date and shops; repeat weekly.
- **Done when:** a salesperson sees exactly the shops assigned for today.

### 4. Start and end day (F5.2) · core feature 5
- [ ] Migration: `attendance_days` (start/end time and location, device and server time).
- [ ] Check-ins blocked until the day is started.
- **Done when:** attendance shows on the owner's home for the day.

### 5. Check-in (F5.3, F6.1) · core features 6, 7, 8
- [ ] Today's visits list with status, distance and directions (Google Maps intent).
- [ ] Check-in only inside the shop radius (default 100 m, owner setting); live camera photo, no gallery.
- [ ] Mock location from `field-guard` refuses the check-in.
- [ ] Migration: `visits` (client UUID, device and server time, distance, accuracy, flags) + photo bucket policy.
- [ ] Edge Function `check-in`: recompute distance, apply the rules table, set flags.
- **Done when:** a check-in 300 m from the shop is refused and one at the shop succeeds with a photo.

### 6. Check-out (F6.2) · core features 9, 10
- [ ] Outcome (order placed, follow-up needed, shop closed, owner not available, not interested) and note.
- [ ] Duration calculated; short-visit flag under 3 minutes; only one open visit at a time.
- **Done when:** a completed visit has duration, outcome and flags on the server.

### 7. Offline queue and sync (F5.4) · core feature 11
- [ ] `src/lib/outbox.ts` on expo-sqlite: write local, ship later, never twice.
- [ ] Upload order attendance → check_in → photo → check_out; backoff; "Not synced" after 10 failures.
- [ ] Time-mismatch flag when device and server time differ by more than 10 minutes.
- **Done when:** a full day recorded in airplane mode syncs with no duplicates.

### 8. Owner dashboard, visit detail and export (F8.1, F8.3) · core features 12, 13, 14
- [ ] Planned / visited / missed / pending per salesperson and date; filters.
- [ ] Visit detail: times, duration, distance, accuracy, photo, outcome, notes, flags.
- [ ] Daily report for a date range, export to Excel or PDF and share.
- **Done when:** the owner can answer "who missed which shop yesterday" from the phone.

### Pilot gate
- [ ] Play Store internal testing release.
- [ ] Tested on budget phones (Xiaomi, Oppo, Vivo, Realme, Samsung M-series).
- [ ] Privacy policy and terms reviewed; location use stated plainly in the app and on the website.
- [ ] One owner and at least three salespeople use it for a week.

## Later (not in the first version)

Live location and route history, geofence alerts, performance analytics, custom forms, leave and
shifts, order taking and targets, phone OTP login (D10), a web admin panel. Skipped entirely:
invoices, payments and collections, expenses, CRM/HRMS/payroll integrations.

## Definition of done (every step)

- Migration with RLS and grants (AGENTS rule 19) and pgTAP tests; nothing pushed to staging without approval.
- Typecheck, lint and tests pass for the mobile app; CI green.
- Works offline where the step touches field work.
- Screens follow [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) through `apps/mobile/src/theme`.
