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
          <p>Account details (name, email), the shops your company adds, and visit records: time, location at start of day, check-in and check-out, photos taken at check-in, outcomes and notes.</p>
          <h2>Location</h2>
          <p>The app reads location only when the salesperson starts or ends the day, checks in or checks out. It does not track location in the background.</p>
          <h2>Who can see it</h2>
          <p>Each company&apos;s data is visible only to that company&apos;s members, according to their role. Salespeople see their own plans and visits.</p>
          <h2>Retention and deletion</h2>
          <p>Data is kept while the company account is active. A company can ask us to export or delete its data.</p>
          <h2>Contact</h2>
          <p>Questions: {SITE.contactEmail}</p>
        </div>
      </div>
    </>
  );
}
