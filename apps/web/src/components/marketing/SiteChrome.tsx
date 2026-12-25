"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import styles from "./site.module.css";

const NAV = [
  { href: "/features", label: "Features" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/demo", label: "Product" },
  { href: "/pricing", label: "Pricing" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => { setReady(true); }, []);

  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <Link href="/" className={styles.brand} onClick={() => setOpen(false)}>
          <img src="/brand-icon.png" alt="" width={28} height={28} className={styles.mark} />
          Beatline
        </Link>
        <button
          type="button"
          className={styles.menuBtn}
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Close" : "Menu"}
        </button>
        <nav id="site-nav" className={`${styles.nav} ${open ? styles.navOpen : ""}`}>
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              {...(ready && path === item.href ? { "aria-current": "page" as const } : {})}
              onClick={() => setOpen(false)}
            >
              {item.label}
            </Link>
          ))}
          <Link href="/contact" className={styles.cta} onClick={() => setOpen(false)}>
            Request a pilot
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <div className={styles.footerBand}>
      <footer className={styles.footer}>
        <div>
          <div className={styles.footBrand}>
            <img src="/brand-icon.png" alt="" width={28} height={28} className={styles.mark} />
            <strong>Beatline</strong>
          </div>
          <p>Visit tracking for distributors and field sales teams. One Android app for the owner and the salesperson.</p>
        </div>
        <div className={styles.footCol}>
          <p className={styles.footLabel}>Product</p>
          <Link href="/features">Features</Link>
          <Link href="/how-it-works">How it works</Link>
          <Link href="/demo">Product demo</Link>
          <Link href="/pricing">Pricing</Link>
        </div>
        <div className={styles.footCol}>
          <p className={styles.footLabel}>Company</p>
          <Link href="/contact">Contact</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
        </div>
      </footer>
      <p className={styles.footNote}>Location is collected at start day, end day, check-in and check-out. Beatline does not claim continuous tracking.</p>
    </div>
  );
}
