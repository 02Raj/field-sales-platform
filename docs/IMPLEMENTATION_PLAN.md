# Implementation plan

Steps are grouped by phase, as defined in section 18 of
[PRD/Connected_SFA_Final_App_Explanation_v2_1.md](PRD/Connected_SFA_Final_App_Explanation_v2_1.md).
Each step ends with something a pilot organization can use, or a reviewed artefact.

Build order inside Phase 1 follows the dependency chain:

**Org & roles → Customers → Territories & beats → Tour plans → Attendance → Visits → Verification → Orders → Dashboards**

Week estimates are intentionally left out until D1 (field app technology), D2 (targets) and D3 (Phase 1
audience) are decided; each changes Phase 1 length. See [OPEN_DECISIONS.md](OPEN_DECISIONS.md).

---

## Phase 0: Foundation

Exit condition: **security and core workflows are reviewed before the production schema is locked.**

### Step 0.1: Decisions and architecture
- [ ] Close D1, D2 and D3 in `OPEN_DECISIONS.md`; record D1 in [ADR 0009](adr/0009-field-app-technology.md).
- [ ] Review D4–D9 and close those that affect the Phase 1 schema (D4, D5, D7, D8).
- [ ] Confirm [ARCHITECTURE.md](ARCHITECTURE.md) and ADRs 0006–0010 with the team.
- **Deliverable:** decided `OPEN_DECISIONS.md` entries, accepted ADRs.
- **Done when:** no Phase 1 step below depends on an open decision.

### Step 0.2: Data model and migration plan
- [ ] Turn [DATABASE.md](DATABASE.md) and [SCHEMA_CHANGES_NEEDED.md](SCHEMA_CHANGES_NEEDED.md) into
      new migration files (never edit applied ones).
- [ ] Memberships, roles/permissions, org settings, customers with status + effective dates,
      tour plans, visit evidence/verifications split, order + payment enums.
- [ ] Generate types (`npm run db:types`); update `packages/types` enums.
- **Deliverable:** migrations that run on `supabase db reset`.
- **Done when:** schema review signed off; seed creates two orgs, four roles, one user with two memberships.

### Step 0.3: Roles, permissions and RLS
- [ ] Implement [ROLES_PERMISSIONS.md](ROLES_PERMISSIONS.md) as `roles` + `role_permissions` seed.
- [ ] RLS helpers: `is_member`, `has_permission`, `my_path`, `can_see_member`, `has_relationship_scope`.
- [ ] pgTAP tests for every rule listed under "Tests" in DATABASE.md.
- **Deliverable:** RLS policies and green pgTAP suite.
- **Done when:** tenant isolation tests pass with users from different organizations, including a
  user who belongs to both.

### Step 0.4: Audit strategy
- [ ] `audit_logs` append-only (no update/delete policy); triggers on every sensitive mutation listed
      in ARCHITECTURE.md §9.
- [ ] Decide what goes in `audit_logs` vs domain history tables (`order_status_history`,
      `visit_verifications`, `relationship_events`).
- **Deliverable:** audit triggers + a short list in DATABASE.md.
- **Done when:** a test proves an override, a role change and an order cancellation each leave an audit row.

### Step 0.5: Workflow specs and UX prototype
- [ ] Specs: setup wizard, tour plan, salesperson day (10 steps, no payment step), verification review,
      order capture, order lifecycle. Use [ORDERS_AND_PAYMENTS.md](ORDERS_AND_PAYMENTS.md) and
      [VERIFICATION_ENGINE.md](VERIFICATION_ENGINE.md).
- [ ] Clickable prototype of the Sales Executive screens (in the D1 technology) and the Manager review queue.
- [ ] KPI definitions frozen: [KPI_DEFINITIONS.md](KPI_DEFINITIONS.md).
- **Deliverable:** prototype + specs reviewed with one distributor.
- **Done when:** the distributor walks through a full day on the prototype without help.

### Step 0.6: Tooling
- [ ] Supabase projects (staging, prod in Mumbai region); `supabase link`.
- [ ] Web shell on Vercel preview. Field app shell per D1 (PWA route or EAS dev build).
- [ ] CI green: typecheck, lint, unit tests, `supabase db reset`, pgTAP.
- [ ] Error reporting, database monitoring, backups.
- **Done when:** a developer clones the repo and runs `scripts/setup.sh` to a working local stack.

---

## Phase 1: SFA MVP

Exit condition: **one distributor can run real field sales with a small team end-to-end.**
Audience per D3 (recommended: distributor only).

### Step 1.1: Sign-up, organization and setup wizard
- [ ] Owner self-signs-up and creates the organization workspace (name, business type, location, settings).
- [ ] Setup wizard: Organization → Team & Roles → Customers → Products & Pricing → Territories & Beats
      → Tour Plans → Go Live. Partial setup allowed; a checklist shows what is still required before a
      salesperson can execute a plan.
- [ ] Organization switcher for users with more than one membership.
- **Deliverable:** working wizard and settings pages.
- **Done when:** a new distributor reaches "Go Live" from an empty account, and the checklist blocks
  field use until at least one salesperson, one customer and one tour plan exist.

### Step 1.2: Users, roles and team
- [ ] Invite employees (email for office roles, phone OTP for field users); assign role and manager.
- [ ] Manager change writes `reporting_history`; ltree path updates.
- [ ] Suspend / remove membership without deleting history.
- **Done when:** Owner, Manager, Sales Executive and Accounts users each see only their permitted
  screens; a manager sees only their subtree.

### Step 1.3: Customer master
- [ ] Create, edit and import customers (Excel via `import-customers`) with validation report.
- [ ] Duplicate detection inside the org (phone, name, address, distance) → `customer_duplicates_review`;
      never auto-merge.
- [ ] Status + effective dates for closed, moved and ownership-changed outlets; no deletion.
- [ ] Customer-to-salesperson assignment with effective dates.
- [ ] First-location capture and approval, if kept by D4.
- **Done when:** 400 customers imported in under 5 minutes; a possible duplicate appears in the review
  list; closing an outlet keeps its visit and order history.

### Step 1.4: Territories and beats
- [ ] Territory tree (area) and beats (outlet route/group) as separate objects.
- [ ] Assign outlets to beats with sequence; beat history kept.
- **Done when:** one outlet's territory, beat and assigned salesperson can each change independently.

### Step 1.5: Tour plans
- [ ] Recurring and date-specific tour plans: beat or selected outlets → employee, with sequence,
      expected date and priority.
- [ ] Materialise `tour_plan_items` per day; reassign/cancel with reason and audit trail.
- [ ] Changes sync to the field device.
- [ ] Leave and holidays mark items `not_required`, if kept by D4.
- **Done when:** a manager reassigns tomorrow's beat and the new salesperson sees it after sync;
  the audit log shows who changed it and why.

### Step 1.6: Field app: attendance and today's plan
- [ ] Field app per **D1**.
- [ ] Start day / end day with time, location evidence, accuracy and permission state.
- [ ] Today's Plan: outlets in sequence, priority, pending follow-ups, navigation link.
- [ ] Offline cache of today's plan, customers, catalogue and price list.
- [ ] If D1 = native: background route trail between start and end of day, with visible notification.
- **Done when:** a salesperson starts the day in airplane mode, sees the plan, and the attendance
  record syncs later with both device and server time.

### Step 1.7: Visits, outcomes and check-out
- [ ] Check-in: timestamp, coordinates, accuracy, distance from outlet; instant geofence hint.
- [ ] Outlet profile with permitted history. Retailer does not touch the app.
- [ ] Outcome (configurable list: order received, no order, shop closed, owner unavailable,
      follow-up required ...) + notes. Optional photo per org setting.
- [ ] Check-out: end time, duration. Unplanned visits allowed with a reason.
- [ ] Queue with idempotency keys, retry with backoff, visible sync state (Synced / Pending / Failed).
- [ ] **No payment or collection screen anywhere in the flow.**
- **Done when:** a full visit with order works offline and online with no duplicates after retries;
  the day summary shows completed, pending, skipped and review-required items.

### Step 1.8: Verification and review queue
- [ ] `verify-visit` per [VERIFICATION_ENGINE.md](VERIFICATION_ENGINE.md): Verified, Needs Review,
      Low Confidence; Rejected by manager only.
- [ ] `visit_evidence` insert-only; `visit_verifications` append-only.
- [ ] Org-level and outlet-level geofence; duration rules per customer category.
- [ ] Suspicious patterns: impossible travel, repeated identical coordinates, overlapping visits.
- [ ] Manager review queue with reasons and evidence; override with reason (`override_visit()`).
- **Done when:** every non-Verified visit shows a plain-language reason; an override creates a new
  result row and an audit row and leaves raw evidence unchanged.

### Step 1.9: Products, pricing and basic order capture
- [ ] Product master, units and conversions where configured.
- [ ] Effective-dated price lists (default, customer category, customer).
- [ ] Order capture during an assigned visit and by authorized office users.
- [ ] Validations: catalogue, unit, price list, MOQ, customer restrictions, credit/order limit if enabled.
- [ ] Discounts per **D5**.
- [ ] Price snapshot on every order item; order source and owner set.
- [ ] Order lifecycle Draft → Submitted → Accepted → Processing → Partially Fulfilled / Fulfilled,
      Cancelled with reason; `order_status_history`. Declines per **D8**.
- [ ] `payment_status` stored separately (Unpaid by default). Receipt entry per **D6**.
- **Done when:** changing a price list after an order leaves the order total unchanged; a retried
  offline order creates one order; a Fulfilled order can still be Unpaid.

### Step 1.10: Dashboards and reports
- [ ] Team dashboard: attendance, planned vs visited, verified / needs review / low confidence,
      productive visits, order conversion, order value, plan adherence.
- [ ] Filters: date range, team, manager, salesperson, territory, beat. Drill-down to visits/orders.
- [ ] Every number follows [KPI_DEFINITIONS.md](KPI_DEFINITIONS.md) (Asia/Kolkata).
- [ ] Targets, if D2 = Phase 1: monthly value targets, split screen, roll-up.
- **Done when:** numbers match a manual spreadsheet for one pilot week.

### Step 1.11: Pilot
- [ ] One distributor (per D3), small team, real field sales for at least two weeks.
- [ ] Track review rate, share of Needs Review later set to Verified, sync failures, daily active users.
- [ ] Tune geofence default and duration rules from real data.

### Phase 1 gate: go-live checklist

Phase 1 is not done until every item is checked:

- [ ] Tenant isolation and RLS tested with users from different organizations.
- [ ] Role/permission matrix tested for every critical action.
- [ ] Visit GPS accuracy, geofence and manager review tested in real field conditions.
- [ ] Offline plan, visit and order sync tested with network loss and app restart.
- [ ] Order totals, units, price snapshots, cancellation and partial fulfilment tested.
- [ ] Accounts-only receipt entry and outstanding calculations reconciled against sample records (if receipts ship in Phase 1 per D6; otherwise at the Phase 3 gate).
- [ ] Audit logs, backups, restore procedure, monitoring and error alerts enabled.
- [ ] Pilot training completed for owner, manager, salesperson and accounts user.
- [ ] Support process and rollback plan documented before production launch.

---

## Phase 2: Connected network

Exit condition: **two or more organizations can connect without leaking private data.**
Details: [CONNECTED_ORGANIZATIONS.md](CONNECTED_ORGANIZATIONS.md).

### Step 2.1: Discovery and invitations
- [ ] Search existing platform organizations; create a partner lead when the partner is not on the platform.
- [ ] Propose relationship type, territory/brand/product scope and relationship owner; send invitation.
- [ ] Partner accepts, rejects or requests changes; `relationship_events` history.
- **Done when:** an invitation round-trip with one change request ends Active, and every step is in the history.

### Step 2.2: Permission scopes
- [ ] Purpose-specific scopes: identity/contact, product catalogue, price list, primary orders,
      order status, selected sales summary. Each confirmed by both sides.
- [ ] Suspend / resume / end; access stops immediately; history kept.
- **Done when:** pgTAP proves each scope opens exactly its data and nothing else, and suspend closes it.

### Step 2.3: Catalogue and price sharing
- [ ] Supplier shares an approved product feed; receiver accepts/imports into `product_mappings`
      (source product id ↔ local SKU).
- [ ] Relationship-scoped price lists with effective dates.
- **Done when:** a supplier price change shows to the buyer for new orders only; existing orders keep their snapshot.

### Step 2.4: Primary orders
- [ ] Buyer org creates a primary order to a connected seller, or seller's user books it on the buyer's behalf.
- [ ] Buyer acknowledgement where required; seller acceptance; order status visible to both sides
      with `order_status` scope.
- **Done when:** a distributor places an order with a manufacturer and both see the same status history.

### Step 2.5: Partner summaries
- [ ] Aggregated "selected sales summary" view for partners with the scope; no row-level data.
- **Done when:** a manufacturer sees a distributor's permitted summary but cannot reach a single
  outlet, visit or employee.

---

## Phase 3: Advanced operations

Exit condition: **pilot metrics and data reliability meet agreed thresholds.**

### Step 3.1: Offline hardening
- [ ] Conflict handling UI for edited shared records; long-offline (3+ days) tests; storage limits.
- **Done when:** 99.9 % sync success with zero lost orders over a pilot month.

### Step 3.2: Advanced visit signals
- [ ] Items from D4 placed here (appeals, device registration, reused-photo check if not in Phase 1).
- [ ] If D1 = native: mock location, device integrity, route-trail consistency.
- **Done when:** each new signal shows a plain-language reason and has a tuning threshold.

### Step 3.3: Follow-ups
- [ ] Follow-up tasks from visit outcomes; due on a plan date; shown in Today's Plan.

### Step 3.4: Targets
- [ ] Targets if D2 = Phase 3; otherwise extra target types (quantity, product, new outlet, activity).

### Step 3.5: Advanced reports
- [ ] Trends, beat performance, outlet coverage over time, exports.

### Step 3.6: Finance receipts and outstanding
- [ ] If not already in Phase 1 (D6): receipt entry/import, allocation, payment status, outstanding,
      due dates per D7, reconciliation status.
- [ ] Rule-based schemes per D5.
- **Done when:** outstanding per customer reconciles against a sample of finance records.

### Step 3.7: Integrations
- [ ] ERP / billing / Tally import-export for products, customers and receipts.

---

## Later (separately validated)

Only built if validated as a separate product scope: C&F dispatch operations, full warehouse,
accounting/GST, manufacturing, retailer-facing apps, marketplace.

Never in scope: phone-call tracking of any kind.

---

## Definition of done (every step)

- Types generated, typecheck and lint pass, unit tests for new logic.
- New tables have `org_id`, RLS policies and a pgTAP test in `supabase/tests/`.
- Sensitive mutations write an audit row.
- Works offline where the field workflow needs it, with visible sync state.
- UI follows [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md).
- Docs updated if behaviour changed; open decisions referenced by ID, never decided in code.
