import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/components/providers";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Ashutosh Electronics — Premium electronics, chosen carefully",
    template: "%s · Ashutosh Electronics",
  },
  description:
    "Flagship smartphones, considered laptops, audio and home electronics with clear specifications, honest pricing and fast delivery across India.",
  keywords: ["electronics", "smartphones", "laptops", "audio", "televisions", "Ashutosh Electronics"],
  applicationName: "Ashutosh Electronics",
  openGraph: {
    type: "website",
    siteName: "Ashutosh Electronics",
    title: "Ashutosh Electronics — Premium electronics, chosen carefully",
    description:
      "Flagship smartphones, considered laptops, audio and home electronics with clear specifications and honest pricing.",
    url: "/",
  },
  twitter: { card: "summary_large_image", title: "Ashutosh Electronics", description: "Premium electronics, chosen carefully." },
  robots: { index: true, follow: true },
  icons: {
    icon: "/favicon.svg",
  },
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "OnlineStore",
  name: "Ashutosh Electronics",
  url: siteUrl,
  description: "Premium electronics retailer for smartphones, laptops, audio, televisions and home appliances.",
  areaServed: "IN",
  currenciesAccepted: "INR",
  paymentAccepted: "UPI, Credit Card, Debit Card, Net Banking, Wallet, EMI, Cash on Delivery",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${inter.variable} ${manrope.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-white text-ink-900">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-ink-900 focus:px-4 focus:py-2 focus:text-sm focus:text-white"
        >
          Skip to content
        </a>
        <AppProviders>
          <SiteHeader />
          <main id="main" className="flex-1">
            {children}
          </main>
          <SiteFooter />
        </AppProviders>
      </body>
    </html>
  );
}
