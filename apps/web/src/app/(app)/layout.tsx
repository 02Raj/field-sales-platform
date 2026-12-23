import Link from "next/link";
import styles from "./shell.module.css";

// Navigation follows PRD section 7. Items beyond the MVP are listed but disabled.
const NAV = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/live", label: "Live map" },
  { href: "/visits", label: "Visits" },
  { href: "/customers", label: "Customers" },
  { href: "/territories", label: "Territories & beats" },
  { href: "/team", label: "Team" },
  { href: "/orders", label: "Orders", phase: "MVP-1" },
  { href: "/targets", label: "Targets", phase: "MVP-1" },
  { href: "/expenses", label: "Expenses", phase: "Phase 2" },
  { href: "/settings", label: "Settings" },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>Beatline</div>
        <nav>
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className={styles.navItem} aria-disabled={!!item.phase}>
              <span>{item.label}</span>
              {item.phase && <span className={styles.phase}>{item.phase}</span>}
            </Link>
          ))}
        </nav>
      </aside>
      <div className={styles.main}>{children}</div>
    </div>
  );
}
