import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Beatline — Visit tracking for field sales", template: "%s · Beatline" },
  description: "Know every shop your sales team actually visits. Plan daily field visits, verify check-ins with GPS and live photos, and review planned vs visited.",
  icons: {
    icon: [{ url: "/favicon.png", sizes: "32x32", type: "image/png" }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
