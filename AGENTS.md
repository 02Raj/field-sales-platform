# Rules for AI coding assistants (Cursor, Antigravity, Claude Code)

Before writing code, read `docs/ARCHITECTURE.md`, `docs/OPEN_DECISIONS.md` and the current step in
`docs/IMPLEMENTATION_PLAN.md`. Product source of truth for Phase 1:
`docs/PRD/Product_Explanation_Phase1.md` together with
`docs/adr/0012-two-apps-and-background-tracking.md`. They override
`docs/PRD/Visit_Tracking_Core_Features.md` (superseded) and ADR 0011 where they conflict.
`docs/PRD/Connected_SFA_Final_App_Explanation_v2_1.md` still describes later phases (orders,
connected organizations); where it conflicts with Phase 1, the Phase 1 document wins.

1. **Apps and open decisions.** The product is **two Expo apps on one Supabase backend**
   (ADR 0012, Android first): `apps/admin` for owner/admin/manager (never requests location) and
   `apps/sales` for salesmen (background location on duty only, rule 17). Shared mobile code lives
   in `packages/mobile-core`; never import one app from the other. `apps/web` is a **marketing
   website only** (D13): never add login, Supabase clients or app screens there. Phase 2 (orders,
   pricing, payments, targets) is out of Phase 1, but the schema must not block it. Check
   `docs/OPEN_DECISIONS.md` before implementing anything affected by an open decision (D2–D13,
   including D10 phone OTP + DLT, D11 map matching, D12 minimum radius). Never decide them in code.
   If a task needs one, stop and ask.
2. **Multi-org + memberships.** Every organization-owned table has `org_id`. A user can belong to
   several organizations through `memberships`; role and manager live on the membership. Every
   request runs in one active organization. RLS is always on and checks membership + permission;
   the server checks again. The service role key is used only in Edge Functions / server-only code,
   never in a browser or app bundle.
3. **Relationships never give blanket access.** Cross-organization reads go only through
   `has_relationship_scope(owner_org, partner_org, scope)` on an Active relationship. Customers,
   employees, visits, attendance and audit logs are never shared under any scope.
4. **Three separate concepts.** Employee hierarchy (`memberships`), business relationships
   (`org_relationships`) and customer-to-salesperson assignment (`customer_assignments`) are never
   merged or inferred from each other. No hard-coded supply-chain tree.
5. **Retailer is never a user.** No retailer login, app, portal or API. A retailer is a customer
   record of one organization. Duplicates are reviewed, never auto-merged. Customers are never
   deleted: use status + effective dates.
6. **Salesperson never records payments.** No payment, collection or receipt screen in the field app.
   `receipt.record` is for Accounts/Finance and Owner/Admin only.
7. **Order status and payment status are separate** columns and state machines. Order status changes
   only through `transition_order()` with history. Payment status is computed from allocations.
8. **Price snapshot on every order.** Order items store the applied price, discount and tax; later
   price list changes never rewrite an order.
9. **Server decides verification.** The field app collects evidence. Results are
   **Verified / Needs Review / Low Confidence / Rejected**, appended to `visit_verifications` only by
   `verify-visit` or `override_visit()` (reason required, never on own visit). Raw `visit_evidence` is
   insert-only. The engine never sets Rejected. Never use `pending_review`.
10. **Idempotency.** Visits, evidence, attendance and orders use client-generated UUIDs. Writes are
    upserts with `on conflict (id) do nothing`. Sync state is always visible; nothing is dropped silently.
11. **Two clocks.** Store device time (`*_at_device`) and server time (`*_at_server`). Trust only the server.
12. **Audit.** Sensitive mutations (roles, memberships, relationships, overrides, order status,
    prices, receipts) write to `audit_logs`, which is append-only.
13. **Schema changes** go in a new file under `supabase/migrations/`. Never edit an applied migration.
    Planned changes: `docs/SCHEMA_CHANGES_NEEDED.md`.
14. **Shared logic** (geo maths, enums, schemas) lives in `packages/`. Do not copy it into apps.
15. **UI.** Mobile apps use the theme from `@beatline/mobile-core` (`packages/mobile-core/src/theme`);
    the website uses `packages/ui/src/tokens.css`. Both carry the same Ledger values. No gradients,
    glass effects or emoji in the UI.
    Radius 4px. Borders before shadows. Colour always with a text label. Read `docs/DESIGN_SYSTEM.md`.
16. **Out of scope:** phone-call tracking of any kind; retailer apps; field collection; full ERP,
    accounting/GST, warehouse.
17. **Location and privacy.** Location is evidence, not proof. Only the Sales app collects it, and
    only between Start Day and End Day: a foreground service of type `location` with a persistent
    "On duty" notification, after a prominent disclosure and the user's permission. Never collect
    location outside a duty session, never hide the notification, and never claim continuous
    tracking: gaps (GPS off, app killed, no network) are recorded as data and shown to the owner.
    Offline events keep `source = offline` and are never shown as real-time verified.
18. **Feature folders.** New features go in `src/features/<feature>/` in `apps/admin` or `apps/sales`.
19. **Grants next to RLS.** New Supabase projects do not auto-grant table privileges, so RLS alone
    is not enough. Every migration that creates a table in `public` must, in the same migration and
    next to its RLS policies, `enable row level security` and `grant` to `authenticated` exactly the
    commands its policies allow (`select`, `insert`, `update`, `delete`). Never grant to `anon`;
    start with `revoke all on public.<table> from anon, authenticated;` because the local stack
    may still auto-grant. Pattern: `supabase/migrations/20261223000006_api_grants.sql`.
    `supabase/tests/schema_guard.test.sql` fails if any `public` table has RLS off, lacks a grant
    for `authenticated`, or grants anything to `anon`.
