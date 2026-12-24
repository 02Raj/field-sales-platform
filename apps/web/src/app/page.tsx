import Link from "next/link";
import styles from "./marketing.module.css";
import chrome from "@/components/site/site.module.css";

const STEPS = [
  { title: "Assign shops", note: "The owner picks a salesperson, a date and the shops to visit." },
  { title: "Start the day", note: "The salesperson starts the day in the app. Time and location are recorded." },
  { title: "Check in at the shop", note: "Check-in works only near the shop, with a live photo." },
  { title: "Check out with an outcome", note: "Order placed, follow-up, shop closed or not interested, plus a note." },
  { title: "See planned vs visited", note: "The owner sees what was planned, what was visited and what was missed." },
];

export default function Home() {
  return (
    <>
      <section className={chrome.intro}>
        <p className={chrome.eyebrow}>For distributors and wholesalers</p>
        <h1 className={chrome.h1}>Know which shop visits really happened.</h1>
        <p className={chrome.lede}>
          One Android app for the owner and the sales team. Assign shops for the day, let salespeople check in
          only when they are at the shop, and see planned, visited and missed visits with proof.
        </p>
        <div className={styles.actions}>
          <Link href="/contact" className={styles.primary}>Request a demo</Link>
          <Link href="/features" className={styles.secondary}>See features</Link>
        </div>
      </section>

      <div className={styles.wrap}>
        <section className={styles.section}>
          <h2 className={styles.h2}>An owner&apos;s day at a glance</h2>
          <div className={styles.strip} aria-label="Example summary">
            <div><div className={styles.stripLabel}>Planned</div><div className={styles.stripValue}>48</div></div>
            <div><div className={styles.stripLabel}>Visited</div><div className={styles.stripValue}>41</div></div>
            <div><div className={styles.stripLabel}>Missed</div><div className={styles.stripValue}>5</div></div>
            <div><div className={styles.stripLabel}>Flagged</div><div className={styles.stripValue}>2</div></div>
          </div>
          <p className={styles.muted}>Example figures.</p>
        </section>

        <section className={styles.section}>
          <h2 className={styles.h2}>How it works</h2>
          <ol className={styles.steps}>
            {STEPS.map((s) => (
              <li key={s.title}>
                <h3 className={styles.h3}>{s.title}</h3>
                <p className={styles.muted}>{s.note}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className={styles.section}>
          <h2 className={styles.h2}>Built for Indian field sales</h2>
          <div className={styles.grid}>
            <div className={styles.card}><h3 className={styles.h3}>Works offline</h3><p className={styles.muted}>Visits are saved on the phone and sync when the network returns.</p></div>
            <div className={styles.card}><h3 className={styles.h3}>No live tracking</h3><p className={styles.muted}>Location is taken only at start of day, check-in and check-out. Easier on battery and on your team.</p></div>
            <div className={styles.card}><h3 className={styles.h3}>Fake GPS refused</h3><p className={styles.muted}>Check-in is refused when the phone reports a mock location.</p></div>
          </div>
        </section>
      </div>
    </>
  );
}
