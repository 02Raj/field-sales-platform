import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/marketing/SiteChrome";
import styles from "@/components/marketing/site.module.css";

export const metadata = { title: "Features" };

const GROUPS = [
  {
    label: "Owner setup",
    title: "Set the team, shops and today’s plan",
    items: [
      ["Login with role", "Owner and salesperson use the same app. The role decides the screens."],
      ["Salespeople", "Invite by email, share a code, deactivate access when someone leaves."],
      ["Shops with location", "Add shops, capture GPS on site, or import a CSV list. Shops are never deleted."],
      ["Daily visit plan", "Assign shops to a salesperson for a date. Completion shows on the plan list."],
      ["Products and prices", "Default price list. Later price changes never rewrite an old order."],
    ],
  },
  {
    label: "Salesperson day",
    title: "Record the visit at the shop",
    items: [
      ["Start and end day", "Attendance with time and location. Check-in stays blocked until the day starts."],
      ["Today’s visits", "Assigned shops, status, distance and a Maps link."],
      ["Check-in near the shop", "Default radius 100 m. The phone pre-checks. The server checks again."],
      ["Live check-in photo", "Camera only. Gallery photos are not accepted."],
      ["Field order", "Quantity against the default price list. Discount is not used in this release."],
      ["Check-out with outcome", "Order placed, follow-up, shop closed, owner unavailable, not interested, or other."],
      ["Works offline", "Visits and orders stay on the phone and sync later. Sync state stays visible."],
    ],
  },
  {
    label: "Owner review",
    title: "See planned, visited and missed",
    items: [
      ["Dashboard", "Planned, visited, missed and pending for today."],
      ["Visit proof", "Time, GPS, distance, accuracy, photo, outcome and review flags."],
      ["Team activity", "Per salesperson, attendance, missed shops and follow-ups."],
      ["Last seen", "Latest GPS from start day, check-in, check-out or end day."],
      ["Orders", "Order status and payment status stay separate. Payment stays Unpaid in this release."],
      ["Monthly targets", "Value target per salesperson against submitted orders."],
      ["Daily report", "CSV export of visits and missed shops for a date range."],
    ],
  },
];

export default function FeaturesPage() {
  return (
    <>
      <SiteHeader />
      <main className={styles.page}>
        <p className={styles.kicker}>Features</p>
        <h1 className={`${styles.h1} ${styles.h1Wide}`}>Every screen needed to plan, prove and review a field day.</h1>
        <p className={styles.lede}>
          Visit tracking, simple field orders and monthly targets, in one Android app for the owner and the salesperson.
        </p>
        <div className={styles.actions}>
          <Link href="/demo" className={styles.primary}>Try the demo</Link>
          <Link href="/how-it-works" className={styles.secondary}>See how a day works</Link>
        </div>

        {GROUPS.map((group) => (
          <section key={group.title} className={styles.band}>
            <div className={styles.bandHead}>
              <p className={styles.kicker}>{group.label}</p>
              <h2 className={styles.h2}>{group.title}</h2>
            </div>
            <div className={styles.featureList}>
              {group.items.map(([name, body]) => (
                <div key={name} className={styles.featureItem}>
                  <strong>{name}</strong>
                  <p>{body}</p>
                </div>
              ))}
            </div>
          </section>
        ))}

        <section className={styles.band}>
          <div className={styles.bandHead}>
            <h2 className={styles.h2}>Left out of this release</h2>
            <p className={styles.muted}>These stay outside Beatline so the field app stays focused on the visit.</p>
          </div>
          <div className={styles.grid2}>
            <article className={styles.card}>
              <h3>Live map tracking</h3>
              <p>Location is taken at start day, end day, check-in and check-out only.</p>
            </article>
            <article className={styles.card}>
              <h3>Invoices and GST billing</h3>
              <p>Beatline records the visit and the order. Billing stays in your existing system.</p>
            </article>
            <article className={styles.card}>
              <h3>Payment collection</h3>
              <p>Salespeople never record receipts. Payment status stays Unpaid.</p>
            </article>
            <article className={styles.card}>
              <h3>Retailer login</h3>
              <p>A shop is a customer record. Retailers do not get an app.</p>
            </article>
          </div>
        </section>

        <section className={styles.ctaBand}>
          <h2>Walk through the same screens with sample shops</h2>
          <p>The demo is interactive. It does not create a company account.</p>
          <div className={styles.actions}>
            <Link href="/demo" className={styles.primary}>Open the demo</Link>
            <Link href="/contact" className={styles.secondary}>Request a pilot</Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
