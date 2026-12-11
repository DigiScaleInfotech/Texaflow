import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { ReduxProvider } from "@/providers/redux-provider";
import { AuthProvider } from "../components/providers/AuthProvider";
import { ToastProvider } from "../components/providers/ToastProvider";
import SubscriptionDialog from "@/components/ui/subcription/SubscriptionDialog";
import { WebSocketProvider } from "@/providers/WebSocketProvider";
import { SITE_URL } from "@/lib/site-config";

const inter = Inter({ 
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

const siteUrl = SITE_URL;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: "TexaFlow",
  alternates: {
    canonical: "/",
  },
  title: {
    default: "TexaFlow — Cloud ERP for Textile Inventory, Challans & GST Billing",
    template: "%s | TexaFlow",
  },
  description:
    "TexaFlow is a cloud ERP software for textile traders, godowns, wholesalers, and mills. Manage inventory, custom-unit delivery challans, 1-click GST invoices, party khata ledgers, and staff payroll.",
  keywords: [
    "TexaFlow",
    "Textile ERP",
    "Textile Billing Software",
    "Delivery Challan Software",
    "GST Billing Software",
    "Party Khata Ledger",
    "Surat Textile Software",
    "Inventory Management",
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/web-app-manifest-192x192.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  manifest: "/site.webmanifest",
  appleWebApp: {
    title: "TexaFlow",
    capable: true,
    statusBarStyle: "default",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "TexaFlow",
    title: "TexaFlow — Cloud ERP for Textile Inventory, Challans & GST Billing",
    description:
      "Manage real-time godown stock, custom-unit delivery challans, 1-click GST invoices, and party khata ledgers in one connected system.",
    images: [
      {
        url: "/images/dashboard-poster.png",
        width: 1200,
        height: 675,
        alt: "TexaFlow Cloud ERP Dashboard",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "TexaFlow — Cloud ERP for Textile Inventory, Challans & GST Billing",
    description:
      "Manage real-time godown stock, custom-unit delivery challans, 1-click GST invoices, and party khata ledgers.",
    images: ["/images/dashboard-poster.png"],
  },
};

const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    name: "TexaFlow",
    alternateName: ["TexaFlow ERP", "TexaFlow Textile", "texaflowtextile.in"],
    url: `${siteUrl}/`,
  },
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteUrl}/#organization`,
    name: "TexaFlow",
    url: siteUrl,
    logo: {
      "@type": "ImageObject",
      url: `${siteUrl}/web-app-manifest-512x512.png`,
      width: 512,
      height: 512,
    },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+91-99789-87181",
      email: "texaflowtextile.in@gmail.com",
      contactType: "customer support",
      areaServed: "IN",
      availableLanguage: ["en", "gu", "hi"],
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "TexaFlow Cloud ERP",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    url: siteUrl,
    description:
      "Cloud ERP for textile traders, godowns, wholesalers, and mills covering inventory, delivery challans, GST billing, party khata ledgers, and staff payroll.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "INR",
    },
  },
];

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${plusJakarta.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body className={`${inter.className} font-sans`}>
        <ReduxProvider>
          <WebSocketProvider>
            <AuthProvider>
              <ToastProvider>{children}</ToastProvider>
            </AuthProvider>
          </WebSocketProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}
