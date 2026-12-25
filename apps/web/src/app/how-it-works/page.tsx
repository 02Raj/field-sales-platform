import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/marketing/SiteChrome";
import styles from "@/components/marketing/site.module.css";

export const metadata = { title: "How it works" };

const DAY = [
  ["01", "Owner assigns shops", "Pick a salesperson, a date, and the shops for that day."],
  ["02", "Salesperson starts the day", "Start day records time and GPS. Check-in stays blocked until then."],
  ["03", "Open today’s list", "See assigned shops, distance, and a Maps link."],
  ["04", "Check in near the shop", "Stand within 100 m, take a live photo, then check in."],
  ["05", "Take an order if needed", "Enter quantity. Price comes from the default list and is saved on the order."],
  ["06", "Check out", "Record the outcome and a short note. Only one visit stays open at a time."],
  ["07", "End the day", "The summary shows completed, pending and missed shops."],
  ["08", "Owner reviews", "Open visit proof, accept or cancel orders, export the CSV report."],
];

export default function HowItWorksPage() {
  return (
    <>
      <SiteHeader />
      <main className={styles.page}>
        <p className={styles.kicker}>How it works</p>
        <h1 className={`${styles.h1} ${styles.h1Wide}`}>One working day, from plan to proof.</h1>
        <p className={styles.lede}>
          The owner plans. The salesperson records the visit. The server decides whether the visit looks sound.
        </p>

        <ol className={styles.steps} style={{ marginTop: 28 }}>
          {DAY.map(([num, title, body]) => (
            <li key={num}>
              <span className={styles.stepNum}>{num}</span>
              <div>
                <strong>{title}</strong>
                <p className={styles.muted} style={{ margin: "4px 0 0" }}>{body}</p>
              </div>
            </li>
          ))}
        </ol>

        <section className={styles.band}>
          <div className={styles.bandHead}>
            <h2 className={styles.h2}>Who does what</h2>
          </div>
          <div className={styles.grid}>
            <article className={styles.card}>
              <p className={styles.cardLabel}>Owner / manager</p>
              <h3>Plan and review</h3>
              <p>Team, shops, plans, proof, orders, targets and reports. This release does not need a separate desktop admin.</p>
            </article>
            <article className={styles.card}>
              <p className={styles.cardLabel}>Salesperson</p>
              <h3>Visit and order</h3>
              <p>Start day, visits, photo check-in, orders and check-out. The salesperson does not record payments.</p>
            </article>
            <article className={styles.card}>
              <p className={styles.cardLabel}>Retailer</p>
              <h3>No login</h3>
              <p>A shop is only a customer record. Retailers do not get an app or a portal.</p>
            </article>
          </div>
        </section>

        <section className={styles.band}>
          <div className={styles.bandHead}>
            <h2 className={styles.h2}>Common questions</h2>
          </div>
          <div className={styles.faq}>
            <details>
              <summary>Does Beatline track the salesperson all day?</summary>
              <p>No. Location is collected at start day, end day, check-in and check-out. Last seen uses those recorded points.</p>
            </details>
            <details>
              <summary>Can a salesperson check in from home?</summary>
              <p>Check-in is blocked when the phone is outside the shop radius. Mock location is refused.</p>
            </details>
            <details>
              <summary>What if the network is weak?</summary>
              <p>The visit stays on the phone and syncs later. The salesperson can see Synced, Pending or Failed.</p>
            </details>
            <details>
              <summary>Can the owner change a visit result?</summary>
              <p>Yes. An override needs a reason and cannot be done on the owner’s own visit.</p>
            </details>
          </div>
        </section>

        <section className={styles.ctaBand}>
          <h2>Try the same day with sample shops</h2>
          <p>Assign shops, check in, take an order, and review the proof.</p>
          <div className={styles.actions}>
            <Link href="/demo" className={styles.primary}>Walk through a sample day</Link>
            <Link href="/contact" className={styles.secondary}>Request a pilot</Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
