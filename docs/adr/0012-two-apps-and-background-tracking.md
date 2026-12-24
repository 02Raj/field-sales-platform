# ADR 0012: Two mobile apps, background tracking on duty only

**Status:** accepted · **Date:** 2026-12-24 · **Supersedes:** the single-app part of
[ADR 0011](0011-mobile-only-visit-tracking.md) and its "no background location" rule.
**Source:** [PRD/Product_Explanation_Phase1.md](../PRD/Product_Explanation_Phase1.md).

## Context

The Phase 1 product document asks for two mobile apps on one backend (an Admin/Distributor app and
a Salesman app). It also brings into Phase 1:

- live location, route history and distance
- background GPS during duty hours
- territories and beats
- check-out with a radius check and a mandatory photo
- new shop registration with approval and duplicate detection
- unvisited-shop reasons that the distributor reviews
- a suspicious-activity log
- one registered device per salesman
- daily, weekly and monthly reports

ADR 0011 had a single app with no background location. Background location changes three things:

1. **Google Play review.** `ACCESS_BACKGROUND_LOCATION` needs a Play Console declaration, a
   prominent in-app disclosure, a demo video and a core-feature justification. An app that asks for
   it is reviewed more strictly and can be rejected or delayed.
2. **Android limits.** Since Android 8, background apps get few location updates. Reliable tracking
   needs a **foreground service of type `location`** (Android 14 requires the type) with a visible,
   persistent notification.
3. **OEM battery killers.** Xiaomi (MIUI/HyperOS), Oppo/Realme (ColorOS), Vivo (Funtouch) and
   some Samsung builds kill background services even with a foreground notification, unless the
   user allows autostart / "no restrictions". Some loss of points is unavoidable and has to be
   detected, not hidden.

## Decision

1. **Two Expo apps** (SDK 58, Expo Router, React 19.3.0, Android first), both on the same Supabase backend:

| | `apps/admin` | `apps/sales` |
| --- | --- | --- |
| Application id | `com.fieldsales.admin` | `com.fieldsales.sales` |
| Users | owner, admin, manager | sales |
| Screens | Dashboard, Team, Shops, Beats, Approvals, Reports | Today, Visit/[id], New shop, Summary |
| Location permission | **none** (`ACCESS_*_LOCATION` blocked) | fine + **background**, foreground service `location` |
| Native module | none | `modules/field-guard` (mock location, root/emulator, Play Integrity, battery settings) |
| Offline outbox | no (online app) | yes |

   Only the Sales app carries the background-location permission and goes through that Play review.
   The Admin app ships and updates without it.

2. **Shared code in `packages/mobile-core`**: Supabase client with the SecureStore session, Ledger
   theme tokens, auth screens, role-to-app rule (`canUseApp`), offline outbox. Native modules are
   peer dependencies, so each app's autolinking includes them.

3. **Tracking only between Start Day and End Day.** Start Day opens a `duty_session` and starts
   `expo-location` background updates through `expo-task-manager`, running as a foreground service
   with an "On duty" notification. End Day stops them. Nothing is recorded outside a duty session.
   The privacy policy (`apps/web/privacy`) and the in-app disclosure say exactly this.

4. **Gaps are data, not silence.** The server records `tracking_gaps` (no points for longer than
   the expected interval, permission revoked, GPS off, app killed) and `exception_events`. Poor GPS
   is a **signal**, not proof of fraud.

5. **Every location point keeps two clocks and a source.** Device time (`recorded_at`), server
   time (`received_at`), and `source = online | offline`. Offline points and visits are never shown
   as real-time verified.

6. **One registered device per salesman.** The device id comes from `field-guard.getDeviceId()`.
   Duty and visit writes from another device are refused until an admin re-binds it
   ([DATABASE.md](../DATABASE.md#devices)).

7. `apps/web` stays a **marketing website** (open decision D13): Google Play requires a public
   privacy-policy URL, and the PRD says "no web application" for the product.

## Consequences

- Two Play listings, two release pipelines (EAS profiles per app), two sets of store screenshots.
- The Sales app needs: a prominent-disclosure screen before the background permission request, a
  Play Console location declaration and video, and a battery-optimisation guide per OEM.
- Field testing on budget phones (Xiaomi, Oppo, Vivo, Realme, Samsung M-series) is part of the
  definition of done for tracking stories.
- `location_points` is the largest table: monthly partitions and a retention rule (D9) are planned
  in [DATABASE.md](../DATABASE.md#location_points).
- Road distance needs map-matching (D11). Until it is decided, distance is the sum of filtered GPS
  segments and is labelled as an estimate.
- The removed `apps/mobile` is in git history (last commit with it: the head of PR #81); its
  `field-guard` module and outbox moved to `apps/sales` and `packages/mobile-core`.
