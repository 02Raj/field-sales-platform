# Visit verification engine

> **First version (24 Dec 2026):** the app is native React Native with no background location, so the
> engine works on start/end-of-day and check-in/out evidence plus the mock-location signal. The rules
> and starting values are in [PRD/Visit_Tracking_Core_Features.md](PRD/Visit_Tracking_Core_Features.md#rules-the-server-enforces)
> and [ADR 0011](adr/0011-mobile-only-visit-tracking.md). Mentions of a PWA below are superseded.

Lives in `supabase/functions/verify-visit`. Shared maths in `packages/geo`.
Product rules: section 9 of [PRD/Connected_SFA_Final_App_Explanation_v2_1.md](PRD/Connected_SFA_Final_App_Explanation_v2_1.md).

**GPS is evidence, not proof.** The engine combines several signals into a transparent result,
keeps every raw reading for audit, and never punishes a salesperson on the strength of one GPS reading.

## Result states

| Result | Meaning | Who sets it |
| --- | --- | --- |
| **Verified** | Evidence is consistent: inside the geofence, adequate accuracy, plausible duration, no suspicious pattern | Engine, or manager override |
| **Low Confidence** | Nothing suspicious, but the evidence is weak (poor accuracy, stale fix, outlet location not yet verified, missing check-out) | Engine, or manager override |
| **Needs Review** | Evidence contradicts the visit or matches a suspicious pattern; a manager should look | Engine, or manager override |
| **Rejected** | A manager has reviewed the evidence and decided the visit did not happen as recorded | **Manager only** |

Before the server has received and evaluated the visit (offline, or not yet synced) the visit shows
**Pending verification**. That is a sync state, not a fifth result: `visits.current_result` is null.

The engine does not set Rejected. A far-from-outlet check-in with good accuracy is Needs Review, so a
person decides (see "What the engine never does").

## Raw evidence vs final status

```
visit_evidence        raw, insert-only       check-in fix, check-out fix, photo, device signals
        │
        ▼  verify-visit (service role)
visit_verifications   append-only            result + reasons + engine_version + decided_by
        │
        ▼
visits.current_result cached latest result  (for lists and dashboards)
```

- Raw evidence is never edited, by the engine or by a manager.
- Every evaluation and every override is a new `visit_verifications` row. The current result is the
  latest row. Reports can show raw, engine and manager-adjusted results separately.

## Signals

| Signal | Source | Effect | Needs |
| --- | --- | --- | --- |
| Distance to outlet vs geofence (accuracy-aware) | check-in fix, outlet location | inside → OK · outside with good accuracy → Needs Review | — |
| GPS accuracy worse than `POOR_ACCURACY_M` (default 60 m) | check-in fix | Low Confidence | — |
| Fix older than 120 s at check-in | check-in fix | Low Confidence | — |
| Outlet location not yet verified | `customers.location_status` | Low Confidence | — |
| No check-out fix / no check-out | visit | Low Confidence | — |
| Duration below the rule for the outlet type | check-in/out times | Needs Review | — |
| Impossible travel from the previous visit (> 120 km/h) | previous visit, server times | Needs Review | — |
| Repeated identical coordinates across different outlets | other visits same day | Needs Review | — |
| Overlapping visits (two visits open at the same time) | other visits same person | Needs Review | — |
| Reused photo (same SHA-256 in the org) | `visit_evidence` | Needs Review | photo evidence enabled (D4) |
| Mock location / rooted device / failed integrity | `field-guard` | Needs Review | **D1 = native** |
| Route-trail consistency (trail never came near the outlet) | `location_samples` | Needs Review | **D1 = native** |

Signals marked **D1 = native** exist only if the field app is native Android with background
permission. With a PWA the engine runs on check-in/out evidence only.

## Geofence rule

```
eligible = (distance − min(accuracy, 100 m)) ≤ radius
radius   = customers.geofence_m ?? org_settings.default_geofence_m      (default 100 m, 25–500 m)
```

- **Organization level:** `org_settings.default_geofence_m`, set by Owner/Admin.
- **Outlet level:** `customers.geofence_m` overrides it for large outlets (warehouses, markets).
  Changes are audited.
- A manager can override a visit's result with a reason; that does not change the radius.

## Duration rules

`org_settings.visit_duration_rules` holds a minimum duration per customer category, for example:

```json
{ "default": 60, "retailer": 60, "wholesaler": 180, "distributor": 300 }
```

Values are seconds. A visit shorter than its rule is Needs Review ("unusually short visit"), never
Rejected. There is no single rigid duration for every outlet type.

## Decision order

| # | Condition | Result |
| --- | --- | --- |
| 1 | Any Needs Review signal | Needs Review |
| 2 | Any Low Confidence signal | Low Confidence |
| 3 | None | Verified |

Every result stores `reasons[]` with a code and a plain-language sentence for the manager, e.g.
"Checked in 340 m from the shop with 12 m GPS accuracy."

## Offline visits

1. The field app queues check-in, outcome, order and check-out locally, each with a client UUID and
   device time, plus a hash of the payload so later tampering with the queued event is detectable.
2. The visit shows **Pending verification** on the phone and on the manager's screen.
3. When the server receives the events it stores `*_at_server` beside `*_at_device` and runs the
   engine. Ordering checks (impossible travel, overlap) use device times only when they are
   consistent with server receipt order; otherwise the visit gets a Low Confidence reason
   ("timing could not be confirmed").
4. Late sync alone is never a Needs Review reason.

## Manager override

- Allowed actions: set Verified, Low Confidence, Needs Review or Rejected.
- Requires permission `visit.override`, a **reason** (free text, min 10 characters) and is
  recorded with **actor** and **timestamp** as a new `visit_verifications` row.
- A manager can never override their own visit.
- Overrides are immutable: a second override is another row; nothing is updated or deleted.
- Overrides are written to `audit_logs` too.

## What the engine never does

- Never sets Rejected, and never declares misconduct. Needs Review means "look at this".
- Never decides on one GPS reading alone.
- Never trusts the device clock for ordering when server receipt order disagrees.
- Never claims continuous tracking: with a PWA it has check-in/out fixes only.

## Tuning after pilot

Adjust `POOR_ACCURACY_M`, `IMPOSSIBLE_SPEED_KMH`, default radius and duration rules using the pilot's
review rate and the share of Needs Review visits that managers later set to Verified (target: under 5 %
of genuine visits flagged, over 80 % of visits Verified without review).
