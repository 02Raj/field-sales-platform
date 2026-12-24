import { PageIntro } from "@/components/site/SiteChrome";
import { SITE } from "@/components/site/site";
import styles from "../marketing.module.css";

export const metadata = { title: "Terms" };

export default function Terms() {
  return (
    <>
      <PageIntro eyebrow="Legal" title="Terms of service" />
      <div className={styles.wrap}>
        <div className={styles.prose}>
          <p className={styles.notice}>Draft placeholder. This text must be reviewed by a lawyer before launch.</p>
          <h2>The service</h2>
          <p>{SITE.name} provides two mobile apps for planning, tracking and verifying shop visits by a company&apos;s sales team.</p>
          <h2>Accounts</h2>
          <p>The company owner is responsible for the people they add and for keeping access up to date.</p>
          <h2>Acceptable use</h2>
          <p>Do not try to fake locations, share accounts or access another company&apos;s data.</p>
          <h2>Contact</h2>
          <p>{SITE.contactEmail}</p>
        </div>
      </div>
    </>
  );
}
