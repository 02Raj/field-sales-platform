# Schema changes needed

Gap between the current migrations (`supabase/migrations/20261222000001` … `…0008`, written for
PRD v1.2) and the target model in [DATABASE.md](DATABASE.md). This is a **plan for future
migrations**. No migration file has been changed.

Rules for applying it:

- Every change goes in a **new** migration file; applied migrations are never edited.
- If the current migrations have not been applied to any shared environment yet, the team may
  instead replace them before Phase 1 starts. Decide once in Phase 0 (Step 0.2) and note it here.
- Items marked with a decision ID wait for that decision in [OPEN_DECISIONS.md](OPEN_DECISIONS.md).
- Column name stays `org_id` (it is the "organization_id" of the security baseline). No rename.

Legend: **Add** · **Change** · **Remove**.

---

## Phase 0 / Phase 1

### Enums (migration 001)

| Action | Object | Detail |
| --- | --- | --- |
| Remove | `org_kind` (manufacturer, distributor) | Replaced by `org_business_type`. Not used for access any more |
| Add | `org_business_type` | manufacturer, cnf_agent, super_stockist, distributor, wholesaler, other |
| Remove | `app_role` (company_admin, manager, sales_executive, back_office) | Replaced by `roles` table. Mapping: company_admin → owner_admin, manager → sales_manager, sales_executive → sales_executive, back_office → accounts_finance (or a custom role) |
| Change | `customer_type` (distributor, dealer, retailer, b2b) | Replace with `customers.category text` from an org-configured list (retailer, wholesaler, ...). Platform organizations are reached through relationships (Phase 2), not as customer types |
| Remove | `visit_status` (planned, in_progress, verified, pending_review, rejected, missed, rescheduled, exception, not_required) | Split into the two enums below. `pending_review`, `exception`, `in_progress`, `rescheduled` disappear |
| Add | `visit_verification_result` | verified, needs_review, low_confidence, rejected |
| Add | `tour_plan_item_status` | planned, completed, skipped, missed, cancelled, reassigned, not_required (D4) |
| Remove | `risk_level` | Replaced by result + `reasons` |
| Change | `order_type` (direct, primary, secondary) → `order_kind` | secondary, primary. Existing `direct` → `secondary` |
| Add | `order_status` | draft, submitted, accepted, processing, partially_fulfilled, fulfilled, cancelled |
| Add | `payment_status` | unpaid, partially_paid, paid, overdue, disputed |
| Add | `order_source` | field_visit, office, partner |
| Add | `membership_status` | invited, active, suspended, left |
| Add | `customer_status` | active, inactive, closed, moved, ownership_changed |
| Add | `receipt_mode` | cash, upi, bank_transfer, cheque, other |
| Keep | `location_status`, `request_status` | Used by D4 tables |

### Organizations, people and access (migration 002)

| Action | Object | Detail |
| --- | --- | --- |
| Change | `organizations` | `kind` → `business_type org_business_type`; add `status`, `timezone` default `'Asia/Kolkata'`, `setup_state jsonb`; move `default_geofence_m` to `org_settings` |
| Add | `org_settings` | `org_id` PK, `default_geofence_m`, `visit_duration_rules jsonb`, `productive_outcomes text[]`, `order_approval`, `credit_limit_check`, `discount_policy` (D5) |
| Change | `profiles` | Remove `org_id`, `role`, `level_id`, `manager_id`, `path`, `is_active` (move to `memberships`). Keep `full_name`, `phone`, `email` |
| Add | `memberships` | `id`, `org_id`, `user_id` → profiles, `role_id` → roles, `level_id` → hierarchy_levels, `manager_id` → memberships, `path ltree`, `status`, `joined_at`, `left_at`; unique (`org_id`, `user_id`); gist index on `path` |
| Change | `set_profile_path()` trigger | Move to `memberships` (`set_membership_path()`); path labels from membership id |
| Change | `reporting_history` | `user_id` → `membership_id`, `manager_id` → membership |
| Add | `roles`, `role_permissions` | Seeded per org with four system roles; keys from [ROLES_PERMISSIONS.md](ROLES_PERMISSIONS.md) |
| Keep | `hierarchy_levels` | Level names per org (from v1.2; new definition is silent) |
| Change | `devices` | `user_id` → `membership_id`. Phase per D4; integrity columns only if D1 = native |

### Territories, beats, customers (migration 003)

| Action | Object | Detail |
| --- | --- | --- |
| Change | `territories` | `manager_id` → membership |
| Change | `customers` | `type` → `category text`; `is_active` → `status customer_status` + `effective_from`, `effective_to`, `previous_customer_id`; add `credit_limit`, `order_limit`, `credit_days` (D7); `created_by` → membership. Remove `visit_frequency_days` (frequency lives on tour plans) |
| Remove | `customers.parent_distributor_id` | Each org owns its own customers; no cross-org retailer mapping. Keep only if D3 = distributor + manufacturer needs it before Phase 2 |
| Change | `beats` | `assigned_to` → `default_assignee_membership_id`; `weekdays` → moves to `tour_plans.recurrence` |
| Change | `beat_customers` | Add `effective_from`, `effective_to`; unique "one active beat" index becomes partial (`where effective_to is null`) |
| Add | `customer_assignments` | `org_id`, `customer_id`, `membership_id`, `effective_from`, `effective_to` |
| Add | `customer_duplicates_review` | `org_id`, `customer_id`, `candidate_customer_id`, `signals jsonb`, `status`, `reviewed_by`, `reviewed_at` |
| Change | `customer_location_requests` | `requested_by`, `reviewed_by` → membership. Phase per D4 |

### Attendance and tracking (migration 004)

| Action | Object | Detail |
| --- | --- | --- |
| Change | `attendance` | `user_id` → `membership_id`; `punch_in_*` / `punch_out_*` → `start_*` / `end_*`; add `start_accuracy_m`, `end_accuracy_m`, `start_permission_state`, `end_permission_state` |
| Change / Remove | `location_samples` + `create_location_partition()` | Keep only if **D1 = native** (`user_id` → `membership_id`); otherwise remove |
| Change | `leaves`, `holidays` | `user_id` / `decided_by` → membership. Phase per D4 |

### Plans and visits (migration 005)

| Action | Object | Detail |
| --- | --- | --- |
| Remove | `daily_routes`, `route_stops` | Replaced by tour plans |
| Add | `tour_plans` | `org_id`, `assignee_membership_id`, `kind`, `recurrence jsonb`, `period_start`, `period_end`, `status`, `version`, `approved_by`, `approved_at` |
| Add | `tour_plan_items` | `org_id`, `tour_plan_id`, `plan_date`, `beat_id`, `customer_id`, `sequence`, `priority`, `status tour_plan_item_status`, `skip_reason`, `reassigned_to_item_id`; unique (`tour_plan_id`, `plan_date`, `customer_id`) |
| Change | `visits` | `user_id` → `membership_id`; `route_stop_id` → `tour_plan_item_id` (nullable = unplanned) + `unplanned_reason`; add `current_result visit_verification_result` (null = pending verification), `duration_s`, `sync_received_at` |
| Remove | `visits.status`, `risk`, `risk_reasons`, `distance_m`, `decided_by`, `reviewed_by`, `reviewed_at`, `review_note` | Move to `visit_verifications` |
| Remove | `visits.check_in_location`, `check_in_accuracy_m`, `check_in_is_mock`, `check_out_location` | Move to `visit_evidence` rows (`check_in_fix`, `check_out_fix`) |
| Change | `visit_evidence` | Add `kind` values (check_in_fix, check_out_fix, photo, device_signal), `accuracy_m`, `distance_m`, `received_at_server`, `payload jsonb`; `storage_path`, `sha256` nullable (photos only). Insert-only |
| Remove | `visit_events` | Folded into `visit_evidence` (`kind = device_signal` / payload) |
| Add | `visit_verifications` | `org_id`, `visit_id`, `result`, `reasons jsonb`, `engine_version`, `decided_by`, `actor_membership_id`, `override_reason`, `created_at`. Append-only |
| Change | `visit_appeals` | `raised_by` / `decided_by` → membership. Phase per D4 |
| Remove | index `visits_review_queue` (status in pending_review, rejected) | Replace with index on `visits (org_id, current_result)` where result in (needs_review, low_confidence) |

### Products, prices, orders (migration 006)

| Action | Object | Detail |
| --- | --- | --- |
| Change | `products` | Add `min_order_qty` |
| Change | `product_units` | Add `org_id` (every owned record carries the organization id) |
| Change | `price_lists` | Remove `customer_type`, `is_default` and index `price_lists_default`; add `scope`, `customer_category`, `customer_id`, `relationship_id` (Phase 2), `effective_from`, `effective_to`, `currency`; exclusion constraint against overlapping periods per scope |
| Change | `price_list_items` | Add `org_id`, `unit`, `min_qty`; PK becomes (`price_list_id`, `product_id`, `unit`) |
| Change | `orders` | `order_type` → `kind order_kind`; `status text check (submitted, approved, cancelled)` → `status order_status` (approved → accepted); add `payment_status` default `unpaid`, `source`, `created_by_membership_id`, `owner_membership_id` (replace `booked_by`), `price_list_id`, `subtotal`, `discount_total`, `tax_total`, `grand_total` (replaces `total`), `due_date` (D7), `cancel_reason`, `version`, `submitted_at`, `accepted_at` |
| Remove | `orders.fulfilled_by_customer_id` | Manufacturer → distributor routing is replaced by primary orders over relationships (Phase 2) |
| Change | `order_items` | Add `org_id`, `discount`, `tax_rate`, `base_qty`, `price_snapshot jsonb`; `price` → `unit_price`; `line_total` = `qty × unit_price − discount` |
| Add | `order_status_history` | `org_id`, `order_id`, `from_status`, `to_status`, `reason`, `actor_membership_id`, `actor_org_id`, `created_at` |
| Add | `fulfilments`, `fulfilment_items` | `org_id`, `order_id`, `fulfilled_at`, `reference`; `order_item_id`, `qty` |
| Add | `payment_receipts`, `receipt_allocations` | Fields per [ORDERS_AND_PAYMENTS.md](ORDERS_AND_PAYMENTS.md). Table in Phase 1 schema; screens per D6 |
| Change | `targets` + view `target_achievement` | **D2.** `user_id` → `membership_id`; roll-up via `memberships.path`; count orders by the Order value rule (Submitted or later, not Cancelled, by `submitted_at`) instead of `status <> 'cancelled'` and `created_at` |

### RLS, functions and jobs (migrations 007, 008)

| Action | Object | Detail |
| --- | --- | --- |
| Remove | `my_org_id()`, `is_admin()`, `my_path()`, `can_see_user()` | Assume one org per user |
| Add | `is_member(org)`, `has_permission(org, key)`, `my_path(org)`, `can_see_member(org, membership)` | Membership-based |
| Change | Every policy using `org_id = my_org_id()` | → `is_member(org_id)` for read, `has_permission(org_id, …)` for write |
| Change | People-owned policies (`user_id = auth.uid()`) | → `membership_id` belongs to the caller in that org |
| Change | `visits_insert_guard` | → `with check (current_result is null)` |
| Add | Policies on `visit_evidence` | Insert by visit owner only; no update/delete for anyone |
| Add | Policies on `visit_verifications` | Read follows visit; no client insert (service role or `override_visit()` only) |
| Change | `review_visit(p_visit, p_status, p_note)` → `override_visit(p_visit, p_result, p_reason)` | Inserts a `visit_verifications` row; requires `visit.override`, reason, caller ≠ visit owner; allows rejected |
| Add | `transition_order(p_order, p_to, p_reason)` | Only path for order status changes; writes history + audit |
| Add | `recompute_payment_status(p_order)` + daily overdue job | From allocations and `due_date` |
| Change | `close_day(p_date)` | Works on `tour_plan_items`: `planned` → `missed`, or `not_required` on approved leave/holiday (D4) |
| Change | Orders / order_items policies (`booked_by`) | → creator/owner membership, `order.view_all`, assignment check for field users |
| Add | Policies for receipts and allocations | `receipt.record` / `receipt.view` only; never Sales Executive |
| Change | `audit_logs` | Explicitly revoke update/delete from `authenticated`; read with `audit.view` |
| Add | Audit triggers | memberships, role_permissions, org_settings, customers (status, location, geofence), tour_plans, visit_verifications, orders (status), price_list_items, payment_receipts, receipt_allocations |
| Add | Storage policies | Private bucket paths prefixed by `org_id`; read via membership + permission, signed URLs only |

---

## Phase 2: Connected network

| Action | Object | Detail |
| --- | --- | --- |
| Add | enums `relationship_status`, `relationship_scope`, `relationship_event_type`, `mapping_status` | Values per [DATABASE.md](DATABASE.md) |
| Add | `org_relationships` | Pair of orgs, roles, scope, owners, status, lead details |
| Add | `relationship_permissions` | Scope, granting org, both confirmations, granted/revoked times |
| Add | `relationship_events` | Append-only history |
| Add | `product_mappings` | Source org/product ↔ local product, status, accepted by/at |
| Change | `products` | Add `is_shared` (in feed) |
| Change | `price_lists` | `relationship_id` scope used |
| Change | `orders` | `buyer_org_id`, `relationship_id` used for `kind = primary`; `order_items.source_product_id` |
| Add | `has_relationship_scope(owner_org, partner_org, scope)` | Security-definer helper |
| Add | Partner read policies | On shared products, relationship price lists, primary orders and status history |
| Add | Partner sales summary view | Aggregates only; `security_invoker` + scope check |
| Add | pgTAP | Scope-by-scope isolation, suspend/end behaviour |

## Phase 3: Advanced

| Action | Object | Detail |
| --- | --- | --- |
| Add | `follow_ups` | From visit outcomes, due on a plan date |
| Add / Change | `targets` | If D2 = Phase 3: add here; otherwise add target types (quantity, product, new outlet, activity) |
| Add | Scheme / discount rule tables | Per D5 |
| Change | `devices`, `location_samples`, appeals | Per D1 / D4 if moved to Phase 3 |
| Add | Integration staging tables | ERP / billing import-export |

---

## Other files that must follow the schema (not migrations, not changed now)

| File | Why |
| --- | --- |
| `supabase/optional/demo_org.sql` (loaded by `seed.sql`) | Inserts `organizations.kind = 'manufacturer'` and `customers.type`; demo should become a distributor (D3) with memberships and roles |
| `supabase/platform-admin.sql` | Still valid (platform admins are not members of any org); check `organizations` policy after the column changes |
| `supabase/tests/rls_test.sql` | Tests `can_see_user` and the old `visits` policy names |
| `supabase/functions/verify-visit/index.ts` | Writes `pending_review`, `risk`; must write `visit_verifications` with Verified / Needs Review / Low Confidence and never Rejected |
| `supabase/functions/import-customers/index.ts` (stub) | Planned behaviour must add status + effective dates and send possible duplicates to `customer_duplicates_review` |
| ~~`apps/mobile/app/**`, `apps/web/src/app/(app)/**`~~ | Replaced by placeholder screens / removed ([ADR 0011](adr/0011-mobile-only-visit-tracking.md)) |
| `packages/types/src/index.ts` | `AppRole`, `VisitStatus` incl. `pending_review` |
| `packages/ui/src/index.ts`, `packages/ui/src/tokens.css` (StatusPill removed) | Status keys named after old visit statuses |
| `packages/geo/src/index.ts` | Comment refers to `pending_review` |
| ~~`apps/web/src/app/(app)/dashboard/page.tsx`, `apps/web/src/app/(app)/visits/page.tsx`~~ | Removed ([ADR 0011](adr/0011-mobile-only-visit-tracking.md)) |
| ~~`apps/mobile/src/features/tracking/backgroundTask.ts`~~ | Removed by ADR 0011; background tracking returns in `apps/sales/src/features/tracking/locationTask.ts` ([ADR 0012](adr/0012-two-apps-and-background-tracking.md)) |
