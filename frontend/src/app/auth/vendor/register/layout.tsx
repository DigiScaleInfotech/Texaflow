import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Start Free Trial — Register Your Textile Firm",
  description:
    "Register your textile firm on TexaFlow Cloud ERP to manage godown inventory, delivery challans, 1-click GST billing, party ledgers, and staff payroll.",
  alternates: {
    canonical: "/auth/vendor/register",
  },
};

export default function VendorRegisterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
