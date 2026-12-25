import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/marketing/SiteChrome";
import styles from "@/components/marketing/site.module.css";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className={styles.page}>
        <p className={styles.kicker}>Page not found</p>
        <h1 className={styles.h1}>This page is not on the Beatline site.</h1>
        <p className={styles.lede}>Use the menu, or open the product demo.</p>
        <div className={styles.actions}>
          <Link href="/" className={styles.primary}>Go to home</Link>
          <Link href="/demo" className={styles.secondary}>Open the demo</Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
