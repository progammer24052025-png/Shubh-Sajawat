import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Dancing_Script, Playfair_Display, Poppins } from "next/font/google";
import "./globals.css";
import { ChromeGate } from "@/components/chrome-gate";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { JsonLd } from "@/components/json-ld";
import { StoreProvider } from "@/components/store-provider";
import { WhatsAppFab } from "@/components/whatsapp-fab";
import { getCatalog } from "@/lib/catalog";
import { BRAND, DEVELOPER, OPENING, SITE_URL } from "@/lib/config";

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-poppins", display: "swap" });
const playfair = Playfair_Display({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-playfair", display: "swap" });
const script = Dancing_Script({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-script-face", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${BRAND.name} — Festive Decoration Shop in Nilgiri, Surat`,
    template: `%s | ${BRAND.name}, Surat`,
  },
  description: BRAND.description,
  keywords: [
    "festive decoration shop Surat",
    "decoration shop Nilgiri Surat",
    "toran shop Surat",
    "wholesale toran Surat",
    "woolen rangoli Surat",
    "Diwali decoration Surat",
    "Navratri shringaar Surat",
    "Ganpati decoration Surat",
    "balloon decoration Surat",
    "wedding decoration items Surat",
  ],
  applicationName: BRAND.name,
  authors: [{ name: DEVELOPER.name, url: DEVELOPER.url }],
  creator: DEVELOPER.name,
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: BRAND.name,
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description: BRAND.description,
    url: SITE_URL,
  },
  twitter: { card: "summary_large_image", title: BRAND.name, description: BRAND.description },
  alternates: { canonical: "/" },
  verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
  formatDetection: { telephone: true },
};

// Re-read the catalogue at most once a minute so admin edits show up without a redeploy.
export const revalidate = 60;

export const viewport: Viewport = {
  themeColor: "#721628",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { settings, collections } = await getCatalog();

  const localBusiness = {
    "@context": "https://schema.org",
    "@type": "HomeGoodsStore",
    "@id": `${SITE_URL}/#store`,
    name: BRAND.name,
    description: BRAND.description,
    slogan: BRAND.tagline,
    url: SITE_URL,
    image: `${SITE_URL}/logo.jpg`,
    logo: `${SITE_URL}/icons/icon-512.png`,
    telephone: settings.phone.replace(/\s/g, ""),
    priceRange: "₹",
    address: {
      "@type": "PostalAddress",
      streetAddress: `${settings.addressLine1}, ${settings.addressLine2}`,
      addressLocality: "Surat",
      addressRegion: "Gujarat",
      postalCode: settings.pincode,
      addressCountry: "IN",
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        opens: OPENING.opens,
        closes: OPENING.closes,
      },
    ],
    sameAs: [settings.instagram],
  };

  return (
    <html lang="en-IN" className={`${poppins.variable} ${playfair.variable} ${script.variable}`}>
      <body className="min-h-dvh">
        <JsonLd data={localBusiness} />
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "WebSite",
            "@id": `${SITE_URL}/#website`,
            name: BRAND.name,
            url: SITE_URL,
            publisher: { "@id": `${SITE_URL}/#store` },
            creator: { "@type": "Person", name: DEVELOPER.name, url: DEVELOPER.url },
          }}
        />
        <StoreProvider settings={settings}>
          <ChromeGate>
            <Header />
          </ChromeGate>
          <main id="main">{children}</main>
          <ChromeGate>
            <Footer settings={settings} collections={collections} />
          </ChromeGate>
          <WhatsAppFab />
        </StoreProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
