import Link from "next/link";
import styles from "./area-home.module.css";

export interface HomeCard { title: string; note: string; href?: string }

/** Placeholder landing page for a role area until its real screens ship. */
export function AreaHome({ area, title, lede, cards }: { area: string; title: string; lede: string; cards: HomeCard[] }) {
  return (
    <>
      <div className={styles.label}>{area}</div>
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.lede}>{lede}</p>
      <div className={styles.grid}>
        {cards.map((c) =>
          c.href ? (
            <Link key={c.title} href={c.href} className={styles.card}>
              <div className={styles.cardTitle}>{c.title}</div>
              <div className={styles.cardNote}>{c.note}</div>
            </Link>
          ) : (
            <div key={c.title} className={styles.card}>
              <div className={styles.cardTitle}>{c.title}</div>
              <div className={styles.cardNote}>{c.note}</div>
            </div>
          ),
        )}
      </div>
    </>
  );
}
