# Connected SFA – Final Development Plan

> **Scope changed on 24 Dec 2026.** The first version is defined by
> [Visit_Tracking_Core_Features.md](Visit_Tracking_Core_Features.md) and [ADR 0011](../adr/0011-mobile-only-visit-tracking.md). Sections about the
> field PWA, the web admin and background location are superseded; the rest describes later phases.

This is the complete plan for developers, based on your product document v2.1. **Start at Part C, then build Part D phase by phase.**

- **Part A:** What we are building
- **Part B:** Users and business rules
- **Part C:** How to start (setup, database, security)
- **Part D:** Build plan (Phases → Modules → Features)
- **Part E:** Reports, testing, go-live and glossary

Items marked *(suggested)* are our proposals. They are not in the product document, so please confirm them.

## Part A – What we are building

### A1. Product definition

A **Connected Distribution and Field Sales Force Automation (SFA) platform**. Many organizations use it, and each has its own workspace and controls its own data. It helps them plan field sales, verify market visits, capture orders and measure sales performance.

It is for manufacturers, distributors, super stockists, wholesalers and their field sales teams.

- The company manages employees, customers/outlets, territories, beats and sales plans.
- The manager decides which salesperson visits which shops.
- The salesperson visits planned shops, captures visit evidence and records orders.
- The system compares planned and actual activity and highlights exceptions.
- The owner and manager measure productivity, outlet coverage, order performance and sales trends.

Philosophy: **Plan → Track → Verify → Execute → Measure → Improve**

### A2. What we are not building

- No retailer app, login, dashboard, onboarding, self-ordering portal or marketplace.
- No full ERP, full accounting, GST, manufacturing or full warehouse system.
- Salespeople do not collect retailer payments as a standard workflow.

### A3. Problems to solve

| Problem today | What the app does |
| --- | --- |
| No visibility of field work | Daily plans, attendance, GPS-supported visit evidence, activity timeline |
| Shops skipped or false reporting | Planned vs actual comparison, exceptions, manager review |
| Shop data is scattered | Organization-owned shop master with assignment and history |
| Sales areas and routes are informal | Territory, beat and tour plan structure |
| Orders on WhatsApp, calls or paper | Structured order capture with products, quantities, price rules and status |
| Productivity is unclear | Coverage, productive visits, order conversion, team dashboards |
| Partner coordination is fragmented | Permission-controlled business relationships between organizations |
| Reports are inconsistent | Standard metric definitions, audit trail, role-based dashboards |

## Part B – Users and business rules

### B1. Users

| Participant | Role and typical work |
| --- | --- |
| Manufacturer | Own workspace. Manages own sales team, channel partners, primary orders and permitted channel performance |
| C&F Agent | Optional connected participant for dispatch and logistics. No forced salesperson workflow |
| Super Stockist | Own workspace. Manages downstream distributors, sales team, customer accounts, orders |
| Distributor | Core target. Manages retailers/wholesalers, salespeople, beats, visits, orders, performance |
| Wholesaler / Sub-distributor | Own workspace. Own retailers, sales and orders. Can be owner-only or with a team |
| Owner / Admin | Configures organization, users, access, master data, business settings |
| Sales Manager / Supervisor | Assigns territories and beats, plans work, monitors team, reviews exceptions |
| Sales Executive | Attends, follows the plan, visits shops, records outcomes, captures orders |
| Accounts / Finance | Maintains and reconciles receipts, payment status and outstanding |
| Retailer / Shop | A customer record only. Not an app user |

### B2. Screens for each user

| User | Screens |
| --- | --- |
| Owner / Admin | Business dashboard, organization setup, users and roles, business network, customers, products and prices, territories and beats, orders, finance summary, reports, settings |
| Sales Manager | Team dashboard, attendance, tour plans, outlet assignment, live or last-known field status (where supported), visit review queue, orders, targets, reports |
| Sales Executive | Today’s Plan, outlet list, outlet profile, check-in/out, visit outcome, order creation, follow-ups, attendance, day summary |
| Accounts / Finance | Orders and receivables, receipt entry/import, payment allocation, reconciliation status, outstanding, audit history |

The field app is mobile-first, needs few taps and works on weak internet. Admin and manager screens are desktop-first and responsive.

### B3. Product principles

- Every company has its own workspace, users, customers, orders and permissions.
- Organizations connect only through an explicit business relationship. A connection does not give access to all data.
- Supply-chain relationships, employee reporting hierarchy and customer-to-salesperson assignment are **three separate data concepts**.
- A company can have different roles in different relationships. Do not hard-code one supply-chain tree.
- Each organization keeps its own retailer records. No shared retailer identity or workspace across suppliers.
- The app records sales activity. It is not the official accounting ledger unless an accounting integration is added later.

### B4. Core concepts

| Concept | Meaning | Example |
| --- | --- | --- |
| Organization | A business workspace | Shree Balaji Distributors |
| Employee hierarchy | Who reports to whom | Owner → Sales Manager → Sales Executive |
| Business relationship | Link between two organizations | Manufacturer supplies Distributor |
| Customer / Outlet | Shop the organization sells to | Sharma General Store |
| Territory | Sales area | MP Nagar |
| Beat | Group or route of shops | MP Nagar Route 1 |
| Tour plan | Date-wise assignment | Rahul visits 18 shops on Monday |
| Visit | Field activity at one shop | Rahul visits Sharma General Store |
| Visit outcome | What happened | Order / no order / shop closed |
| Order | Record of goods sold to a buyer | Retailer orders 12 cases |
| Collection / Receipt | Payment received by the business | Accounts records ₹5,000 UPI |

**Territory, Beat and Tour Plan must be different objects in the database.**

### B5. Organization setup flow

1. Owner signs up and creates a workspace.
2. Owner enters organization details, business type, location and basic settings.
3. Owner invites employees and gives roles and permissions.
4. Admin sets up teams, reporting managers and territories.
5. Admin imports or creates shops.
6. Admin creates beats, adds shops and assigns salespeople.
7. Admin sets up products, units, price lists and order rules.
8. Manager creates recurring or date-specific tour plans.
9. Salespeople sign in and see only their assigned work.

Setup wizard: **Organization → Team & Roles → Customers → Products & Pricing → Territories & Beats → Tour Plans → Go Live.** Partial setup is allowed, but show clearly what is still needed before a salesperson can work on a plan.

### B6. Planning flow

1. Admin creates a territory.
2. Admin creates beats inside it with selected shops.
3. Manager assigns a beat or selected shops to a salesperson.
4. Manager sets visit frequency or a date-wise plan.
5. Plan can set shop sequence, visit date and priority.
6. Salesperson sees today’s plan on mobile.
7. Manager can reassign or update with an audit trail. Changes sync to the phone.

### B7. Salesperson’s day

| Step | Salesperson | App |
| --- | --- | --- |
| 1. Start day | Marks attendance | Saves time and location; handles GPS permission and accuracy |
| 2. Review plan | Opens Today’s Plan | Shows shops, sequence, priority, pending follow-ups |
| 3. Travel | Goes to shop | Gives navigation link. No claim of continuous tracking without native capability and permission |
| 4. Check-in | Taps check-in | Saves time, coordinates, accuracy, distance from shop |
| 5. Visit | Talks to retailer | Shows shop profile and permitted history |
| 6. Outcome | Selects result, adds notes | Order received, no order, shop closed, owner unavailable, follow-up required |
| 7. Order | Adds products and quantities | Checks catalogue, units, price list, order rules; saves |
| 8. Check-out | Completes visit | Saves end time and duration; calculates verification |
| 9. Next shop | Continues | Updates progress and remaining visits |
| 10. End day | Ends attendance | Shows completed, pending, skipped and review-required items |

After an order, **never force a payment screen.** Showing a shop’s credit or outstanding to salespeople is optional and permission-controlled. Receipt entry stays with Accounts.

### B8. Visit verification rules

GPS is evidence, not proof. Use several signals, give a clear result and keep the raw evidence for audit.

| Evidence | Rule |
| --- | --- |
| Check-in location | Save latitude, longitude, accuracy, time, distance from the shop’s saved location |
| GPS accuracy | If poor, mark low confidence. Never silently mark as verified |
| Geofence | Configurable shop radius with sensible default; organization-level setting; manager override with reason |
| Visit duration | Flag very short visits. No single fixed duration for every shop type |
| Check-out | Save end time and location (if available); calculate duration |
| Offline visit | Signed or queued local event with device time; stays pending until the server receives and validates it |
| Suspicious patterns | Flag impossible travel, repeated identical coordinates, overlapping visits, unusual check-ins |
| Manager override | Approve, reject or adjust only with reason, user, time and unchangeable history |
| Result states | Verified, Needs Review, Low Confidence, Rejected. Keep raw evidence separate from the result |

Do not punish automatically on one GPS reading. Allow review for weak signal, indoor shops, battery limits and real field exceptions.

### B9. Order rules

Salespeople create retailer orders during visits. Office users with permission can create or edit orders. Retailers need no account.

1. Select the shop, or the buyer organization for a primary order.
2. Select products from the seller’s allowed catalogue.
3. Enter quantity and unit. Pack/case/unit conversion only where configured.
4. Apply the effective price list and eligible schemes and discounts.
5. Check customer restrictions, minimum order quantity and credit/order limits (if enabled).
6. Show item total, discount, tax fields (if configured), grand total. This is not a GST invoice.
7. Submit and set the correct order owner and source.
8. Follow the acceptance flow. Connected primary orders can require buyer acknowledgement. Field orders follow the distributor’s process.
9. Track fulfilment separately from payment.

| Order status | Meaning |
| --- | --- |
| Draft | Not submitted |
| Submitted | Sent to the seller |
| Accepted / Confirmed | Accepted as per the configured process |
| Processing | Being prepared |
| Partially Fulfilled | Some quantity delivered |
| Fulfilled | All quantity delivered |
| Cancelled | Cancelled, with reason and history |

An order can be Fulfilled while payment is Unpaid or Partially Paid.

### B10. Payment and outstanding

| Who | Does what |
| --- | --- |
| Sales Executive | Takes orders only. No payment or receipt entry |
| Sales Manager | Sees permitted order and payment summary. Not a cashier |
| Accounts / Finance | Records or imports receipts, allocates to invoices or orders, reconciles bank/UPI/cash, updates outstanding |
| Owner / Admin | Sees receivables, overdue and reports; sets finance access |
| System | Keeps payment status and audit history from finance entries or integrations |

- **Payment statuses:** Unpaid, Partially Paid, Paid, Overdue, Disputed / On Hold.
- **Receipt fields:** customer, amount, date, mode, reference/UTR, receiving account, allocation, created by, verified by.
- **Limit:** start with basic receipts and outstanding. No full accounting, bank reconciliation engine, GST ledger or complex credit control in the first release.

### B11. Shop (customer) rules

- Store shop name, owner/contact, address, location, category, territory, assigned salesperson.
- Each organization has its own records and history.
- Find duplicates only inside one organization, using phone, name, address and similar signals. Review them; never auto-merge.
- If a shop moves, closes or changes owner, keep history and use status and effective dates. Do not delete.

### B12. Connecting organizations

1. Organization A searches for an existing organization or creates a partner lead.
2. A’s authorized user proposes relationship type, territory/brand/product scope and relationship owner.
3. Invitation goes to Organization B.
4. B accepts, rejects or requests changes.
5. Both confirm details and sharing permissions.
6. Relationship becomes Active after required approvals.
7. Either side can suspend or end it as per policy. History and past transactions stay.

Permissions are given per purpose: partner identity/contact, product catalogue, price list, primary orders, order status, selected sales summary. Never give blanket access to customers, employees, visits or finance.

### B13. Solutions for known design gaps

| Gap | Solution |
| --- | --- |
| Same retailer across suppliers | No shared identity. Each organization owns its records |
| Poor GPS, indoor or offline visit | Save accuracy and time, configurable geofence, review states, offline queue, manager override |
| Who creates orders | Salesperson during assigned visit, plus authorized office entry. Check role, assignment, audit |
| Order lifecycle | Separate fulfilment and payment statuses; partial fulfilment and cancel with reason |
| Catalogue across organizations | Each seller owns its catalogue. Supplier shares an approved feed; receiver accepts and imports. Keep source product ID and local SKU mapping |
| Different prices and schemes | Effective-dated price lists by seller, buyer/relationship, product, unit. Save applied price and discount on the order |
| Payment collection | No field collection. Accounts records receipts |
| Offline operation | IndexedDB queue, local IDs, idempotency keys, retry with backoff, sync state, conflict handling |
| Report consistency | Exact formula, time zone, include/exclude rules and source for every number. Separate raw, verified and manager-adjusted data |
| C&F | No beats or visits. Define dispatch/warehouse flows later, only if validated |

## Part C – How to start

> **Superseded (field PWA and web stack).** On 24 Dec 2026 the product became one React Native mobile app for owners
> and salespeople, with `apps/web` as a marketing site only and no background tracking. See
> [ADR 0011](../adr/0011-mobile-only-visit-tracking.md). Kept for history and for the later phases.

### C1. Technology

| Technology | Job |
| --- | --- |
| Next.js App Router + TypeScript | Web app, role-based layouts, server pages and business logic |
| Supabase Auth | Login, sessions, identity |
| Supabase PostgreSQL | All business data |
| Row Level Security (RLS) | Organization and role access at database level. Hiding buttons is not enough |
| PostGIS | Shop and visit coordinates, distance and geofence |
| Supabase Storage | Visit photos and documents, private access |
| IndexedDB / PWA | Offline cache and queue |
| Vercel + GitHub | Hosting; preview, staging, production; source control |
| Monitoring | Errors, audit logs, database monitoring, backups, alerts |

**Security basics:** every organization record has organization_id; check membership and role on server and in RLS; secret keys never reach the browser; audit sensitive changes; check permission for file access.

**Offline basics:** a client-generated idempotency key for every queued event or order; safe retry; visible sync state; detect conflicting edits; server is the source of truth after sync.

**Important:** a PWA cannot reliably track GPS in the background. If that is a must, test a native Android app or wrapper before choosing PWA only.

### C2. First steps in order

1. Confirm the open points in C6.
2. Create the GitHub repository and separate Supabase projects for staging and production.
3. Install Node.js 20.9 or newer, Docker and Supabase CLI.
4. Run npx create-next-app@latest (TypeScript, App Router, Tailwind).
5. Run supabase init and supabase start.
6. Set up CI: lint, type check, tests, build. Connect Vercel.
7. Create migration 1: organizations, profiles, memberships, invitations, audit_logs.
8. Add RLS and test with two organizations.
9. Build sign-up, login and workspace creation.
10. Deploy to staging, then continue with Phase 1.

### C3. Folder structure *(suggested)*

src/\
app/\
(auth)/  (admin)/  (manager)/  field/  finance/  api/sync/\
features/   org, customers, catalogue, planning,\
attendance, visits, orders, reports, network, finance\
lib/        supabase, permissions, geo, money, dates\
offline/    local database, queue, sync\
proxy.ts    session refresh and route protection\
supabase/     migrations/  seed.sql  tests/

### C4. Database tables *(suggested)*

| Area | Tables |
| --- | --- |
| Organization and users | organizations, profiles, memberships, invitations, teams, audit_logs |
| Shops | customers, customer_contacts, customer_assignments, customer_status_history |
| Catalogue | products, product_units, price_lists, price_list_items, schemes, order_rules |
| Planning | territories, beats, beat_outlets, tour_plans, tour_plan_stops |
| Field | attendance, visits, visit_events, visit_reviews, attachments |
| Orders | orders, order_items, order_status_history, fulfilments |
| Network | partner_leads, relationships, relationship_permissions, product_mappings |
| Later | follow_ups, targets, receipts, receipt_allocations |

- orders has a seller organization and exactly one buyer (shop or organization).
- order_items stores price, discount, unit and product details at order time.
- visit_events is raw evidence and is never edited.
- Offline records have a client_id, unique within the organization.

### C5. RLS example

create schema if not exists private;\

create function private.has_role(org uuid, roles text\[])\
returns boolean language sql stable security definer set search_path = '' as \$\$\
select exists (select 1 from public.memberships m\
where m.organization_id = org and m.user_id = (select auth.uid())\
and m.status = 'active' and m.role = any(roles));\
\$$;\
grant usage on schema private to authenticated;\

alter table public.products enable row level security;\
create policy products_read on public.products for select to authenticated\
using (private.has_role(organization_id,\
array\['owner','admin','manager','sales','accounts']));

Shops, visits and orders also need assignment or team checks. Add separate insert and update policies.

### C6. Open points to confirm

| Point | Suggested answer |
| --- | --- |
| Product and price setup is not listed in the Phase 1 scope, but orders need it | Build in Phase 1 |
| Offline must be tested before go-live, but hardening is in Phase 3 | Basic offline in Phase 1 |
| Go-live checklist includes receipts, but finance is Phase 3 | Launch pilot without receipts; test them in Phase 3 |
| Follow-ups are on the salesperson’s screen but listed in Phase 3 | Simple pending list in Phase 1; reminders in Phase 3 |
| Targets are on the manager’s screen but listed in Phase 3 | Build in Phase 3 |
| Field order approval | Organization setting |
| Orders counted in order value | Submitted or later, not cancelled |

## Part D – Build plan

Build in the order shown. A module is complete only when its **Done when** line is true.

| Phase | Scope | Exit condition |
| --- | --- | --- |
| 0 Foundation | Architecture, data model, permission matrix, RLS, audit, workflows, UX prototype | Security and core workflows reviewed before the schema is locked |
| 1 SFA MVP | Organization, users, shops, territory/beat, tour plans, attendance, visits, verification, orders, dashboards | One distributor runs real field sales with a small team |
| 2 Connected network | Discovery, invitations, approval, product/price sharing, primary orders, partner summaries | Organizations connect without leaking private data |
| 3 Advanced operations | Offline hardening, visit signals, follow-ups, targets, reports, receipts, integrations | Pilot metrics and data reliability meet agreed targets |
| Later, only if validated | C&F dispatch, warehouse, accounting/GST, manufacturing, retailer apps or marketplace | Separate product scope |

### Phase 0 – Foundation

| Module | Features | Done when |
| --- | --- | --- |
| M0.1 Setup | Repository, environments, CI/CD, monitoring | A pull request runs checks and creates a preview |
| M0.2 Security | Auth, workspace, roles, RLS, audit logs, private storage | Organization A cannot read or change B’s data or files |
| M0.3 Design | Data model, permission matrix, workflow specs, UX prototype, GPS test on real phones | Owner and tech lead approve |

**Permission matrix** *(suggested)*: M = manage, V = view, – = none.

| Area | Owner/Admin | Manager | Salesperson | Accounts |
| --- | --- | --- | --- | --- |
| Users and settings | M | – | – | – |
| Shops | M | M (team) | V (assigned) | V |
| Products and prices | M | V | V | V |
| Beats and plans | M | M (team) | V (own) | – |
| Attendance and visits | V | V (team) | M (own) | – |
| Visit review | M | M (team) | – | – |
| Orders | M | M (team) | M (own) | V |
| Receipts | M | V summary | – | M |
| Partner relationships | M | – | – | – |

### Phase 1 – SFA MVP

#### M1.1 Organization, users and teams (needs M0.2)

| Feature | Developer tasks |
| --- | --- |
| F1.1 Workspace | Organization details, business type, location, time zone, settings |
| F1.2 Users | Invite, assign role, deactivate |
| F1.3 Teams | Reporting manager, team assignment |
| F1.4 Setup wizard | Steps as in B5, progress and missing items |

**Done when:** an owner sets up a team without developer help.

#### M1.2 Shops (needs M1.1)

| Feature | Developer tasks |
| --- | --- |
| F2.1 Shop master | Fields as in B11, coordinates, status, effective dates, history |
| F2.2 Import | CSV/Excel upload, column mapping, validation, error report |
| F2.3 Duplicates | Match by phone, name, address; review screen |
| F2.4 Assignment | Territory and salesperson assignment with history |

**Done when:** import works and salespeople see only permitted shops.

#### M1.3 Products and pricing (needs M1.1)

| Feature | Developer tasks |
| --- | --- |
| F3.1 Catalogue | Products, SKU, category, units, conversions |
| F3.2 Price lists | Effective dates; by buyer, product and unit |
| F3.3 Rules | Schemes, discounts, customer restrictions, minimum quantity, credit/order limits |
| F3.4 Price service | One server function for totals and discounts |

**Done when:** unit, date, scheme and limit tests pass.

#### M1.4 Territories, beats and tour plans (needs M1.2)

| Feature | Developer tasks |
| --- | --- |
| F4.1 Territory and beat | Create, add shops, order them |
| F4.2 Tour plan | Date-wise and recurring, visit frequency, sequence, priority |
| F4.3 Changes | Reassign or update with audit trail, sync to phone |

**Done when:** every salesperson gets the correct dated plan.

> **Superseded (F5.1 PWA shell; the field app is the React Native app).** On 24 Dec 2026 the product became one React Native mobile app for owners
> and salespeople, with `apps/web` as a marketing site only and no background tracking. See
> [ADR 0011](../adr/0011-mobile-only-visit-tracking.md). Kept for history and for the later phases.

#### M1.5 Field app, attendance and offline (needs M1.4)

| Feature | Developer tasks |
| --- | --- |
| F5.1 PWA shell | Installable, mobile-first, few taps |
| F5.2 Attendance | Start and end day, location, permission and accuracy states |
| F5.3 Today’s Plan | Shop list, profile, permitted history, navigation, progress, pending follow-ups |
| F5.4 Offline | Cache plan, shops, products, prices; queue with idempotency key; retry; Pending/Synced/Failed; conflicts |
| F5.5 Day summary | Completed, pending, skipped, review-required |

**Done when:** plan, visits and orders survive network loss and app restart, with no duplicates.

#### M1.6 Visits and verification (needs M1.5)

| Feature | Developer tasks |
| --- | --- |
| F6.1 Check-in/out | Time, location, accuracy, distance, duration |
| F6.2 Outcome | Results in B7, notes, follow-up date, optional photo |
| F6.3 Verification | Server applies B8; saves result and reasons |

Starting values *(suggested, configurable)*: radius 100 m, poor accuracy above 50 m, short visit under 3 minutes.

**Done when:** every rule in B8 has a passing test.

#### M1.7 Orders (needs M1.3 and M1.6)

| Feature | Developer tasks |
| --- | --- |
| F7.1 Capture | From visit or office entry; product, quantity, unit |
| F7.2 Validate | Price, schemes, rules on server; save price snapshot |
| F7.3 Lifecycle | Statuses in B9, partial fulfilment, cancel with reason |
| F7.4 Audit | Order owner, source, status history |

**Done when:** repeated submit creates one order, and new prices do not change old orders.

#### M1.8 Review and dashboards (needs M1.6 and M1.7)

| Feature | Developer tasks |
| --- | --- |
| F8.1 Review queue | Evidence, approve/reject/adjust, reason, history |
| F8.2 Team view | Attendance, progress, last-known status |
| F8.3 Dashboards | Owner, manager, salesperson; formulas in Part E |
| F8.4 Filters | Date, organization, team, manager, salesperson, territory, beat; drill-down |

**Done when:** numbers match the underlying visits and orders.

### Phase 2 – Connected network (needs a successful Phase 1 pilot)

| Module | Features | Done when |
| --- | --- | --- |
| M2.1 Discovery | Search organizations, partner leads | Only allowed public details show |
| M2.2 Relationships | Type, scope, owner; invite, accept, reject, change, suspend, end | All steps in B12 are audited |
| M2.3 Sharing | Purpose permissions; product and price feed; accept/import; SKU mapping | Removed permission removes access |
| M2.4 Primary orders | Order from upstream seller, buyer acknowledgement, status, partial fulfilment | Third parties see nothing |
| M2.5 Partner summaries | Selected sales summary, permitted channel performance | Only approved figures show |
| M2.6 C&F participation | Assigned dispatch coordination only | No beat or visit screens for C&F |

### Phase 3 – Advanced operations

| Module | Features | Done when |
| --- | --- | --- |
| M3.1 Offline hardening | Conflict handling, recovery, diagnostics | Repeated network tests pass |
| M3.2 Visit signals | Impossible travel, repeated coordinates, overlaps, patterns | Flags go to review, not auto-rejection |
| M3.3 Follow-ups | Lists, reminders, closing | Each has owner and date |
| M3.4 Targets | Targets by salesperson and team, achievement | Matches report formulas |
| M3.5 Receipts and outstanding | Entry/import, allocation, payment statuses, manual reconciliation, overdue, disputes, audit | Matches sample records |
| M3.6 Advanced reports | More filters, export | Exports follow permissions |
| M3.7 Integrations | Accounting/ERP or payment data import and export | Retries make no duplicates |

## Part E – Reports, testing and go-live

### E1. Report definitions

| Metric | Definition |
| --- | --- |
| Planned outlets | Distinct shops in the employee’s approved plan for the period |
| Visited outlets | Distinct planned shops with a visit record |
| Verified visits | Visits with status Verified. Show Low Confidence and Needs Review separately |
| Visit coverage % | Visited planned shops ÷ planned shops × 100. Say if unverified visits are included |
| Productive visits | Visits with a configured productive result, such as an order or sales opportunity |
| Order conversion % | Visits with an order ÷ eligible completed visits × 100. State if repeat orders count |
| Order value | Sum of submitted/accepted orders as per report definition; no drafts or cancelled unless shown |
| Average order value | Included order value ÷ included orders |
| Plan adherence | Completed planned activities ÷ planned activities, with approved reassignment/cancellation rules |
| Receivables / Outstanding | Unpaid amount from finance records. Never guess it from visits |

Every report needs a fixed time zone, include/exclude rules and drill-down. Show planned vs actual, and raw, verified and manager-adjusted data separately.

### E2. Developer testing and definition of done

- Database tests for RLS with every role and a second organization.
- Unit tests for pricing, units, verification, statuses and reports.
- End-to-end test: setup → plan → visit → order → review.
- Field test for weak GPS, no network, app restart and low-cost phones.
- A feature is done only with permissions, tests, error states, audit and code review.

### E3. Go-live checklist

- ☐ Tenant isolation and RLS tested with users from different organizations
- ☐ Permission matrix tested for every critical action
- ☐ GPS accuracy, geofence and manager review tested in the field
- ☐ Offline plan, visit and order sync tested with network loss and app restart
- ☐ Order totals, units, price snapshots, cancellation and partial fulfilment tested
- ☐ Accounts-only receipt entry and outstanding matched with sample records (with M3.5)
- ☐ Audit logs, backups, restore process, monitoring and error alerts on
- ☐ Training for owner, manager, salesperson and accounts user
- ☐ Support process and rollback plan written

### E4. Glossary

| Term | Meaning |
| --- | --- |
| SFA | Sales Force Automation: software to plan, track and run sales work |
| Outlet | Retail shop or customer location |
| Beat | Group or route of shops |
| Tour Plan | Date-wise visit assignment |
| Check-in / Check-out | Start and end of a visit |
| Geofence | Distance boundary around a shop, used as one signal |
| RLS | Database rule that controls which rows a user can see |
| Primary order | Order between organizations, such as distributor to manufacturer |
| Secondary order | Distributor’s sale to a retailer |
| Idempotency key | Unique ID that stops duplicates when sync retries |
