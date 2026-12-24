import Link from "next/link";
import { NAV, SITE } from "./site";
import styles from "./site.module.css";

export function SiteHeader() {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link href="/" className={styles.mark}>
          <span className={styles.logo} aria-hidden>FS</span>
          <span>{SITE.name}</span>
        </Link>
        <nav className={styles.nav} aria-label="Main">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className={styles.navLink}>{item.label}</Link>
          ))}
          <Link href="/contact" className={styles.cta}>Request a demo</Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <span>© {new Date().getFullYear()} {SITE.name}</span>
        <nav className={styles.footNav} aria-label="Legal">
          <Link href="/privacy">Privacy policy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/contact">Contact</Link>
        </nav>
      </div>
    </footer>
  );
}

/** Page heading block used by every inner page. */
export function PageIntro({ eyebrow, title, lede }: { eyebrow: string; title: string; lede?: string }) {
  return (
    <section className={styles.intro}>
      <p className={styles.eyebrow}>{eyebrow}</p>
      <h1 className={styles.h1}>{title}</h1>
      {lede && <p className={styles.lede}>{lede}</p>}
    </section>
  );
}
