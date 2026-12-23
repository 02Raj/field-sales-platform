#!/usr/bin/env node
// Sets up the GitHub backlog from "Connected SFA – Final Development Plan".
//
// What it does (safe to run twice: existing titles are skipped):
//   1. Creates labels "mvp-slice" and the "Later – Validate first" milestone.
//   2. Creates one EPIC per module (M0.1 … M3.7) with milestone = its phase.
//   3. Creates STORIES for every Phase 0 and Phase 1 feature (F1.1 … F8.4),
//      each with tasks + "Done when" acceptance criteria, linked to its epic as a sub-issue.
//      Stories in the 7-day slice get the label "mvp-slice".
//   4. Re-files the existing issues #1–#6 (closes #1 and #2 with a note, links #3–#6 to Phase 0 epics).
//   5. Adds everything to the project "Field Sales Platform – Development".
//
// Usage (from the repo root):
//   node scripts/setup-github-backlog.mjs --dry-run   # print what would happen
//   node scripts/setup-github-backlog.mjs             # do it
//
// Needs: GitHub CLI logged in with project scope (gh auth refresh -s project).

import { execFileSync } from "node:child_process";

const REPO = "02Raj/field-sales-platform";
const PROJECT = "Field Sales Platform – Development";
const DRY = process.argv.includes("--dry-run");
const PLAN = "docs/PRD/Development_Plan_Final.md";

const M = {
  0: "Phase 0 – Foundation",
  1: "Phase 1 – SFA MVP",
  2: "Phase 2 – Connected Network",
  3: "Phase 3 – Advanced",
  L: "Later – Validate first",
};

// ---------------------------------------------------------------- helpers
function gh(args, { json = false } = {}) {
  if (DRY) {
    console.log("  [dry-run] gh " + args.map((a) => (a.includes(" ") ? JSON.stringify(a) : a)).join(" ").slice(0, 160));
    return json ? null : "";
  }
  const out = execFileSync("gh", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  return json ? JSON.parse(out) : out.trim();
}

const existing = new Map(); // title -> number
function loadExisting() {
  if (DRY) return;
  const list = gh(["issue", "list", "--repo", REPO, "--state", "all", "--limit", "1000", "--json", "number,title"], { json: true });
  for (const i of list) existing.set(i.title, i.number);
}

let fakeNo = 100;
function createIssue({ title, body, labels, milestone }) {
  if (existing.has(title)) {
    console.log(`= exists  #${existing.get(title)}  ${title}`);
    return existing.get(title);
  }
  const url = gh([
    "issue", "create", "--repo", REPO, "--title", title, "--body", body,
    "--label", labels.join(","), "--milestone", milestone, "--project", PROJECT,
  ]);
  const number = DRY ? ++fakeNo : Number(url.split("/").pop());
  existing.set(title, number);
  console.log(`+ created #${number}  ${title}`);
  return number;
}

function linkSubIssue(parent, child) {
  if (DRY) return console.log(`  [dry-run] link #${child} under #${parent}`);
  const id = gh(["api", `repos/${REPO}/issues/${child}`, "--jq", ".id"]);
  try {
    gh(["api", "-X", "POST", `repos/${REPO}/issues/${parent}/sub_issues`, "-F", `sub_issue_id=${id}`]);
  } catch (e) {
    const msg = String(e.stderr || e.message);
    if (!/already|duplicate|exists/i.test(msg)) console.warn(`  ! could not link #${child} under #${parent}: ${msg.split("\n")[0]}`);
  }
}

const checklist = (items) => items.map((t) => `- [ ] ${t}`).join("\n");

function storyBody({ code, epic, tasks, done, notes }) {
  return [
    `**Feature:** ${code} · **Epic:** ${epic}`,
    `**Source:** \`${PLAN}\``,
    "",
    "## Tasks",
    checklist(tasks),
    "",
    "## Acceptance criteria (Done when)",
    checklist(done),
    notes ? `\n## Notes\n${notes}` : "",
  ].join("\n");
}

function epicBody({ scope, done, depends }) {
  return [
    "## Scope",
    scope,
    "",
    "## Done when",
    checklist(done),
    depends ? `\n**Depends on:** ${depends}` : "",
    "",
    `Stories are listed as sub-issues. Source: \`${PLAN}\``,
  ].join("\n");
}

// ---------------------------------------------------------------- data
// Epics. Stories are only written for Phase 0 and Phase 1; Phase 2/3 stories come later.
const EPICS = [
  // Phase 0
  { key: "M0.1", phase: 0, area: "area:backend", title: "Setup: repository, environments, CI/CD, monitoring",
    scope: "Repository, staging and production Supabase projects, Vercel, CI (lint, type check, tests, build), error monitoring.",
    done: ["A pull request runs checks and creates a preview"] },
  { key: "M0.2", phase: 0, area: "area:database", title: "Security: auth, workspace, roles, RLS, audit, private storage",
    scope: "Supabase Auth, organizations + memberships, role checks in RLS and on the server, audit logs, private storage policies.",
    done: ["Organization A cannot read or change B's data or files"] },
  { key: "M0.3", phase: 0, area: "area:docs", title: "Design: data model, permission matrix, workflow specs, UX prototype, GPS test",
    scope: "Data model (plan C4), permission matrix (plan Phase 0), workflow specs, UX prototype of key screens, GPS accuracy test on real phones.",
    done: ["Owner and tech lead approve"] },
  // Phase 1
  { key: "M1.1", phase: 1, area: "area:web", title: "Organization, users and teams", depends: "M0.2",
    scope: "Workspace details, invitations, roles, teams, setup wizard.", done: ["An owner sets up a team without developer help"] },
  { key: "M1.2", phase: 1, area: "area:web", title: "Shops (customer master)", depends: "M1.1",
    scope: "Shop master with history, CSV/Excel import, duplicate review, territory and salesperson assignment.",
    done: ["Import works and salespeople see only permitted shops"] },
  { key: "M1.3", phase: 1, area: "area:backend", title: "Products and pricing", depends: "M1.1",
    scope: "Catalogue, units, effective-dated price lists, rules, one server-side price service.",
    done: ["Unit, date, scheme and limit tests pass"] },
  { key: "M1.4", phase: 1, area: "area:web", title: "Territories, beats and tour plans", depends: "M1.2",
    scope: "Territory and beat as separate objects, date-wise and recurring tour plans, audited changes synced to the phone.",
    done: ["Every salesperson gets the correct dated plan"] },
  { key: "M1.5", phase: 1, area: "area:mobile", title: "Field app (PWA), attendance and offline", depends: "M1.4",
    scope: "Installable mobile-first PWA, attendance, Today's Plan, offline cache and queue, day summary.",
    done: ["Plan, visits and orders survive network loss and app restart, with no duplicates"] },
  { key: "M1.6", phase: 1, area: "area:backend", title: "Visits and verification", depends: "M1.5",
    scope: "Check-in/out, outcomes, server-side verification (Verified / Needs Review / Low Confidence / Rejected).",
    done: ["Every verification rule in plan B8 has a passing test"] },
  { key: "M1.7", phase: 1, area: "area:backend", title: "Orders", depends: "M1.3, M1.6",
    scope: "Order capture from visit or office, server validation, price snapshot, lifecycle, audit.",
    done: ["Repeated submit creates one order", "New prices do not change old orders"] },
  { key: "M1.8", phase: 1, area: "area:web", title: "Review and dashboards", depends: "M1.6, M1.7",
    scope: "Visit review queue, team view, owner/manager/salesperson dashboards, filters and drill-down.",
    done: ["Numbers match the underlying visits and orders"] },
  // Phase 2
  { key: "M2.1", phase: 2, area: "area:web", title: "Organization discovery and partner leads", scope: "Search organizations, partner leads.", done: ["Only allowed public details show"] },
  { key: "M2.2", phase: 2, area: "area:web", title: "Business relationships", scope: "Type, scope, owner; invite, accept, reject, change, suspend, end.", done: ["All relationship steps are audited"] },
  { key: "M2.3", phase: 2, area: "area:backend", title: "Purpose-based sharing, product feed and SKU mapping", scope: "Purpose permissions; product and price feed; accept/import; SKU mapping.", done: ["Removed permission removes access"] },
  { key: "M2.4", phase: 2, area: "area:backend", title: "Primary orders between organizations", scope: "Order from upstream seller, buyer acknowledgement, status, partial fulfilment.", done: ["Third parties see nothing"] },
  { key: "M2.5", phase: 2, area: "area:web", title: "Partner summaries", scope: "Selected sales summary, permitted channel performance.", done: ["Only approved figures show"] },
  { key: "M2.6", phase: 2, area: "area:web", title: "C&F participation", scope: "Assigned dispatch coordination only.", done: ["No beat or visit screens for C&F"] },
  // Phase 3
  { key: "M3.1", phase: 3, area: "area:mobile", title: "Offline hardening", scope: "Conflict handling, recovery, diagnostics.", done: ["Repeated network tests pass"] },
  { key: "M3.2", phase: 3, area: "area:backend", title: "Advanced visit signals", scope: "Impossible travel, repeated coordinates, overlaps, patterns.", done: ["Flags go to review, not auto-rejection"] },
  { key: "M3.3", phase: 3, area: "area:mobile", title: "Follow-ups", scope: "Lists, reminders, closing.", done: ["Each follow-up has an owner and date"] },
  { key: "M3.4", phase: 3, area: "area:web", title: "Targets", scope: "Targets by salesperson and team, achievement.", done: ["Matches report formulas"] },
  { key: "M3.5", phase: 3, area: "area:backend", title: "Receipts and outstanding", scope: "Entry/import, allocation, payment statuses, manual reconciliation, overdue, disputes, audit.", done: ["Matches sample records"] },
  { key: "M3.6", phase: 3, area: "area:web", title: "Advanced reports and export", scope: "More filters, export.", done: ["Exports follow permissions"] },
  { key: "M3.7", phase: 3, area: "area:backend", title: "Integrations (accounting/ERP, payment data)", scope: "Import and export.", done: ["Retries make no duplicates"] },
  // Later
  { key: "L.1", phase: "L", area: "area:docs", title: "Later scope: C&F dispatch, warehouse, accounting/GST, manufacturing, retailer apps",
    scope: "Separate product scope. Build only if validated.", done: ["A separate validated product decision exists"] },
];

// Stories. slice = true -> part of the 7-day MVP slice (label mvp-slice).
const STORIES = [
  // ---------- Phase 0
  { epic: "M0.1", code: "M0.1-a", slice: true, area: "area:backend", title: "Error monitoring and alerts",
    tasks: ["Add error reporting to web app", "Alert on failed deploys and edge function errors", "Enable Supabase backups"],
    done: ["A thrown error in staging appears in the monitoring tool", "Backups are scheduled"] },
  { epic: "M0.2", code: "M0.2-a", slice: true, area: "area:database", title: "Memberships model and RLS helpers",
    tasks: ["Tables: organizations, profiles, memberships, invitations, teams", "private.has_role(org, roles[]) helper (plan C5)", "RLS on every table, separate select/insert/update policies"],
    done: ["A user in two orgs sees each org's data only inside that org", "Policies tested with pgTAP for two organizations"] },
  { epic: "M0.2", code: "M0.2-b", slice: true, area: "area:database", title: "Audit log for sensitive changes",
    tasks: ["audit_logs table", "Triggers on role changes, visit reviews, order status, shop location"],
    done: ["Every sensitive change records actor, time, before and after"] },
  { epic: "M0.2", code: "M0.2-c", slice: true, area: "area:backend", title: "Private storage for photos and documents",
    tasks: ["Private bucket per org path", "Storage policies checking membership", "Signed URLs for viewing"],
    done: ["Org B cannot read Org A's photo even with the path"] },
  { epic: "M0.3", code: "M0.3-a", slice: true, area: "area:design", title: "UX prototype of key screens",
    tasks: ["Field: Today's Plan, check-in, outcome, order", "Manager: dashboard, review queue", "Owner: setup wizard"],
    done: ["Owner and tech lead approve the prototype"] },
  { epic: "M0.3", code: "M0.3-b", slice: true, area: "area:mobile", title: "GPS accuracy test on real phones",
    tasks: ["Test browser geolocation on 3+ budget Android phones (Xiaomi, Realme, Vivo/Oppo)", "Record accuracy indoors, in markets, outdoors", "Confirm 100 m radius and 50 m poor-accuracy values"],
    done: ["Results written in docs with recommended starting values"] },
  // ---------- M1.1
  { epic: "M1.1", code: "F1.1", slice: true, area: "area:web", title: "Workspace creation and settings",
    tasks: ["Owner sign-up creates organization + owner membership", "Details: name, business type, location, time zone", "Settings page"],
    done: ["A new owner creates a workspace and lands on the setup wizard"] },
  { epic: "M1.1", code: "F1.2", slice: true, area: "area:web", title: "Invite users, assign role, deactivate",
    tasks: ["Invite by email/phone", "Roles: owner, admin, manager, sales, accounts", "Deactivate without deleting history"],
    done: ["Invited user joins with the given role", "Deactivated user cannot sign in to the org"] },
  { epic: "M1.1", code: "F1.3", slice: true, area: "area:web", title: "Teams and reporting managers",
    tasks: ["Create teams", "Set reporting manager", "Manager sees only own team"],
    done: ["Manager list views show only their team members"] },
  { epic: "M1.1", code: "F1.4a", slice: true, area: "area:web", title: "Setup checklist (simple wizard)",
    tasks: ["Steps: Organization → Team & Roles → Customers → Products & Pricing → Territories & Beats → Tour Plans → Go Live", "Show what is missing before a salesperson can work"],
    done: ["Checklist shows correct done/missing state for each step"] },
  { epic: "M1.1", code: "F1.4b", slice: false, area: "area:web", title: "Full guided setup wizard",
    tasks: ["Step-by-step forms with progress", "Resume later"], done: ["An owner completes setup without leaving the wizard"] },
  // ---------- M1.2
  { epic: "M1.2", code: "F2.1", slice: true, area: "area:web", title: "Shop master with status and history",
    tasks: ["Fields from plan B11", "Coordinates (PostGIS)", "Status + effective dates; never delete"],
    done: ["Closing or moving a shop keeps its history"] },
  { epic: "M1.2", code: "F2.2", slice: true, area: "area:web", title: "CSV/Excel shop import",
    tasks: ["Upload, column mapping, validation", "Error report per row"],
    done: ["500-row file imports; bad rows are reported, good rows saved"] },
  { epic: "M1.2", code: "F2.3a", slice: true, area: "area:web", title: "Duplicate warning on create/import (phone match)",
    tasks: ["Warn when phone already exists in the org"], done: ["Same phone in same org shows a warning, never auto-merges"] },
  { epic: "M1.2", code: "F2.3b", slice: false, area: "area:web", title: "Duplicate review screen (name, address, phone)",
    tasks: ["Match by phone, name, address", "Review and resolve screen"], done: ["Possible duplicates are listed and resolved by a person"] },
  { epic: "M1.2", code: "F2.4", slice: true, area: "area:web", title: "Shop assignment to territory and salesperson",
    tasks: ["Assign with history", "RLS: salesperson sees only assigned shops"], done: ["Salesperson sees only permitted shops"] },
  // ---------- M1.3
  { epic: "M1.3", code: "F3.1", slice: true, area: "area:web", title: "Product catalogue with units and conversions",
    tasks: ["Products, SKU, category", "Units and pack/case/unit conversions where configured"], done: ["Order in cases converts to units correctly"] },
  { epic: "M1.3", code: "F3.2a", slice: true, area: "area:backend", title: "Price list with effective dates",
    tasks: ["One price list per buyer type", "Effective from/to dates"], done: ["Price on a date returns the effective price"] },
  { epic: "M1.3", code: "F3.2b", slice: false, area: "area:backend", title: "Price lists by buyer and relationship",
    tasks: ["Scope by seller, buyer/relationship, product, unit"], done: ["Different buyers get their own effective prices"] },
  { epic: "M1.3", code: "F3.3", slice: false, area: "area:backend", title: "Schemes, discounts, restrictions, MOQ, credit/order limits",
    tasks: ["Scheme and discount rules", "Customer restrictions", "Minimum order quantity", "Credit/order limits if enabled"], done: ["Scheme and limit tests pass"] },
  { epic: "M1.3", code: "F3.4", slice: true, area: "area:backend", title: "Server-side price service",
    tasks: ["One server function computes line totals, discounts, grand total", "Used by web and field app"], done: ["Client cannot change a price; server recomputes every order"] },
  // ---------- M1.4
  { epic: "M1.4", code: "F4.1", slice: true, area: "area:web", title: "Territories and beats",
    tasks: ["Territory and beat as separate tables", "Add shops to beat and order them"], done: ["A beat lists its shops in sequence"] },
  { epic: "M1.4", code: "F4.2a", slice: true, area: "area:web", title: "Date-wise tour plans",
    tasks: ["Assign beat or shops to a salesperson for a date", "Sequence and priority"], done: ["Salesperson sees the right shops for the date"] },
  { epic: "M1.4", code: "F4.2b", slice: false, area: "area:web", title: "Recurring tour plans and visit frequency",
    tasks: ["Weekly/recurring plans", "Visit frequency per shop"], done: ["Recurring plan generates correct dated stops"] },
  { epic: "M1.4", code: "F4.3", slice: true, area: "area:web", title: "Plan changes with audit trail",
    tasks: ["Reassign or update a plan", "Audit entry", "Change reaches the phone on next sync"], done: ["Changed plan shows on the phone after sync, with audit history"] },
  // ---------- M1.5
  { epic: "M1.5", code: "F5.1", slice: true, area: "area:mobile", title: "Installable PWA shell (field app)",
    tasks: ["/field route in the web app", "Manifest + service worker", "Mobile-first, few taps"], done: ["App installs on Android Chrome and opens offline"] },
  { epic: "M1.5", code: "F5.2", slice: true, area: "area:mobile", title: "Attendance: start and end day",
    tasks: ["Time + location", "Permission and accuracy states"], done: ["Denied or poor GPS is shown clearly and still records attendance"] },
  { epic: "M1.5", code: "F5.3", slice: true, area: "area:mobile", title: "Today's Plan screen",
    tasks: ["Shop list, profile, permitted history", "Navigation link", "Progress", "Pending follow-ups (simple list)"], done: ["Plan shows the right shops with progress"] },
  { epic: "M1.5", code: "F5.4a", slice: true, area: "area:mobile", title: "Basic offline: cache and queue with idempotency keys",
    tasks: ["IndexedDB cache of plan, shops, products, prices", "Queue with client_id per event/order", "Retry with backoff", "Pending / Synced / Failed states"], done: ["Network loss and app restart lose nothing and create no duplicates"] },
  { epic: "M1.5", code: "F5.4b", slice: false, area: "area:mobile", title: "Offline conflict handling",
    tasks: ["Detect conflicting edits", "Server wins; show conflicts"], done: ["Conflicting edits are detected and shown"] },
  { epic: "M1.5", code: "F5.5", slice: true, area: "area:mobile", title: "Day summary",
    tasks: ["Completed, pending, skipped, review-required"], done: ["Summary matches the day's visits"] },
  // ---------- M1.6
  { epic: "M1.6", code: "F6.1", slice: true, area: "area:mobile", title: "Visit check-in and check-out",
    tasks: ["Time, location, accuracy, distance from shop", "Duration on check-out"], done: ["Check-in stores all evidence; duration is calculated"] },
  { epic: "M1.6", code: "F6.2", slice: true, area: "area:mobile", title: "Visit outcome",
    tasks: ["Outcomes from plan B7", "Notes, follow-up date, optional photo"], done: ["Every visit ends with an outcome"] },
  { epic: "M1.6", code: "F6.3", slice: true, area: "area:backend", title: "Server-side visit verification",
    tasks: ["Rules from plan B8", "States: Verified, Needs Review, Low Confidence, Rejected", "Raw evidence separate from result", "Start values: radius 100 m, poor accuracy > 50 m, short visit < 3 min (configurable)"],
    done: ["Every B8 rule has a passing test", "No visit is auto-rejected on one GPS reading"] },
  // ---------- M1.7
  { epic: "M1.7", code: "F7.1", slice: true, area: "area:mobile", title: "Order capture (visit and office entry)",
    tasks: ["Create from visit or office", "Product, quantity, unit"], done: ["Order links to its visit or office source"] },
  { epic: "M1.7", code: "F7.2", slice: true, area: "area:backend", title: "Order validation and price snapshot",
    tasks: ["Server validates with price service", "Store price, discount, unit, product details on order_items"], done: ["Repeated submit creates one order", "New prices do not change old orders"] },
  { epic: "M1.7", code: "F7.3a", slice: true, area: "area:backend", title: "Basic order statuses: Submitted, Accepted, Cancelled",
    tasks: ["Status history table", "Cancel with reason"], done: ["Every status change is in history with actor and reason"] },
  { epic: "M1.7", code: "F7.3b", slice: false, area: "area:backend", title: "Full order lifecycle with partial fulfilment",
    tasks: ["Draft, Processing, Partially Fulfilled, Fulfilled", "fulfilments table"], done: ["Partial fulfilment updates status correctly"] },
  { epic: "M1.7", code: "F7.4", slice: true, area: "area:backend", title: "Order audit: owner, source, status history",
    tasks: ["Order owner and source fields", "Status history visible on order"], done: ["Order page shows who created it, from where, and every change"] },
  // ---------- M1.8
  { epic: "M1.8", code: "F8.1", slice: true, area: "area:web", title: "Visit review queue",
    tasks: ["Evidence view", "Approve / reject / adjust with reason", "Immutable history"], done: ["Manager decisions are recorded with reason, actor and time"] },
  { epic: "M1.8", code: "F8.2", slice: true, area: "area:web", title: "Team view: attendance, progress, last-known status",
    tasks: ["Today's attendance", "Plan progress per salesperson", "Last-known location"], done: ["Team view matches field data"] },
  { epic: "M1.8", code: "F8.3", slice: true, area: "area:web", title: "Dashboards: owner, manager, salesperson",
    tasks: ["Metrics from plan Part E with exact formulas and Asia/Kolkata time zone"], done: ["Numbers match the underlying visits and orders"] },
  { epic: "M1.8", code: "F8.4a", slice: true, area: "area:web", title: "Basic filters: date, salesperson, team",
    tasks: ["Date range, salesperson, team filters"], done: ["Filters change all dashboard numbers consistently"] },
  { epic: "M1.8", code: "F8.4b", slice: false, area: "area:web", title: "Full filters and drill-down",
    tasks: ["Organization, manager, territory, beat filters", "Drill-down to visits and orders"], done: ["Every number drills down to its records"] },
];

// Existing issues created on 23 Dec.
const EXISTING = {
  close: [
    { n: 1, note: "Done: the final development plan is ready (docs/PRD/Development_Plan_Final.md). 7-day scope = stories labelled `mvp-slice`." },
    { n: 2, note: "Decided by the final development plan:\n- D1 field app: **PWA** (F5.1), no native app in Phase 1\n- D2 targets: **Phase 3** (M3.4)\n- D3 Phase 1 audience: **one distributor** with a small team" },
  ],
  link: [
    { n: 3, epic: "M0.3" }, { n: 4, epic: "M0.2" }, { n: 5, epic: "M0.3" }, { n: 6, epic: "M0.1" },
  ],
};

// ---------------------------------------------------------------- run
console.log(DRY ? "DRY RUN: nothing will change\n" : "Setting up backlog…\n");

gh(["label", "create", "mvp-slice", "--repo", REPO, "--color", "c8741f", "--description", "Part of the 7-day MVP (Sprint 1)", "--force"]);
try {
  gh(["api", `repos/${REPO}/milestones`, "-f", `title=${M.L}`, "-f", "description=Separate product scope, build only if validated"]);
} catch { /* already exists */ }

loadExisting();

const epicNo = {};
for (const e of EPICS) {
  epicNo[e.key] = createIssue({
    title: `[Epic ${e.key}] ${e.title}`,
    body: epicBody(e),
    labels: ["type:epic", e.area],
    milestone: M[e.phase],
  });
}

for (const s of STORIES) {
  const epic = EPICS.find((e) => e.key === s.epic);
  const n = createIssue({
    title: `[${s.code}] ${s.title}`,
    body: storyBody({ code: s.code, epic: `${epic.key} ${epic.title}`, tasks: s.tasks, done: s.done }),
    labels: ["type:story", s.area, ...(s.slice ? ["mvp-slice"] : [])],
    milestone: M[epic.phase],
  });
  linkSubIssue(epicNo[s.epic], n);
}

for (const { n, note } of EXISTING.close) {
  gh(["issue", "close", String(n), "--repo", REPO, "--comment", note]);
  console.log(`x closed  #${n}`);
}
for (const { n, epic } of EXISTING.link) {
  gh(["issue", "edit", String(n), "--repo", REPO, "--add-label", "mvp-slice"]);
  linkSubIssue(epicNo[epic], n);
  console.log(`~ linked  #${n} under ${epic}`);
}

const sliceCount = STORIES.filter((s) => s.slice).length + EXISTING.link.length;
console.log(`\nDone. ${EPICS.length} epics, ${STORIES.length} stories (${sliceCount} items in the 7-day slice).`);
console.log('Next: in the project, filter "label:mvp-slice", select all, set Sprint = Sprint 1.');
