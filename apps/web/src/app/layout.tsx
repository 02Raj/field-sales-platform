import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { SITE } from "@/components/site/site";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: `${SITE.name}: verified shop visits for distributors`, template: `%s · ${SITE.name}` },
  description: "Two Android apps that show distributors where their salesmen went and which shops they really visited, with location and photo proof.",
};

// Marketing website only (privacy policy URL for the Play listing). The product is two Android apps:
// apps/admin and apps/sales (ADR 0012).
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
