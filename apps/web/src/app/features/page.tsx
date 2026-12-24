import { PageIntro } from "@/components/site/SiteChrome";
import styles from "../marketing.module.css";

export const metadata = { title: "Features" };

const OWNER = [
  { title: "Salespeople", note: "Add, edit and deactivate salespeople. A deactivated user cannot sync or check in." },
  { title: "Shops", note: "Name, owner, phone, address, area and GPS location. Add on a map, import from Excel, or capture on the first visit." },
  { title: "Visit plans", note: "Assign shops to a salesperson for a date. Repeat weekly." },
  { title: "Visit dashboard", note: "Planned, visited, missed and pending, per salesperson and date." },
  { title: "Visit detail", note: "Check-in and check-out time, duration, distance from the shop, photo, outcome, notes and flags." },
  { title: "Daily report", note: "One row per visit. Export to Excel or PDF." },
];

const SALES = [
  { title: "Start and end day", note: "Attendance with time and location. Check-ins are blocked until the day starts." },
  { title: "Today's visits", note: "Assigned shops with status, distance and directions." },
  { title: "Check-in near the shop", note: "Allowed only inside the shop radius, with a live camera photo." },
  { title: "Check-out with outcome", note: "Order placed, follow-up needed, shop closed, owner not available or not interested." },
  { title: "Offline", note: "Everything is saved on the phone first and synced later." },
];

const RULES = [
  "Outside the shop radius (100 m by default): check-in blocked or flagged",
  "GPS accuracy worse than 50 m: flagged",
  "Visit shorter than 3 minutes: flagged",
  "Mock location detected: check-in refused",
  "Phone time more than 10 minutes off server time: flagged",
];

function Cards({ items }: { items: { title: string; note: string }[] }) {
  return (
    <div className={styles.grid}>
      {items.map((i) => (
        <div key={i.title} className={styles.card}>
          <h3 className={styles.h3}>{i.title}</h3>
          <p className={styles.muted}>{i.note}</p>
        </div>
      ))}
    </div>
  );
}

export default function Features() {
  return (
    <>
      <PageIntro eyebrow="Features" title="One app, two roles." lede="The owner plans and reviews. The salesperson visits and records. The role decides which screens appear after login." />
      <div className={styles.wrap}>
        <section className={styles.section}><h2 className={styles.h2}>For the owner or manager</h2><Cards items={OWNER} /></section>
        <section className={styles.section}><h2 className={styles.h2}>For the salesperson</h2><Cards items={SALES} /></section>
        <section className={styles.section}>
          <h2 className={styles.h2}>Rules checked on the server</h2>
          <ul className={styles.list}>{RULES.map((r) => <li key={r}>{r}</li>)}</ul>
          <p className={styles.muted}>Flagged visits stay on the owner&apos;s dashboard. Nothing is deleted automatically.</p>
        </section>
      </div>
    </>
  );
}
