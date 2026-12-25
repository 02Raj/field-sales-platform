import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/marketing/SiteChrome";
import { FeatureVisual, FieldPreview, OwnerDashboard, VerificationPreview } from "@/features/marketing/ProductPreview";
import { Reveal } from "@/features/marketing/Reveal";
import styles from "@/components/marketing/site.module.css";
import preview from "@/features/marketing/preview.module.css";

const FEATURES = [
  {
    kind: "plan" as const,
    kicker: "Planning",
    title: "Daily visit planning",
    body: "The owner assigns shops to a salesperson for a date. The salesperson sees only that list, with distance and a Maps link.",
  },
  {
    kind: "gps" as const,
    kicker: "Check-in",
    title: "GPS-based check-in verification",
    body: "Check-in works only near the shop. The default radius is 100 m. The phone pre-checks. The server checks again.",
  },
  {
    kind: "photo" as const,
    kicker: "Evidence",
    title: "Live photo verification",
    body: "The salesperson takes a live camera photo at check-in. Gallery photos are not accepted.",
  },
  {
    kind: "duration" as const,
    kicker: "Time",
    title: "Visit duration tracking",
    body: "The server calculates duration from check-in to check-out. A visit under 3 minutes is marked Needs Review.",
  },
  {
    kind: "offline" as const,
    kicker: "Field use",
    title: "Offline support and sync",
    body: "Visits and orders stay on the phone when the network is weak. Sync state stays visible: Synced, Pending or Failed.",
  },
  {
    kind: "review" as const,
    kicker: "Review",
    title: "Owner dashboard and reports",
    body: "See planned, visited, missed and pending. Open visit proof, review orders, and export the daily CSV report.",
  },
];

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main className={styles.page}>
        <section className={styles.hero}>
          <div className={styles.heroCopy}>
            <p className={styles.kicker}>Field visit tracking</p>
            <h1 className={styles.h1}>Know Every Shop Your Sales Team Actually Visits.</h1>
            <p className={styles.lede}>
              Plan daily field visits, verify shop check-ins with GPS and live photos, and see your team’s actual performance — all from one simple platform.
            </p>
            <div className={styles.actions}>
              <Link href="/demo" className={styles.primary}>Explore Product</Link>
              <Link href="/contact" className={styles.secondary}>Request a Pilot</Link>
            </div>
          </div>
          <OwnerDashboard compact />
        </section>

        <Reveal>
          <div className={styles.facts}>
            <div>
              <strong>Stop fake visits</strong>
              <span>Check-in is blocked when the phone is away from the shop.</span>
            </div>
            <div>
              <strong>Keep visit proof</strong>
              <span>Time, GPS, distance and a live photo stay with the visit.</span>
            </div>
            <div>
              <strong>See missed shops</strong>
              <span>The owner dashboard shows planned, visited, missed and pending.</span>
            </div>
            <div>
              <strong>Review the day</strong>
              <span>Orders, targets and the CSV report sit on the same record.</span>
            </div>
          </div>
        </Reveal>

        <Reveal>
          <section className={styles.band}>
            <div className={styles.bandHead}>
              <p className={styles.kicker}>The problem</p>
              <h2 className={styles.h2}>A visit list is not proof that the shop was visited.</h2>
              <p className={styles.muted}>
                Distributors still chase the team for the day’s truth. Beatline records the plan, the visit and the evidence.
              </p>
            </div>
            <div className={styles.problem}>
              <div className={styles.problemCol}>
                <h3>Without a visit record</h3>
                <ul>
                  <li>Fake field visits are hard to spot.</li>
                  <li>Shop check-ins cannot be verified.</li>
                  <li>Missed outlets show up too late.</li>
                  <li>Daily reporting depends on phone calls.</li>
                </ul>
              </div>
              <div className={styles.problemCol}>
                <h3>With Beatline</h3>
                <ul>
                  <li>Check-in is allowed only near the shop.</li>
                  <li>A live photo is taken at the shop.</li>
                  <li>Missed shops stay on the owner’s list.</li>
                  <li>The day can be reviewed without calling the team.</li>
                </ul>
              </div>
            </div>
          </section>
        </Reveal>

        <Reveal>
          <section className={styles.band}>
            <div className={styles.bandHead}>
              <p className={styles.kicker}>Product</p>
              <h2 className={styles.h2}>The field day, from plan to proof.</h2>
              <p className={styles.muted}>Each step leaves a record the owner can open later.</p>
            </div>
            <div className={styles.featureRows}>
              {FEATURES.map((item) => (
                <article key={item.title} className={styles.featureRow}>
                  <div className={styles.featureCopy}>
                    <p className={styles.kicker}>{item.kicker}</p>
                    <h3>{item.title}</h3>
                    <p>{item.body}</p>
                  </div>
                  <FeatureVisual kind={item.kind} />
                </article>
              ))}
            </div>
          </section>
        </Reveal>

        <Reveal>
          <section className={styles.band}>
            <div className={styles.bandHead}>
              <p className={styles.kicker}>How it works</p>
              <h2 className={styles.h2}>Six steps from assignment to review.</h2>
            </div>
            <div className={styles.flow}>
              <div className={styles.flowItem}><span>01</span><strong>Owner assigns shops</strong><p>Salesperson, date and today’s outlets.</p></div>
              <div className={styles.flowItem}><span>02</span><strong>Salesperson starts the day</strong><p>Time and GPS. Check-in stays blocked until then.</p></div>
              <div className={styles.flowItem}><span>03</span><strong>Salesperson visits the shop</strong><p>Today’s list shows distance and a Maps link.</p></div>
              <div className={styles.flowItem}><span>04</span><strong>GPS and photo captured</strong><p>Live camera photo and a fresh location fix.</p></div>
              <div className={styles.flowItem}><span>05</span><strong>Server verifies the visit</strong><p>Verified, Needs Review or Low Confidence.</p></div>
              <div className={styles.flowItem}><span>06</span><strong>Owner reviews results</strong><p>Proof, missed shops, orders and the CSV report.</p></div>
            </div>
          </section>
        </Reveal>

        <Reveal>
          <section className={styles.band}>
            <div className={styles.bandHead}>
              <p className={styles.kicker}>Verification</p>
              <h2 className={styles.h2}>The phone collects evidence. The server decides.</h2>
              <p className={styles.muted}>
                Results are Verified, Needs Review, Low Confidence or Rejected. The engine never sets Rejected. A manager override needs a reason.
              </p>
            </div>
            <VerificationPreview />
          </section>
        </Reveal>

        <Reveal>
          <section className={styles.band}>
            <div className={styles.bandHead}>
              <p className={styles.kicker}>Product preview</p>
              <h2 className={styles.h2}>Owner review and the salesperson’s day.</h2>
              <p className={styles.muted}>Sample screens only. Open the demo to walk through a full sample day.</p>
            </div>
            <div className={preview.pair}>
              <OwnerDashboard />
              <FieldPreview />
            </div>
          </section>
        </Reveal>

        <section className={styles.ctaBand}>
          <h2>See the field day before you roll it out</h2>
          <p>Explore the sample product, or request a pilot for your distributor team.</p>
          <div className={styles.actions}>
            <Link href="/demo" className={styles.primary}>Explore Product</Link>
            <Link href="/contact" className={styles.secondary}>Request a Pilot</Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
