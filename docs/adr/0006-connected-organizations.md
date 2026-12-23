# ADR 0006: Connected organizations through scoped relationships

**Status:** accepted · **Date:** 2026-12-23

**Context:** Manufacturers, super stockists, distributors and wholesalers each run their own workspace
on the platform. They trade with each other and want to share some information (catalogue, prices,
primary orders), but never their customers, employees or field data. One company can be a buyer in
one relationship and a supplier in another.

**Decision:**

- Organizations link through an explicit `org_relationships` row between exactly two organizations,
  with each side's role stored on the relationship.
- Lifecycle: lead → invited → (changes requested) → pending confirmation → active → suspended / ended.
  Every step is an append-only `relationship_events` row.
- Sharing is purpose-specific: `relationship_permissions` holds one row per scope (identity/contact,
  product catalogue, price list, primary orders, order status, selected sales summary), granted by
  the data owner and confirmed by both sides. There is no "all data" scope.
- RLS reads shared data only through `has_relationship_scope(owner_org, partner_org, scope)`, which
  is true only while the relationship is active.
- There is no supply-chain tree in the schema. Nothing walks relationships to grant access.

**Consequences:** Suspending or ending a relationship cuts access immediately while historical
transactions stay readable. Adding a new kind of sharing means adding a scope, a policy and a test,
never widening an existing scope. Details: `docs/CONNECTED_ORGANIZATIONS.md`.
