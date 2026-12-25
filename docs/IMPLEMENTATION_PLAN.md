# Implementation plan — Visit tracking

Source of truth: [PRD/Visit_Tracking_Phase1.md](PRD/Visit_Tracking_Phase1.md).

## Phase A — Decisions and cleanup
- [x] Close D1: React Native app; web is marketing only.
- [x] Write Visit Tracking PRD and ADR 0011.
- [x] Marketing site replaces product web screens.

## Phase B — Database
- [x] `shops`, `visit_plans`, `visit_plan_items`, `attendance_days`, `visits`, `visit_evidence`, `visit_verifications`.
- [x] RLS + grants. RPCs for invite, start/end day, check-in, check-out, override.
- [x] Apply migration `20261225000008_visit_tracking.sql` on staging.

## Phase C — Mobile auth
- [x] Email login, owner workspace, salesperson invite join, role routing.

## Phase D — Owner setup
- [x] Salespeople, shops (manual, GPS capture, CSV), daily visit plans.

## Phase E — Salesperson day
- [x] Start/end day, today’s list, check-in with radius + live photo, check-out with outcome.

## Phase F — Offline
- [x] SQLite outbox, retry, visible sync state.

## Phase G — Owner review
- [x] Dashboard, visit detail with proof, daily CSV report.

## Phase H — Marketing
- [x] Landing, features, how it works, product demo, pricing, contact, privacy, terms.

## Phase I — Last seen and day route
- [x] Last seen from start/end day and check-in/out points.
- [x] Day route list with Maps links. No background trail.

## Phase J — Orders and targets
- [x] Products, default price list, field order with price snapshot.
- [x] Order status via `transition_order()`. Payment status stays Unpaid.
- [x] Monthly value targets and progress.
- [x] Apply migration `20261225000010_orders_targets.sql` on staging.

## Later
Live tracking, receipts, invoices, web admin.
