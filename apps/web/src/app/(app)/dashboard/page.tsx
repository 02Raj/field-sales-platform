import { StatusPill } from "@/components/StatusPill";
import styles from "./dashboard.module.css";

export const metadata = { title: "Dashboard" };

// MVP-0 step 6. Numbers below are placeholders until features/dashboard/queries.ts exists.
const KPIS = [
  { label: "Present today", value: "18 / 20" },
  { label: "Planned customers", value: "400" },
  { label: "Verified visits", value: "320" },
  { label: "Pending review", value: "50" },
  { label: "Missed", value: "30" },
];

const EXCEPTIONS = [
  { name: "Rahul Verma", assigned: 20, verified: 10, pending: 5, missed: 5, flag: "Mock location on 2 visits" },
  { name: "Amit Singh", assigned: 18, verified: 15, pending: 3, missed: 0, flag: "Poor GPS in market area" },
];

export default function DashboardPage() {
  return (
    <>
      <header className={styles.head}>
        <h1>Today</h1>
        <p>Field coverage across your team, with exceptions that need a decision.</p>
      </header>

      <section className={styles.kpis}>
        {KPIS.map((k) => (
          <div key={k.label} className={styles.kpi}>
            <div className={styles.kpiLabel}>{k.label}</div>
            <div className={`${styles.kpiValue} num`}>{k.value}</div>
          </div>
        ))}
      </section>

      <section>
        <h2 className={styles.h2}>Needs review</h2>
        <table className={styles.table}>
          <thead>
            <tr><th>Executive</th><th>Assigned</th><th>Verified</th><th>Pending</th><th>Missed</th><th>Why</th></tr>
          </thead>
          <tbody>
            {EXCEPTIONS.map((r) => (
              <tr key={r.name}>
                <td>{r.name}</td>
                <td className="num">{r.assigned}</td>
                <td className="num">{r.verified}</td>
                <td><StatusPill status="pending_review">{r.pending}</StatusPill></td>
                <td><StatusPill status="missed">{r.missed}</StatusPill></td>
                <td>{r.flag}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
