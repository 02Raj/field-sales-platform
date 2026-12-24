# Database

PostgreSQL 17 (Supabase) with PostGIS. All schema lives in `supabase/migrations/`.

- **Part 1: Phase 1 design.** Tables for [PRD/Product_Explanation_Phase1.md](PRD/Product_Explanation_Phase1.md)
  and [ADR 0012](adr/0012-two-apps-and-background-tracking.md). **Design only:** none of these tables
  exist yet. Each lands in its own story migration with RLS, grants (AGENTS rule 19) and pgTAP tests.
- **Part 2: long-term model** (v2.1 plan) for Phase 2+, kept below.

Server rules that use these tables: [VERIFICATION_ENGINE.md](VERIFICATION_ENGINE.md).

---

# Part 1: Phase 1 design

## What exists today (migrations 0001–0006, on staging)

`organizations` (with `settings jsonb`), `profiles`, `memberships` (role `owner | admin | manager | sales | accounts`,
status `invited | active | inactive`), `invitations`, `teams`, `team_members`, `audit_logs` (append-only,
written by triggers), private storage bucket `org-files` (paths start with the organization id),
helpers `private.is_member(org)` and `private.has_role(org, roles[])`, `create_workspace()`.
Migration 0007 (`organizations.location`, invitation tokens, `accept_invitation`) is in the repo but
not on staging.

## Conventions

| Rule | Example |
| --- | --- |
| Every organization-owned row has `organization_id uuid not null` (FK, `on delete cascade`) | `shops.organization_id` |
| A salesman is referenced by **membership**, not by auth user: `salesman_id uuid references memberships(id)` | deactivating the membership stops everything |
| Rows created on the phone use a **client UUID** primary key (idempotency key); writes are `on conflict (id) do nothing` | `visits.id`, `duty_sessions.id` |
| Device events store **two clocks**: `*_at_device` (phone) and `*_at_server` (`now()` on receipt). Only server time is trusted | `check_in_at_device`, `check_in_at_server` |
| Every phone-created row has `source text check (source in ('online','offline'))` | offline rows are never shown as real-time verified |
| Locations are `geography(Point, 4326)`; accuracy in metres as `real` | `shops.location` |
| Status columns are Postgres enums | `shop_status`, `plan_item_status` |
| Nothing a salesman submits is updated or deleted by the salesman afterwards | corrections are new rows or office actions, audited |
| Field writes go through **security definer RPCs / Edge Functions**, not direct table inserts | `authenticated` gets `select` only on field tables |
| Report dates are computed in the organization's `time_zone` (default `Asia/Kolkata`) | `duty_sessions.duty_date` |

Roles used in policies: **office** = `owner, admin, manager` (`private.has_role(org, '{owner,admin,manager}')`);
**salesman** = `sales`. A planned helper `private.my_membership(org)` returns the caller's active membership id.

### Organization settings (`organizations.settings` jsonb)

| Key | Default | Used by |
| --- | --- | --- |
| `min_geofence_radius_m` | 20 | lowest radius a shop may have (D12) |
| `default_geofence_radius_m` | 30 | new shops |
| `max_accuracy_m` | 50 | readings worse than this are rejected for check-in/out |
| `accuracy_credit_cap_m` | 20 | most accuracy credit given in the geofence test |
| `tracking_interval_s` | 30 | expected point interval on duty |
| `gap_threshold_s` | 300 | no points for longer than this = tracking gap |
| `short_visit_s` | 120 | "very short visit" signal |
| `long_stay_s` | 3600 | "unusually long stay" signal |
| `max_speed_kmh` | 120 | impossible-speed signal |
| `clock_skew_s` | 600 | device vs server time gap that raises a timestamp signal |

## Entity map

```
organizations ─┬─ memberships (role, status) ── devices (one active per salesman)
               │        │
               │        ├── duty_sessions ── location_points (partitioned by month)
               │        │        │        └─ tracking_gaps
               │        │        └── live_locations (one row per salesman, for the live map)
               │        │
               ├─ territories ── beats ── beat_shops ── shops (status, location, radius, photo)
               │                                         └─ duplicate_of → shops
               ├─ visit_plans (salesman × date) ── visit_plan_items (shop, status)
               │                                         ├── visits (check-in / check-out evidence)
               │                                         │      └── checkout_tokens (60 s, single use)
               │                                         └── unvisited_reasons (review)
               ├─ exception_events (failure | signal)
               └─ audit_logs (existing)
          Phase 2: orders ── order_items   (orders.visit_id → visits, orders.shop_id → shops)
```

## Tables

### territories

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid PK | `gen_random_uuid()` |
| `organization_id` | uuid FK | |
| `name` | text | 2–120 chars |
| `status` | `active | inactive` | |
| `created_at`, `updated_at` | timestamptz | |

Keys and indexes: unique `(organization_id, lower(name))`.
RLS: read `is_member`; insert/update office only. No delete (set inactive).

### beats

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid PK | |
| `organization_id` | uuid FK | |
| `territory_id` | uuid FK territories | |
| `name` | text | e.g. "MP Nagar" |
| `default_salesman_id` | uuid FK memberships, null | used to prefill daily assignment |
| `status` | `active | inactive` | |

Keys: unique `(territory_id, lower(name))`. Index `(organization_id, territory_id)`.
RLS: read `is_member`; write office only.

### beat_shops

| Column | Type | Notes |
| --- | --- | --- |
| `beat_id` | uuid FK beats | PK part |
| `shop_id` | uuid FK shops | PK part |
| `organization_id` | uuid FK | same org as both sides (check in a trigger) |
| `sequence` | int | visiting order |

PK `(beat_id, shop_id)`. Index `(shop_id)`. RLS: read `is_member`; write office only.

### shops

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid PK | client UUID when registered from the Sales app |
| `organization_id` | uuid FK | |
| `name`, `owner_name`, `phone`, `address`, `area` | text | phone normalised to 10 digits for matching |
| `territory_id` | uuid FK, null | |
| `location` | geography(Point) | reference point for every visit |
| `location_accuracy_m` | real, null | accuracy when captured |
| `geofence_radius_m` | int | `>= settings.min_geofence_radius_m` (trigger), default `default_geofence_radius_m` |
| `photo_path` | text | `org-files/{org}/shops/{id}/photo.jpg` |
| `status` | `shop_status`: `pending_approval | approved | rejected | inactive` | |
| `created_by` | uuid FK auth.users | |
| `created_via` | `admin | field` | |
| `duplicate_of` | uuid FK shops, null | set by the office when rejecting a duplicate |
| `reviewed_by`, `reviewed_at`, `review_note` | | approval decision |
| `created_at`, `updated_at` | timestamptz | |

Indexes: GiST `(location)`; `(organization_id, status)`; `(organization_id, phone)`;
trigram `lower(name)` (needs `pg_trgm`) for duplicate search.

RLS:
- office: read and update all shops of the org; set status, location, radius.
- salesman: read **approved** shops in their own plans or beats, and shops they created.
- Salesmen never update `location` of an approved shop (PRD 10). Enforced by not granting `update`
  to the salesman path; registration goes through `register_shop()` (status forced to
  `pending_approval`, `created_by = auth.uid()`).

Duplicate detection (`find_shop_duplicates(org, name, phone, location)`): candidates with the same
normalised phone, **or** within 50 m and name similarity ≥ 0.5 (`pg_trgm`). Shown to the office on
the approval screen; never merged automatically. Location changes are audited (`audit_logs`).

### devices

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid PK | |
| `organization_id` | uuid FK | |
| `salesman_id` | uuid FK memberships | |
| `device_key` | text | per-install id from `field-guard.getDeviceId()` |
| `model`, `os_version`, `app_version` | text | |
| `status` | `active | revoked` | |
| `bound_at`, `bound_by` | | |
| `revoked_at`, `revoked_by`, `revoke_reason` | | |
| `last_seen_at` | timestamptz | |

Keys: unique `(salesman_id) where status = 'active'` (one registered device per salesman);
unique `(organization_id, device_key) where status = 'active'` (one phone is not shared by two salesmen).

Binding rules:
1. First sign-in on the Sales app with no active device binds that phone automatically (audited).
2. Sign-in from another phone while a device is active: login works, but duty and visit RPCs refuse
   with "This phone is not registered", and an `unregistered_device` exception is logged.
3. Only the office can revoke a device and approve the new one (lost phone, new phone).
4. Reinstalling the app creates a new `device_key`: it counts as a new phone.

RLS: salesman reads own; office reads and updates the org's devices. Inserts only through `bind_device()`.

### duty_sessions

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid PK | client UUID |
| `organization_id` | uuid FK | |
| `salesman_id` | uuid FK memberships | |
| `device_id` | uuid FK devices | |
| `duty_date` | date | in the org time zone |
| `started_at_device`, `started_at_server` | timestamptz | |
| `start_location`, `start_accuracy_m` | geography, real | |
| `ended_at_device`, `ended_at_server` | timestamptz, null | |
| `end_location`, `end_accuracy_m` | geography, real, null | |
| `end_reason` | `manual | auto_day_end | admin` | |
| `status` | `open | closed` | |
| `source` | `online | offline` | |

Keys: unique `(salesman_id) where status = 'open'` (one open duty at a time);
index `(organization_id, duty_date)`, `(salesman_id, duty_date)`.
RLS: salesman reads own; office reads all. Writes via `start_duty()` / `end_duty()`; a server job
closes sessions left open past midnight (`auto_day_end`) and logs it.

### location_points

| Column | Type | Notes |
| --- | --- | --- |
| `session_id` | uuid FK duty_sessions | |
| `organization_id` | uuid | |
| `salesman_id` | uuid | |
| `recorded_at` | timestamptz | **device** time of the fix |
| `received_at` | timestamptz | **server** time, `default now()` |
| `location` | geography(Point) | lat/lng |
| `accuracy_m`, `speed_mps`, `heading` | real | |
| `battery_pct` | smallint, null | |
| `is_mock` | boolean | from Android `isMock` / field-guard |
| `source` | `online | offline` | |

Partitioning: `partition by range (recorded_at)`, one partition per month, created ahead by a
`pg_cron` job; old partitions dropped or summarised per D9. PK `(session_id, recorded_at)`, which
includes the partition key and also gives idempotency: a re-sent batch does not duplicate.
Indexes: `(salesman_id, recorded_at)`; BRIN on `received_at`.
Writes: only `ingest_location_batch(session_id, points jsonb)` (checks session is the caller's, open,
device matches; rejects points outside the session's time window; logs mock or impossible-speed
points to `exception_events`). RLS: salesman reads own; office reads all. No update/delete.

Volume: 100 salesmen × 10 h × 120 points/h ≈ 120,000 rows per org per day.

### live_locations

One row per salesman for the live map: `salesman_id` PK, `organization_id`, `session_id`,
`location`, `accuracy_m`, `recorded_at`, `received_at`, `battery_pct`. Upserted by
`ingest_location_batch` with the newest point; published through Supabase Realtime to the Admin
app. RLS: office reads; nobody writes directly.

### tracking_gaps

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid PK | |
| `organization_id`, `salesman_id`, `session_id` | uuid | |
| `gap_start`, `gap_end` | timestamptz | `gap_end` null while open |
| `reason` | `no_points | permission_revoked | gps_off | app_killed | offline | unknown` | |
| `detected_by` | `server | device` | |

Created by a server job (every 5 minutes, sessions with no point for `gap_threshold_s`) and by
device events (permission or GPS turned off). Index `(session_id, gap_start)`.
RLS: salesman reads own; office reads all; writes server only.

### visit_plans and visit_plan_items

`visit_plans`: `id`, `organization_id`, `salesman_id`, `plan_date` (date), `beat_id` (null),
`created_by`, `created_at`. Unique `(salesman_id, plan_date)`.

`visit_plan_items`:

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid PK | |
| `plan_id` | uuid FK visit_plans | |
| `organization_id` | uuid | |
| `shop_id` | uuid FK shops | approved shops only |
| `sequence` | int | |
| `status` | `plan_item_status`: `pending | visited | visited_not_verified | not_visited` | |
| `visit_id` | uuid FK visits, null | the visit that settled it |

Unique `(plan_id, shop_id)`. Index `(organization_id, status)`.
Status is set **only by the server**: a verified closed visit → `visited`; a closed visit that did not
pass verification or was offline → `visited_not_verified`; day end with no visit → `not_visited`.
A reason never changes the status (PRD 11).
RLS: salesman reads own plan; office reads and writes plans and items. Salesmen cannot add, remove or
reorder items.

### visits

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid PK | client UUID (idempotency key) |
| `organization_id`, `salesman_id`, `shop_id` | uuid | |
| `plan_item_id` | uuid, null | null for an unplanned visit |
| `session_id` | uuid FK duty_sessions | a visit needs an open duty |
| `device_id` | uuid FK devices | |
| `check_in_at_device`, `check_in_at_server` | timestamptz | |
| `check_in_location`, `check_in_accuracy_m`, `check_in_distance_m` | | distance computed **by the server** |
| `check_in_photo_path` | text | required |
| `check_out_at_device`, `check_out_at_server` | timestamptz, null | |
| `check_out_location`, `check_out_accuracy_m`, `check_out_distance_m` | | |
| `check_out_photo_path` | text, null | required to close |
| `duration_s` | int, generated | `check_out_at_server - check_in_at_server` |
| `outcome` | `visit_outcome`: `order_not_given | shop_closed | owner_not_available | customer_refused | stock_available | rescheduled | other` | PRD 9; Phase 2 adds `order_placed` |
| `outcome_note` | text | required for `other` |
| `device_info` | jsonb | model, OS, app version, is_mock, rooted/emulator signals |
| `source` | `online | offline` | |
| `status` | `open | closed | abandoned` | |
| `verification_result` | `verified | verified_offline | not_verified` | set by the server only |
| `verification_reasons` | text[] | plain codes, e.g. `low_accuracy`, `checkout_outside_radius` |

Keys: unique `(salesman_id) where status = 'open'` (one open visit at a time).
Indexes: `(organization_id, check_in_at_server)`, `(shop_id, check_in_at_server)`, `(session_id)`.
Writes: `check_in()`, `request_checkout_token()`, `check_out()` (Edge Function / RPC). Grants: `select`
only. RLS: salesman reads own; office reads all. No update/delete by anyone except the server.
Photos: `org-files/{org}/visits/{visit_id}/check_in.jpg` and `check_out.jpg`.

### checkout_tokens

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid PK | |
| `token_hash` | text unique | sha256 of the token; the raw token goes only to the phone |
| `visit_id` | uuid FK visits | |
| `organization_id`, `salesman_id` | uuid | |
| `issued_at`, `expires_at` | timestamptz | `expires_at = issued_at + 60 s` |
| `issue_location`, `issue_accuracy_m`, `issue_distance_m` | | the fresh fix that earned the token |
| `used_at` | timestamptz, null | set in the same transaction that closes the visit |

Single use, short-lived (see [VERIFICATION_ENGINE.md](VERIFICATION_ENGINE.md#check-out-flow)).
No grants to `authenticated` at all: only the server functions read or write it. Expired rows are
deleted by a daily job (the visit keeps the evidence).

### unvisited_reasons

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid PK | client UUID |
| `organization_id`, `salesman_id` | uuid | |
| `plan_item_id` | uuid FK, unique | one reason per item |
| `reason` | enum: `shop_closed | owner_not_available | route_blocked | time_ran_out | instructed_by_office | other` | |
| `note` | text | required for `other` |
| `reported_at_device`, `reported_at_server` | timestamptz | |
| `location`, `accuracy_m` | null | where the salesman was when reporting |
| `source` | `online | offline` | |
| `review_status` | `pending | accepted | rejected` | |
| `reviewed_by`, `reviewed_at`, `review_note` | | office decision |

RLS: salesman inserts through `report_unvisited()` for own pending/not-visited items and reads own;
office reads and reviews (`review_unvisited()`). Accepting a reason does **not** mark the shop visited.

### exception_events

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid PK | client UUID when raised on the phone |
| `organization_id`, `salesman_id` | uuid | |
| `session_id`, `visit_id`, `shop_id` | uuid, null | context |
| `type` | `exception_type` enum (list in [VERIFICATION_ENGINE.md](VERIFICATION_ENGINE.md#exception-types)) | |
| `severity` | `failure | signal` | failure = a rule blocked something; signal = worth a look, not proof |
| `occurred_at_device` | timestamptz, null | |
| `detected_at_server` | timestamptz | |
| `source` | `online | offline | server` | |
| `details` | jsonb | distance, accuracy, speed, etc. |
| `acknowledged_by`, `acknowledged_at`, `ack_note` | | office only |

Append-only (only the acknowledge columns change, through `acknowledge_exception()`).
Indexes: `(organization_id, detected_at_server desc)`, `(salesman_id, detected_at_server)`, `(type)`.
RLS: office reads all; salesman reads nothing here (they see their own blocked actions in the app).

## Reports

Daily, weekly and monthly reports are SQL views / RPCs over `duty_sessions`, `visits`,
`visit_plan_items`, `unvisited_reasons`, `tracking_gaps`, `exception_events` and a per-session
distance summary (`session_distance`: filtered GPS distance now, road distance after D11).
Materialise per day once an organization has more than ~100 salesmen.

## Phase 2 hooks (orders, pricing, payments, targets)

Phase 1 must not block Phase 2:

- `shops` is the customer master. Phase 2 `orders.shop_id` references `shops(id)`; no separate
  `customers` table.
- `orders.visit_id uuid null references visits(id)`: an order may be taken during a visit (many
  orders per visit) or entered by the office without one. Visits get **no** order columns.
- `visit_outcome` gains `order_placed` with `alter type ... add value` (non-breaking).
- `products`, `price_lists`, `order_items` (price snapshot), `payment_receipts` follow Part 2 and
  ADR 0008. Salesmen never record payments (ADR 0010).
- Targets reference `memberships` and `territories`/`beats`, which already exist in Phase 1.
- Everything keeps `organization_id`, client UUIDs and two clocks, so offline order capture uses the
  same outbox.

---

# Part 2: long-term model (v2.1 plan)

This part is the earlier **long-term model** for the connected SFA product (v2.1 plan). Where it
conflicts with the Phase 1 design above (for example `customers` vs `shops`, `org_id` vs
`organization_id`, `location_samples` vs `location_points`), **Phase 1 wins**. Kept for Phase 2+
(orders, pricing, payments, connected organizations).

### Entity map (long-term)

```
auth.users ── profiles (one per person)
                 │
organizations ───┼── memberships (user × org, role, manager, path ltree) ── reporting_history
   │             │        └── devices                                       (D1 / D4)
   ├── roles ── role_permissions
   ├── org_settings (geofence default, duration rules, order rules, approval flow)
   │
   ├── org_relationships ─┬─ relationship_permissions (scope, granted by side)
   │   (org A ↔ org B)    └─ relationship_events (invite, accept, change, suspend, end)
   │
   ├── territories ── beats ── beat_customers ──┐
   ├── customers (status, effective dates) ─────┼── customer_assignments (salesperson, dates)
   │      ├── customer_location_requests  (D4)  │
   │      └── customer_duplicates_review        │
   ├── tour_plans ── tour_plan_items ───────────┘ (date, beat/outlet, sequence, priority)
   │
   ├── attendance                     location_samples (D1 option B only, partitioned)
   ├── visits ─┬─ visit_evidence      (raw: fixes, accuracy, distance, photos, device signals)
   │           ├─ visit_verifications (result + override history, append-only)
   │           └─ visit_appeals       (D4)
   │
   ├── products ── product_units
   │      └── product_mappings (source org product id ↔ local SKU, via relationship)
   ├── price_lists (seller, scope, effective dates) ── price_list_items (product, unit, price)
   │
   ├── orders (seller org, buyer, source/owner, order status, payment status, totals snapshot)
   │      ├── order_items (price/discount/tax snapshot)
   │      ├── order_status_history
   │      └── fulfilments ── fulfilment_items
   ├── payment_receipts ── receipt_allocations ── orders
   │
   ├── targets (D2)  leaves · holidays (D4)
   └── audit_logs (append-only)
```

### Conventions (long-term)

| Rule | Example |
| --- | --- |
| Every organization-owned table has the organization id in `org_id` | `visits.org_id`, `orders.org_id` |
| Client-created rows use client UUIDs as primary key (idempotency key) | `visits.id`, `orders.id`, `visit_evidence.id` |
| Two timestamps on device events | `check_in_at_device`, `check_in_at_server` |
| Locations are `geography(Point, 4326)` | `customers.location` |
| Status columns are Postgres enums | `visit_verification_result`, `order_status`, `payment_status` |
| History is never deleted | status + `effective_from` / `effective_to`, or append-only history tables |
| Money is `numeric(14,2)` in the seller's currency (INR) | `orders.grand_total` |
| Dates for reports are computed in `Asia/Kolkata` | see [KPI_DEFINITIONS.md](KPI_DEFINITIONS.md) |

### Tables by area (long-term)

#### Organizations, people and access

| Table | Key columns | Notes |
| --- | --- | --- |
| `organizations` | `id`, `name`, `business_type` (manufacturer, cnf_agent, super_stockist, distributor, wholesaler, other), `status`, `timezone` default `Asia/Kolkata`, `setup_state` jsonb | Self-declared type, used for display and discovery only. Never used for access. |
| `profiles` | `id` = `auth.users.id`, `full_name`, `phone`, `email` | One per person, **not** tied to one organization. |
| `memberships` | `id`, `org_id`, `user_id`, `role_id`, `manager_id` → memberships, `path` ltree, `status` (invited, active, suspended, left), `joined_at`, `left_at` | A user can have memberships in several organizations. Unique on (`org_id`, `user_id`). Hierarchy lives here. |
| `reporting_history` | `membership_id`, `manager_id`, `valid_from`, `valid_to` | Past results stay with the manager of that period. |
| `roles` | `id`, `org_id`, `key` (owner_admin, sales_manager, sales_executive, accounts_finance, or custom), `name`, `is_system` | Seeded per organization. |
| `role_permissions` | `role_id`, `permission` (e.g. `customer.edit`, `order.accept`, `receipt.record`) | Keys listed in [ROLES_PERMISSIONS.md](ROLES_PERMISSIONS.md). |
| `org_settings` | `org_id`, `default_geofence_m`, `visit_duration_rules` jsonb (min minutes per customer type), `order_approval` (none, manager, office), `credit_limit_check` bool, `discount_policy` (D5) | One row per organization. |
| `devices` | `membership_id`, `device_id`, `is_active` | Phase per D4; integrity signals only if D1 = native. |

#### Connected organizations

| Table | Key columns | Notes |
| --- | --- | --- |
| `org_relationships` | `id`, `org_a_id` (initiator), `org_b_id` (null while a partner lead), `lead_details` jsonb, `a_role` / `b_role` (supplier, buyer, cnf_operations), `scope` jsonb (territory, brand, product scope), `owner_a_membership_id`, `owner_b_membership_id`, `status` (lead, invited, changes_requested, rejected, pending_confirmation, active, suspended, ended), `activated_at`, `ended_at` | One row per pair per purpose. Not owned by one org: both sides read it. |
| `relationship_permissions` | `relationship_id`, `granting_org_id`, `scope` (identity_contact, product_catalogue, price_list, primary_orders, order_status, sales_summary), `confirmed_by_a`, `confirmed_by_b`, `granted_at`, `revoked_at` | Each scope is granted by the organization that owns the data, and is effective only when both sides confirmed and the relationship is `active`. |
| `relationship_events` | `relationship_id`, `actor_membership_id`, `org_id` (actor's org), `type` (lead_created, invited, accepted, rejected, changes_requested, confirmed, permission_granted, permission_revoked, suspended, resumed, ended), `payload`, `created_at` | Append-only history of the relationship. |

#### Territory, beats and plans

| Table | Key columns | Notes |
| --- | --- | --- |
| `territories` | `org_id`, `parent_id`, `name`, `boundary` | An **area**. |
| `beats` | `org_id`, `territory_id`, `name`, `default_assignee_membership_id`, `is_active` | A **defined route/group of outlets**. |
| `beat_customers` | `beat_id`, `customer_id`, `sequence`, `effective_from`, `effective_to` | Outlet membership of a beat, with history. |
| `tour_plans` | `id`, `org_id`, `assignee_membership_id`, `kind` (recurring, dated), `recurrence` jsonb (weekdays / frequency), `period_start`, `period_end`, `status` (draft, approved, cancelled), `version`, `approved_by`, `approved_at` | The **dated assignment** of work. Changes bump `version` and are audited. |
| `tour_plan_items` | `id`, `org_id`, `tour_plan_id`, `plan_date`, `beat_id` (nullable), `customer_id`, `sequence`, `priority` (high, normal, low), `status` (planned, completed, skipped, missed, cancelled, reassigned, not_required (D4)), `skip_reason`, `reassigned_to_item_id` | One row per outlet per day, materialised from the plan. This is what "planned outlets" counts. |

#### Customers

| Table | Key columns | Notes |
| --- | --- | --- |
| `customers` | `id`, `org_id`, `name`, `owner_name`, `phone`, `address`, `category`, `territory_id`, `location`, `location_status`, `geofence_m` (null = org default), `credit_limit`, `credit_days` (D7), `order_limit`, `status` (active, inactive, closed, moved, ownership_changed), `effective_from`, `effective_to`, `custom_fields` | Owned by one organization. **Never deleted.** A move/closure/new owner ends the old period and, where needed, starts a new linked row (`previous_customer_id`). |
| `customer_assignments` | `customer_id`, `membership_id`, `effective_from`, `effective_to` | Who is responsible for the outlet. Separate from beats and from the hierarchy. |
| `customer_duplicates_review` | `org_id`, `customer_id`, `candidate_customer_id`, `signals` jsonb (phone, name, address, distance), `status` (open, not_duplicate, merged), `reviewed_by`, `reviewed_at` | Only inside one organization. A person decides; never auto-merged. |
| `customer_location_requests` | as today | First-location capture and corrections (D4). |

#### Field execution

| Table | Key columns | Notes |
| --- | --- | --- |
| `attendance` | `id` (client UUID), `org_id`, `membership_id`, `work_date`, `start_at_device/server`, `start_location`, `start_accuracy_m`, `start_permission_state`, `end_*` | Start day / end day. Location is evidence, captured with its accuracy and permission state. |
| `location_samples` | partitioned monthly | **Only if D1 = native.** Route trail between start and end of day. |
| `visits` | `id` (client UUID), `org_id`, `membership_id`, `customer_id`, `tour_plan_item_id` (null = unplanned visit), `outcome` (configurable list), `notes`, `follow_up_date`, `check_in_at_device/server`, `check_out_at_device/server`, `duration_s`, `current_result` (cached latest verification, null = pending verification), `sync_received_at` | The visit itself. Clients cannot set `current_result`. |
| `visit_evidence` | `id` (client UUID), `visit_id`, `kind` (check_in_fix, check_out_fix, photo, device_signal), `location`, `accuracy_m`, `distance_m`, `captured_at_device`, `received_at_server`, `storage_path`, `sha256`, `payload` jsonb | **Raw evidence. Insert-only.** Never edited by the engine or by a manager. |
| `visit_verifications` | `id`, `visit_id`, `result` (verified, needs_review, low_confidence, rejected), `reasons` jsonb (code + plain text), `engine_version`, `decided_by` (engine, manager), `actor_membership_id`, `override_reason`, `created_at` | **Append-only.** The latest row is the current result. Every manager override is a new row with reason, actor and time. |
| `visit_appeals` | as today | D4. |

#### Products and pricing

| Table | Key columns | Notes |
| --- | --- | --- |
| `products` | `org_id` (seller that owns the catalogue), `sku`, `name`, `category`, `brand`, `base_unit`, `mrp`, `tax_rate`, `min_order_qty`, `is_active` | Each seller owns its catalogue. |
| `product_units` | `product_id`, `unit`, `factor` | Pack/case/unit conversion only where configured. |
| `product_mappings` | `org_id` (receiving org), `relationship_id`, `source_org_id`, `source_product_id`, `local_product_id`, `status` (proposed, accepted, rejected, retired), `accepted_by`, `accepted_at` | A connected supplier shares a feed; the receiver explicitly accepts each mapping. Source id and local SKU are both kept. |
| `price_lists` | `id`, `org_id` (seller), `name`, `scope` (default, customer_category, customer, relationship), `customer_category`, `customer_id`, `relationship_id`, `effective_from`, `effective_to`, `currency` | Scoped by seller, buyer/relationship, and (through items) product and unit. Non-overlapping per scope. |
| `price_list_items` | `price_list_id`, `product_id`, `unit`, `price`, `min_qty` | |

Price resolution, most specific first: customer → relationship → customer category → default,
effective on the order date. Rules: [ORDERS_AND_PAYMENTS.md](ORDERS_AND_PAYMENTS.md).

#### Orders, fulfilment and payments

| Table | Key columns | Notes |
| --- | --- | --- |
| `orders` | `id` (client UUID), `org_id` (seller), `kind` (secondary, primary), `customer_id` (secondary) or `buyer_org_id` + `relationship_id` (primary), `source` (field_visit, office, partner), `visit_id`, `created_by_membership_id`, `owner_membership_id` (credited salesperson), `status` order_status, `payment_status` payment_status, `price_list_id`, `subtotal`, `discount_total`, `tax_total`, `grand_total`, `due_date` (D7), `cancel_reason`, `version`, `created_at_device`, `submitted_at`, `accepted_at` | `status` and `payment_status` are independent columns with independent transitions. |
| `order_items` | `order_id`, `product_id`, `source_product_id` (primary orders), `unit`, `qty`, `base_qty`, `unit_price`, `discount`, `tax_rate`, `line_total`, `price_snapshot` jsonb (price list id, item, effective dates) | **The applied price is a snapshot.** Later price changes never touch it. |
| `order_status_history` | `order_id`, `from_status`, `to_status`, `reason`, `actor_membership_id`, `org_id` (actor's org), `created_at` | Append-only. |
| `fulfilments` · `fulfilment_items` | `order_id`, `fulfilled_at`, `reference`; `order_item_id`, `qty` | Drives Partially Fulfilled / Fulfilled. |
| `payment_receipts` | `org_id`, `customer_id` or `buyer_org_id`, `amount`, `received_on`, `mode` (cash, upi, bank_transfer, cheque, other), `reference` (UTR/cheque no.), `receiving_account`, `created_by`, `verified_by`, `verified_at`, `status` (recorded, verified, reversed) | Created by Accounts / Finance only. Never from the field app. |
| `receipt_allocations` | `receipt_id`, `order_id`, `amount`, `created_by`, `created_at` | Sum of allocations drives `orders.payment_status`. |

Enums:

```
order_status          draft · submitted · accepted · processing · partially_fulfilled · fulfilled · cancelled
payment_status        unpaid · partially_paid · paid · overdue · disputed
visit_verification_result  verified · needs_review · low_confidence · rejected
```

`disputed` is shown as "Disputed / On Hold". State machines: [ADR 0008](adr/0008-order-and-payment-state-machines.md).

#### Other

| Table | Notes |
| --- | --- |
| `targets` | Monthly value targets with hierarchy roll-up. Phase depends on **D2**. |
| `leaves`, `holidays` | Plan items on approved leave/holiday become `not_required` (D4). |
| `audit_logs` | `org_id`, `actor_id`, `action`, `entity`, `entity_id`, `before`, `after`, `created_at`. Written by triggers and security-definer functions only. No update or delete for anyone. |

### Hierarchy with ltree (long-term)

`memberships.path` stores the chain of ancestor memberships inside one organization, e.g.
`m_owner.m_mgr.m_exec1`. "Everyone under me" = `where path <@ my_path(org_id)`. A trigger rebuilds
paths when a manager changes. `reporting_history` keeps who reported to whom for past periods.
Paths never cross organizations.

### RLS model (long-term)

RLS is on for every table. Helper functions are `security definer`, `stable`, with a fixed
`search_path`:

| Helper | Meaning |
| --- | --- |
| `is_member(org)` | Caller has an `active` membership in `org` |
| `has_permission(org, key)` | Caller's role in `org` includes permission `key` |
| `my_path(org)` | Caller's ltree path in `org` |
| `can_see_member(org, membership)` | Caller has `team.view_all` in `org`, or the membership is the caller or below the caller |
| `has_relationship_scope(owner_org, partner_org, scope)` | An `active` relationship exists between the two orgs and `owner_org` has granted `scope`, confirmed by both sides, not revoked |

#### Single-organization data

| Table group | Read | Write |
| --- | --- | --- |
| Org reference data (customers, beats, territories, products, price lists, settings) | `is_member(org_id)` | `has_permission(org_id, '<area>.edit')` |
| People-owned (attendance, visits, tour plan items, location samples) | `can_see_member(org_id, membership_id)` | insert as self (`membership_id` is the caller's) |
| Visit evidence | follows its visit | insert only, by the visit owner; no update/delete |
| Visit verification results | follows its visit | only `verify-visit` (service role) or `override_visit()` (checks `visit.override`, caller ≠ visit owner) |
| Orders and items | owner/creator subtree via `can_see_member`, or `order.view_all` | create with `order.create` (field users only for assigned customers); status changes only through `transition_order()` |
| Receipts and allocations | `receipt.view` | `receipt.record` (Accounts / Finance, Owner/Admin); never the field app |
| Memberships, roles | `is_member(org_id)` (own row + team) | `has_permission(org_id, 'team.manage')` |
| Audit logs | `has_permission(org_id, 'audit.view')` | triggers only |

The **active organization** comes from the request (`x-org-id` header set by the web server or field
app, validated against `memberships`). Every policy checks the row's `org_id` against the caller's
memberships, so a forged header cannot reach another organization.

#### Shared relationship data

Connected organizations see each other's data only through these paths, and only while the
relationship is `active`:

| Shared item | Who reads | Policy |
| --- | --- | --- |
| `org_relationships`, `relationship_events` | Members of either side with `relationship.view` | `is_member(org_a_id) or is_member(org_b_id)` |
| `relationship_permissions` | Either side | same as above; insert/revoke only by the granting org with `relationship.manage` |
| Partner identity/contact | Partner org | security-definer function returning only name, contact and public profile fields when `identity_contact` is granted |
| Supplier catalogue (`products` flagged as shared) | Buyer org | `has_relationship_scope(products.org_id, my_org, 'product_catalogue')` |
| Relationship price lists | Buyer org | `price_lists.relationship_id` belongs to the relationship and `price_list` scope is granted |
| Primary orders | Buyer org | `orders.kind = 'primary' and is_member(buyer_org_id) and has_relationship_scope(orders.org_id, buyer_org_id, 'primary_orders')`; status read with `order_status` |
| Selected sales summary | Partner org | aggregated view only (no row-level customers, visits or employees) when `sales_summary` is granted |

Never shared, under any scope: customers (outlets), employees and memberships, visits and evidence,
attendance, receipts and outstanding of other customers, audit logs.

On **suspend** or **end**, `has_relationship_scope` returns false immediately: the partner stops
reading shared data. Rows that already exist (primary orders both sides took part in, relationship
events) stay readable to both sides as historical records via `relationship.view`.

#### Tests (pgTAP, `supabase/tests/`)

- A member of org B sees nothing from org A without a relationship.
- With an Active relationship and only `product_catalogue` granted, org B sees A's shared products
  but no customers, visits, orders or prices.
- After suspend, the same query returns nothing; historical primary orders remain visible.
- A user with memberships in A and B sees A's rows only when acting in A.
- A Sales Executive cannot insert a verification result, cannot override their own visit, and
  cannot insert a payment receipt.
- A manager sees their subtree, including after a transfer, and nothing of a peer's team.

### Volume planning (long-term)

If D1 = native: 500 executives × 10 h × 12 points/h ≈ 60,000 location rows per org per day.
Monthly partitions + index on `(membership_id, recorded_at)`. Retention per D9.
