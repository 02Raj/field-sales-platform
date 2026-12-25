# Visit Tracking — Phase 1 PRD

**Product:** Beatline  
**Date:** 25 Dec 2026  
**Status:** Current source of truth for this release  
**Supersedes for this release:** Connected SFA PRD v2.1 (kept for later SFA work)

This release answers one question: **did the salesperson really visit the shops assigned to them today?**

Vyapar Salesman Tracking is the main product reference. Unolo’s rule is added on top: check-in is allowed only near the shop.

## 1. What we are building

One **React Native (Expo) Android app** with two roles:

| Role | Job |
| --- | --- |
| Owner / Manager | Add salespeople and shops, assign today’s visit plan, review planned vs visited vs missed, inspect visit proof |
| Salesperson | Start day, visit assigned shops, check in near the shop with a live photo, check out with an outcome, end day |

`apps/web` is a **marketing website only**: landing, features, how it works, product demo, pricing, contact, privacy, terms. No login and no live product screens on the web. The demo uses sample data.

Retailers are shop records. They never log in. Salespeople never record payments.

## 2. Out of this release

- Live map tracking and background route trail
- Invoices, payments, collections
- Retailer app
- Web admin panel
- Phone-call tracking
- Schemes and discounts (price list only; discount is always 0)

Location is collected at **start day, end day, check-in and check-out** only. The product does not claim continuous tracking.

## 3. Core features

| # | Feature | Who |
| --- | --- | --- |
| 1 | Email + password login; role decides screens | Both |
| 2 | Add, edit, deactivate salespeople; invite code | Owner |
| 3 | Shop list with GPS (add, CSV import, capture on site) | Owner |
| 4 | Daily visit plan: salesperson + date + shops | Owner |
| 5 | Start day / end day with location | Salesperson |
| 6 | Today’s visits list with distance and Maps link | Salesperson |
| 7 | Check-in only near the shop (default 100 m) | Salesperson |
| 8 | Live camera photo at check-in (no gallery) | Salesperson |
| 9 | Check-out with outcome and notes | Salesperson |
| 10 | Visit duration calculated by the server | System |
| 11 | Offline queue; sync later; visible sync state | Salesperson |
| 12 | Dashboard: planned, visited, missed, pending | Owner |
| 13 | Visit detail: time, GPS, distance, photo, flags | Owner |
| 14 | Daily report with CSV export | Owner |
| 15 | Last seen and day route from recorded GPS points | Owner |
| 16 | Products and default price list | Owner |
| 17 | Field order during a visit, price snapshot | Salesperson |
| 18 | Order list with separate order status and payment status | Owner |
| 19 | Monthly value targets and progress vs submitted orders | Owner |

## 4. Salesperson day

1. Start day — time + GPS. Check-in is blocked until the day is started.
2. Open today’s plan — assigned shops, status, distance, directions.
3. Check in — fresh GPS, radius check, live photo.
4. Do the visit.
5. Check out — outcome, optional note, fresh GPS. Only one visit open at a time.
6. End day — summary of completed, pending and missed shops.

## 5. Outcomes

- Order placed
- Follow-up needed
- Shop closed
- Owner not available
- Not interested
- Other

The salesperson can book a simple order during a visit. Prices come from the default price list and are snapshotted on the order. Payment status stays Unpaid.

## 6. Server rules

The phone shows instant distance. **The server decides.**

| Rule | Starting value | Result |
| --- | --- | --- |
| Distance from shop | Within 100 m (org setting) | Outside: check-in blocked by default |
| GPS accuracy | Worse than 50 m | Low Confidence |
| Visit duration | Under 3 minutes | Needs Review |
| Mock location | Detected | Check-in refused |
| Device vs server time | Gap over 10 minutes | Needs Review |

Verification results: **Verified / Needs Review / Low Confidence / Rejected**.  
The engine never sets Rejected. A manager override needs a reason and cannot be on their own visit.  
Raw evidence is insert-only. Never use `pending_review`.

## 7. Data

New tables (every row has `organization_id`, RLS, grants):

- `shops` — customer/outlet records; never deleted
- `visit_plans` + `visit_plan_items`
- `attendance_days`
- `visits` — client UUID, device time + server time
- `visit_evidence` — insert-only
- `visit_verifications` — append-only
- `products`, `price_lists`, `price_list_items`
- `orders`, `order_items`, `order_status_history`
- `targets`

Existing foundation stays: organizations, profiles, memberships, invitations, audit_logs, `org-files` storage.

## 8. Build phases

| Phase | Work | Done when |
| --- | --- | --- |
| A | Decisions, this PRD, architecture cleanup | Docs match mobile-only product |
| B | Schema, RLS, check-in/out RPCs | Migration applies; tenant isolation holds |
| C | Mobile login, workspace, invite join | Owner and salesperson land on the right home |
| D | Team, shops, visit plans | Owner can assign today’s shops |
| E | Start/end day, check-in photo, check-out | A full visit can be recorded |
| F | Offline outbox and sync | Airplane-mode visit appears after reconnect, once |
| G | Owner dashboard, visit proof, CSV report | Owner can answer planned vs visited |
| H | Marketing website | Public pages, product demo, privacy policy URL |

## 9. Later

Live location, background route history, geofence alerts, receipts, invoices, web admin.
