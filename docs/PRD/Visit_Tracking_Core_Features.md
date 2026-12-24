# Salesperson Visit Tracking – Core Features (Vyapar + Unolo reference)

> **Superseded on 24 Dec 2026** by [Product_Explanation_Phase1.md](Product_Explanation_Phase1.md) (two apps,
> background tracking during duty hours, territories and beats, check-out photo, shop approval) and
> [ADR 0012](../adr/0012-two-apps-and-background-tracking.md). Kept for history.

> Converted from the .docx of 24 Dec 2026. **Source of truth from that date**: it overrides older
> plan documents where they conflict. Later decisions in
> [ADR 0011](../adr/0011-mobile-only-visit-tracking.md) take precedence over this document: Sprint 1
> login is email + password (phone OTP later, see D10), and `apps/web` becomes a marketing website
> rather than parked code.

Dec 24, 2026

## Summary

The new scope is one mobile app that answers one question: did the salesperson really visit the shops assigned to them today? Vyapar Salesman Tracking is the main reference, with Unolo’s “check in only at the client’s location” rule added on top.

Scope: the owner or manager assigns shops to a salesperson; the salesperson starts the day, visits each shop, checks in and checks out manually, and records what happened; the owner sees planned vs visited vs missed. No live tracking, orders, invoices or payments in this version.

Core features (14):

| # | Feature | Who uses it |
|---|---|---|
| 1 | Login with role (owner/manager, salesperson) | Both |
| 2 | Add, edit and deactivate salespeople | Owner |
| 3 | Shop list with location (add, import, capture on site) | Owner |
| 4 | Assign shops to a salesperson as a daily visit plan | Owner |
| 5 | Start day and end day with location (attendance) | Salesperson |
| 6 | Today’s visits list | Salesperson |
| 7 | Check-in allowed only near the shop | Salesperson |
| 8 | Geo-tagged live photo at check-in | Salesperson |
| 9 | Check-out with outcome and notes | Salesperson |
| 10 | Visit duration calculated automatically | System |
| 11 | Works offline, syncs later | Salesperson |
| 12 | Visit dashboard: planned, visited, missed, per salesperson and date | Owner |
| 13 | Visit detail with proof (time, location, distance, photo, notes) | Owner |
| 14 | Daily summary report with Excel/PDF export | Owner |

## Vyapar Salesman Tracking

Vyapar builds salesman tracking into its billing app: an Android app for salespeople and a Windows/web admin dashboard for the owner. Its visit flow is closest to our scope. Features listed on its salesman tracking page:

| Area | Feature | What it does |
|---|---|---|
| Visits | Customer Visit Check-In & Check-Out | Geo-tagged check-in and check-out, one tap |
| Visits | Proof of Visit | Logs date, time, latitude/longitude and outcome for each visit |
| Visits | Visit Notes & Feedback | After check-out: feedback, reason for no order, follow-up instructions |
| Visits | Visit Summary | Customers visited, check-in/out times, time spent, and customers “scheduled but missed” |
| Visits | Customer Interaction Logs | Order placed, follow-up needed, or customer unavailable |
| Planning | Beats and visit assignment | Managers pre-assign visits, create daily beat plans, track completion |
| Location | Live Location Tracking | Team on a map, refreshed every 5 seconds (Android 7.0+) |
| Location | Route History | Daily route, transit time and timestamps, kept 30 days |
| Dashboard | Salesman Activity Dashboard | Per salesman: where they went, who they visited, outcomes, orders |
| Dashboard | Filters and Quick Analysis | By salesman, date, region, customer; top, under-performing and inactive salesmen |
| Reports | Daily Visit Summary, Exportable Reports | Auto daily report, export to PDF or Excel |
| Access | Role-Based Permissions | Salesmen see only check-in, customer list and visit tasks, not prices or others’ performance |
| Access | Admin Panel Control, Secure Data Handling | Add, change or revoke access; disable a lost device or a departed employee |
| Offline | Low-Connectivity Support | Check-ins, visits and notes work offline and sync later |
| Sales | Orders, Invoices, Payment & Collection Tracking | Field orders, invoices, collections and outstanding |

Setup in Vyapar: turn on sync, add a salesman with name and phone/email and the role “Field Salesman”, and the salesman logs in to the app with the same details.

The page does not mention attendance, photo capture or check-in restricted to the shop’s location.

## Unolo

Unolo is a dedicated field force app (Android, iOS and admin dashboard) from Smartsense Technologies. Its strongest idea for us: a salesperson can start a client task only when physically at the client’s location.

| Area | Feature | What it does |
|---|---|---|
| Visits | Geo-verified client visits | Visit proof with geo-tagged photos |
| Visits | Task only at client location | Admins plan the day; the app lets the task start only at the client location |
| Visits | Task status dashboard | Delayed, not started, in progress, completed |
| Planning | Beat routes and PJPs | Assign and monitor beat routes and permanent journey plans; optimized beat plans |
| Attendance | Location-based attendance | Punch in/out restricted to set locations, geofenced |
| Attendance | Shifts, leave, attendance reports | Working hours, late clock-ins, half-days, leave requests |
| Location | GPS tracking, geofence alerts | Live tracking, notifications on entering or leaving a geofence, daily timeline |
| Data | Custom forms, geo-tagged photos | Forms and photos per task |
| Sales | Orders, targets, collections | Book orders, targets on orders, clients, tasks, forms and photos; collections |
| Expenses | Expenses, Odometer | Expense validation and conveyance claims |
| Other | Integrations, reports | CRM, HRMS and payroll sync; downloadable reports |

Sources: Software Advice, TrustRadius, Unolo Admin on the App Store, Capterra.

## Feature comparison

14 features are Core for the first version; everything that needs background GPS, sales or finance waits. “Not stated” means the product’s pages do not mention it.

| # | Feature | Vyapar | Unolo | Our app |
|---|---|---|---|---|
| 1 | Login with roles | Yes | Yes | Core |
| 2 | Add, deactivate, remotely disable salespeople | Yes | Yes | Core |
| 3 | Shop list with location | Yes | Yes | Core |
| 4 | Assign shops / daily beat plan | Yes | Yes (beats, PJP) | Core |
| 5 | Start/end day attendance with location | Not stated | Yes, geofenced | Core |
| 6 | Today’s visits list | Yes | Yes | Core |
| 7 | Check-in only near the shop | Not stated | Yes | Core |
| 8 | Geo-tagged photo at visit | Not stated | Yes | Core |
| 9 | Check-in/out with time and GPS | Yes | Yes | Core |
| 10 | Outcome and notes at check-out | Yes | Yes (forms) | Core |
| 11 | Visit duration | Yes | Yes | Core |
| 12 | Planned vs visited vs missed | Yes | Yes (task status) | Core |
| 13 | Works offline, syncs later | Yes | Not stated | Core |
| 14 | Daily summary with export | Yes | Yes | Core |
| 15 | Live location on a map | Yes, every 5 s | Yes | Later |
| 16 | Route history | Yes, 30 days | Yes, timeline | Later |
| 17 | Geofence enter/exit alerts | Not stated | Yes | Later |
| 18 | Performance analytics | Yes | Yes | Later |
| 19 | Custom forms | Not stated | Yes | Later |
| 20 | Leave and shifts | Not stated | Yes | Later |
| 21 | Order taking | Yes | Yes | Later |
| 22 | Targets | Not stated | Yes | Later |
| 23 | Invoices | Yes | Not stated | Skip |
| 24 | Payments and collections | Yes | Yes | Skip |
| 25 | Expenses, odometer | Not stated | Yes | Skip |
| 26 | CRM, HRMS, payroll integrations | Not stated | Yes | Skip |

## Core feature spec

One mobile app with two roles. The role decides which screens appear after login.

### Owner / manager

1. Login. Phone number with OTP. The owner creates the company workspace on first login.

2. Salespeople. Add a salesperson by name and phone; they log in with the same number. Edit, deactivate, or block access immediately (lost phone, left the job). A deactivated salesperson cannot sync or check in.

3. Shops. Each shop has name, owner name, phone, address, area and a GPS location. Ways to add one:

- Pick on a map or search an address

- Import a list from Excel/CSV

- Let the salesperson capture the location at the first visit, marked “location unverified” until the owner approves it

4. Visit plan (assignment). The owner picks a salesperson, a date and a set of shops. Repeat weekly is allowed (for example every Monday: these 15 shops). The salesperson sees only the shops assigned to them.

5. Visit dashboard. For a chosen date and salesperson: planned, visited, missed and pending counts; a list of each shop with its status; filters by salesperson and date range.

6. Visit detail. Check-in and check-out time, duration, distance from the shop at check-in, GPS accuracy, the photo, outcome and notes, and any flags (far from shop, very short visit, mock location).

7. Daily report. One row per visit for a date range; export to Excel or PDF and share.

### Salesperson

8. Start day / end day. Taps Start Day; the app records time and location (this is attendance). Check-ins are blocked until the day is started. End Day closes it.

9. Today’s visits. List of assigned shops with status (pending, in progress, done, missed), distance from the current position, and a button to open directions in Google Maps.

10. Check-in. The button works only when the phone is within the shop radius (default 100 m, set by the owner). The app records time, GPS and accuracy, and takes a live camera photo (no gallery). If mock location is on, check-in is refused.

11. Check-out. Choose an outcome: order placed, follow-up needed, shop closed, owner not available, not interested. Optional note. The app records time and GPS and calculates duration. Only one visit can be open at a time.

12. Offline. Check-in, photo and check-out are saved on the phone with the device time and synced when the network returns. The server records its own time and checks the location again.

### Rules the server enforces

| Rule | Starting value | Result |
|---|---|---|
| Distance from shop | Within 100 m | Outside: check-in blocked (or allowed with flag, owner setting) |
| GPS accuracy | Worse than 50 m | Flag “low accuracy” |
| Visit duration | Under 3 minutes | Flag “short visit” |
| Mock location | Detected on Android | Check-in refused |
| Device time vs server time | Gap over 10 minutes | Flag “time mismatch” |

Every flagged visit shows on the owner’s dashboard; nothing is deleted automatically.

## Left out on purpose

| Feature | Decision | Why |
|---|---|---|
| Live location on a map, route history | Later | Needs background GPS all day: battery drain, Android background limits, Play Store location-permission review, and staff privacy concerns. Check-in proof answers the main question without it. |
| Geofence enter/exit alerts | Later | Same background-location cost; the check-in radius already proves presence. |
| Performance analytics, leaderboards | Later | Needs a few weeks of visit data first; the daily dashboard covers week one. |
| Custom forms | Later | Fixed outcome list and a note cover the first version. |
| Leave and shifts | Later | HR feature, not visit proof. |
| Order taking, targets | Later | Part of the full SFA plan; adds products, pricing and order states. |
| Invoices, payments, collections | Skip | The salesperson does not collect payment in our product. |
| Expenses, odometer | Skip | Not needed to prove a visit. |
| CRM, HRMS, payroll integrations | Skip | No customer has asked; adds maintenance. |
| Web admin panel | Later | Mobile only for now; owner screens live in the same app. |

## What changes in our application

Decision change: D1 moves from PWA to a native mobile app (React Native with Expo dev client, Android first). Reason: mock-location detection, live camera and reliable GPS need native access.

### Repository

| Part | Change |
|---|---|
| apps/mobile | Becomes the main app. Two role-based navigators: owner and salesperson. Reuse outbox.ts (offline queue) and the Kotlin field-guard module (mock location). Remove backgroundTask.ts from the first version. |
| apps/web | Parked. Keep the code, drop it from the sprint and from Vercel for now. |
| packages/geo, types, validation, supabase-client | Keep; geo already has the accuracy-aware distance rule. |
| Supabase migrations 0001–0006 | Keep (orgs, members, roles, RLS, storage, grants). |
| New migrations | shops, visit_plans + visit_plan_items, attendance_days, visits (with client UUID, device and server time, distance, accuracy, flags), plus RLS: a salesperson reads only their own plan and visits. |
| Edge function | check-in / check-out that recompute distance, apply the rules table and set flags. |
| Auth | Phone OTP (Supabase Auth with an SMS provider) instead of the web email flow. |
| Docs | Update ARCHITECTURE, IMPLEMENTATION_PLAN and add an ADR for “mobile only, visit tracking first”. |

### GitHub board

- Keep in Sprint 1: workspace and auth, members and roles, shops, visit plans, attendance, check-in, check-out, offline sync, verification rules, owner dashboard and visit detail, daily report export.

- Move to Backlog: products and pricing, orders, payments, targets, web dashboards, PWA stories, distributor network.

### Build order

- Phone OTP login and roles

- Salespeople and shops (with import)

- Visit plan assignment

- Start/end day

- Check-in with radius, photo and mock-location check

- Check-out with outcome and duration

- Offline queue and sync

- Owner dashboard, visit detail and export

## Sources

- Vyapar – Salesman Tracking

- Unolo – Software Advice UK

- Unolo – TrustRadius

- Unolo Admin – App Store

- Unolo – Capterra

- Unolo – GetApp
