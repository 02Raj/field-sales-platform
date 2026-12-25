import { SiteFooter, SiteHeader } from "@/components/marketing/SiteChrome";
import styles from "@/components/marketing/site.module.css";

export const metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main className={`${styles.page} ${styles.legal}`}>
        <p className={styles.kicker}>Legal</p>
        <h1 className={`${styles.h1} ${styles.h1Wide}`}>Privacy policy</h1>
        <p className={styles.lede}>Last updated 25 December 2026.</p>
        <div className={styles.band}>
          <p>Beatline is used by a company to plan and verify shop visits by its salespeople, and to record simple field orders.</p>
          <p>We collect account details, shop records, visit times, GPS location at start day, end day, check-in and check-out, a check-in photograph, order lines and monthly targets. Location is not collected continuously in this release.</p>
          <p>Check-in and check-out evidence, including photos, is kept for 13 months. Verification results and audit logs are kept for the life of the company workspace.</p>
          <p>Data is stored in the company’s workspace. Retailers do not get an account. Salespeople do not record payments. We do not sell personal data.</p>
          <p>Questions: hello@beatline.app</p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
