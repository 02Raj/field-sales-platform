# ADR 0009: Field app technology

**Status:** accepted · **Date:** 2026-12-25 · **Decision:** React Native, see [D1 in OPEN_DECISIONS.md](../OPEN_DECISIONS.md#d1-field-app-technology) and [ADR 0011](0011-mobile-visit-tracking.md)

**Context:** The new product definition assumes a Next.js PWA with an IndexedDB offline queue and warns
that a PWA cannot do dependable background location. The repository already has a React Native
(Expo dev client) app with a Kotlin module (`field-guard`) built for background GPS and device
integrity, following PRD v1.2.

**Options:**

| | A. PWA in `apps/web` | B. Native Android, `apps/mobile` |
| --- | --- | --- |
| Location evidence | Check-in/out and attendance fixes only | Plus background route trail during working hours, with permission |
| Device signals | Browser accuracy | Mock location, root, Play Integrity |
| Offline store | IndexedDB | SQLite outbox |
| Release | URL / add to home screen | Play Store |
| Effort | Lower | Higher (OEM battery testing, store releases) |

**Recommendation:** B if catching fake visits through the day's route is a must-have; A if
check-in/out evidence is enough.

**What does not depend on this decision:** the server contract (tables, idempotent upserts,
`verify-visit`), the offline rules (ADR 0004: client UUIDs, retries, visible sync state, server is the
source of truth), and the four verification results (ADR 0005).

**Consequences once decided:** update this ADR to accepted, close D1, and update ARCHITECTURE.md §5,
VERIFICATION_ENGINE.md (signals marked "D1 = native") and SCHEMA_CHANGES_NEEDED.md
(`location_samples`, `devices`). If A is chosen, `apps/mobile` is parked, not deleted, and ADR 0004's
"SQLite outbox" reads as "IndexedDB queue".
