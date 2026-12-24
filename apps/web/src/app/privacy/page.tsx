import { PageIntro } from "@/components/site/SiteChrome";
import { SITE } from "@/components/site/site";
import styles from "../marketing.module.css";

export const metadata = { title: "Privacy policy" };

export default function Privacy() {
  return (
    <>
      <PageIntro eyebrow="Legal" title="Privacy policy" />
      <div className={styles.wrap}>
        <div className={styles.prose}>
          <p className={styles.notice}>Draft placeholder. This text must be reviewed by a lawyer before launch.</p>
          <h2>What we collect</h2>
          <p>Account details (name, email), the registered phone of each salesman, the shops a company adds, and field records: attendance, location points during duty hours, check-in and check-out time and location, photos taken at check-in and check-out, visit outcomes and notes.</p>
          <h2>Location</h2>
          <p>The Salesman app records location, including in the background, <strong>only between Start Day and End Day</strong>. While it does, Android shows a persistent notification. Nothing is recorded outside a duty session. The Admin app does not use the phone&apos;s location.</p>
          <h2>Who can see it</h2>
          <p>Each company&apos;s data is visible only to that company&apos;s owners, admins and managers, according to their role. Salesmen see their own plans and visits.</p>
          <h2>Retention and deletion</h2>
          <p>Data is kept while the company account is active. A company can ask us to export or delete its data.</p>
          <h2>Contact</h2>
          <p>Questions: {SITE.contactEmail}</p>
        </div>
      </div>
    </>
  );
}
