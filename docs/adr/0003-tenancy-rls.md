# ADR 0003: Shared database with org_id and RLS

**Status:** accepted · **Date:** 2026-12-22 · **Amended:** 2026-12-23 (membership-based checks, see ADR 0007)

**Decision:** All tenants share tables. Every organization-owned row has `org_id`. RLS enforces
organization isolation and hierarchy visibility through membership-based helpers: `is_member(org)`,
`has_permission(org, key)` and `can_see_member(org, membership)` (ltree path on `memberships`).
Cross-organization reads exist only through scoped relationship permissions (ADR 0006).

**Amendment (2026-12-23):** the original helpers `my_org_id()` and `can_see_user()` assumed one
organization per user. A user can now hold memberships in several organizations (ADR 0007), so every
policy checks the row's `org_id` against the caller's active memberships instead.

**Why not schema-per-tenant:** migrations and analytics get harder with hundreds of tenants; RLS gives
the same isolation guarantee at the database level, and shared relationship data (primary orders,
shared catalogues) would need cross-schema access anyway.
