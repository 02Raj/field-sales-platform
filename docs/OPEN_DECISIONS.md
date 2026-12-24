# Open decisions

These questions are **not decided yet**. Every other document refers to them by ID (D1, D2 ...)
instead of picking a side. Do not implement anything that depends on an open decision until it is
closed here.

To close a decision: write the choice, the date and who decided under **Decision**, change
**Status** to `Decided`, then update every document that mentions the ID.

| ID | Question | Status | Blocks |
| --- | --- | --- | --- |
| [D1](#d1-field-app-technology) | Field app: PWA or native Android / React Native? | **Decided: native, two apps** (2026-12-24) | [ADR 0011](adr/0011-mobile-only-visit-tracking.md), [ADR 0012](adr/0012-two-apps-and-background-tracking.md) |
| [D2](#d2-when-do-targets-ship) | Targets: Phase 1 or Phase 3? | Open | Phase 1 scope, dashboards |
| [D3](#d3-phase-1-audience) | Phase 1 audience: distributor only, or distributor + manufacturer? | Open | Phase 1 scope, pilot plan |
| [D4](#d4-controls-carried-over-from-prd-v12) | Which PRD v1.2 field controls stay, and in which phase? | Open | Phase 1 visit flow, verification engine |
| [D5](#d5-schemes-and-discounts-in-phase-1) | Scheme and discount rules in Phase 1? | Open | Phase 1 order capture |
| [D6](#d6-when-does-basic-receipt-entry-ship) | Basic receipt entry: Phase 1 or Phase 3? | Open | Accounts / Finance screens |
| [D7](#d7-where-does-the-due-date-come-from) | Where does an order's due date come from (for Overdue)? | Open | Payment status |
| [D8](#d8-declined-orders) | Does a declined order need its own state? | Open | Order state machine |
| [D9](#d9-retention-of-location-and-visit-evidence-data) | How long are raw location and visit evidence kept? | Open | Storage, privacy notice |
| [D10](#d10-phone-otp-login-and-dlt) | When do we add phone OTP login, and with which SMS provider (DLT registration)? | Open | Login for salespeople without email |
| [D11](#d11-map-matching-provider) | Road distance / map matching: Google Roads, Mapbox or self-hosted OSRM? | Open | S2.2 road distance (GPS estimate works without it) |
| [D12](#d12-minimum-geofence-radius) | Organization minimum geofence radius (recommend 20 m)? | Open | S1.3 shop radius, S1.7/S1.8 checks |
| [D13](#d13-marketing-website-scope) | Keep the website only for the privacy policy and Play listing? | Open | apps/web scope, hosting |

---

## D1 Field app technology

**Question.** Is the Sales Executive app a PWA (Next.js, IndexedDB, installable from the browser) or a
native Android app (the React Native + Kotlin app that is already scaffolded in `apps/mobile`)?

**Background.** The new product definition (section 17) assumes Next.js + IndexedDB/PWA, and warns
that a PWA cannot do dependable background location. The repository already contains a React Native
app with a Kotlin `field-guard` module, written for PRD v1.2, which promised background GPS between
the start and end of the working day.

| | Option A: PWA | Option B: native Android (React Native + Kotlin) |
| --- | --- | --- |
| Location evidence | Check-in and check-out fixes only, while the app is open | Check-in/out fixes **plus** a background route trail during the working day (with permission and a visible notification) |
| Catches | Far-from-outlet check-ins, poor accuracy, short visits, impossible travel between check-ins, repeated identical coordinates, overlapping visits | All of option A, plus route-trail consistency, mock-location and device-integrity signals |
| Offline store | IndexedDB queue | SQLite outbox (already scaffolded) |
| Distribution | URL, "Add to home screen"; no store review | Play Store (internal testing track, then production) |
| Phones | Any modern Android or iPhone browser | Android only in Phase 1 |
| Repo impact | `apps/mobile` is parked; field screens move into `apps/web` (mobile layout) | `apps/web` stays admin/office; `apps/mobile` stays |
| Schema impact | No `location_samples`, no `devices` integrity columns needed in Phase 1 | `location_samples` (partitioned), `devices` kept |
| Timeline impact | Shorter Phase 1: one app, no store release, no OEM battery testing | Longer Phase 1: Play Store release, Xiaomi/Oppo/Vivo/Realme battery and background testing |
| Main risk | Fake visits that look fine at check-in cannot be checked against the day's route | Battery drain and OEM background killing; more device testing |

**Recommendation.** Choose **native Android (B)** if catching fake visits through the day's route is a
must-have for the first customers. Choose **PWA (A)** if check-in/out evidence is enough. Either way,
the product never claims continuous GPS tracking unless option B is chosen and the user has granted
permission.

**Status.** Decided.

**Decision.** **Native mobile, option B**, decided 2026-12-24 by the product owner.
[ADR 0011](adr/0011-mobile-only-visit-tracking.md) first chose one Expo app without background
location. The Phase 1 product explanation then replaced that with **two Expo apps** on one backend:
`apps/admin` (owner/admin/manager, no location permission) and `apps/sales` (salesman, background
location between Start Day and End Day with a foreground-service notification). See
[ADR 0012](adr/0012-two-apps-and-background-tracking.md), which supersedes the single-app part of
ADR 0011; ADR 0011 superseded [ADR 0009](adr/0009-field-app-technology.md). `apps/web` is a
marketing website (D13). The option table above is kept for history.

---

## D2 When do targets ship?

**Question.** The new definition places targets in Phase 3. The original company requirement (PRD v1.2)
put basic value targets with roll-up through the hierarchy into the first release.

| Option | Impact |
| --- | --- |
| A. Phase 3 (as in the new definition) | Smaller Phase 1. Dashboards show coverage and orders, but no "progress vs target". `targets` table not needed until Phase 3. |
| B. Basic monthly value targets with hierarchy roll-up in Phase 1 | About one extra step in Phase 1. Needs `targets` + a roll-up view over the employee hierarchy and a target split screen for managers. Other target types (quantity, product, new outlet, activity) stay in Phase 3. |

**Recommendation.** **B:** basic value targets with hierarchy roll-up in Phase 1. It was a core
requirement from the company, and the existing schema already has most of it.

**Decision.** _Not decided._

---

## D3 Phase 1 audience

**Question.** Is Phase 1 built and piloted for distributors only, or for distributors and
manufacturers?

| Option | Impact |
| --- | --- |
| A. Distributor only | Matches "Distributor is the core target organization" and the Phase 1 exit condition ("one distributor runs real field sales end-to-end"). Only secondary orders. Shallow employee hierarchy is enough to pilot. |
| B. Distributor + manufacturer | Manufacturers' field teams visit distributors and dealers, which overlaps with primary orders and connected organizations (Phase 2). Deeper hierarchy, outstation travel and primary-order flows get pulled into Phase 1. |

**Recommendation.** **A:** distributor only in Phase 1. Manufacturers join with the Phase 2 connected
network, when primary orders between organizations exist.

**Decision.** _Not decided._

---

## D4 Controls carried over from PRD v1.2

**Question.** PRD v1.2 had field controls that the new definition does not mention. Which ones stay,
and in which phase?

| Control (from v1.2) | What it does | Depends on |
| --- | --- | --- |
| First-location capture with photo + manager approval | Stops a salesperson from setting a shop's coordinates from home | none |
| Visit appeal | Salesperson can dispute a Rejected or Needs Review result with a reason | none |
| Leave and holiday calendar | Plan items on approved leave or holidays are not counted as missed | none |
| One registered device per salesperson | Basic fraud control | D1 (stronger with native) |
| Live photo with image hash (reused-photo check) | Visit photo evidence | none (camera works in both options) |
| Mock-location and device-integrity signals | Detects fake-GPS apps, rooted phones | D1 option B only |

**Impact.** Each control kept in Phase 1 adds tables that already exist in the migrations
(`customer_location_requests`, `visit_appeals`, `leaves`, `holidays`, `devices`) and some screens.
Dropping first-location approval weakens every later geofence check for imported outlets.

**Recommendation.** Keep **first-location approval** and **leave/holidays** in Phase 1 (they protect
the correctness of verification and plan adherence). Keep **visit photo with hash** as an optional,
org-configurable evidence item in Phase 1. Move **appeals**, **device registration** and
**mock-location/integrity** into Phase 3 "advanced visit signals", with mock-location only if D1 = B.

**Decision.** _Not decided._

---

## D5 Schemes and discounts in Phase 1

**Question.** The order workflow says "apply the effective price list and eligible scheme/discount
rules". Phase 1 lists only "basic order capture".

| Option | Impact |
| --- | --- |
| A. Price list only in Phase 1; no discounts | Simplest. Order snapshot still has discount fields (always 0). |
| B. Price list + manual line discount (capped, permission-controlled) in Phase 1; rule-based schemes later | Small extra work; covers most distributor practice. Needs a `discount.apply` permission and a max-discount setting. |
| C. Rule-based schemes (buy X get Y, slab, % off by date/product/customer) in Phase 1 | Large: a rules engine, scheme master, and tests. |

**Recommendation.** **B** in Phase 1; rule-based schemes in Phase 3 with "advanced" order features.

**Decision.** _Not decided._

---

## D6 When does basic receipt entry ship?

**Question.** Section 11 says "start with basic receipt recording and outstanding visibility for
authorized office users". Section 18 places "finance-side receipts/outstanding" in Phase 3.

| Option | Impact |
| --- | --- |
| A. Phase 3 (as in the phase table) | Phase 1 orders carry `payment_status` (always Unpaid unless edited by Owner/Admin) and the Accounts / Finance role can only view orders. |
| B. Basic receipt entry + allocation + outstanding in Phase 1 | Adds `payment_receipts`, `receipt_allocations` and the Accounts screens to Phase 1. |

**Recommendation.** **A**, unless the Phase 1 pilot distributor needs receipts in the app to replace
a paper process. The schema and role are designed in Phase 0 either way, so either option is cheap
to switch.

**Decision.** _Not decided._

---

## D7 Where does the due date come from?

**Question.** `Overdue` is a payment status, so the system needs a due date for each order (or
invoice). The new definition does not say where it comes from.

| Option | Impact |
| --- | --- |
| A. Customer credit days (customer master) → `due_date = accepted_at + credit_days` | One column on customers, one on orders. Daily job marks Overdue. |
| B. Entered by Accounts / Finance per order | No automation; Overdue only where Finance sets a date. |
| C. Imported from the billing/ERP system | Needs an integration (Phase 3 or later). |

**Recommendation.** **A** with a manual override by Accounts / Finance.

**Decision.** _Not decided._

---

## D8 Declined orders

**Question.** The order lifecycle has no "Rejected" state. What happens when a seller declines a
submitted order, or a buyer refuses to acknowledge a primary order?

| Option | Impact |
| --- | --- |
| A. Use `Cancelled` with a reason code (`declined_by_seller`, `declined_by_buyer`, ...) | Keeps the lifecycle exactly as defined. Reports filter by reason. |
| B. Add a separate `Rejected` state | Clearer for users; changes the state machine and every report definition. |

**Recommendation.** **A**.

**Decision.** _Not decided._

---

## D9 Retention of location and visit evidence data

**Question.** How long are raw location fixes, route trail points (if D1 = B) and visit photos kept?
PRD v1.2 suggested 90 days for raw route points and left the final period open.

**Impact.** Storage cost, partition/archival jobs, the employee privacy notice and the audit window
for disputes. Verification results and audit logs are kept for the life of the organization in every
option.

**Recommendation.** Raw route points 90 days then summarised; check-in/out evidence and photos
13 months; confirm with legal review against India's DPDP Act before launch.

**Decision.** _Not decided._

---

## D10 Phone OTP login and DLT

**Question.** Sprint 1 login is email + password inside the app. Many salespeople use a phone number,
not an email. When do we add phone OTP, and through which SMS provider?

**Background.** Supabase Auth sends OTPs through an SMS provider (for example Twilio, MessageBird or
an Indian gateway such as MSG91). Sending OTP SMS in India requires DLT registration with TRAI: a
registered entity (principal entity ID), an approved sender ID (header) and an approved OTP message
template. Registration takes days to weeks and needs company documents.

| Option | Impact |
| --- | --- |
| A. Email + password only until after the pilot | No SMS cost or DLT work now; the owner must collect an email for each salesperson |
| B. Add phone OTP before the pilot | Start DLT registration now; pick a provider supported by Supabase Auth (or a custom SMS hook); per-SMS cost |
| C. Phone OTP for salespeople, email for owners | Two login paths in the app; same DLT work as B |

**Recommendation.** Start DLT registration now (it is the slow part), keep A for Sprint 1, and move
to C once the sender ID and template are approved.

**Decision.** _Not decided._

---

## D11 Map-matching provider

**Question.** Phase 1 reports "distance travelled". Straight lines between GPS points under- or
over-count on real roads. Which service snaps the route to roads, if any?

| Option | Cost | Impact |
| --- | --- | --- |
| A. GPS estimate only (sum of filtered point-to-point distances) | none | Works offline and now; labelled "estimated"; error grows with sparse points and bad accuracy |
| B. Google Roads API (snap to roads) | pay per request, billed to the company's Google Cloud account | Good in Indian cities; points sent to Google; needs a server-side key in an Edge Function |
| C. Mapbox Map Matching | pay per request after a free tier | Similar quality; points sent to Mapbox |
| D. Self-hosted OSRM with OpenStreetMap India data | server and upkeep cost, no per-request fee | Data stays with us; someone has to run and update it |

**Recommendation.** Ship **A** in S2.2 (always available, clearly labelled), and let the company
pick B, C or D after a cost estimate on a pilot week of real routes. This is a cost decision for the
company, not an engineering one.

**Decision.** _Not decided._

---

## D12 Minimum geofence radius

**Question.** The PRD lets the owner set a radius per shop. How small may it be?

**Background.** Budget Android phones in Indian markets often report 10–30 m accuracy, worse near
tall buildings and indoors. A 5 m radius would reject honest salesmen standing at the shop. The
check is accuracy-aware ([VERIFICATION_ENGINE.md](VERIFICATION_ENGINE.md#accuracy-aware-geofence)),
which helps, but cannot make 5 m reliable.

| Option | Impact |
| --- | --- |
| A. Organization minimum 20 m (default 30 m); the admin cannot go lower | Few false rejections; owners who type 5 m get a clear warning and 20 m |
| B. Allow down to 5 m with a warning | Owner's choice; expect many `check_in_outside_radius` failures on cheap phones |
| C. Minimum 10 m | In between |

**Recommendation.** **A:** stored as `organizations.settings.min_geofence_radius_m = 20`. The admin
screen warns that "5 m is not reliable on most phones".

**Decision.** _Not decided._

---

## D13 Marketing website scope

**Question.** `apps/web` is a static marketing site. Do we keep it, and for what?

**Background.** Google Play requires a public privacy-policy URL for any app, and the Sales app's
background-location declaration must link to a policy that explains duty-hours tracking. A store
listing also benefits from a support/contact page.

| Option | Impact |
| --- | --- |
| A. Keep a minimal site: home, privacy policy, terms, contact | Satisfies Play; small upkeep; hosted on Vercel |
| B. Grow it into a full marketing site | More content work; not needed for the pilot |
| C. Drop it; host the policy on a third-party page | Less to maintain; weaker brand; policy changes harder to track in git |

**Recommendation.** **A.** Never add login or app screens to the website (AGENTS rule 1).

**Decision.** _Not decided._
