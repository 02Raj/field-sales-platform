import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/marketing/SiteChrome";
import { ProductDemo } from "@/features/demo/ProductDemo";
import styles from "@/components/marketing/site.module.css";

export const metadata = { title: "Product demo" };

export default function DemoPage() {
  return (
    <>
      <SiteHeader />
      <main className={styles.page}>
        <p className={styles.kicker}>Product demo</p>
        <h1 className={`${styles.h1} ${styles.h1Wide}`}>Walk through one sample field day.</h1>
        <p className={styles.lede}>
          Use the steps to walk the day. Try checking in from 240 m away, or without a photo.
          This demo uses sample data. It does not open a company account.
        </p>
        <ProductDemo />
        <section className={styles.ctaBand}>
          <h2>Ready to try this with your own shops?</h2>
          <p>Tell us the team size. We will set up a pilot after a short conversation.</p>
          <div className={styles.actions}>
            <Link href="/contact" className={styles.primary}>Request a pilot</Link>
            <Link href="/features" className={styles.secondary}>See all features</Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
