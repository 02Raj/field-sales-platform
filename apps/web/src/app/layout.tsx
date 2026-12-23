import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Field Sales Platform", template: "%s · Field Sales Platform" },
  description: "Connected distribution and field sales force automation",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
