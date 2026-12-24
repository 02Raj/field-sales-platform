import { PageIntro } from "@/components/site/SiteChrome";
import { SITE } from "@/components/site/site";
import styles from "../marketing.module.css";

export const metadata = { title: "Contact" };

const subject = encodeURIComponent("Demo request");
const body = encodeURIComponent("Company name:\nCity:\nNumber of salespeople:\nPhone:\n");

export default function Contact() {
  return (
    <>
      <PageIntro eyebrow="Contact" title="Request a demo." lede="Tell us about your business and team size. We will set up a short call and a pilot workspace." />
      <div className={styles.wrap}>
        <section className={styles.section}>
          <div className={styles.card}>
            <h2 className={styles.h3}>Email us</h2>
            <p className={styles.muted}>Include your company name, city and how many salespeople you have.</p>
            <div className={styles.actions}>
              <a href={`mailto:${SITE.contactEmail}?subject=${subject}&body=${body}`} className={styles.primary}>Email {SITE.contactEmail}</a>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
