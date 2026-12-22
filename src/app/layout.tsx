import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { faqs, site } from "@/lib/site";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — Free vending machine placement Singapore`,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  keywords: [
    "vending machine Singapore",
    "free vending machine placement",
    "office vending Singapore",
    "school vending machine",
    "cashless vending Singapore",
    "StockPoint",
    "Stockpoint Pte Ltd",
  ],
  creator: site.legalName,
  openGraph: {
    type: "website",
    locale: "en_SG",
    url: site.url,
    siteName: site.name,
    title: `${site.name} — Free vending placement · Singapore`,
    description: site.description,
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} — Free vending placement · Singapore`,
    description: site.description,
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: "/brand/stockpoint-mascot.jpg",
    apple: "/brand/stockpoint-mascot.jpg",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["Organization", "LocalBusiness"],
      "@id": `${site.url}/#organization`,
      name: site.name,
      legalName: site.legalName,
      url: site.url,
      email: site.email,
      telephone: `+${site.whatsapp}`,
      image: `${site.url}/brand/stockpoint-mascot.jpg`,
      logo: `${site.url}/brand/stockpoint-mascot.jpg`,
      description: site.description,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Singapore",
        addressCountry: "SG",
      },
      areaServed: {
        "@type": "Country",
        name: "Singapore",
      },
      sameAs: [`https://wa.me/${site.whatsapp}`],
      contactPoint: [
        {
          "@type": "ContactPoint",
          contactType: "sales",
          email: site.email,
          telephone: `+${site.whatsapp}`,
          availableLanguage: ["English"],
          areaServed: "SG",
        },
      ],
      makesOffer: {
        "@type": "Offer",
        name: "Free trial vending machine placement",
        description:
          "Free-trial cashless combo vending for Singapore host sites — install, stock, restock, and maintenance included.",
        price: "0",
        priceCurrency: "SGD",
        availability: "https://schema.org/InStock",
        areaServed: "SG",
      },
    },
    {
      "@type": "WebSite",
      "@id": `${site.url}/#website`,
      url: site.url,
      name: site.name,
      description: site.description,
      publisher: { "@id": `${site.url}/#organization` },
      inLanguage: "en-SG",
    },
    {
      "@type": "FAQPage",
      "@id": `${site.url}/#faq`,
      mainEntity: faqs.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.a,
        },
      })),
    },
  ],
};

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-SG" className={inter.variable}>
      <body className="antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <div className="site-shell">
          <Header />
          <main id="main-content" className="site-main">
            {children}
          </main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
