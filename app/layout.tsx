import type { Metadata, Viewport } from "next";
import "./globals.css";
import { site } from "@/lib/site";
import { Shell } from "@/components/site/Shell";
import { Footer } from "@/components/site/Footer";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}: ${site.tagline}`, template: `%s | ${site.name}` },
  description: "Search flights, book hotels, join a holiday and get your visa done, from Dhaka, Chattogram and Sylhet. Pay with bKash, Nagad or card.",
  // GitHub Pages reads robots.txt only at the top of the domain, so the page itself has to say it as well.
  robots: site.demo ? { index: false, follow: false } : undefined,
  openGraph: { type: "website", siteName: site.name, images: ["/photos/hero-1600.webp"] },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0c1222" };

export default function Layout({ children }: { children: React.ReactNode }) {
  const org = { "@context": "https://schema.org", "@type": "TravelAgency", name: site.name, url: site.url, telephone: site.phone, email: site.email, areaServed: "BD" };
  return (
    <html lang="en">
      <body>
        <Shell>{children}</Shell>
        <Footer />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org) }} />
      </body>
    </html>
  );
}
