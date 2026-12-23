import Link from "next/link";
import { redirect } from "next/navigation";
import { homePath } from "@/lib/auth/roles";
import { getCurrentMembership, getUser } from "@/lib/auth/session";
import styles from "./overview.module.css";

// Signed-in users go straight to their role home (or workspace onboarding).
// Signed-out visitors see the project overview with sign-in links.
// Content mirrors docs/PRD/PRD-summary.md and docs/OPEN_DECISIONS.md; update those first.

export const metadata = { title: "Project overview" };

const LOOP = ["Plan", "Track", "Verify", "Execute", "Measure", "Improve"];

const CLIENTS = [
  { name: "Web admin", tech: "Next.js · App Router", who: "Owner, Admin, Manager, Accounts", items: ["Org setup wizard", "Customers, territories, beats", "Visit review queue", "Dashboards"] },
  { name: "Field app", tech: "PWA · /field", who: "Sales Executive", items: ["Attendance", "Today's plan", "Check-in / check-out", "Outcome and order capture"] },
];

const BACKEND = [
  { name: "Auth", note: "Email and password for every role" },
  { name: "Postgres + PostGIS", note: "Org-owned records, geo distance" },
  { name: "Row Level Security", note: "Membership and role checks" },
  { name: "Edge Functions", note: "verify-visit, import-customers" },
  { name: "Storage", note: "Visit evidence" },
  { name: "Audit log", note: "Every override and sensitive change" },
];

const PACKAGES = ["types", "geo", "validation", "ui", "supabase-client"];

const PHASES = [
  { id: "0", name: "Foundation", scope: "Architecture, data model, roles matrix, RLS, workflow specs", state: "now" },
  { id: "1", name: "SFA MVP", scope: "Org setup, beats, tour plans, attendance, check-in/out, review, basic orders, dashboards", state: "next" },
  { id: "2", name: "Connected network", scope: "Invitations, relationship approval, scoped sharing, primary orders", state: "later" },
  { id: "3", name: "Advanced", scope: "Offline hardening, follow-ups, targets, finance receipts, integrations", state: "later" },
];

const VERIFY = [
  { label: "Verified", cls: "verified" },
  { label: "Needs Review", cls: "review" },
  { label: "Low Confidence", cls: "pending" },
  { label: "Rejected", cls: "rejected", note: "manager only" },
];

const DECISIONS = [
  { id: "D1", q: "Field app: PWA (location at check-in/out) or native Android (background route)?" },
  { id: "D2", q: "Targets in the MVP, or later?" },
  { id: "D3", q: "Phase 1 audience: distributors only, or distributors and manufacturers?" },
];

const RULES = [
  "Each organization owns its workspace and customer data",
  "Retailers are customer records, never app users",
  "Salespeople never collect or record payments",
  "Order status and payment status are separate",
  "GPS is evidence, not proof; every override is audited",
  "Offline events never silently disappear",
];

export default async function Overview() {
  if (await getUser()) redirect(homePath(await getCurrentMembership()));
  return (
    <div className={styles.page}>
      <header className={styles.top}>
        <div className={styles.mark}>
          <span className={styles.logo} aria-hidden>FS</span>
          <span>Field Sales Platform</span>
        </div>
        <nav className={styles.authLinks}>
          <Link href="/login" className={styles.signIn}>Sign in</Link>
          <Link href="/signup" className={styles.createWs}>Create workspace</Link>
        </nav>
      </header>

      <section className={styles.hero}>
        <p className={styles.eyebrow}>Connected Distribution &amp; Field Sales Force Automation</p>
        <h1 className={styles.title}>
          Know which visits really happened,
          <br />
          and what they sold.
        </h1>
        <p className={styles.lede}>
          A multi-organization SFA platform for distribution businesses. Each organization plans its beats,
          verifies market visits, captures orders and measures execution, in its own workspace, with its own data.
        </p>
        <ol className={styles.loop}>
          {LOOP.map((step, i) => (
            <li key={step}>
              <span className={styles.loopNum}>{String(i + 1).padStart(2, "0")}</span>
              {step}
            </li>
          ))}
        </ol>
      </section>

      <section className={styles.section}>
        <h2 className={styles.h2}>System architecture</h2>
        <div className={styles.arch}>
          <div className={styles.col}>
            <h3 className={styles.colTitle}>Clients</h3>
            {CLIENTS.map((c) => (
              <article key={c.name} className={styles.card}>
                <div className={styles.cardHead}>
                  <strong>{c.name}</strong>
                  <span className={styles.tech}>{c.tech}</span>
                </div>
                <p className={styles.who}>{c.who}</p>
                <ul className={styles.list}>
                  {c.items.map((it) => <li key={it}>{it}</li>)}
                </ul>
              </article>
            ))}
          </div>

          <div className={styles.bridge} aria-hidden>
            <span>HTTPS · JWT</span>
          </div>

          <div className={styles.col}>
            <h3 className={styles.colTitle}>Supabase backend</h3>
            <div className={styles.backend}>
              {BACKEND.map((b) => (
                <div key={b.name} className={styles.tile}>
                  <strong>{b.name}</strong>
                  <span>{b.note}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className={styles.packages}>
          <span className={styles.pkgLabel}>Shared packages</span>
          {PACKAGES.map((p) => <code key={p} className={styles.pkg}>{p}</code>)}
        </div>
      </section>

      <section className={styles.split}>
        <div className={styles.section}>
          <h2 className={styles.h2}>Visit verification</h2>
          <p className={styles.muted}>
            Check-in and check-out location are scored on the server. Raw evidence is kept separately from the result.
          </p>
          <div className={styles.pills}>
            {VERIFY.map((v) => (
              <span key={v.label} className={`${styles.pill} ${styles[v.cls]}`}>
                {v.label}
                {v.note && <em> · {v.note}</em>}
              </span>
            ))}
          </div>
        </div>
        <div className={styles.section}>
          <h2 className={styles.h2}>Ground rules</h2>
          <ul className={styles.rules}>
            {RULES.map((r) => <li key={r}>{r}</li>)}
          </ul>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.h2}>Roadmap</h2>
        <ol className={styles.phases}>
          {PHASES.map((p) => (
            <li key={p.id} className={`${styles.phase} ${styles[p.state]}`}>
              <span className={styles.phaseId}>Phase {p.id}</span>
              <strong>{p.name}</strong>
              <span className={styles.phaseScope}>{p.scope}</span>
              {p.state === "now" && <span className={styles.nowTag}>In progress</span>}
            </li>
          ))}
        </ol>
      </section>

      <section className={styles.section}>
        <h2 className={styles.h2}>Open decisions</h2>
        <div className={styles.decisions}>
          {DECISIONS.map((d) => (
            <div key={d.id} className={styles.decision}>
              <span className={styles.decId}>{d.id}</span>
              <p>{d.q}</p>
              <span className={styles.open}>Open</span>
            </div>
          ))}
        </div>
      </section>

      <footer className={styles.foot}>
        Product spec: docs/PRD/Connected_SFA_Final_App_Explanation_v2_1.md · Phase 1 in progress
      </footer>
    </div>
  );
}
