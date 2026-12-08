import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { ReduxProvider } from "@/providers/redux-provider";
import { AuthProvider } from "../components/providers/AuthProvider";
import { ToastProvider } from "../components/providers/ToastProvider";
import SubscriptionDialog from "@/components/ui/subcription/SubscriptionDialog";
import { WebSocketProvider } from "@/providers/WebSocketProvider";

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

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://texaflowtextile.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "TexaFlow — Cloud ERP for Textile Inventory, Challans & GST Billing",
    template: "%s | TexaFlow",
  },
  description:
    "All-in-one cloud ERP for textile traders, godowns, wholesalers, and mills. Manage real-time stock, custom-unit delivery challans, 1-click GST invoices, party khata ledgers, and staff payroll.",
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
  icons: {
    icon: "/Textile-Logo-2.png",
    shortcut: "/Textile-Logo-2.png",
    apple: "/Textile-Logo-2.png",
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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${plusJakarta.variable}`}>
      <head />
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
