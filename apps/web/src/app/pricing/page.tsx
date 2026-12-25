import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/marketing/SiteChrome";
import styles from "@/components/marketing/site.module.css";

export const metadata = { title: "Pricing" };

export default function PricingPage() {
  return (
    <>
      <SiteHeader />
      <main className={styles.page}>
        <p className={styles.kicker}>Pricing</p>
        <h1 className={`${styles.h1} ${styles.h1Wide}`}>Pilot pricing for one field team.</h1>
        <p className={styles.lede}>
          We set the plan after a short demo. There is no public checkout, and payment collection is not part of the product.
        </p>

        <div className={styles.plans}>
          <article className={styles.plan}>
            <p className={styles.cardLabel}>Pilot</p>
            <h2>One team, first rollout</h2>
            <p>For a company starting with a small field team.</p>
            <ul>
              <li>Owner and salesperson Android app</li>
              <li>Visit proof, orders and targets</li>
              <li>Daily CSV report</li>
            </ul>
          </article>
          <article className={styles.plan}>
            <p className={styles.cardLabel}>Team</p>
            <h2>Growing field team</h2>
            <p>Same product, more salespeople, onboarding help.</p>
            <ul>
              <li>Everything in Pilot</li>
              <li>More salesperson seats</li>
              <li>Help with shops, plans and first week review</li>
            </ul>
          </article>
        </div>

        <section className={styles.band}>
          <div className={styles.bandHead}>
            <h2 className={styles.h2}>Included in both plans</h2>
          </div>
          <div className={styles.include}>
            <div><span>Android app for owner and salesperson</span><span>Included</span></div>
            <div><span>Shop GPS, visit plans, check-in proof</span><span>Included</span></div>
            <div><span>Field orders and monthly targets</span><span>Included</span></div>
            <div><span>CSV visit report</span><span>Included</span></div>
            <div><span>Live map tracking, invoices, collections</span><span>Not included</span></div>
          </div>
        </section>

        <section className={styles.ctaBand}>
          <h2>See the product, then we set the plan</h2>
          <p>Walk through the demo first, or write to us with team size.</p>
          <div className={styles.actions}>
            <Link href="/contact" className={styles.primary}>Talk to us</Link>
            <Link href="/demo" className={styles.secondary}>Try the demo first</Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
