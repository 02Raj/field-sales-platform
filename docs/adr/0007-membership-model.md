# ADR 0007: Users belong to organizations through memberships

**Status:** accepted · **Date:** 2026-12-23

**Context:** The v1.2 schema put `org_id`, `role` and `manager_id` on `profiles`, so a person could
work in only one organization. In a connected network, an owner may run two businesses, an accountant
may serve several, and partner users act in their own workspace while seeing a relationship.

**Decision:**

- `profiles` holds the person only (name, phone, email), one row per Supabase Auth user.
- `memberships` (`org_id`, `user_id`, `role_id`, `manager_id`, `path`, `status`) links a person to an
  organization. A user can have many memberships; one per organization.
- Roles are data (`roles`, `role_permissions`), seeded with four system roles per organization:
  Owner/Admin, Sales Manager/Supervisor, Sales Executive, Accounts/Finance.
- The employee hierarchy is per membership (ltree `path`), never across organizations.
- Each request runs in one *active organization*, chosen by the user and validated against
  memberships in RLS. People-owned rows reference `membership_id`, not `user_id`.
- Employee hierarchy, business relationships and customer assignments are three separate tables.

**Consequences:** All RLS helpers take an organization argument. Leaving an organization sets the
membership to `left` and keeps every historical record intact. Platform Super Admins stay outside
memberships (`platform_admins`).
