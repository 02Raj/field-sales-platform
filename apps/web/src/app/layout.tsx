import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { SITE } from "@/components/site/site";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: `${SITE.name}: verified shop visits for distributors`, template: `%s · ${SITE.name}` },
  description: "A mobile app that shows owners which shops their salespeople really visited, with location and photo proof.",
};

// Marketing website only. The product is the mobile app in apps/mobile (ADR 0011).
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
