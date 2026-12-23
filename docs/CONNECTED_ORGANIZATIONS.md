# Connected organizations

Phase 2. Source: sections 4, 13 and 14 of
[PRD/Connected_SFA_Final_App_Explanation_v2_1.md](PRD/Connected_SFA_Final_App_Explanation_v2_1.md).
Decision record: [ADR 0006](adr/0006-connected-organizations.md).

Connected organizations are businesses that use the platform independently. A **business
relationship** links two of them for a defined commercial purpose. It does **not** merge their
workspaces and does **not** give access to everything.

## Rules

1. Every relationship is between exactly two organizations, for one purpose (e.g. Manufacturer X
   supplies Distributor Y in MP for brand Z).
2. Each side's role is stored on the relationship (supplier, buyer, C&F operations). A company can be a
   buyer in one relationship and a supplier in another. There is no supply-chain tree.
3. Sharing is **purpose-specific**: each scope is granted by the organization that owns the data and
   confirmed by both sides. There is no "share all" option.
4. Customers (outlets), employees, visits, attendance and finance data of other customers are never
   shared.
5. Every step is recorded in `relationship_events`, with actor, organization and time.
6. Retailers are never organizations on the platform and never join relationships.
7. C&F Agents can be connected as an operations participant; they are not given beats, visits or a
   salesperson workflow. Their dispatch workflow is "Later".

## Lifecycle

```
 lead ──► invited ──► (changes_requested ⇄ invited) ──► pending_confirmation ──► active
             │                                                                 │   ▲
             └──► rejected                                          suspended ◄┘   │
                                                                        │  └──────┘ resumed
                                                                        ▼
                                                                      ended  (from active or suspended)
```

| Step | Who | What happens | State after |
| --- | --- | --- | --- |
| 1 | Org A user with `relationship.manage` | Searches an existing platform organization, or creates a **partner lead** (name, contact) if B is not on the platform | `lead` |
| 2 | Org A | Proposes relationship type, roles, territory/brand/product scope, relationship owner, and the scopes A will share | `lead` |
| 3 | Org A | Sends the invitation (in-app for platform orgs, email/SMS link for leads) | `invited` |
| 4 | Org B user with `relationship.manage` | Accepts, rejects or requests changes. B may propose the scopes it will share | `pending_confirmation` / `rejected` / `changes_requested` |
| 5 | Both | Confirm relationship details and every sharing scope | — |
| 6 | System | All required confirmations present | `active` |
| 7 | Either side | Suspend (temporary) or end (permanent), with reason | `suspended` / `ended` |
| 8 | The suspending side | Resume | `active` |

A changed scope on an Active relationship (add, revoke) is an event of its own; adding a scope needs
both sides to confirm again, revoking needs only the granting side.

## Permission scopes

| Scope | Granted by | Partner sees | Partner can do |
| --- | --- | --- | --- |
| `identity_contact` | each side for itself | Name, business type, contact person, phone/email, address | Contact, show in network list |
| `product_catalogue` | supplier | Shared products, units, attributes, images | Accept/import products into own catalogue via mapping |
| `price_list` | supplier | Price lists scoped to this relationship | Use them on primary orders |
| `primary_orders` | supplier (seller) | Primary orders between the two | Buyer creates orders; seller accepts; buyer acknowledges where required |
| `order_status` | supplier (seller) | Status history and fulfilment of those orders | Follow up |
| `sales_summary` | the org whose sales are summarised | Aggregated numbers agreed in the relationship (e.g. monthly secondary sales value by brand and territory) | Read only. No outlet, visit or employee rows |

Implementation: `relationship_permissions` + `has_relationship_scope(owner_org, partner_org, scope)`
in RLS. See [DATABASE.md](DATABASE.md#shared-relationship-data).

## Suspend and end

| | Suspend | End |
| --- | --- | --- |
| Shared catalogue, price lists, summaries | Not readable by the partner while suspended | Not readable, permanently |
| New primary orders | Blocked | Blocked |
| Open primary orders | Stay visible to both sides; status changes allowed only to cancel or complete fulfilment | Same, then read-only |
| Historical orders and events | Readable by both sides | Readable by both sides |
| Product mappings already accepted | Kept; marked "source suspended" | Kept as local products; mapping `retired` |
| Restart | Resume by the suspending side | New relationship (new invitation) |

Nothing is deleted. Historical transactions belong to both sides' records.

## Catalogue sharing and SKU mapping

1. Supplier grants `product_catalogue` and marks which products are in the feed.
2. Buyer sees the feed and chooses, per product: **map** to an existing local product, **import** as
   a new local product, or **ignore**.
3. Each choice is a `product_mappings` row (`source_org_id`, `source_product_id`, `local_product_id`,
   status `proposed` → `accepted` / `rejected`), accepted explicitly by a buyer user.
4. Both IDs are kept forever: the buyer's own SKU for its own sales, the source ID for primary orders
   back to the supplier.
5. Supplier changes to a shared product (name, unit, MRP) show as "update available"; they are never
   applied to the buyer's local product automatically.

## Primary order flow between organizations

```
Buyer org (e.g. Distributor)                       Seller org (e.g. Manufacturer)
 creates primary order in own workspace  ─────────►  order row owned by seller (org_id = seller)
   lines use mapped source products                   kind = primary, buyer_org_id, relationship_id
   prices from relationship price list (snapshot)
                                                      Submitted → seller Accepts / Cancels (reason, D8)
 buyer sees status (order_status scope) ◄─────────    Processing → Partially Fulfilled → Fulfilled
```

- Alternatively the seller's user books the order for the buyer; then the buyer **acknowledges** it
  in their workspace before acceptance, where the relationship requires it.
- Order status and payment status stay separate ([ORDERS_AND_PAYMENTS.md](ORDERS_AND_PAYMENTS.md)).
- Both sides see the same `order_status_history`, each row recording the actor's organization.
- Primary orders need an Active relationship with `primary_orders` granted. Secondary orders
  (distributor → retailer) never involve a relationship.
