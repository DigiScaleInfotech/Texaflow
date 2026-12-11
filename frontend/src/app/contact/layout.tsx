import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us & Book a Free Demo",
  description:
    "Talk to the TexaFlow team in Surat. Book a free live ERP demo, call or WhatsApp +91 99789 87181, or email texaflowtextile.in@gmail.com.",
  alternates: {
    canonical: "/contact",
  },
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
