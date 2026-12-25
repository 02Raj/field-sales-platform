import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/marketing/SiteChrome";
import styles from "@/components/marketing/site.module.css";

export const metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <>
      <SiteHeader />
      <main className={styles.page}>
        <div className={styles.split}>
          <div>
            <p className={styles.kicker}>Contact</p>
            <h1 className={`${styles.h1} ${styles.h1Wide}`}>Request a pilot.</h1>
            <p className={styles.lede}>
              Tell us the company name and how many salespeople you have. We reply by email.
              You can also walk through the product demo first.
            </p>
            <div className={styles.note}>
              Email: hello@beatline.app
            </div>
            <div className={styles.actions}>
              <Link href="/demo" className={styles.secondary}>Open the demo</Link>
            </div>
          </div>
          <form className={`${styles.form} ${styles.formCard}`} action="mailto:hello@beatline.app" method="post" encType="text/plain">
            <label>Name<input name="name" required /></label>
            <label>Company<input name="company" required /></label>
            <label>Email<input name="email" type="email" required /></label>
            <label>Salespeople<input name="team" inputMode="numeric" /></label>
            <label>Message<textarea name="message" rows={5} /></label>
            <button className={styles.primary} type="submit" style={{ border: 0, cursor: "pointer" }}>Send</button>
          </form>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
