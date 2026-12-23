# KPI definitions

Every dashboard number follows this page. Source: section 15 of
[PRD/Connected_SFA_Final_App_Explanation_v2_1.md](PRD/Connected_SFA_Final_App_Explanation_v2_1.md).

## Common rules

- **Time zone:** `Asia/Kolkata` for every metric. A day is 00:00–23:59 IST; the date of an event is
  the IST date of its **server** timestamp (`*_at_server`), except visit dates, which use the plan
  date of the tour plan item they belong to.
- **Organization:** all metrics are inside one organization. Partner summaries use the same
  formulas on the data owner's side and expose only the aggregate.
- **Filters:** date range, team, manager, salesperson, territory, beat (where relevant).
  Manager filters include the whole subtree as of the event date (`reporting_history`).
- **Drill-down:** every number opens the list of visits or orders it was computed from.
- **Raw vs verified vs adjusted:** where a metric counts visits, the dashboard states which result
  it uses. "Engine result" = first `visit_verifications` row; "Current result" = latest row,
  including manager overrides. Default is current result.
- **Unplanned visits** (no tour plan item) are shown separately and never count towards planned metrics.
- Items `not_required` (approved leave/holiday, D4) and plan items cancelled or reassigned with an
  approved reason are excluded from the planned base.

## Metrics

| Metric | Formula | Includes | Excludes | Source event | Unverified visits count? |
| --- | --- | --- | --- | --- | --- |
| **Planned outlets** | `count(distinct customer_id)` of tour plan items in the period | Items of approved tour plans, status planned / completed / skipped / missed | `not_required`, cancelled, reassigned-away items (counted for the new assignee instead) | `tour_plan_items` | n/a |
| **Visited outlets** | `count(distinct customer_id)` of planned items with a check-in in the period | Any visit linked to a planned item | Unplanned visits | `visits.check_in_at_server` | **Yes**: any recorded visit, whatever its result |
| **Verified visits** | `count(visits)` whose current result is Verified | Planned and unplanned visits (shown split) | — | `visit_verifications` (latest) | No. Needs Review, Low Confidence and Rejected are shown as separate counts beside it; Pending verification shown separately too |
| **Visit coverage %** | Visited planned outlets ÷ planned outlets × 100 | as above | as above | as above | **Shown two ways:** "Coverage (all visits)" includes unverified; "Verified coverage" counts only outlets whose visit is Verified. The label always says which |
| **Productive visits** | `count(visits)` with an outcome marked productive in org settings (default: Order received; org may add e.g. "Sales opportunity") | Completed visits (checked out) | Visits without check-out | `visits.outcome` | Yes; Rejected visits excluded |
| **Order conversion %** | Visits with at least one order ÷ eligible completed visits × 100 | Eligible = checked-out visits, not Rejected. A visit with several orders counts once | Orders not linked to a visit (office orders) | `orders.visit_id` | Yes, except Rejected |
| **Order value** | `sum(orders.grand_total)` | Orders whose status is Submitted or later (Submitted, Accepted, Processing, Partially Fulfilled, Fulfilled), dated by `submitted_at` | Draft, Cancelled (unless the report explicitly shows them) | `orders`, `order_status_history` | n/a. Order value does not depend on the visit result; a report may add "orders from Verified visits only" as a filter |
| **Average order value** | Included order value ÷ count of included orders | same as Order value | same | `orders` | n/a |
| **Plan adherence %** | Completed planned items ÷ planned items × 100 | Completed = item has a checked-out visit on its plan date | `not_required`; cancelled/reassigned with an approved reason | `tour_plan_items.status` | Yes. Shown beside the verified share of completed items |
| **Receivables / outstanding** | Per customer: `sum(order grand_total) − sum(receipt allocations)` over orders not Cancelled, where Accepted or later | Finance-maintained receipts and allocations | Draft, Submitted, Cancelled orders; unallocated receipts are shown separately as "on account" | `orders`, `receipt_allocations` | n/a. **Never inferred from visit records** |
| **Overdue** | Outstanding of orders whose `due_date` < today (IST) | per D7 | — | `orders.due_date` | n/a |

Repeat orders: two orders from the same outlet on the same day count as two orders in Order value
and AOV, and as one visit in Order conversion.

## Targets (D2)

If targets ship in Phase 1 (D2 option B): **Sales achievement % = Order value of the person and
their subtree in the target month ÷ target value × 100**, using the Order value rules above and the
reporting line valid at each order's date.

## Pilot health (not shown to customers)

| Metric | Target |
| --- | --- |
| Visits Verified without review | > 80 % |
| Needs Review visits later set to Verified by a manager | < 5 % of all visits |
| Offline sync success | 99.9 %, zero lost orders |
| Daily active Sales Executives | > 90 % of licensed users |
