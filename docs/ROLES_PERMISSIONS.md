# Roles and permissions

Every organization gets four **system roles**, seeded on sign-up. Owner/Admin can create custom roles
from the same permission keys. Permissions are checked in RLS and again on the server
(server actions, Edge Functions). Hiding a button is never the control.

Source: sections 3, 10, 11 and 13 of
[PRD/Connected_SFA_Final_App_Explanation_v2_1.md](PRD/Connected_SFA_Final_App_Explanation_v2_1.md).

## Roles

| Role key | Name | Typical person |
| --- | --- | --- |
| `owner_admin` | Owner / Admin | Business owner, admin who configures the organization |
| `sales_manager` | Sales Manager / Supervisor | Plans field work and reviews the team |
| `sales_executive` | Sales Executive | Field user who visits outlets and captures orders |
| `accounts_finance` | Accounts / Finance | Office user who records receipts and maintains outstanding |
| *(partner)* | Connected partner access | A user of **another** organization, acting in their own workspace, seeing only what an Active relationship shares |

A person can hold different roles in different organizations (one membership each).
Retailers are never users and have no role.

## Legend

| Mark | Meaning |
| --- | --- |
| **Yes** | Allowed by default |
| **Team** | Allowed for self and people below in the hierarchy (or their assigned customers) |
| **Own** | Allowed only for own records / own assigned customers / own plan |
| **Cfg** | Off by default; Owner/Admin can grant it to the role |
| **Scope** | Partner only, and only when the named relationship scope is granted and Active |
| — | Never. Not configurable |

## Matrix: critical actions

| Action | Permission key | Owner / Admin | Sales Manager | Sales Executive | Accounts / Finance | Connected partner |
| --- | --- | --- | --- | --- | --- | --- |
| Create / edit customer | `customer.edit` | Yes | Team | Cfg (propose new outlet, edit contact of assigned outlet) | — | — |
| Resolve possible duplicate | `customer.dedupe` | Yes | Cfg | — | — | — |
| Create / change tour plan | `tour_plan.edit` | Yes | Team | — | — | — |
| Check in / check out at an outlet | `visit.execute` | Cfg (owner-only businesses) | Cfg | Own (assigned plan or unplanned with reason) | — | — |
| Override visit result | `visit.override` | Yes (never own visit) | Team (never own visit) | — | — | — |
| Create order | `order.create` | Yes | Team | Own (assigned customers, during a visit) | Cfg (office order entry) | Scope `primary_orders` (buyer creates a primary order in its own workspace) |
| Accept order | `order.accept` | Yes | Cfg | — | Cfg | Scope `primary_orders` (buyer acknowledgement, where required) |
| Cancel order (with reason) | `order.cancel` | Yes | Team | Cfg (own order before acceptance) | — | — |
| Record fulfilment | `order.fulfil` | Yes | Cfg | — | Cfg | — |
| Record receipt / allocate | `receipt.record` | Yes | — | — | Yes | — |
| View outstanding | `outstanding.view` | Yes | Cfg (summary of team's customers) | Cfg (read-only, assigned outlets) | Yes | — |
| Manage relationships (invite, accept, suspend, end) | `relationship.manage` | Yes | — | — | — | (their own Owner/Admin acts for their side) |
| Share catalogue / prices with a partner | `relationship.share` | Yes | — | — | — | Receives only |
| Edit products and price lists | `catalogue.edit` | Yes | Cfg | — | Cfg | — |
| Manage users, roles, settings | `team.manage`, `org.settings` | Yes | — | — | — | — |
| View audit history | `audit.view` | Yes | Cfg (own team) | — | Cfg (finance records) | — |

Notes:

- **Record receipt is never available to the Sales Executive role**, and cannot be granted to it.
  The field app has no receipt or collection screen ([ADR 0010](adr/0010-no-retailer-user-no-field-collection.md)).
- "Never own visit": nobody can override a result on a visit they performed.
- A Sales Executive's customer edits never change location, status, credit or assignment; those need
  `customer.edit` at Team level or above.
- Receipt entry ships per D6 ([OPEN_DECISIONS.md](OPEN_DECISIONS.md)); the permission exists from Phase 0.

## Connected partner access

Partner access is not a role inside the other organization. It is a set of scopes on an Active
relationship ([CONNECTED_ORGANIZATIONS.md](CONNECTED_ORGANIZATIONS.md)). Inside their own workspace,
a partner user also needs a local permission to use it:

| Scope (granted by data owner) | What the partner sees | Partner's local permission |
| --- | --- | --- |
| `identity_contact` | Name, business type, contact person, phone/email, address | `relationship.view` |
| `product_catalogue` | Shared products, units, attributes | `catalogue.edit` to accept mappings |
| `price_list` | Price lists scoped to this relationship | `catalogue.edit` |
| `primary_orders` | Create/see primary orders between the two orgs | `order.create`, `order.accept` |
| `order_status` | Status history of their primary orders | `order.view` |
| `sales_summary` | Aggregated sales numbers agreed in the relationship | `reports.view` |

Never shared under any scope: outlets/customers, employees, visits and evidence, attendance,
receipts/outstanding of other customers, audit logs.
