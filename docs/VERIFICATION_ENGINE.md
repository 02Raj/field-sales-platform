# Visit verification engine

Phase 1 rules for [PRD/Product_Explanation_Phase1.md](PRD/Product_Explanation_Phase1.md) sections 6–8,
11–13 and 17. Tables: [DATABASE.md](DATABASE.md). Thresholds live in `organizations.settings`
([DATABASE.md](DATABASE.md#organization-settings-organizationssettings-jsonb)).

**The server decides.** The Sales app shows instant feedback ("You are 40 m away"), but every
check-in, check-out, duty event and location batch is re-checked by a security definer RPC or Edge
Function. The phone never sets a verification result, a plan status or a distance.

## Accuracy-aware geofence

Each shop has its own `geofence_radius_m`. For a reading with distance `d` from the shop's
registered point and reported accuracy `a`:

1. **Reject the reading** if `a > max_accuracy_m` (default 50 m): "GPS signal is too weak. Move to an
   open spot and try again." This is a `low_accuracy` **failure** for the action, not a fraud signal.
2. **Pass** if `d − min(a, accuracy_credit_cap_m) ≤ geofence_radius_m` (cap default 20 m).
3. Otherwise **fail**: "You are outside the allowed shop radius" with the distance shown.

The credit gives a genuine salesman the benefit of GPS error, and the cap stops a 50 m "accuracy"
from unlocking a check-in from down the road. `@beatline/geo.isWithinGeofence` implements the same
formula for the phone's instant feedback.

**Radius limits.** A shop's radius cannot be below the organization minimum
`min_geofence_radius_m`. We recommend **20 m** (open decision D12).

> **Warning:** a 5 m radius (the PRD's example) is not reliable with phone GPS. Typical accuracy is
> 5–15 m in the open and 20–50 m between buildings or under roofs, so a 5 m radius would block real
> visits every day. The radius is configurable, and the accuracy rule above rejects weak readings
> instead of pretending to be precise (PRD 17).

## Check-in

`check_in(visit_id, shop_id, location, accuracy, recorded_at_device, photo_path, device_info)`:

1. Caller is an active `sales` member, on the **registered device**, with an **open duty session**,
   and no other open visit.
2. The shop is approved and in today's plan (or the org allows unplanned visits; then `plan_item_id` is null).
3. Reading is fresh: `recorded_at_device` within 30 s of server time (allowing `clock_skew_s` for the
   skew signal), `is_mock = false`.
4. Geofence passes (rule above), with distance computed on the server (`ST_Distance` on geography).
5. Photo object exists at `org-files/{org}/visits/{visit_id}/check_in.jpg`, uploaded by the caller
   within the last few minutes (storage metadata), and was taken with the in-app camera (no gallery
   picker in the app).
6. Insert the visit (`status = open`, server time, server distance). Any failed step writes an
   `exception_events` row and returns a plain message; nothing is inserted.

## Check-out flow

PRD 8 requires that a salesman cannot take the check-out photo at the shop and submit it later from
elsewhere. The flow ties the photo to a fresh, server-verified location through a **60-second,
single-use checkout token**:

```
 Sales app                                   Server
 ─────────                                   ──────
 1. Tap Check-out, get a fresh GPS fix ───▶  2. request_checkout_token(visit_id, fix)
                                                verify: open visit is the caller's, device, fix fresh,
                                                not mock, geofence passes
                                             ◀── 3. token (raw, once); store sha256, expires in 60 s
 4. Open the in-app camera, take the photo
 5. Upload photo to visits/{id}/check_out.jpg
 6. Get another fresh fix, submit ─────────▶  7. check_out(visit_id, token, fix, photo_path, outcome, note)
                                                in one transaction:
                                                - token hash matches this visit, not used, not expired
                                                - the new fix is fresh, not mock, and passes the geofence again
                                                - photo object exists, uploaded after the token was issued
                                                - check_out_at_server >= check_in_at_server
                                                - outcome present (note for "other")
                                                then: mark token used, close visit, set duration,
                                                verification result, plan item status
                                             ◀── 8. done, or a plain error (token expired: start again)
```

If any check fails, the visit stays open, the token is spent or expired, an `exception_events` row is
written (`check_out_outside_radius`, `checkout_token_invalid`, ...), and the salesman must repeat
from step 1 at the shop. Duration always comes from **server** times.

## Verification result

Set once, when the visit closes:

| Result | When |
| --- | --- |
| `verified` | online check-in and check-out both passed every rule, photos present |
| `verified_offline` | rules passed on the server, but at least one step was recorded offline (`source = offline`) |
| `not_verified` | closed, but a rule only the server could check failed after sync (for example an offline check-out outside the radius) |

The plan item becomes `visited` (verified), `visited_not_verified` (verified_offline or not_verified),
or `not_visited` at day end. The office sees the reasons; nothing is deleted.

## Offline events

- The outbox stores each event with device time and `source = offline`. On upload the server stamps
  `*_at_server`, recomputes distance and applies the same rules.
- Offline events are **never shown as real-time verified**: the best result is `verified_offline`,
  labelled as such in the Admin app.
- Check-out offline cannot use a token. The app records a fresh fix and the photo with device time;
  the server checks distance, order of events and clock skew on sync. A `verified_offline` visit with
  a large skew or out-of-order times becomes `not_verified` with a reason.
- Points and visits recorded offline are never dropped: failures stay visible as "Not synced".

## Exception types

PRD section 13. **Failure** = a rule blocked or invalidated something. **Signal** = worth a look,
not proof of wrongdoing (poor GPS is never treated as fraud on its own).

| Type | Severity | Raised when |
| --- | --- | --- |
| `location_services_off` | signal | GPS turned off during an open duty session |
| `location_permission_revoked` | signal | background or fine location permission removed during duty |
| `mock_location` | failure | a point or check-in/out reading has `is_mock = true` (action refused) |
| `check_in_outside_radius` | failure | check-in geofence failed |
| `check_out_outside_radius` | failure | token request or final check-out geofence failed |
| `low_accuracy` | failure | reading worse than `max_accuracy_m` for check-in/out (not fraud) |
| `location_jump` | signal | consecutive points imply a jump far beyond their accuracy in seconds |
| `impossible_speed` | signal | implied speed above `max_speed_kmh` |
| `no_location_updates` | signal | tracking gap longer than `gap_threshold_s` (row in `tracking_gaps`) |
| `app_closed_during_duty` | signal | the task stopped (force stop, OEM kill) while duty was open |
| `short_visits_repeated` | signal | 3+ visits shorter than `short_visit_s` in one day |
| `long_stay` | signal | stationary longer than `long_stay_s` outside any shop radius |
| `clock_skew` | signal | device time differs from server time by more than `clock_skew_s` |
| `invalid_timestamps` | failure | check-out before check-in, events outside the duty window |
| `checkout_token_invalid` | failure | token missing, expired, reused or for another visit |
| `unregistered_device` | failure | duty or visit write from a phone that is not the salesman's registered device |
| `photo_missing` | failure | required photo not uploaded for check-in or check-out |

Failures always block or invalidate the action they belong to. Signals never change a visit result
by themselves; the office reviews them in the exception log.

## Route and distance

- Points with accuracy worse than `max_accuracy_m`, mock points and jumps are excluded from distance.
- Phase 1 distance = sum of segment lengths between filtered consecutive points, labelled
  "GPS distance (estimate)". It is not road distance.
- Road distance through map-matching (Google Roads, Mapbox Map Matching or self-hosted OSRM) is open
  decision **D11**; when chosen, it runs per closed session on the server.
- Stops: clusters of points within 30 m for 5+ minutes, matched to shops when inside a shop radius.

---

## Earlier design (v2.1, later phases)

The section below is the earlier engine design (Verified / Needs Review / Low Confidence / Rejected,
appeals, overrides). Where it conflicts with the Phase 1 rules above, Phase 1 wins.


Lives in `supabase/functions/verify-visit`. Shared maths in `packages/geo`.
Product rules: section 9 of [PRD/Connected_SFA_Final_App_Explanation_v2_1.md](PRD/Connected_SFA_Final_App_Explanation_v2_1.md).

**GPS is evidence, not proof.** The engine combines several signals into a transparent result,
keeps every raw reading for audit, and never punishes a salesperson on the strength of one GPS reading.

### Result states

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

### Raw evidence vs final status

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

### Signals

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

### Geofence rule

```
eligible = (distance − min(accuracy, 100 m)) ≤ radius
radius   = customers.geofence_m ?? org_settings.default_geofence_m      (default 100 m, 25–500 m)
```

- **Organization level:** `org_settings.default_geofence_m`, set by Owner/Admin.
- **Outlet level:** `customers.geofence_m` overrides it for large outlets (warehouses, markets).
  Changes are audited.
- A manager can override a visit's result with a reason; that does not change the radius.

### Duration rules

`org_settings.visit_duration_rules` holds a minimum duration per customer category, for example:

```json
{ "default": 60, "retailer": 60, "wholesaler": 180, "distributor": 300 }
```

Values are seconds. A visit shorter than its rule is Needs Review ("unusually short visit"), never
Rejected. There is no single rigid duration for every outlet type.

### Decision order

| # | Condition | Result |
| --- | --- | --- |
| 1 | Any Needs Review signal | Needs Review |
| 2 | Any Low Confidence signal | Low Confidence |
| 3 | None | Verified |

Every result stores `reasons[]` with a code and a plain-language sentence for the manager, e.g.
"Checked in 340 m from the shop with 12 m GPS accuracy."

### Offline visits

1. The field app queues check-in, outcome, order and check-out locally, each with a client UUID and
   device time, plus a hash of the payload so later tampering with the queued event is detectable.
2. The visit shows **Pending verification** on the phone and on the manager's screen.
3. When the server receives the events it stores `*_at_server` beside `*_at_device` and runs the
   engine. Ordering checks (impossible travel, overlap) use device times only when they are
   consistent with server receipt order; otherwise the visit gets a Low Confidence reason
   ("timing could not be confirmed").
4. Late sync alone is never a Needs Review reason.

### Manager override

- Allowed actions: set Verified, Low Confidence, Needs Review or Rejected.
- Requires permission `visit.override`, a **reason** (free text, min 10 characters) and is
  recorded with **actor** and **timestamp** as a new `visit_verifications` row.
- A manager can never override their own visit.
- Overrides are immutable: a second override is another row; nothing is updated or deleted.
- Overrides are written to `audit_logs` too.

### What the engine never does

- Never sets Rejected, and never declares misconduct. Needs Review means "look at this".
- Never decides on one GPS reading alone.
- Never trusts the device clock for ordering when server receipt order disagrees.
- Never claims continuous tracking: with a PWA it has check-in/out fixes only.

### Tuning after pilot

Adjust `POOR_ACCURACY_M`, `IMPOSSIBLE_SPEED_KMH`, default radius and duration rules using the pilot's
review rate and the share of Needs Review visits that managers later set to Verified (target: under 5 %
of genuine visits flagged, over 80 % of visits Verified without review).
