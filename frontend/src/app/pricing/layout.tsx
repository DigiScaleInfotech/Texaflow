import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pricing Plans — Free Launch Offer",
  description:
    "Explore simple, transparent TexaFlow ERP plans for textile traders, godowns, wholesalers, and mills. Get Free Launch Access across Basic, Starter, Pro, and Premium plans.",
  alternates: {
    canonical: "/pricing",
  },
};

export default function PricingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
