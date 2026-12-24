import Link from "next/link";
import styles from "./marketing.module.css";
import chrome from "@/components/site/site.module.css";

const STEPS = [
  { title: "Assign shops", note: "The distributor assigns a beat of shops to a salesman for the day." },
  { title: "Start the day", note: "Start Day records attendance and turns on location tracking until End Day." },
  { title: "Check in at the shop", note: "Check-in works only inside the shop radius, with a camera photo." },
  { title: "Check out at the shop", note: "Check-out needs a fresh location inside the radius and a second photo, plus an outcome." },
  { title: "See the whole day", note: "Live map, route and distance, visited and unvisited shops, and suspicious activity." },
];

export default function Home() {
  return (
    <>
      <section className={chrome.intro}>
        <p className={chrome.eyebrow}>For distributors and wholesalers</p>
        <h1 className={chrome.h1}>Track every movement. Verify every shop visit.</h1>
        <p className={chrome.lede}>
          Two Android apps on one backend: an Admin app for the distributor and a Salesman app for the field
          team. See where your salesmen went, which shops they really visited and how long they stayed, with
          location and photo evidence.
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
            <div className={styles.card}><h3 className={styles.h3}>Tracking only on duty</h3><p className={styles.muted}>Location is recorded between Start Day and End Day, with a visible notification. Never outside working hours.</p></div>
            <div className={styles.card}><h3 className={styles.h3}>Fake GPS refused</h3><p className={styles.muted}>Check-in is refused when the phone reports a mock location.</p></div>
          </div>
        </section>
      </div>
    </>
  );
}
