# Field Sales Platform docs

Read in this order:

| # | Document | What it answers |
| --- | --- | --- |
| 1 | [PRD/Visit_Tracking_Core_Features.md](PRD/Visit_Tracking_Core_Features.md) | **Source of truth for the first version** (24 Dec 2026): salesperson visit tracking, 14 core features |
| 2 | [adr/0011-mobile-only-visit-tracking.md](adr/0011-mobile-only-visit-tracking.md) | One React Native app for owners and salespeople; web is marketing only; what was removed |
| 3 | [ARCHITECTURE.md](ARCHITECTURE.md) | How it is built: app layout, roles, visit data flow, offline and security baselines |
| 4 | [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) | Build order with done criteria |
| 5 | [OPEN_DECISIONS.md](OPEN_DECISIONS.md) | Questions not decided yet (D2–D10). D1 is closed |
| 6 | [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) | Colours, status tones, UI rules (mobile tokens in `apps/mobile/src/theme`) |
| 7 | [VERIFICATION_ENGINE.md](VERIFICATION_ENGINE.md) | How a visit is checked on the server |
| 8 | [DATABASE.md](DATABASE.md), [SCHEMA_CHANGES_NEEDED.md](SCHEMA_CHANGES_NEEDED.md) | Entity map and RLS model; gap to the target schema |
| 9 | [ROLES_PERMISSIONS.md](ROLES_PERMISSIONS.md) | Who can do what |
| 10 | [adr/](adr/) | Architecture decision records 0001–0011 |

**Later phases (kept, partly superseded for the first version):**

| Document | Note |
| --- | --- |
| [PRD/Connected_SFA_Final_App_Explanation_v2_1.md](PRD/Connected_SFA_Final_App_Explanation_v2_1.md) | Full connected-distribution SFA. Its PWA/Next.js technology section is superseded |
| [PRD/Development_Plan_Final.md](PRD/Development_Plan_Final.md) | Previous development plan. PWA and web-stack sections are superseded |
| [PRD/PRD-summary.md](PRD/PRD-summary.md) | One-page summary of the v2.1 definition |
| [CONNECTED_ORGANIZATIONS.md](CONNECTED_ORGANIZATIONS.md), [ORDERS_AND_PAYMENTS.md](ORDERS_AND_PAYMENTS.md), [KPI_DEFINITIONS.md](KPI_DEFINITIONS.md) | Later phases |
| [flow.html](flow.html) | Diagrams of the v2.1 plan (web admin + field PWA); superseded for the first version |
| [research/market-research.md](research/market-research.md) | Competitor research (written for PRD v1.2) |
| [PRD/PRD-v1.2.docx](PRD/PRD-v1.2.docx) | Superseded, kept for history |

Current target: **first version of visit tracking** on Android, built in the order in
[IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md).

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
| [0009](adr/0009-field-app-technology.md) | Field app technology (D1) | superseded by 0011 |
| [0010](adr/0010-no-retailer-user-no-field-collection.md) | No retailer users, no field payment collection | accepted |
| [0011](adr/0011-mobile-only-visit-tracking.md) | One mobile app for visit tracking; web is marketing only | accepted |
