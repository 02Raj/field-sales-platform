import { SiteFooter, SiteHeader } from "@/components/marketing/SiteChrome";
import styles from "@/components/marketing/site.module.css";

export const metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <>
      <SiteHeader />
      <main className={`${styles.page} ${styles.legal}`}>
        <p className={styles.kicker}>Legal</p>
        <h1 className={`${styles.h1} ${styles.h1Wide}`}>Terms of use</h1>
        <p className={styles.lede}>Last updated 25 December 2026.</p>
        <div className={styles.band}>
          <p>Beatline is provided to businesses for field visit tracking and simple order capture. The customer company is responsible for informing its employees that location and visit photos are collected during working visits.</p>
          <p>GPS is evidence, not absolute proof. A visit result can be reviewed by the company. An override needs a reason.</p>
          <p>Do not use the service to track people outside authorised work, or to collect payments from retailers through the salesperson app.</p>
          <p>The public website is for product information and a sample demo. It does not create a company account.</p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
