# Design system: "Ledger"

The UI should feel like a well-kept business ledger: calm, dense, precise. It must not look like a
generic AI-generated dashboard.

## What we avoid (and why)

| Avoid | Use instead |
| --- | --- |
| Purple/indigo gradients, glow, glass blur | Flat surfaces, one brand colour |
| Inter + rounded 16 px cards everywhere | IBM Plex Sans, 4 px radius, bordered panels |
| Big soft shadows | 1 px borders; shadow only on popovers |
| Emoji and decorative icons in UI copy | Words; icons only where they speed scanning |
| Huge KPI cards with sparklines | One bordered KPI strip, tabular numbers |
| Colour-only status | Colour + text label, always |

## Colour

| Token | Hex | Use |
| --- | --- | --- |
| `--paper` | `#f6f4ef` | App background (warm, not white) |
| `--surface` | `#ffffff` | Panels, tables, cards |
| `--surface-2` | `#efece4` | Table headers, subtle fills |
| `--line` | `#dedad0` | Borders and dividers |
| `--ink` | `#1b2320` | Primary text, sidebar background |
| `--ink-2` | `#48524e` | Secondary text |
| `--ink-3` | `#7a817d` | Labels, captions |
| `--brand` | `#1f5546` | Primary buttons, links, active nav (deep ledger green) |
| `--marigold` | `#c8741f` | "Today", "act now", phase tags; use sparingly |

Why green + marigold: green reads as "money, growth, verified" for Indian business owners; marigold
is warm, local and different from the usual SaaS blue/purple.

### Status tones

Five tones, each a foreground on a pale background. Today they are defined in
`packages/ui/src/tokens.css` under visit-specific names; the tone is what matters.

| Tone | Foreground | Background | Token today | Means |
| --- | --- | --- | --- | --- |
| ok | `#2e7a4c` | `#e2f0e7` | `--st-verified` | Done, good, confirmed |
| warn | `#a8690f` | `#f7ebd6` | `--st-pending` | Needs a person to look, partial |
| bad | `#b3261e` | `#f6e1df` | `--st-rejected` | Failed, cancelled, overdue |
| info | `#2f5d9e` | `#e1e9f4` | `--st-review` | In flight, weak but not suspicious |
| mute | `#6b6f6c` | `#ecebe7` | `--st-missed` | Not started, no result yet |
| brand | `#1f5546` | `#e3ece8` | `--brand` / `--brand-tint` | Accepted / active agreement |

**Colour is always paired with the text label.** A pill never shows colour alone.

### Visit verification states

| Label | Tone |
| --- | --- |
| Verified | ok |
| Needs Review | warn |
| Low Confidence | info |
| Rejected | bad |
| Pending verification (not yet received by the server; not a result) | mute |

### Order states

| Label | Tone |
| --- | --- |
| Draft | mute |
| Submitted | info |
| Accepted / Confirmed | brand |
| Processing | info |
| Partially Fulfilled | warn |
| Fulfilled | ok |
| Cancelled | bad |

### Payment states

Shown next to the order state, never merged with it.

| Label | Tone |
| --- | --- |
| Unpaid | mute |
| Partially Paid | warn |
| Paid | ok |
| Overdue | bad |
| Disputed / On Hold | info |

### Relationship states

| Label | Tone |
| --- | --- |
| Lead · Invited · Changes requested · Pending confirmation | info |
| Active | brand |
| Suspended | warn |
| Rejected · Ended | mute |

### Sync states (field app)

| Label | Tone |
| --- | --- |
| Synced | ok |
| Pending | mute |
| Failed (with reason) | bad |

## Type

- **IBM Plex Sans** for UI (400, 500, 600). **IBM Plex Mono** for numbers, IDs, timestamps.
- Scale: 12 / 13 / 14 (body) / 16 / 20 / 24 / 32.
- Labels: 12 px, uppercase, 0.06 em tracking, `--ink-3`.
- Numbers always use tabular figures (`.num`).

## Layout

- 4 px spacing grid. Sidebar 232 px, dark ink. Content max 1280 px.
- Tables are the main pattern: dense rows (40 px), header on `--surface-2`.
- Detail opens in a right-side drawer, not a new page, for visits, customers and orders.
- Organization switcher at the top of the sidebar for users with more than one membership. The
  active organization name is always visible.

## Screens per user

Owner/Admin and Accounts work desktop-first (responsive). Sales Manager works desktop-first but the
review queue must work on a phone. The Sales Executive app is mobile-first, minimum taps, usable on
weak internet.

| User | Primary screens |
| --- | --- |
| Owner / Admin | Business dashboard · Organization setup (wizard) · Users & roles · Business network (relationships) · Customers · Products / prices · Territories / beats · Orders · Finance summary · Reports · Settings |
| Sales Manager / Supervisor | Team dashboard · Attendance · Tour plans · Outlet assignments · Live / last-known field status (only where supported, D1) · Visit review queue · Orders · Targets (D2) · Reports |
| Sales Executive | Today's Plan · Outlet list · Outlet profile · Check-in / check-out · Visit outcome · Order creation · Follow-ups · Attendance · Personal day summary |
| Accounts / Finance | Orders / receivables view · Receipt entry / import · Payment allocation · Reconciliation status · Outstanding · Audit history |

There is no retailer screen of any kind, and no payment or collection screen in the Sales Executive app.

## Mobile

- One primary action per screen, full-width, 52 px tall, `--brand`.
- Large touch targets (min 48 px). Status text next to colour.
- Works in bright sunlight: no light grey text on white for important info.
- Sync state visible on Home and on every queued item.

## Copy

- Plain verbs: "Start day", "Check in", "Approve location", "Accept order", "Record receipt".
- Reasons in plain words: "Checked in 340 m from the shop", not "geofence_fail".
- Never say "tracking" in the field app unless D1 = native and permission is granted.
