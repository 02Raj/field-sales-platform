# Beatline docs

Read in this order:

| # | Document | What it answers |
| --- | --- | --- |
| 1 | [PRD/Connected_SFA_Final_App_Explanation_v2_1.md](PRD/Connected_SFA_Final_App_Explanation_v2_1.md) | **Source of truth.** Full product definition and operating model |
| 2 | [PRD/PRD-summary.md](PRD/PRD-summary.md) | One-page version of the product definition |
| 3 | [OPEN_DECISIONS.md](OPEN_DECISIONS.md) | Questions not decided yet (D1–D9). Read before building anything they block |
| 4 | [flow.html](flow.html) | Open in a browser: architecture, setup, connected orgs, field day, verification, orders, roles, roadmap |
| 5 | [ARCHITECTURE.md](ARCHITECTURE.md) | How the system is built: multi-org model, field app options, offline and security baselines |
| 6 | [ROLES_PERMISSIONS.md](ROLES_PERMISSIONS.md) | Who can do what, including connected-partner access |
| 7 | [DATABASE.md](DATABASE.md) | Target entity map and RLS model (single-org and shared relationship data) |
| 8 | [CONNECTED_ORGANIZATIONS.md](CONNECTED_ORGANIZATIONS.md) | Relationship lifecycle, sharing scopes, catalogue mapping, primary orders |
| 9 | [VERIFICATION_ENGINE.md](VERIFICATION_ENGINE.md) | How a visit becomes Verified, Needs Review, Low Confidence or Rejected |
| 10 | [ORDERS_AND_PAYMENTS.md](ORDERS_AND_PAYMENTS.md) | Order capture rules, order and payment state machines, receipts |
| 11 | [KPI_DEFINITIONS.md](KPI_DEFINITIONS.md) | Exact formula for every dashboard metric |
| 12 | [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) | What to build, Phase 0 to 3, with done criteria and the go-live gate |
| 13 | [SCHEMA_CHANGES_NEEDED.md](SCHEMA_CHANGES_NEEDED.md) | Gap between current migrations and the target model |
| 14 | [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) | Colours, status tones, screens per user, UI rules |
| 15 | [adr/](adr/) | Architecture decision records 0001–0010 |
| 16 | [research/market-research.md](research/market-research.md) | Competitor research (written for PRD v1.2) |
| — | [PRD/PRD-v1.2.docx](PRD/PRD-v1.2.docx) | **Superseded, kept for history.** Used only where the new definition is silent |

Current release target: **Phase 0 Foundation**, then **Phase 1 SFA MVP** (one distributor runs real
field sales end-to-end with a small team). Phase 1 scope depends on D1–D3.

## Architecture decision records

| ADR | Title | Status |
| --- | --- | --- |
| [0001](adr/0001-monorepo.md) | npm-workspaces monorepo | accepted |
| [0002](adr/0002-supabase-backend.md) | Supabase as the backend | accepted |
| [0003](adr/0003-tenancy-rls.md) | Shared database with org_id and RLS | accepted, amended |
| [0004](adr/0004-offline-outbox.md) | Offline outbox with client UUIDs | accepted |
| [0005](adr/0005-server-side-verification.md) | Verification decided on the server | accepted, amended |
| [0006](adr/0006-connected-organizations.md) | Connected organizations through scoped relationships | accepted |
| [0007](adr/0007-membership-model.md) | Users belong to organizations through memberships | accepted |
| [0008](adr/0008-order-and-payment-state-machines.md) | Separate order and payment state machines | accepted |
| [0009](adr/0009-field-app-technology.md) | Field app technology (D1) | proposed |
| [0010](adr/0010-no-retailer-user-no-field-collection.md) | No retailer users, no field payment collection | accepted |
