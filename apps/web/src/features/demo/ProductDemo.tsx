"use client";

import { useMemo, useState } from "react";
import styles from "./demo.module.css";

const STEPS = [
  { id: "plan", role: "Owner", title: "Assign shops" },
  { id: "start", role: "Sales", title: "Start day" },
  { id: "today", role: "Sales", title: "Today’s list" },
  { id: "checkin", role: "Sales", title: "Check in" },
  { id: "order", role: "Sales", title: "Take order" },
  { id: "checkout", role: "Sales", title: "Check out" },
  { id: "review", role: "Owner", title: "Review proof" },
] as const;

type StepId = (typeof STEPS)[number]["id"];

const PRODUCTS = [
  { id: "oil", name: "Mustard oil 1 L", price: 168 },
  { id: "atta", name: "Atta 10 kg", price: 412 },
  { id: "soap", name: "Soap pack", price: 96 },
];

export function ProductDemo() {
  const [step, setStep] = useState(0);
  const [planned, setPlanned] = useState(true);
  const [started, setStarted] = useState(false);
  const [near, setNear] = useState(true);
  const [photo, setPhoto] = useState(false);
  const [checkedIn, setCheckedIn] = useState(false);
  const [qty, setQty] = useState({ oil: "2", atta: "1", soap: "0" });
  const [ordered, setOrdered] = useState(false);
  const [checkedOut, setCheckedOut] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState("");

  const current = STEPS[step] ?? STEPS[0];
  const orderTotal = PRODUCTS.reduce((n, p) => n + Number(qty[p.id as keyof typeof qty] || 0) * p.price, 0);

  const shopStatus = useMemo(() => {
    if (checkedOut) return { label: "Visited", tone: styles.ok ?? "" };
    if (checkedIn) return { label: "In visit", tone: styles.info ?? "" };
    return { label: "Pending", tone: styles.mute ?? "" };
  }, [checkedIn, checkedOut]);

  const go = (next: number) => {
    setError("");
    setStep(Math.max(0, Math.min(STEPS.length - 1, next)));
  };

  return (
    <div className={styles.layout}>
      <aside className={styles.rail} aria-label="Demo steps">
        {STEPS.map((item, index) => (
          <button
            key={item.id}
            type="button"
            {...(index === step ? { "aria-current": "step" as const } : {})}
            onClick={() => go(index)}
          >
            {item.title}
            <small>{item.role}</small>
          </button>
        ))}
      </aside>

      <section className={styles.stage} aria-live="polite">
        <div className={styles.stageBar}>
          <span>Sample company · Sharma Distributors</span>
          <span>{current.role} screen · not a live account</span>
        </div>
        <div className={styles.stageBody}>
          {error ? <div className={styles.error}>{error}</div> : null}
          {current.id === "plan" ? <PlanStep planned={planned} onAssign={() => setPlanned(true)} /> : null}
          {current.id === "start" ? <StartStep started={started} onStart={() => setStarted(true)} /> : null}
          {current.id === "today" ? <TodayStep started={started} planned={planned} status={shopStatus} /> : null}
          {current.id === "checkin" ? (
            <CheckInStep
              started={started}
              near={near}
              photo={photo}
              checkedIn={checkedIn}
              onNear={setNear}
              onPhoto={() => setPhoto(true)}
              onCheckIn={() => {
                if (!started) return setError("Start the day first.");
                if (!near) return setError("Check-in is blocked. You are 240 m from the shop.");
                if (!photo) return setError("Take a live photo before check-in.");
                setCheckedIn(true);
                setError("");
              }}
            />
          ) : null}
          {current.id === "order" ? (
            <OrderStep
              checkedIn={checkedIn}
              qty={qty}
              ordered={ordered}
              total={orderTotal}
              onQty={(id, value) => setQty((cur) => ({ ...cur, [id]: value }))}
              onSubmit={() => {
                if (!checkedIn) return setError("Check in first, then take the order.");
                if (orderTotal <= 0) return setError("Enter quantity for at least one product.");
                setOrdered(true);
                setError("");
              }}
            />
          ) : null}
          {current.id === "checkout" ? (
            <CheckOutStep
              checkedIn={checkedIn}
              checkedOut={checkedOut}
              ordered={ordered}
              onCheckOut={() => {
                if (!checkedIn) return setError("Check in before check-out.");
                setCheckedOut(true);
                setError("");
              }}
            />
          ) : null}
          {current.id === "review" ? (
            <ReviewStep
              checkedOut={checkedOut}
              ordered={ordered}
              accepted={accepted}
              total={orderTotal}
              onAccept={() => setAccepted(true)}
            />
          ) : null}
        </div>
        <div className={styles.stageFoot}>
          <button type="button" className={styles.btn2} onClick={() => go(step - 1)} disabled={step === 0}>Back</button>
          <button type="button" className={styles.btn} onClick={() => go(step + 1)} disabled={step === STEPS.length - 1}>Next step</button>
        </div>
      </section>
    </div>
  );
}

function PlanStep({ planned, onAssign }: { planned: boolean; onAssign: () => void }) {
  return (
    <>
      <h2 className={styles.title}>Assign today’s shops</h2>
      <p className={styles.lede}>Owner · Ramesh · 25 Dec 2026</p>
      <div className={styles.row}><div><strong>Gupta Kirana</strong><p>Lajpat Nagar · GPS saved</p></div><span className={`${styles.pill} ${planned ? styles.brand : styles.mute}`}>{planned ? "Assigned" : "Not assigned"}</span></div>
      <div className={styles.row}><div><strong>City Medical</strong><p>Lajpat Nagar · GPS saved</p></div><span className={`${styles.pill} ${planned ? styles.brand : styles.mute}`}>{planned ? "Assigned" : "Not assigned"}</span></div>
      <div className={styles.row}><div><strong>Noor Stores</strong><p>Lajpat Nagar · GPS saved</p></div><span className={`${styles.pill} ${planned ? styles.brand : styles.mute}`}>{planned ? "Assigned" : "Not assigned"}</span></div>
      <button type="button" className={styles.btn} onClick={onAssign}>Save plan</button>
    </>
  );
}

function StartStep({ started, onStart }: { started: boolean; onStart: () => void }) {
  return (
    <>
      <h2 className={styles.title}>Today’s visits</h2>
      <p className={styles.lede}>Salesperson · Ramesh</p>
      <span className={`${styles.pill} ${started ? styles.brand : styles.mute}`}>{started ? "Day started" : "Day not started"}</span>
      <div className={styles.notice} style={{ marginTop: 12 }}>Start day records time and GPS. Check-in stays blocked until then.</div>
      <button type="button" className={styles.btn} onClick={onStart} disabled={started}>{started ? "Day started" : "Start day"}</button>
    </>
  );
}

function TodayStep({ started, planned, status }: { started: boolean; planned: boolean; status: { label: string; tone: string } }) {
  return (
    <>
      <h2 className={styles.title}>Today’s visits</h2>
      <p className={styles.lede}>{started ? "Day started · 3 shops" : "Start the day before you check in."}</p>
      <div className={styles.kpis}>
        <div><span>Shops</span><strong>{planned ? 3 : 0}</strong></div>
        <div><span>Done</span><strong>{status.label === "Visited" ? 1 : 0}</strong></div>
        <div><span>Open</span><strong>{status.label === "In visit" ? 1 : 0}</strong></div>
        <div><span>Sync</span><strong style={{ fontSize: 14 }}>Synced</strong></div>
      </div>
      {planned ? (
        <>
          <div className={styles.row}><div><strong>Gupta Kirana</strong><p>42 m · Maps</p></div><span className={`${styles.pill} ${status.tone}`}>{status.label}</span></div>
          <div className={styles.row}><div><strong>City Medical</strong><p>1.2 km</p></div><span className={`${styles.pill} ${styles.mute}`}>Pending</span></div>
          <div className={styles.row}><div><strong>Noor Stores</strong><p>2.4 km</p></div><span className={`${styles.pill} ${styles.mute}`}>Pending</span></div>
        </>
      ) : <p className={styles.lede}>No shops assigned yet.</p>}
    </>
  );
}

function CheckInStep(props: {
  started: boolean;
  near: boolean;
  photo: boolean;
  checkedIn: boolean;
  onNear: (v: boolean) => void;
  onPhoto: () => void;
  onCheckIn: () => void;
}) {
  return (
    <>
      <h2 className={styles.title}>Gupta Kirana</h2>
      <p className={styles.lede}>{props.started ? "Check-in is allowed only near the shop. Default radius 100 m." : "Start the day first, then check in."}</p>
      <div className={styles.choices}>
        <button type="button" className={`${styles.choice} ${props.near ? styles.choiceOn : ""}`} onClick={() => props.onNear(true)}>I am 42 m away</button>
        <button type="button" className={`${styles.choice} ${!props.near ? styles.choiceOn : ""}`} onClick={() => props.onNear(false)}>I am 240 m away</button>
      </div>
      <div className={styles.photo}>{props.photo ? "Live photo captured · shop front" : "No photo yet"}</div>
      <div className={styles.choices}>
        <button type="button" className={styles.btn2} onClick={props.onPhoto}>Take live photo</button>
        <button type="button" className={styles.btn} onClick={props.onCheckIn} disabled={props.checkedIn}>{props.checkedIn ? "Checked in" : "Check in"}</button>
      </div>
      {props.checkedIn ? <div className={styles.notice}>Checked in at 10:14. Distance 42 m. Waiting for check-out.</div> : null}
    </>
  );
}

function OrderStep(props: {
  checkedIn: boolean;
  qty: { oil: string; atta: string; soap: string };
  ordered: boolean;
  total: number;
  onQty: (id: string, value: string) => void;
  onSubmit: () => void;
}) {
  return (
    <>
      <h2 className={styles.title}>Take order</h2>
      <p className={styles.lede}>Prices come from the default list and stay on the order.</p>
      {PRODUCTS.map((p) => (
        <div key={p.id} className={styles.field}>
          <label>{p.name} · Rs {p.price}</label>
          <input inputMode="decimal" value={props.qty[p.id as keyof typeof props.qty]} onChange={(e) => props.onQty(p.id, e.target.value)} />
        </div>
      ))}
      <p className={styles.lede}>Total Rs {props.total.toFixed(2)}</p>
      <button type="button" className={styles.btn} onClick={props.onSubmit}>{props.ordered ? "Order saved" : "Submit order"}</button>
      {props.ordered ? <div className={styles.notice} style={{ marginTop: 12 }}>Order submitted. Payment status: Unpaid.</div> : null}
    </>
  );
}

function CheckOutStep(props: { checkedIn: boolean; checkedOut: boolean; ordered: boolean; onCheckOut: () => void }) {
  return (
    <>
      <h2 className={styles.title}>Check out</h2>
      <p className={styles.lede}>Record the outcome. Duration is calculated by the server.</p>
      <div className={styles.field}>
        <label>Outcome</label>
        <select defaultValue={props.ordered ? "order" : "follow"}>
          <option value="order">Order placed</option>
          <option value="follow">Follow-up needed</option>
          <option value="closed">Shop closed</option>
        </select>
      </div>
      <button type="button" className={styles.btn} onClick={props.onCheckOut} disabled={props.checkedOut}>{props.checkedOut ? "Checked out" : "Check out"}</button>
      {props.checkedOut ? <div className={styles.notice} style={{ marginTop: 12 }}>Visit completed · 11 min · Verified</div> : null}
    </>
  );
}

function ReviewStep(props: { checkedOut: boolean; ordered: boolean; accepted: boolean; total: number; onAccept: () => void }) {
  return (
    <>
      <h2 className={styles.title}>Today</h2>
      <p className={styles.lede}>Owner dashboard · Sharma Distributors</p>
      <div className={styles.kpis}>
        <div><span>Planned</span><strong>3</strong></div>
        <div><span>Visited</span><strong>{props.checkedOut ? 1 : 0}</strong></div>
        <div><span>Open</span><strong>{props.checkedOut ? 0 : 1}</strong></div>
        <div><span>Pending</span><strong>{props.checkedOut ? 2 : 3}</strong></div>
      </div>
      <div className={styles.row}>
        <div>
          <strong>Gupta Kirana</strong>
          <p>Ramesh · 10:14 · {props.checkedOut ? "Order placed" : "In visit"}</p>
        </div>
        <span className={`${styles.pill} ${props.checkedOut ? styles.ok : styles.info}`}>{props.checkedOut ? "Verified" : "Pending verification"}</span>
      </div>
      {props.checkedOut ? (
        <div className={styles.notice}>Proof: 42 m from shop · GPS accuracy 12 m · live photo · 11 min</div>
      ) : null}
      {props.ordered ? (
        <div className={styles.row}>
          <div>
            <strong>Order · Gupta Kirana</strong>
            <p>Rs {props.total.toFixed(2)} · Payment: Unpaid</p>
          </div>
          <span className={`${styles.pill} ${props.accepted ? styles.brand : styles.info}`}>{props.accepted ? "Accepted" : "Submitted"}</span>
        </div>
      ) : null}
      {props.ordered && !props.accepted ? <button type="button" className={styles.btn} onClick={props.onAccept}>Accept order</button> : null}
    </>
  );
}
