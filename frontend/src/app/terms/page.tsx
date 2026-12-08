import React from "react";
import LegalPageLayout, {
  LegalSection,
} from "@/components/landing/LegalPageLayout";

const TERMS_SECTIONS: LegalSection[] = [
  {
    id: "acceptance",
    title: "1. Acceptance of Terms",
    paragraphs: [
      'These Terms of Service ("Terms") govern your access to and use of the TexaFlow cloud ERP platform ("Service"), operated from Surat, Gujarat, India. By creating an account, starting a free trial, or accessing any workspace module, you agree to comply with these Terms.',
      "If you are registering on behalf of a company, firm, or partnership, you represent that you have the authority to bind that business entity to these Terms.",
    ],
  },
  {
    id: "trial-subscriptions",
    title: "2. Free Trial, Subscriptions & Billing",
    paragraphs: [
      "New vendor organizations receive a 14-day free trial with access to core ERP modules including Orders, Delivery Challans, GST Billing, Inventory, Party Khata Ledger, and Team Management.",
    ],
    bullets: [
      "After the trial period expires, continued workspace usage requires selecting and maintaining an active subscription plan.",
      "Subscription fees are billed in advance according to your chosen billing cycle (monthly or annual) and are non-refundable once the billing period begins, except where required by law.",
      "You may upgrade or adjust your plan at any time through your account Subscription dashboard.",
    ],
  },
  {
    id: "account-security",
    title: "3. Account Credentials & Multi-User Roles",
    paragraphs: [
      "You are responsible for maintaining the confidentiality of your login credentials and managing permissions for all staff accounts created under your organization.",
    ],
    bullets: [
      "Assign appropriate access levels across billing, dispatch, inventory, and payroll users.",
      "Notify our support team immediately if you suspect any unauthorized sign-in or credential compromise.",
      "Actions performed by authenticated staff users inside your organization remain your organization's responsibility.",
    ],
  },
  {
    id: "gst-compliance",
    title: "4. Tax, GST & Commercial Compliance",
    paragraphs: [
      "TexaFlow provides customizable invoice templates, HSN code fields, automated unit calculations, and tax rate configurations to assist your billing operations.",
      "However, verifying the accuracy of your organization's GSTIN, PAN, HSN classifications, CGST/SGST/IGST rates, bank details, and statutory filings remains the sole responsibility of your business and tax advisor.",
    ],
    callout:
      "Always verify your Invoice Settings (State, GSTIN, Tax Rate, and Bank Details) before issuing official GST tax invoices or delivery challans.",
  },
  {
    id: "acceptable-use",
    title: "5. Acceptable Use & Restrictions",
    paragraphs: [
      "You agree to use TexaFlow strictly for legitimate commercial and business administration purposes. You may not:",
    ],
    bullets: [
      "Attempt to bypass authentication, probe system vulnerabilities, or access another organization's workspace data.",
      "Reverse-engineer, copy, resell, or redistribute the software platform without written authorization.",
      "Upload malicious scripts, automated scraping bots, or content that violates applicable Indian laws.",
    ],
  },
  {
    id: "uptime-support",
    title: "6. Service Availability, Backups & Support",
    paragraphs: [
      "We maintain cloud infrastructure designed for high availability across desktop, tablet, and mobile browsers. Scheduled maintenance windows are communicated in advance whenever possible.",
      "Technical assistance and onboarding support are available via phone, WhatsApp (+91 99789 87181), and email (texaflowtextile.in@gmail.com).",
    ],
  },
  {
    id: "liability-governing-law",
    title: "7. Limitation of Liability & Governing Law",
    paragraphs: [
      "To the maximum extent permitted by law, TexaFlow shall not be liable for indirect, incidental, or consequential damages resulting from inaccurate data entry, connectivity outages outside our control, or third-party device failures.",
      "These Terms are governed by and construed in accordance with the laws of India. Any disputes arising under these Terms shall be subject to the exclusive jurisdiction of the courts in Surat, Gujarat, India.",
    ],
  },
];

export default function TermsOfServicePage() {
  return (
    <LegalPageLayout
      badge="Legal & Compliance"
      title="Terms of Service"
      lastUpdated="December 1, 2026"
      sections={TERMS_SECTIONS}
    />
  );
}
