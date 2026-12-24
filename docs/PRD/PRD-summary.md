# PRD summary (v2.1)

> **Scope changed on 24 Dec 2026.** The first version is defined by
> [Visit_Tracking_Core_Features.md](Visit_Tracking_Core_Features.md) and [ADR 0011](../adr/0011-mobile-only-visit-tracking.md). Sections about the
> field PWA, the web admin and background location are superseded; the rest describes later phases.

> Supersedes PRD v1.2. Full definition: [Connected_SFA_Final_App_Explanation_v2_1.md](Connected_SFA_Final_App_Explanation_v2_1.md)

**Product:** a connected, multi-organization Sales Force Automation (SFA) platform for distribution
businesses. Each organization plans and manages its field sales, verifies market visits, captures
orders and measures sales execution in its own workspace, and controls its own data.

**Core loop:** Plan → Track → Verify → Execute → Measure → Improve.

## The problem

A salesperson is assigned 20 outlets, visits 10, and reports 20. Orders arrive on WhatsApp, calls and
paper. Customer data is scattered, routes are informal, and channel partners coordinate by phone.
The owner cannot see who did what, or why sales moved.

## What we build

- Organization workspace: employees, roles, customers/outlets, products, prices, territories, beats.
- Tour plans: dated assignment of beats/outlets to a salesperson, with sequence and priority.
- Field app: attendance, today's plan, check-in/out with location evidence, visit outcome, order capture.
- Visit verification: Verified, Needs Review, Low Confidence or Rejected, with raw evidence kept separately.
- Orders: catalogue, units, effective price lists, price snapshot, approval, fulfilment status.
- Payments (office only): Accounts / Finance records receipts, allocates them, maintains outstanding.
- Connected network: organizations link through explicit, scoped business relationships.
- Dashboards: coverage, verified visits, productive visits, conversion, order value, plan adherence.

## What we do not build

Retailer app, retailer login, retailer portal or marketplace · cross-supplier retailer identity ·
field payment collection · full ERP, accounting, GST ledger, warehouse or manufacturing ·
phone-call tracking of any kind.

## Participants

| Participant | Role in the product |
| --- | --- |
| Distributor | **Core target organization.** Own workspace, salespeople, retailers, beats, orders |
| Manufacturer, Super Stockist, Wholesaler / Sub-distributor | Independent organization workspaces |
| C&F Agent | Optional connected operations participant; never forced into beats or visits |
| Owner / Admin | Sets up the organization, users, master data and settings |
| Sales Manager / Supervisor | Plans field work, monitors the team, reviews visit exceptions |
| Sales Executive | Visits outlets and captures orders. **Does not collect payment** |
| Accounts / Finance | Records receipts, allocations and outstanding |
| Retailer / Shop | Customer record only. **No login, no app, no portal** |

## Phases

| Phase | Scope | Exit condition |
| --- | --- | --- |
| 0 Foundation | Architecture, data model, roles/permissions matrix, RLS, audit strategy, workflow specs, UX prototype | Security and core workflows reviewed before the schema is locked |
| 1 SFA MVP | Org setup, users/roles, customer master, territory/beat, tour plans, attendance, check-in/out, outcomes, verification review, basic order capture, dashboards | One distributor runs real field sales end-to-end with a small team |
| 2 Connected network | Org discovery/invitations, relationship approval, controlled product/price sharing, primary orders, permitted partner summaries | Two or more organizations connect without leaking private data |
| 3 Advanced | Offline hardening, advanced visit signals, follow-ups, targets, advanced reports, finance receipts/outstanding, integrations | Pilot metrics and data reliability meet agreed thresholds |
| Later | C&F dispatch, warehouse, accounting/GST, manufacturing, retailer apps, marketplace | Only if validated as a separate product |

Open questions that change this table (field app technology, targets, Phase 1 audience and others)
are tracked in [../OPEN_DECISIONS.md](../OPEN_DECISIONS.md) as D1–D9.

## Non-negotiables

- Each organization owns its workspace and customer records. Cross-organization sharing is explicit,
  scoped and permission-controlled; a relationship never gives blanket access.
- Supply-chain relationships, employee reporting hierarchy and customer-to-salesperson assignment are
  separate concepts. No hard-coded supply-chain tree.
- Retailer is never a user. Salesperson never collects or records payments.
- Order status and payment status are separate state machines. Every order stores a price snapshot.
- GPS is evidence, not proof. No punitive automation from one GPS reading; every override has a
  reason, an actor, a time and an immutable audit record.
- Offline events never silently disappear: idempotency keys, visible sync state, server is the source of truth.
- Security: organization id on every owned record, membership and role checks in RLS and on the
  server, service role never in the browser, sensitive changes audited.
