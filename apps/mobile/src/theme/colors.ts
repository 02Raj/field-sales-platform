// Ledger palette (docs/DESIGN_SYSTEM.md). Same values as packages/ui/src/tokens.css,
// copied here because React Native cannot read CSS variables and packages/ui is web-only.
export const colors = {
  paper: "#f6f4ef",
  surface: "#ffffff",
  surface2: "#efece4",
  line: "#dedad0",
  lineStrong: "#c9c4b7",
  ink: "#1b2320",
  ink2: "#48524e",
  ink3: "#7a817d",
  brand: "#1f5546",
  brandHover: "#17443a",
  brandTint: "#e3ece8",
  marigold: "#c8741f",
  marigoldTint: "#f6e8d7",
  onBrand: "#ffffff",
} as const;

/** Status tones: always shown with a text label, never colour alone. */
export const tones = {
  ok: { fg: "#2e7a4c", bg: "#e2f0e7" },
  warn: { fg: "#a8690f", bg: "#f7ebd6" },
  bad: { fg: "#b3261e", bg: "#f6e1df" },
  info: { fg: "#2f5d9e", bg: "#e1e9f4" },
  mute: { fg: "#6b6f6c", bg: "#ecebe7" },
} as const;
