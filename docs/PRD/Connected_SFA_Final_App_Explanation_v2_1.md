**CONNECTED DISTRIBUTION**\

> **Scope changed on 24 Dec 2026.** The first version is defined by
> [Visit_Tracking_Core_Features.md](Visit_Tracking_Core_Features.md) and [ADR 0011](../adr/0011-mobile-only-visit-tracking.md). Sections about the
> field PWA, the web admin and background location are superseded; the rest describes later phases.
**& FIELD SALES FORCE AUTOMATION**

Final App Explanation & Operating Model

*Product direction, business problems, user roles, end-to-end workflows,*\
*operating rules and recommended industry-standard decisions*

|  |
| --- |
| **Core product definition:**  A connected, multi-organization SFA platform that helps distribution businesses plan and manage field sales, verify market visits, capture orders, and measure sales execution. Each organization operates its own workspace and controls its own data. |

**IMPORTANT PRODUCT CLARIFICATION**

Retailers are NOT app users. Salespeople primarily capture orders; they do NOT collect retailer payments as a standard field workflow.

# Document purpose

This document explains what the product is, whose problems it solves, how every participant operates, and what the application should do. It incorporates the latest product clarifications and recommends standard operating rules for unresolved design areas.

# 1. What exactly are we building?

Hum ek Connected Distribution & Field Sales Force Automation (SFA) Platform bana rahe hain. Ye manufacturers, distributors, super stockists, wholesalers aur unki field-sales teams ko apna distribution network aur sales execution manage karne mein help karega.

- Company apne employees, customers/outlets, territories, beats aur sales plans manage karegi.
- Manager plan karega ki kaunsa salesperson kis area mein kin shops ko visit kare.
- Salesperson mobile app se planned shops visit karega, visit evidence capture karega aur retailer ka order record karega.
- System planned vs actual field activity compare karega aur exceptions highlight karega.
- Owner/manager team productivity, outlet coverage, order performance aur sales trends measure kar sakega.

|  |
| --- |
| **Not an ecommerce marketplace:**  Retailer app par register/login karke suppliers compare ya order place nahi karega. Retailer is a customer/outlet record managed by the supplier organization. |

|  |
| --- |
| **Not a full ERP:**  Product ka core focus SFA, field execution, channel relationships and sales order capture hai. Full accounting, GST, manufacturing aur complete warehouse management core scope nahi hain. |

# 2. Problems we are solving

| **Business problem today** | **What the app solves** |
| --- | --- |
| Salesperson field mein kya kar raha hai, visibility nahi | Daily plans, attendance, GPS-supported visit evidence and activity timeline. |
| Planned shops skip ho jaati hain ya false reporting hoti hai | Planned vs actual visit reconciliation, exceptions and manager review. |
| Customer/shop data scattered hai | Organization-owned customer/outlet master with assignment and history. |
| Sales areas aur routes informal hain | Territory, beat and tour-plan structure. |
| Orders WhatsApp, calls ya paper par scattered hain | Structured order capture with products, quantities, price rules and status. |
| Manager ko employee productivity samajh nahi aati | Coverage, productive visits, order conversion and team dashboards. |
| Channel partners ke saath coordination fragmented hai | Permission-controlled organization-to-organization business relationships. |
| Reports inconsistent hain | Standard metric definitions, audit trail and role-based dashboards. |

# 3. Who uses the application?

| **Participant** | **Role in the product** | **Typical work** |
| --- | --- | --- |
| Manufacturer | Independent organization workspace | Manage own sales team, channel partners, primary orders and permitted channel performance. |
| C&F Agent | Optional connected organization / operations participant | Assigned dispatch or logistics coordination. Do not force a conventional salesperson workflow on C&F. |
| Super Stockist | Independent organization workspace | Manage downstream distributors, own sales team, customer accounts and orders. |
| Distributor | Core target organization | Manage retailers/wholesalers, salespeople, beats, visits, orders and sales performance. |
| Wholesaler / Sub-distributor | Independent organization workspace | Manage own retailer customers, sales activity and orders; owner-only or team-based usage. |
| Owner / Admin | Organization administrator | Configure organization, users, access, master data and business settings. |
| Sales Manager / Supervisor | Internal manager | Assign territory/beats, plan field activity, monitor team and review exceptions. |
| Sales Executive | Field user | Attend, follow assigned plan, visit outlets, record visit outcome and capture orders. |
| Accounts / Finance user | Office-side user | Maintain/reconcile receipts, payment status and outstanding records as authorized. |
| Retailer / Shop | Customer/outlet only | No login, no dashboard, no app workflow and no retailer-side onboarding. |

# 4. Product principles and boundaries

- Every company has its own independent workspace, users, customer records, orders and permissions.
- An organization can connect to another organization through an explicit business relationship. Connection does not mean automatic access to all data.
- Supply-chain relationships, employee reporting hierarchy and customer-to-salesperson assignments are separate data concepts.
- A company may have different roles in different business relationships. Do not hard-code one universal supply-chain tree.
- Retailer/customer records are maintained separately by each organization. Cross-supplier retailer identity matching or shared retailer workspace is not a product requirement.
- Field salesperson's standard job is visit execution and order capture—not payment collection.
- The app records operational sales activity; it is not the authoritative accounting ledger unless a later accounting integration is introduced.

# 5. Organization setup workflow

1. Owner signs up and creates an organization workspace.
2. Owner enters organization details, business type, location and basic settings.
3. Owner invites employees and assigns roles/permissions.
4. Admin configures teams, reporting managers and sales territories.
5. Admin imports or creates customer/outlet records.
6. Admin creates beats and assigns outlets to beats and responsible salespeople.
7. Admin configures products, units, price lists and applicable order rules.
8. Manager creates recurring or date-specific tour plans.
9. Salespeople sign in to the field app and see only the work assigned to them.

Recommended setup wizard: Organization → Team & Roles → Customers → Products & Pricing → Territories & Beats → Tour Plans → Go Live. Allow partial setup but clearly show what is required before a salesperson can execute a plan.

# 6. Core concepts in simple language

| **Concept** | **Meaning** | **Example** |
| --- | --- | --- |
| Organization | A company/business workspace | Shree Balaji Distributors |
| Employee hierarchy | Who reports to whom internally | Owner → Sales Manager → Sales Executive |
| Business relationship | Commercial/operational connection between two organizations | Manufacturer supplies Distributor |
| Customer / Outlet | A shop/business that the organization sells to | Sharma General Store |
| Territory | Geographical sales area | MP Nagar |
| Beat | A defined group/route of outlets to cover | MP Nagar Route 1 |
| Tour plan | Date-wise plan assigning beats/outlets to an employee | Rahul visits 18 outlets on Monday |
| Visit | A field activity at one outlet | Rahul visits Sharma General Store |
| Visit outcome | What happened at the outlet | Order received / no order / shop closed |
| Order | A request/record for goods sold to a buyer | Retailer orders 12 cases |
| Collection/receipt | Payment received by the business | Accounts records ₹5,000 UPI receipt |

# 7. Territory, beat and tour planning workflow

10. Admin creates a territory, for example MP Nagar.
11. Admin creates one or more beats inside the territory, each containing selected customer outlets.
12. Manager assigns a beat or selected outlets to a salesperson.
13. Manager sets visit frequency or creates a date-wise tour plan.
14. Plan can specify outlet sequence, expected visit date and priority.
15. Salesperson sees today's assigned plan on the mobile interface.
16. Manager can reassign or update a plan with an audit trail; changes should sync to the field device.

|  |
| --- |
| **Important distinction:**  Territory is an area; Beat is a defined outlet route/group; Tour Plan is the actual dated assignment. They must not be represented as the same object in the database. |

# 8. Salesperson's exact daily workflow

| **Step** | **Salesperson action** | **App behaviour** |
| --- | --- | --- |
| 1. Start day | Open app and mark attendance | Record time and available location evidence; handle GPS permission/accuracy state. |
| 2. Review plan | Open Today's Plan | Show assigned outlets, sequence, priority and pending follow-ups. |
| 3. Travel | Go to the outlet | Provide navigation link; do not claim continuous GPS tracking unless the app has the required native capability and permission. |
| 4. Check-in | Tap Check-in at outlet | Capture timestamp, coordinates, accuracy and distance from saved outlet location. |
| 5. Execute visit | Talk to retailer and check business need | Show outlet profile and relevant permitted history; retailer does not interact with the app. |
| 6. Record outcome | Choose outcome and add notes | Examples: order received, no order, shop closed, owner unavailable, follow-up required. |
| 7. Capture order | Add products and quantities if order is received | Validate product availability in catalogue, units, price list and order rules; save order. |
| 8. Check-out | Complete the visit | Capture end time and visit duration; calculate verification result from evidence. |
| 9. Next outlet | Continue to next planned outlet | Update plan progress and show remaining visits. |
| 10. End day | Mark attendance end / review summary | Show completed, pending, skipped and review-required activities. |

|  |
| --- |
| **Payment clarification:**  Salesperson does not ask for or collect retailer payment as a standard workflow. Do not force a collection screen after order creation. If the business later wants salespeople to view an outlet's credit/outstanding information, make it optional and permission-controlled; payment receipt entry remains an office/accounts workflow. |

# 9. Visit verification: recommended standard

GPS is evidence, not absolute proof. The system should calculate a transparent visit confidence/verification result using multiple signals and retain the raw evidence for audit.

| **Evidence / rule** | **Recommended handling** |
| --- | --- |
| Check-in location | Capture latitude/longitude, GPS accuracy, timestamp and distance from outlet's saved coordinates. |
| GPS accuracy | If accuracy is poor, mark evidence low-confidence; do not silently treat it as a verified visit. |
| Geofence distance | Use configurable outlet radius with sensible defaults; allow organization-level configuration and manager override with reason. |
| Visit duration | Flag unusually short visits for review; do not use one rigid duration for every outlet type. |
| Check-out | Capture end timestamp/location when available and calculate duration. |
| Offline visit | Store signed/queued local event with device timestamp and sync later; mark pending verification until server receives and validates it. |
| Suspicious patterns | Flag impossible travel, repeated identical coordinates, overlapping visits or unusual check-in patterns for review. |
| Manager override | Allow approve/reject/adjust only with reason, actor, timestamp and immutable audit history. |
| Result states | Verified, Needs Review, Low Confidence, Rejected. Keep raw evidence separate from final status. |

Recommended principle: avoid punitive automation based on one GPS reading. Provide a review path for poor signal, indoor outlets, battery restrictions and legitimate field exceptions.

# 10. Order management workflow

Orders are captured by authorized users. A salesperson can create a retailer order during a visit; an office user can also create or edit an order where permission allows. Retailer does not need an account.

17. Select the customer/outlet (or buyer organization for a primary order).
18. Select products from the seller organization's authorized catalogue.
19. Enter quantity and unit; support pack/case/unit conversions only where configured.
20. Apply the effective price list and eligible scheme/discount rules.
21. Validate customer-specific restrictions, minimum order quantity and credit/order limits if enabled.
22. Show item total, discount, tax fields if configured, and grand total. Do not imply this is a GST invoice unless invoicing is implemented separately.
23. Submit the order and assign the correct order owner/source.
24. Follow configured acceptance/approval workflow. For connected primary orders, buyer acknowledgement can be required; for field-captured secondary orders, distributor's configured process applies.
25. Track fulfilment status separately from payment status.

| **Order lifecycle** | **Meaning** |
| --- | --- |
| Draft | Being prepared; not submitted. |
| Submitted | Order has been sent into the seller's workflow. |
| Accepted / Confirmed | Seller/buyer has accepted it according to configured process. |
| Processing | Order is being prepared for fulfilment. |
| Partially Fulfilled | Some quantity delivered/fulfilled. |
| Fulfilled | All ordered quantity fulfilled. |
| Cancelled | Order cancelled with reason and audit history. |

|  |
| --- |
| **Do not mix statuses:**  Order/fulfilment status and payment status are independent. Example: an order can be Fulfilled while payment is Unpaid or Partially Paid. |

# 11. Payment and outstanding workflow — corrected

Salespeople primarily take orders. Retailers generally do not hand payments to field salespeople in the operating model confirmed for this product. Therefore, payment collection is not a mandatory field-sales feature.

| **Who** | **What they do** |
| --- | --- |
| Sales Executive | Captures order. Does not collect payment or enter a receipt in the standard workflow. |
| Sales Manager | Can view permitted order/payment summary for business follow-up; does not act as cashier by default. |
| Accounts / Finance | Records or imports actual receipts, allocates them to customer invoices/orders as applicable, reconciles bank/UPI/cash records and updates outstanding. |
| Owner / Admin | Views receivables, overdue balances and business-level reports; configures finance access. |
| System | Maintains payment status and audit history based on authorized finance entries/integrations. |

Recommended payment statuses: Unpaid, Partially Paid, Paid, Overdue, Disputed/On Hold (where needed). Payment receipt records should include customer, amount, date, mode, reference/UTR, receiving account, allocation and created/verified by.

|  |
| --- |
| **Scope boundary:**  Start with basic receipt recording and outstanding visibility for authorized office users. Do not build full accounting, bank reconciliation engine, GST ledger or complex credit control into the first SFA release. |

# 12. Customer / retailer management — no retailer app

Customer is an internal business record owned by the organization. The retailer does not create an account and does not operate any app screen.

- Organization creates/imports the outlet record and stores shop name, owner/contact, address, location, category, territory and assigned salesperson.
- Each organization maintains its own customer records and customer history.
- Do not create a cross-supplier retailer portal, shared retailer login or universal retailer workspace.
- Duplicate detection should operate within the same organization using phone, name, address and other matching signals. A possible duplicate should be reviewed, not auto-merged.
- If an outlet moves, closes or changes ownership, preserve history and use status/effective dates rather than deleting records.

# 13. Connected organization workflow

Connected organizations are businesses using the platform independently. A business relationship links the organizations for a defined commercial purpose; it does not merge their workspaces.

26. Organization A searches an existing platform organization or creates a partner lead.
27. A's authorized user reviews the lead and proposes relationship type, territory/brand/product scope and relationship owner.
28. Invitation is sent to Organization B.
29. B's authorized user accepts, rejects or requests changes.
30. Both sides confirm relationship details and the information-sharing permissions.
31. Relationship becomes Active after required approvals.
32. Either organization can suspend or end the relationship according to policy; retain audit history and historical transaction records.

Recommended permissions are purpose-specific: partner identity/contact, product catalogue, price list, primary orders, order status, selected sales summary. Never grant blanket access to all customer, employee, visit or financial data.

# 14. Recommended solutions for previously identified gaps

| **Design gap** | **Recommended industry-standard solution** |
| --- | --- |
| Customer identity across suppliers | No cross-organization retailer identity system in current scope. Each organization owns its customer master. Deduplicate only inside that organization. This matches the clarified product boundary. |
| Poor GPS / indoor outlet / offline visit | Capture accuracy and timestamp; use configurable geofence; allow Low Confidence/Needs Review; support offline queue and reasoned manager override. GPS is evidence, not a guarantee. |
| Who can create orders? | Support salesperson order capture during assigned visit plus authorized office order entry. Enforce role, customer assignment and audit rules. |
| Order lifecycle ambiguity | Use separate order fulfilment and payment state machines. Support partial fulfilment and cancellation with reasons, even if UI starts simple. |
| Product catalogue across organizations | Each seller owns its catalogue. Connected supplier can share an approved product feed or mapping; receiving organization explicitly accepts/imports it. Preserve source product ID and local SKU mapping. |
| Different prices / schemes | Use effective-dated price lists scoped by seller, buyer/relationship, product and unit. Store the applied price/discount snapshot on the order so later price changes do not rewrite historical orders. |
| Payment collection mismatch | No field-sales collection workflow by default. Accounts/Finance records receipts and allocations. Salesperson order capture remains separate from payment operations. |
| Offline operation | Use IndexedDB queue, local IDs/idempotency keys, retry with backoff, sync state and conflict handling. Never silently lose a visit/order; show pending sync and failure states. |
| Reporting consistency | Define every KPI with an exact formula, time zone, inclusion/exclusion rules and source event. Show planned vs actual and distinguish raw, verified and manager-adjusted data. |
| C&F workflow | Do not force C&F into field-sales beats/visits. Treat C&F as a connected operations participant; define dispatch/warehouse workflows separately if validated for a later phase. |

# 15. Reporting: what management should measure

| **Metric** | **Recommended definition** |
| --- | --- |
| Planned outlets | Distinct outlets assigned in the employee's approved tour plan for the selected period. |
| Visited outlets | Distinct planned outlets with a recorded visit event in the period. |
| Verified visits | Visits whose verification status is Verified; show Low Confidence and Needs Review separately. |
| Visit coverage % | Visited planned outlets ÷ planned outlets × 100. Clearly label whether the numerator includes unverified visits. |
| Productive visits | Visits with a configured productive outcome, such as order received or a defined sales opportunity outcome. |
| Order conversion % | Visits with an order ÷ eligible completed visits × 100. State whether repeat orders count. |
| Order value | Sum of submitted/accepted order values according to selected report definition; exclude drafts and cancelled orders unless explicitly shown. |
| Average order value | Included order value ÷ included orders. |
| Plan adherence | Completed planned activities ÷ planned activities, with approved reassignment/cancellation rules. |
| Receivables/outstanding | Finance-maintained unpaid amount from the applicable order/invoice source; do not infer it solely from field visit records. |

All dashboards should support date range, organization, team, manager, salesperson, territory and beat filters where relevant. Metrics should drill down to the underlying visits/orders so users can explain the number.

# 16. User interface: what each user sees

| **User** | **Primary screens** |
| --- | --- |
| Owner / Admin | Business dashboard, organization setup, users & roles, business network, customers, products/prices, territories/beats, orders, finance summary, reports, settings. |
| Sales Manager | Team dashboard, attendance, tour plans, outlet assignments, live/last-known field status where supported, visit review queue, orders, targets and reports. |
| Sales Executive | Today's Plan, outlet list, outlet profile, check-in/out, visit outcome, order creation, follow-ups, attendance and personal day summary. |
| Accounts / Finance | Orders/receivables view, receipt entry/import, payment allocation, reconciliation status, outstanding and audit history. |

Mobile-first field UI should minimize taps and remain usable with weak internet. Admin/manager workspace can be desktop-first and responsive.

> **Superseded (Next.js web app and IndexedDB/PWA field app).** On 24 Dec 2026 the product became one React Native mobile app for owners
> and salespeople, with `apps/web` as a marketing site only and no background tracking. See
> [ADR 0011](../adr/0011-mobile-only-visit-tracking.md). Kept for history and for the later phases.

# 17. Technical operating model (Next.js + Supabase)

| **Technology** | **Responsibility** |
| --- | --- |
| Next.js App Router + TypeScript | Web application, role-aware layouts, server-rendered pages and server-side business operations. |
| Supabase Auth | Authentication, sessions and account identity. |
| Supabase PostgreSQL | Transactional data: organizations, memberships, customers, employees, plans, visits, products, orders and receipts. |
| Row Level Security (RLS) | Enforce organization and role access at the database boundary; never rely only on hiding UI controls. |
| PostGIS | Store/query outlet and visit coordinates and calculate distance/geofence evidence. |
| Supabase Storage | Visit attachments/photos and permitted business documents with private access policies. |
| IndexedDB / PWA | Offline cache and queued field events; sync safely when connectivity returns. |
| Vercel + GitHub | Hosting, preview/staging/production deployments and source control. |
| Monitoring | Error reporting, audit logs, database monitoring, backups and alerting. |

Security baseline: every organization-owned record carries organization_id; membership and role checks are enforced server-side and in RLS; service-role secrets never reach the browser; sensitive mutations are audited; file access is permission-checked.

Offline baseline: create a client-generated idempotency key for each queued event/order; retry safely; make sync state visible; detect conflicting edits; keep server as source of truth after sync. A PWA has browser/background-GPS limitations. If dependable background location tracking is a hard requirement, validate a native Android app or native wrapper before committing to PWA-only.

# 18. Recommended MVP and rollout

| **Phase** | **Build scope** | **Exit condition** |
| --- | --- | --- |
| Phase 0 — Foundation | Architecture, data model, roles/permissions matrix, RLS, audit strategy, workflow specs and UX prototype. | Security and core workflows reviewed before production schema is locked. |
| Phase 1 — SFA MVP | Organization setup, users/roles, customer master, territory/beat, tour plans, attendance, visit check-in/out, outcomes, verification review, basic order capture and dashboards. | One distributor can run real field sales with a small team end-to-end. |
| Phase 2 — Connected network | Organization discovery/invitations, relationship approval, controlled product/price sharing, primary order workflow and permitted partner summaries. | Two or more organizations can connect without leaking private data. |
| Phase 3 — Advanced operations | Offline hardening, advanced visit signals, follow-ups, targets, advanced reports, finance-side receipts/outstanding and integrations. | Pilot metrics and data reliability meet agreed thresholds. |
| Later / separately validated | C&F dispatch operations, full warehouse, accounting/GST, manufacturing, retailer-facing apps or marketplace. | Only build if validated as a separate product scope. |

# 19. Go-live checklist

- Tenant isolation and RLS tested with users from different organizations.
- Role/permission matrix tested for every critical action.
- Visit GPS accuracy, geofence and manager review tested in real field conditions.
- Offline plan, visit and order sync tested with network loss and app restart.
- Order totals, units, price snapshots, cancellation and partial fulfilment tested.
- Accounts-only receipt entry and outstanding calculations reconciled against sample records.
- Audit logs, backups, restore procedure, monitoring and error alerts enabled.
- Pilot training completed for owner, manager, salesperson and accounts user.
- Support process and rollback plan documented before production launch.

# 20. Final product definition and non-negotiable decisions

|  |
| --- |
| **We are building:**  A multi-tenant, connected SFA platform for distribution organizations to manage their internal teams, customers/outlets, field plans, visits, order capture and sales performance. |

|  |
| --- |
| **We are not building:**  A retailer app, retailer marketplace, retailer self-ordering portal, full ERP, full accounting system or full warehouse management system. |

|  |
| --- |
| **Field sales rule:**  Salesperson visits outlets and captures orders. Retailer payment collection is not part of the standard salesperson workflow. |

|  |
| --- |
| **Data ownership rule:**  Each organization owns its workspace and customer records. Cross-organization sharing is explicit, scoped and permission-controlled. |

|  |
| --- |
| **Execution philosophy:**  Plan → Track → Verify → Execute → Measure → Improve. |

# Glossary

| **Term** | **Simple meaning** |
| --- | --- |
| SFA | Sales Force Automation — sales team planning, tracking and execution software. |
| Outlet | Retail shop/customer location. |
| Beat | Defined group/route of outlets. |
| Tour Plan | Date-wise visit assignment for a salesperson. |
| Check-in / Check-out | Start/end of a recorded field visit. |
| Geofence | Configured distance boundary around an outlet used as one visit evidence signal. |
| RLS | Database-level Row Level Security controlling which records a user can access. |
| Primary order | Order between upstream and downstream organizations, e.g. manufacturer to distributor. |
| Secondary order | Distributor's sale/order to retailer. |
| Idempotency key | Unique request identifier that prevents duplicate orders/events when offline sync retries. |
