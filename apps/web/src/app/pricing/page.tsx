import Link from "next/link";
import { PageIntro } from "@/components/site/SiteChrome";
import styles from "../marketing.module.css";

export const metadata = { title: "Pricing" };

const PLANS = [
  { name: "Pilot", price: "Free during pilot", items: ["Up to 10 salespeople", "All core visit features", "Setup help on call"] },
  { name: "Standard", price: "Per salesperson, per month", items: ["Unlimited shops and plans", "Daily report export", "Email support"] },
  { name: "Enterprise", price: "On request", items: ["Several branches", "Custom onboarding", "Priority support"] },
];

export default function Pricing() {
  return (
    <>
      <PageIntro eyebrow="Pricing" title="Simple pricing, per salesperson." lede="Prices are being finalised with our pilot customers. Talk to us for a quote." />
      <div className={styles.wrap}>
        <section className={styles.section}>
          <div className={styles.grid}>
            {PLANS.map((p) => (
              <div key={p.name} className={styles.card}>
                <span className={styles.tag}>{p.name}</span>
                <div className={styles.price}>{p.price}</div>
                <ul className={styles.list}>{p.items.map((i) => <li key={i}>{i}</li>)}</ul>
              </div>
            ))}
          </div>
          <div className={styles.actions}><Link href="/contact" className={styles.primary}>Ask for a quote</Link></div>
        </section>
      </div>
    </>
  );
}
