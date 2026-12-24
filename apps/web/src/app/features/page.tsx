import { PageIntro } from "@/components/site/SiteChrome";
import styles from "../marketing.module.css";

export const metadata = { title: "Features" };

const OWNER = [
  { title: "Salesmen", note: "Add, edit, activate or deactivate salesmen. One registered phone per salesman." },
  { title: "Shops", note: "Name, owner, phone, address, area, exact location, photo and a geofence radius per shop." },
  { title: "Territories and beats", note: "Group shops into beats and assign them to a salesman for a date." },
  { title: "Live map and routes", note: "Where each salesman is now, the route taken, stops and distance travelled." },
  { title: "Approvals", note: "Approve new shops registered in the field and review reasons for unvisited shops." },
  { title: "Alerts and reports", note: "Suspicious activity log, plus daily, weekly and monthly reports per salesman." },
];

const SALES = [
  { title: "Start and end day", note: "Attendance with location. Tracking runs only between Start Day and End Day." },
  { title: "Today's shops", note: "Assigned shops with status, distance and navigation." },
  { title: "Check-in at the shop", note: "Allowed only inside the shop radius, with a camera photo." },
  { title: "Check-out at the shop", note: "Fresh location inside the radius and a second photo. Visit duration is recorded." },
  { title: "Outcomes and reasons", note: "An outcome for every visit and a reason for every unvisited shop." },
  { title: "New shops and offline", note: "Register a new shop for approval. Everything is saved on the phone and synced later." },
];

const RULES = [
  "Outside the shop radius: check-in and check-out are blocked",
  "GPS accuracy too poor: the reading is rejected, not trusted",
  "Mock location detected: refused and logged",
  "Location turned off, impossible speed or sudden jumps: logged as suspicious activity",
  "Offline visits are marked offline and never shown as verified in real time",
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
      <PageIntro eyebrow="Features" title="Two apps, one record of the day." lede="The distributor plans and reviews in the Admin app. The salesman works in the Salesman app. Both share one backend." />
      <div className={styles.wrap}>
        <section className={styles.section}><h2 className={styles.h2}>Admin app: for the distributor</h2><Cards items={OWNER} /></section>
        <section className={styles.section}><h2 className={styles.h2}>Salesman app</h2><Cards items={SALES} /></section>
        <section className={styles.section}>
          <h2 className={styles.h2}>Rules checked on the server</h2>
          <ul className={styles.list}>{RULES.map((r) => <li key={r}>{r}</li>)}</ul>
          <p className={styles.muted}>Poor GPS is treated as a signal, not as proof of fraud. Nothing is deleted automatically.</p>
        </section>
      </div>
    </>
  );
}
