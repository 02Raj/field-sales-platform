import type { VisitStatus } from "@beatline/types";

// Square-cornered pill, colour from status tokens. Text always present (never colour alone).
const MAP: Partial<Record<VisitStatus, [string, string]>> = {
  verified: ["var(--st-verified)", "var(--st-verified-bg)"],
  pending_review: ["var(--st-pending)", "var(--st-pending-bg)"],
  rejected: ["var(--st-rejected)", "var(--st-rejected-bg)"],
  missed: ["var(--st-missed)", "var(--st-missed-bg)"],
  exception: ["var(--st-review)", "var(--st-review-bg)"],
};

export function StatusPill({ status, children }: { status: VisitStatus; children: React.ReactNode }) {
  const [fg, bg] = MAP[status] ?? ["var(--ink-2)", "var(--surface-2)"];
  return (
    <span
      className="num"
      style={{ color: fg, background: bg, padding: "2px 8px", borderRadius: "var(--radius)", fontSize: "var(--fs-12)" }}
    >
      {children}
    </span>
  );
}
