// Web only. The mobile apps share a copy in packages/mobile-core/src/theme (see README).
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
} as const;

export const statusColors = {
  verified: { fg: "#2e7a4c", bg: "#e2f0e7" },
  pending_review: { fg: "#a8690f", bg: "#f7ebd6" },
  rejected: { fg: "#b3261e", bg: "#f6e1df" },
  missed: { fg: "#6b6f6c", bg: "#ecebe7" },
  exception: { fg: "#2f5d9e", bg: "#e1e9f4" },
} as const;

export const radius = 4;
export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 24, 6: 32, 8: 48 } as const;
export const fonts = { sans: "IBMPlexSans", mono: "IBMPlexMono" } as const;
