# ADR 0010: No retailer users, no field payment collection

**Status:** accepted · **Date:** 2026-12-23

**Context:** The product serves supplier organizations. Retailers buy from them but do not log in,
compare suppliers or place orders themselves. In the confirmed operating model retailers do not hand
payments to field salespeople.

**Decision:**

- A retailer/shop is a **customer record** owned by one organization. It never has a login, app,
  portal, dashboard or onboarding flow, and is never an organization on the platform.
- Each organization maintains its own customer master. There is no cross-supplier retailer identity;
  duplicate detection runs only inside one organization and possible duplicates are reviewed, never
  auto-merged.
- Outlet moves, closures and ownership changes use status and effective dates; customer records are
  never deleted.
- The Sales Executive app has **no payment, collection or receipt screen**, and the
  `receipt.record` permission cannot be granted to the Sales Executive role.
- Receipts, allocations and outstanding are an office workflow for Accounts/Finance (ADR 0008).
  Viewing a customer's outstanding from the field is optional and permission-controlled (read-only).

**Consequences:** No retailer authentication, notifications or self-service APIs are built. Any future
retailer-facing app or marketplace is a separately validated product ("Later" in the roadmap).
