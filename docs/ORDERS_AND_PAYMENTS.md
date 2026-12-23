# Orders and payments

Source: sections 10, 11 and 14 of
[PRD/Connected_SFA_Final_App_Explanation_v2_1.md](PRD/Connected_SFA_Final_App_Explanation_v2_1.md).
State machines: [ADR 0008](adr/0008-order-and-payment-state-machines.md).

## Who creates orders

| Creator | When | Order source | Order owner (credited) |
| --- | --- | --- | --- |
| Sales Executive | During a visit to an assigned customer | `field_visit` | The salesperson |
| Office user with `order.create` (Owner/Admin, Sales Manager, Accounts if granted) | Phone/WhatsApp orders, corrections | `office` | Chosen salesperson, default the customer's assigned salesperson |
| Buyer organization (Phase 2) | Primary order to a connected seller | `partner` | Seller's relationship owner |

The retailer never creates an order and has no account.

| Kind | Seller | Buyer | Phase |
| --- | --- | --- | --- |
| Secondary | Distributor (the organization) | Customer / outlet record | 1 |
| Primary | Upstream org (e.g. Manufacturer) | Connected buyer org | 2 |

## Capture steps

1. Select the customer/outlet (or buyer organization for a primary order).
2. Select products from the seller's authorized catalogue.
3. Enter quantity and unit; pack/case/unit conversions only where configured.
4. Apply the effective price list (and discounts per D5).
5. Validate (table below).
6. Show item total, discount, tax fields if configured, and grand total. The screen never calls this an
   invoice or a GST invoice.
7. Submit; set order source and owner.
8. Follow the configured acceptance process (`org_settings.order_approval`).
9. Track fulfilment separately from payment.

## Validations

| Check | Rule | When it fails |
| --- | --- | --- |
| Catalogue | Product is active in the seller's catalogue (for primary orders: an accepted mapping exists) | Line blocked |
| Unit | Unit is the product's base unit or a configured conversion | Line blocked |
| Price list | An effective price list covers the product and unit on the order date | Line blocked: "No price for this product" |
| Minimum order quantity | `qty × factor ≥ min_order_qty` (product) or `min_qty` (price list item) | Line blocked with the minimum shown |
| Customer restrictions | Product allowed for the customer's category/customer (if restrictions configured) | Line blocked |
| Credit / order limit | If enabled: order total ≤ `order_limit`; outstanding + order total ≤ `credit_limit` | Order can be saved and submitted, flagged "over limit" for the approver |
| Assignment | Field users order only for their assigned customers | Order blocked |

Validations run on the device (offline, against the cached catalogue and price list) and again on the
server. The server result wins; an order that fails on the server stays visible with the reason.

## Price resolution and snapshot

Price lists are effective-dated and scoped by seller, buyer (customer, customer category or
relationship), product and unit. Most specific wins: customer → relationship → customer category →
default, effective on the order date.

Each `order_items` row stores the applied `unit_price`, `discount`, `tax_rate`, `line_total` and a
`price_snapshot` (price list id, item, effective dates). **Later price changes never rewrite an
existing order.** Editing a Draft re-prices it; a Submitted order keeps its snapshot unless an
authorized user re-prices it explicitly (audited).

## Order state machine

```
 Draft ──► Submitted ──► Accepted ──► Processing ──► Partially Fulfilled ──► Fulfilled
   │           │            │             │                  │
   └───────────┴────────────┴─────────────┴──────────────────┴──► Cancelled (reason required)
```

| State | Meaning | Entered by |
| --- | --- | --- |
| Draft | Being prepared; not submitted | Creator |
| Submitted | Sent into the seller's workflow | Creator |
| Accepted / Confirmed | Accepted per configured process (for primary orders: buyer acknowledgement where required) | `order.accept` |
| Processing | Being prepared for fulfilment | `order.fulfil` |
| Partially Fulfilled | Some quantity fulfilled | Fulfilment record |
| Fulfilled | All quantity fulfilled | Fulfilment record |
| Cancelled | Cancelled with reason and audit history | `order.cancel` |

- Every transition goes through `transition_order()` and writes `order_status_history`
  (from, to, reason, actor, actor's organization, time) and an audit row.
- Cancelling a Partially Fulfilled order cancels the remaining quantity only.
- A declined order is handled per **D8** (recommended: Cancelled with a reason code).
- Field-captured secondary orders follow the distributor's `order_approval` setting: none
  (Submitted → Accepted automatically), manager, or office.

## Payment state machine

Independent of the order state. An order can be **Fulfilled while Unpaid**.

```
 Unpaid ──► Partially Paid ──► Paid
   │              │
   └──────────────┴──► Overdue      (due date passed with balance > 0, D7)
 any ──► Disputed / On Hold ──► back to computed state
```

| State | Rule |
| --- | --- |
| Unpaid | Allocations = 0 |
| Partially Paid | 0 < allocations < grand total |
| Paid | Allocations ≥ grand total |
| Overdue | Balance > 0 and `due_date` < today (IST); daily job |
| Disputed / On Hold | Set manually by Accounts / Finance with reason; cleared manually |

Payment status is computed from `receipt_allocations` (plus the manual Disputed flag). Nobody sets
Paid by hand.

## Receipts (Accounts / Finance only)

The **salesperson does not collect payment or enter receipts**. There is no receipt, collection or
"payment received" screen in the field app, and the permission cannot be granted to the Sales
Executive role ([ADR 0010](adr/0010-no-retailer-user-no-field-collection.md)).

| Field | Notes |
| --- | --- |
| Customer (or buyer organization) | Required |
| Amount | > 0, INR |
| Date | Date received |
| Mode | Cash, UPI, bank transfer, cheque, other |
| Reference / UTR | UTR, cheque number or other reference |
| Receiving account | Which bank/UPI/cash account of the organization received it |
| Allocation | One or more orders and amounts; unallocated balance stays "on account" |
| Created by / verified by | Two people where the org enables verification; both with time |

- Receipts can be entered one by one or imported (CSV/Excel).
- A wrong receipt is **reversed** (new status + reason), never deleted.
- Every receipt, allocation and reversal is audited.
- Timing: per **D6** (recommended Phase 3, schema from Phase 0).

## Scope boundary

The app records operational sales activity. It is **not** the accounting ledger.

In scope: order capture, order and fulfilment status, basic receipt recording, allocation, payment
status, outstanding visibility for authorized office users.

Out of scope (first SFA release and core product): GST invoices and GST ledger, full accounting,
bank reconciliation engine, complex credit control, inventory and warehouse management. Integration
with an accounting system is a Phase 3 / Later item.
