import React from "react";
import LegalPageLayout, {
  LegalSection,
} from "@/components/landing/LegalPageLayout";

const PRIVACY_SECTIONS: LegalSection[] = [
  {
    id: "introduction",
    title: "1. Introduction & Scope",
    paragraphs: [
      'TexaFlow ("we", "our", or "us") is committed to protecting the business, financial, and personal information you entrust to our cloud ERP platform. This Privacy Policy explains how we collect, process, store, and safeguard your data when you use our web application, billing tools, inventory modules, and support channels.',
      "By creating an organization workspace or accessing TexaFlow, you consent to the data practices described in this policy.",
    ],
  },
  {
    id: "information-we-collect",
    title: "2. Information We Collect",
    paragraphs: [
      "We collect only the information needed to operate your textile business accounting, dispatch, inventory, and team management workflows reliably:",
    ],
    bullets: [
      "Organization & Account Information: Business name, state, district, postal code, GSTIN, PAN number, bank details for invoice printing, authorized user name, email address, and phone number.",
      "Customer & Supplier Records: Party names, billing/shipping addresses, GSTIN details, contact numbers, and opening/closing khata balances entered by your team.",
      "Commercial & Operational Documents: Orders, delivery challans, vehicle/LR transport details, custom table column settings (e.g., PCS, KG, Meter, Taka), GST tax invoices, credit/debit notes, and daily expense records.",
      "Inventory & Catalog Data: Product names, categories, HSN codes, unit measurements, rates, and stock quantities.",
      "Employee & Payroll Information: Staff profiles, role permissions, attendance logs, and monthly salary calculation records when you use TexaFlow People.",
      "Technical & Session Data: Authentication cookies, device browser type, IP address, and error logs required for security and uptime monitoring.",
    ],
  },
  {
    id: "how-we-use-data",
    title: "3. How We Use Your Data",
    paragraphs: [
      "Your data is used strictly to deliver, maintain, and improve your TexaFlow workspace:",
    ],
    bullets: [
      "To generate custom-column delivery challans, GST tax invoices, PDF printouts, and party khata statements.",
      "To synchronize stock, receivables, payables, and expenses across authorized staff members in your organization.",
      "To authenticate sessions securely, enforce role-based access controls, and prevent unauthorized access.",
      "To provide onboarding assistance, technical troubleshooting, and customer support via email or WhatsApp.",
    ],
    callout:
      "We never sell, rent, trade, or share your customer lists, item rates, or financial ledgers with competitors, advertisers, or third-party data brokers.",
  },
  {
    id: "data-isolation-security",
    title: "4. Multi-Tenant Isolation & Security",
    paragraphs: [
      "Every business workspace on TexaFlow operates with strict organization-level data isolation so your invoices, party ledgers, and inventory remain visible only to authorized members of your account.",
      "All communications between your browser and our servers are encrypted using TLS/HTTPS, and authentication tokens are protected via secure HTTP-only cookies.",
    ],
  },
  {
    id: "cookies-storage",
    title: "5. Cookies & Local Preferences",
    paragraphs: [
      "TexaFlow uses essential session cookies to keep you signed in safely and preference storage to remember your theme, layout settings, and cookie consent choice.",
      "For complete details on the cookies we set and how to manage them, please review our Cookie Policy.",
    ],
  },
  {
    id: "data-ownership",
    title: "6. Data Ownership, Portability & Deletion",
    paragraphs: [
      "You retain 100% ownership and full control over all commercial records, customer lists, and accounting entries stored in your TexaFlow organization.",
    ],
    bullets: [
      "You can download or print PDF invoices, delivery challans, and ledger summaries at any time.",
      "You may update or correct organization details, bank accounts, and party entries directly from your workspace.",
      "Upon account closure or written deletion request, we permanently purge active operational records after any mandatory statutory retention window.",
    ],
  },
  {
    id: "contact",
    title: "7. Privacy Inquiries & Contact",
    paragraphs: [
      "If you have any questions about this Privacy Policy, data export requests, or security practices, reach out to our privacy & support desk:",
    ],
    bullets: [
      "Email: texaflowtextile.in@gmail.com",
      "Phone & WhatsApp Support: +91 99789 87181",
      "Location: Surat, Gujarat, India",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalPageLayout
      badge="Legal & Compliance"
      title="Privacy Policy"
      lastUpdated="December 1, 2026"
      sections={PRIVACY_SECTIONS}
    />
  );
}
