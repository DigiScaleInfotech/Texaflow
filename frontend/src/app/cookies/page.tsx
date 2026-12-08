import React from "react";
import LegalPageLayout, {
  LegalSection,
} from "@/components/landing/LegalPageLayout";

const COOKIE_SECTIONS: LegalSection[] = [
  {
    id: "what-are-cookies",
    title: "1. What Are Cookies?",
    paragraphs: [
      "Cookies are small text files stored on your browser or device when you visit a website or use a web application. Alongside browser local storage, cookies help TexaFlow keep your login session active, remember your display preferences, and protect your workspace against unauthorized requests.",
    ],
  },
  {
    id: "types-of-cookies",
    title: "2. Types of Cookies We Use",
    paragraphs: [
      "TexaFlow classifies cookies and browser storage into three clear categories:",
    ],
    bullets: [
      "Strictly Necessary (Essential) Cookies: Required to authenticate your user session, preserve login state across dashboard pages, and route API requests securely to your organization.",
      "Preference & Workspace Cookies: Remember UI preferences such as dark/light theme mode, sidebar layout state, and your cookie consent selection (`texaflow_cookie_consent`) so you are not asked repeatedly.",
      "Performance & Diagnostics: Help detect broken flows or slow page loads so we can improve responsiveness across desktop and mobile devices.",
    ],
    callout:
      "TexaFlow does NOT use third-party advertising trackers or sell browsing behavior to external ad networks.",
  },
  {
    id: "cookies-table",
    title: "3. Key Cookies & Storage Items",
    paragraphs: [
      "Below are the primary storage items used during your visit and active ERP session:",
    ],
    bullets: [
      "Session / Auth Cookies (HTTP-Only): Authenticate logged-in vendor and staff accounts across API endpoints.",
      "texaflow_cookie_consent (1 Year): Records whether you selected 'Accept All' or 'Essential Only' on the cookie consent banner.",
      "UI Theme & Layout Preferences: Saves your selected dark/light display theme and navigation state locally on your device.",
    ],
  },
  {
    id: "managing-cookies",
    title: "4. Managing or Disabling Cookies",
    paragraphs: [
      "You can control and manage cookies in two ways:",
    ],
    bullets: [
      "Cookie Banner Controls: Choose 'Essential Only' or 'Accept All' directly when prompted on our landing page.",
      "Browser Settings: Most browsers (Chrome, Safari, Edge, Firefox) allow you to view, clear, or block cookies from your browser settings.",
    ],
    callout:
      "Note: Blocking Strictly Necessary authentication cookies will prevent you from staying signed into your TexaFlow dashboard or generating PDFs securely.",
  },
  {
    id: "updates-contact",
    title: "5. Policy Updates & Contact",
    paragraphs: [
      "We may update this Cookie Policy periodically as we add new capabilities to TexaFlow. Questions regarding cookies or privacy can be sent to texaflowtextile.in@gmail.com or WhatsApp +91 99789 87181.",
    ],
  },
];

export default function CookiePolicyPage() {
  return (
    <LegalPageLayout
      badge="Legal & Compliance"
      title="Cookie Policy"
      lastUpdated="December 1, 2026"
      sections={COOKIE_SECTIONS}
    />
  );
}
