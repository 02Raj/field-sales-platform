import styles from "./preview.module.css";

const VISITS = [
  ["Gupta Kirana", "Ramesh", "10:14", "11 min", "38 m · photo", "Verified", "ok"],
  ["City Medical", "Ramesh", "10:41", "2 min", "22 m · photo", "Needs Review", "warn"],
  ["Noor Stores", "Ramesh", "—", "—", "Not visited", "Missed", "mute"],
  ["Sharma Medical", "Imran", "11:06", "14 min", "61 m · accuracy 72 m", "Low Confidence", "info"],
] as const;

const ORDERS = [
  ["Gupta Kirana", "Rs 748.00", "Submitted", "Unpaid", "info", "mute"],
  ["City Medical", "Rs 412.00", "Accepted", "Unpaid", "brand", "mute"],
] as const;

export function ProductPreview() {
  return <OwnerDashboard />;
}

export function OwnerDashboard({ compact = false }: { compact?: boolean }) {
  return (
    <div>
      <div className={styles.frame}>
        <div className={styles.chrome}>
          <strong>Beatline · Owner dashboard</strong>
          <span>Sharma Distributors · sample data</span>
        </div>
        <div className={`${styles.app} ${compact ? styles.appCompact : ""}`}>
          {compact ? null : (
            <aside className={styles.side} aria-hidden="true">
              <strong>Sharma Distributors</strong>
              <span className={styles.sideOn}>Today</span>
              <span>Team</span>
              <span>Shops</span>
              <span>Plans</span>
              <span>Orders</span>
              <span>Reports</span>
            </aside>
          )}
          <div className={styles.main}>
            <div className={styles.top}>
              <div>
                <h3>Today’s field record</h3>
                <p>Planned vs visited vs missed, with visit proof.</p>
              </div>
              <span className={styles.today}>Today · 25 Dec</span>
            </div>
            <div className={styles.kpis}>
              <div><span>Planned</span><strong>18</strong></div>
              <div><span>Visited</span><strong>11</strong></div>
              <div><span>Missed</span><strong>4</strong></div>
              <div><span>Review</span><strong>3</strong></div>
            </div>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Shop</th>
                  <th>In</th>
                  <th>Duration</th>
                  <th>Proof</th>
                  <th>Result</th>
                </tr>
              </thead>
              <tbody>
                {(compact ? VISITS.slice(0, 3) : VISITS).map(([shop, person, time, duration, proof, result, tone]) => (
                  <tr key={shop}>
                    <td>
                      {shop}
                      <span className={styles.sub}>{person}</span>
                    </td>
                    <td className="num">{time}</td>
                    <td className="num">{duration}</td>
                    <td>{proof}</td>
                    <td><span className={`${styles.pill} ${styles[tone]}`}>{result}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className={styles.orders}>
              <p className={styles.ordersLabel}>Orders today</p>
              {(compact ? ORDERS.slice(0, 1) : ORDERS).map(([shop, amount, orderStatus, payStatus, orderTone, payTone]) => (
                <div key={shop} className={styles.orderRow}>
                  <div>
                    <strong>{shop}</strong>
                    <span className={`num ${styles.sub}`}>{amount}</span>
                  </div>
                  <div className={styles.orderPills}>
                    <span className={`${styles.pill} ${styles[orderTone]}`}>{orderStatus}</span>
                    <span className={`${styles.pill} ${styles[payTone]}`}>{payStatus}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      {compact ? null : <p className={styles.caption}>Sample owner dashboard. The public demo uses the same sample shops. This is not a live company account.</p>}
    </div>
  );
}

export function FieldPreview() {
  return (
    <div className={styles.phone}>
      <div className={styles.phoneBar}>
        <strong>Today’s visits</strong>
        <span>Ramesh · Day started · Synced</span>
      </div>
      <div className={styles.phoneBody}>
        <div className={styles.shop}>
          <div><strong>Gupta Kirana</strong><p>42 m · Maps</p></div>
          <span className={`${styles.pill} ${styles.ok}`}>Verified</span>
        </div>
        <div className={styles.shop}>
          <div><strong>City Medical</strong><p>1.2 km</p></div>
          <span className={`${styles.pill} ${styles.info}`}>In visit</span>
        </div>
        <div className={styles.shop}>
          <div><strong>Noor Stores</strong><p>2.4 km</p></div>
          <span className={`${styles.pill} ${styles.mute}`}>Pending</span>
        </div>
        <div className={styles.phoneBtn}>Check in</div>
      </div>
    </div>
  );
}

export function VerificationPreview() {
  return (
    <div className={styles.ruleGrid}>
      <div className={styles.proof}>
        <h3>Visit proof · Gupta Kirana</h3>
        <dl>
          <dt>Check-in</dt><dd className="num">10:14 server time</dd>
          <dt>Distance</dt><dd>38 m from shop</dd>
          <dt>Accuracy</dt><dd>12 m</dd>
          <dt>Photo</dt><dd>Live camera · shop front</dd>
          <dt>Duration</dt><dd>11 min</dd>
          <dt>Result</dt><dd><span className={`${styles.pill} ${styles.ok}`}>Verified</span></dd>
        </dl>
      </div>
      <div className={styles.rules}>
        <div className={styles.rule}><strong>Distance</strong><p>Outside 100 m</p><span className={`${styles.pill} ${styles.mute}`}>Check-in blocked</span></div>
        <div className={styles.rule}><strong>GPS accuracy</strong><p>Worse than 50 m</p><span className={`${styles.pill} ${styles.info}`}>Low Confidence</span></div>
        <div className={styles.rule}><strong>Duration</strong><p>Under 3 minutes</p><span className={`${styles.pill} ${styles.warn}`}>Needs Review</span></div>
        <div className={styles.rule}><strong>Photo</strong><p>Gallery or missing</p><span className={`${styles.pill} ${styles.mute}`}>Check-in blocked</span></div>
        <div className={styles.rule}><strong>Mock location</strong><p>Detected on device</p><span className={`${styles.pill} ${styles.mute}`}>Check-in refused</span></div>
      </div>
    </div>
  );
}

export function FeatureVisual({ kind }: { kind: "plan" | "gps" | "photo" | "duration" | "offline" | "review" }) {
  if (kind === "plan") {
    return (
      <div className={styles.visual}>
        <p className={styles.visualLabel}>Today · Ramesh · 25 Dec</p>
        <div className={styles.visualRow}><div><strong>Gupta Kirana</strong><span>Lajpat Nagar</span></div><span className={`${styles.pill} ${styles.brand}`}>Assigned</span></div>
        <div className={styles.visualRow}><div><strong>City Medical</strong><span>Lajpat Nagar</span></div><span className={`${styles.pill} ${styles.brand}`}>Assigned</span></div>
        <div className={styles.visualRow}><div><strong>Noor Stores</strong><span>Lajpat Nagar</span></div><span className={`${styles.pill} ${styles.brand}`}>Assigned</span></div>
      </div>
    );
  }
  if (kind === "gps") {
    return (
      <div className={styles.visual}>
        <p className={styles.visualLabel}>Check-in radius · 100 m</p>
        <div className={styles.meter}>
          <div className={styles.meterTrack}><span style={{ width: "42%" }} /></div>
          <div className={styles.meterMeta}><span>Shop</span><span>42 m</span><span>100 m</span></div>
        </div>
        <div className={styles.visualRow}>
          <div><strong>Gupta Kirana</strong><span>Inside radius · server will check again</span></div>
          <span className={`${styles.pill} ${styles.ok}`}>Allowed</span>
        </div>
      </div>
    );
  }
  if (kind === "photo") {
    return (
      <div className={styles.visual}>
        <p className={styles.visualLabel}>Live camera only</p>
        <div className={styles.photoFrame}>
          <strong>Shop front</strong>
          <span>Captured at check-in · 10:14</span>
        </div>
        <div className={styles.visualRow}>
          <div><strong>Gallery photo</strong><span>Not accepted</span></div>
          <span className={`${styles.pill} ${styles.mute}`}>Blocked</span>
        </div>
      </div>
    );
  }
  if (kind === "duration") {
    return (
      <div className={styles.visual}>
        <p className={styles.visualLabel}>Server duration</p>
        <div className={styles.timeline}>
          <div><span>Check-in</span><strong className="num">10:14</strong></div>
          <div><span>Check-out</span><strong className="num">10:25</strong></div>
          <div><span>Duration</span><strong className="num">11 min</strong></div>
        </div>
        <div className={styles.visualRow}>
          <div><strong>Gupta Kirana</strong><span>Visit completed</span></div>
          <span className={`${styles.pill} ${styles.ok}`}>Verified</span>
        </div>
      </div>
    );
  }
  if (kind === "offline") {
    return (
      <div className={styles.visual}>
        <p className={styles.visualLabel}>Sync stays visible</p>
        <div className={styles.visualRow}><div><strong>Gupta Kirana</strong><span>Visit saved on phone</span></div><span className={`${styles.pill} ${styles.ok}`}>Synced</span></div>
        <div className={styles.visualRow}><div><strong>City Medical</strong><span>Waiting for network</span></div><span className={`${styles.pill} ${styles.mute}`}>Pending</span></div>
        <div className={styles.visualRow}><div><strong>Noor Stores</strong><span>Retry when online</span></div><span className={`${styles.pill} ${styles.bad}`}>Failed</span></div>
      </div>
    );
  }
  return (
    <div className={styles.visual}>
      <p className={styles.visualLabel}>Owner review · today</p>
      <div className={styles.miniKpis}>
        <div><span>Planned</span><strong>18</strong></div>
        <div><span>Visited</span><strong>11</strong></div>
        <div><span>Missed</span><strong>4</strong></div>
      </div>
      <div className={styles.visualRow}>
        <div><strong>Daily CSV report</strong><span>Visits and missed shops</span></div>
        <span className={`${styles.pill} ${styles.brand}`}>Export</span>
      </div>
    </div>
  );
}
