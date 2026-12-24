import Link from "next/link";
import { signOut /*, setActiveOrganization */ } from "@/features/auth/actions";
import { ROLE_LABEL, type CurrentMembership } from "@/lib/auth/roles";
import { /* getMembershipChoice, */ getUser } from "@/lib/auth/session";
import styles from "./area-shell.module.css";

export interface NavItem { href: string; label: string }

/** Temporarily commented out — setActiveOrganization UI and service disabled. */
/*
async function OrgSwitcher({ current }: { current: CurrentMembership }) {
  const { all } = await getMembershipChoice();
  if (all.length < 2) return null;
  return (
    <form action={setActiveOrganization} className={styles.switcher}>
      <label className="sr-only" htmlFor="org-switch">Switch organization</label>
      <select id="org-switch" name="organization_id" defaultValue={current.organization.id}>
        {all.map((m) => (
          <option key={m.organization.id} value={m.organization.id}>
            {m.organization.name} · {ROLE_LABEL[m.role]}
          </option>
        ))}
      </select>
      <button type="submit">Switch</button>
    </form>
  );
}
*/

function SignOut() {
  return (
    <form action={signOut}>
      <button type="submit" className={styles.signOut}>Sign out</button>
    </form>
  );
}

/** Desktop frame: dark sidebar with the active organization always visible at the top. */
export async function AreaShell({ current, nav, children }: { current: CurrentMembership; nav: NavItem[]; children: React.ReactNode }) {
  const user = await getUser();
  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>Field Sales Platform</div>
        <div className={styles.org}>
          <div className={styles.orgLabel}>Organization</div>
          <div className={styles.orgName}>{current.organization.name}</div>
          <div className={styles.role}>{ROLE_LABEL[current.role]}</div>
          {/* <OrgSwitcher current={current} /> */}
        </div>
        <nav className={styles.nav}>
          {nav.map((item) => (
            <Link key={item.href} href={item.href} className={styles.navItem}>{item.label}</Link>
          ))}
        </nav>
        <div>
          <div className={styles.user}>{user?.email}</div>
          <SignOut />
        </div>
      </aside>
      <main className={styles.main}>{children}</main>
    </div>
  );
}

/** Mobile frame for the field app (/field): sticky top bar, single column. */
export async function FieldShell({ current, children }: { current: CurrentMembership; children: React.ReactNode }) {
  const user = await getUser();
  return (
    <div className={styles.mobile}>
      <header className={styles.bar}>
        <div>
          <div className={styles.orgName}>{current.organization.name}</div>
          <div className={styles.role}>{ROLE_LABEL[current.role]} · {user?.email}</div>
        </div>
        <SignOut />
      </header>
      <main className={styles.mobileMain}>{children}</main>
      <div className={styles.mobileTools}>
        {/* <OrgSwitcher current={current} /> */}
      </div>
    </div>
  );
}
