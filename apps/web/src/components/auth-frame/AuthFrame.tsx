import Link from "next/link";
import styles from "./auth-frame.module.css";

/** Mobile-first single-column frame for sign-in, sign-up, onboarding and invite pages. */
export function AuthFrame({
  title,
  lede,
  children,
  footer,
}: {
  title: string;
  lede?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className={styles.page}>
      <header className={styles.top}>
        <Link href="/" className={styles.mark}>
          <span className={styles.logo} aria-hidden>FS</span>
          <span>Field Sales Platform</span>
        </Link>
      </header>
      <main className={styles.main}>
        <section className={styles.panel}>
          <h1 className={styles.title}>{title}</h1>
          {lede && <p className={styles.lede}>{lede}</p>}
          {children}
        </section>
        {footer && <div className={styles.footer}>{footer}</div>}
      </main>
    </div>
  );
}
