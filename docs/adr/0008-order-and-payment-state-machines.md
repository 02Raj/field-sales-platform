# ADR 0008: Separate order and payment state machines

**Status:** accepted · **Date:** 2026-12-23

**Context:** An order can be delivered and still unpaid, or paid in advance and not yet delivered.
One status column mixing both makes reports wrong. The salesperson captures orders but never handles
payments.

**Decision:**

- `orders.status` (`order_status`): Draft → Submitted → Accepted/Confirmed → Processing →
  Partially Fulfilled → Fulfilled; Cancelled (with reason) from any non-final state.
  Changes only through `transition_order()`, recorded in `order_status_history` and `audit_logs`.
- `orders.payment_status` (`payment_status`): Unpaid, Partially Paid, Paid, Overdue,
  Disputed/On Hold. Computed from `receipt_allocations` and the due date; Disputed is a manual
  flag set by Accounts/Finance.
- Receipts are recorded only by Accounts/Finance or Owner/Admin, never from the field app (ADR 0010).
- Every order item stores the applied price, discount and tax as a snapshot; later price list changes
  never rewrite an order.
- Open points are tracked as decisions: declined orders (D8), due date source (D7), receipt timing (D6).

**Consequences:** Reports pick the state machine they need (order value uses order status; outstanding
uses payment status). The UI always shows both statuses side by side, never merged.
Details: `docs/ORDERS_AND_PAYMENTS.md`.
