# ADR 0005: Verification decided on the server

**Status:** accepted · **Date:** 2026-12-22 · **Amended:** 2026-12-23 (four result states, append-only results)

**Decision:** The device sends evidence. `verify-visit` (service role) evaluates it and appends a
`visit_verifications` row with the result and reasons. A restrictive RLS policy prevents clients from
inserting a visit with any result. Managers change a result only through `override_visit()`, which
requires a reason and is audited.

**Amendment (2026-12-23):**

- Results are **Verified, Needs Review, Low Confidence, Rejected** (the old `pending_review`,
  `exception` and risk levels are gone). A visit not yet evaluated is "pending verification", not a result.
- Raw evidence (`visit_evidence`) is stored separately from the result and is insert-only.
- Results are **append-only**: an override is a new row with reason, actor and timestamp; nothing is
  overwritten.
- The engine never sets Rejected; only a manager can, after review. GPS is evidence, not proof.

**Consequences:** A tampered app cannot mark its own visits verified, and every change of result can
be traced to the engine version or the person who made it.
