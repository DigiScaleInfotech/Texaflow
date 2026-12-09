"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { MapPin, Phone, Mail } from "lucide-react";
import CookieConsent from "@/components/landing/CookieConsent";

const FOOTER_COLUMNS = [
  {
    title: "TexaFlow Core",
    links: [
      { label: "Customers & CRM", href: "/#features" },
      { label: "Orders & Sales", href: "/#workspaces" },
      { label: "Delivery Challans", href: "/#workspaces" },
      { label: "Inventory & Stock", href: "/#features" },
      { label: "GST Billing", href: "/#workspaces" },
      { label: "Party Khata Ledger", href: "/#features" },
      { label: "Daily Expenses", href: "/#features" },
    ],
  },
  {
    title: "TexaFlow People",
    links: [
      { label: "Employee Directory", href: "/#workspaces" },
      { label: "Daily Attendance", href: "/#workspaces" },
      { label: "Salary & Payroll", href: "/#workspaces" },
      { label: "Invoice Settings", href: "/auth/login" },
    ],
  },
  {
    title: "Solutions",
    links: [
      { label: "Textile & Apparel", href: "/#industries" },
      { label: "Trading & Export", href: "/#industries" },
      { label: "Manufacturing & Mills", href: "/#industries" },
      { label: "Wholesale & Godowns", href: "/#industries" },
      { label: "Distribution & Supply", href: "/#industries" },
      { label: "Services & Job Work", href: "/#industries" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "About TexaFlow", href: "/#about" },
      { label: "Product Suite", href: "/#products" },
      { label: "Before vs With", href: "/#comparison" },
      { label: "FAQs", href: "/#faq" },
      { label: "Get Started Free", href: "/auth/vendor/register" },
      { label: "Sign In", href: "/auth/login" },
    ],
  },
];

export default function Footer() {
  return (
    <>
      <footer className="bg-white px-3 sm:px-5 lg:px-6 pt-8 pb-4 sm:pb-6 font-jakarta">
        {/* Full-Width Connected Blue CTA + Floating White Footer Frame */}
        <div className="w-full relative overflow-hidden rounded-[26px] sm:rounded-[32px] bg-gradient-to-br from-[#2563eb] via-[#1e5ef0] to-[#1a4fd6] p-3 sm:p-4 shadow-[0_24px_60px_-20px_rgba(37,99,235,0.4)]">
          {/* Top Centered CTA Section */}
          <div className="relative overflow-hidden">
            {/* Subtle Blueprint Grid Overlay */}
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-20 pointer-events-none"
              style={{
                backgroundImage:
                  "linear-gradient(to right, rgba(255,255,255,0.32) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.32) 1px, transparent 1px)",
                backgroundSize: "48px 48px",
              }}
            />

            {/* LEFT SIDE: Accounting & Ledger Wireframe Line Art */}
            <svg
              aria-hidden="true"
              viewBox="0 0 340 280"
              fill="none"
              className="hidden md:block absolute left-2 top-1/2 -translate-y-1/2 h-[92%] w-[30%] max-w-[340px] pointer-events-none select-none"
              preserveAspectRatio="xMinYMid meet"
            >
              {/* Soft Background Ring */}
              <circle
                cx="65"
                cy="205"
                r="82"
                stroke="rgba(255,255,255,0.18)"
                strokeWidth="1.2"
                fill="rgba(255,255,255,0.03)"
              />

              {/* Tilted GST Invoice / Ledger Sheet Wireframe */}
              <g transform="translate(46, 26) rotate(-10)">
                <rect
                  x="0"
                  y="0"
                  width="124"
                  height="156"
                  rx="18"
                  stroke="rgba(255,255,255,0.42)"
                  strokeWidth="1.3"
                  fill="rgba(37,99,235,0.34)"
                />
                <rect
                  x="16"
                  y="18"
                  width="46"
                  height="10"
                  rx="4"
                  stroke="rgba(255,255,255,0.35)"
                  strokeWidth="1.1"
                />
                <circle
                  cx="100"
                  cy="23"
                  r="8"
                  stroke="rgba(255,255,255,0.38)"
                  strokeWidth="1.1"
                />
                <line x1="16" y1="46" x2="108" y2="46" stroke="rgba(255,255,255,0.28)" strokeWidth="1.2" strokeLinecap="round" />
                <line x1="16" y1="64" x2="92" y2="64" stroke="rgba(255,255,255,0.24)" strokeWidth="1.2" strokeLinecap="round" />
                <line x1="16" y1="82" x2="102" y2="82" stroke="rgba(255,255,255,0.24)" strokeWidth="1.2" strokeLinecap="round" />
                <line x1="16" y1="100" x2="84" y2="100" stroke="rgba(255,255,255,0.24)" strokeWidth="1.2" strokeLinecap="round" />
                <rect
                  x="16"
                  y="118"
                  width="92"
                  height="22"
                  rx="7"
                  stroke="rgba(255,255,255,0.38)"
                  strokeWidth="1.1"
                  fill="rgba(255,255,255,0.06)"
                />
              </g>

              {/* Overlapping Rupee / Calculator Card */}
              <g transform="translate(144, 134) rotate(8)">
                <rect
                  x="0"
                  y="0"
                  width="78"
                  height="88"
                  rx="16"
                  stroke="rgba(255,255,255,0.46)"
                  strokeWidth="1.3"
                  fill="rgba(30,94,240,0.52)"
                />
                <rect
                  x="11"
                  y="11"
                  width="56"
                  height="18"
                  rx="6"
                  stroke="rgba(255,255,255,0.35)"
                  strokeWidth="1.1"
                />
                <circle cx="21" cy="45" r="4" stroke="rgba(255,255,255,0.35)" strokeWidth="1.1" />
                <circle cx="39" cy="45" r="4" stroke="rgba(255,255,255,0.35)" strokeWidth="1.1" />
                <circle cx="57" cy="45" r="4" stroke="rgba(255,255,255,0.35)" strokeWidth="1.1" />
                <circle cx="21" cy="64" r="4" stroke="rgba(255,255,255,0.35)" strokeWidth="1.1" />
                <circle cx="39" cy="64" r="4" stroke="rgba(255,255,255,0.35)" strokeWidth="1.1" />
                <rect x="52" y="59" width="10" height="10" rx="3" stroke="rgba(255,255,255,0.45)" strokeWidth="1.1" />
              </g>
            </svg>

            {/* RIGHT SIDE: Analytics, Khata Bars & Receipt Wireframe Line Art */}
            <svg
              aria-hidden="true"
              viewBox="0 0 340 280"
              fill="none"
              className="hidden md:block absolute right-2 top-1/2 -translate-y-1/2 h-[92%] w-[30%] max-w-[340px] pointer-events-none select-none"
              preserveAspectRatio="xMaxYMid meet"
            >
              {/* Soft Background Circle */}
              <circle
                cx="275"
                cy="200"
                r="82"
                stroke="rgba(255,255,255,0.18)"
                strokeWidth="1.2"
                fill="rgba(255,255,255,0.03)"
              />

              {/* Tilted Financial Growth / Khata Card */}
              <g transform="translate(152, 34) rotate(11)">
                <rect
                  x="0"
                  y="0"
                  width="136"
                  height="154"
                  rx="18"
                  stroke="rgba(255,255,255,0.44)"
                  strokeWidth="1.3"
                  fill="rgba(37,99,235,0.36)"
                />
                <rect x="18" y="86" width="14" height="42" rx="4" stroke="rgba(255,255,255,0.35)" strokeWidth="1.1" />
                <rect x="42" y="68" width="14" height="60" rx="4" stroke="rgba(255,255,255,0.35)" strokeWidth="1.1" />
                <rect x="66" y="78" width="14" height="50" rx="4" stroke="rgba(255,255,255,0.35)" strokeWidth="1.1" />
                <rect x="90" y="50" width="14" height="78" rx="4" stroke="rgba(255,255,255,0.48)" strokeWidth="1.2" fill="rgba(255,255,255,0.08)" />
                <path
                  d="M20 60 L50 42 L74 50 L104 26"
                  stroke="rgba(255,255,255,0.45)"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="104" cy="26" r="3.5" stroke="rgba(255,255,255,0.65)" strokeWidth="1.2" fill="rgba(255,255,255,0.2)" />
              </g>

              {/* Overlapping GST Pie Ring Badge */}
              <g transform="translate(106, 148) rotate(-8)">
                <rect
                  x="0"
                  y="0"
                  width="74"
                  height="74"
                  rx="16"
                  stroke="rgba(255,255,255,0.46)"
                  strokeWidth="1.3"
                  fill="rgba(30,94,240,0.52)"
                />
                <circle cx="37" cy="37" r="19" stroke="rgba(255,255,255,0.35)" strokeWidth="1.2" />
                <path d="M37 18 A19 19 0 0 1 56 37 L37 37 Z" stroke="rgba(255,255,255,0.55)" strokeWidth="1.2" fill="rgba(255,255,255,0.1)" />
              </g>
            </svg>

            {/* CENTERED CTA CONTENT (Compact Height, Clean Proportions) */}
            <div className="relative z-10 px-4 py-7 sm:px-10 sm:py-10 lg:py-12 max-w-2xl mx-auto text-center">
              <span className="inline-block px-3.5 py-1 rounded-full bg-white text-[#1d5be0] text-[10.5px] font-extrabold tracking-[0.16em] uppercase shadow-xs select-none">
                TEXAFLOW ERP
              </span>

              <h2 className="mt-3 text-2xl sm:text-4xl lg:text-[42px] font-extrabold text-white tracking-tight leading-[1.18]">
                Start using TexaFlow free today
              </h2>

              <p className="mt-2.5 text-[13.5px] sm:text-[16px] text-blue-100/95 leading-relaxed max-w-lg mx-auto">
                Simplify challans, GST billing, party khata ledgers, and godown
                stock across your business in one connected platform.
              </p>

              <div className="mt-5 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center gap-3 sm:gap-3.5">
                <Link
                  href="/auth/vendor/register"
                  className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-white text-[#1d5be0] hover:bg-blue-50 text-sm font-bold shadow-md transition-all active:scale-[0.98]"
                >
                  Get Started
                </Link>

                <a
                  href="https://wa.me/919978987181?text=Hello%20TexaFlow,%20I%20would%20like%20to%20talk%20to%20sales"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center px-5 py-2.5 rounded-full border border-white/35 bg-white/10 hover:bg-white/20 text-sm font-semibold text-white transition-all"
                >
                  Talk to sales
                </a>
              </div>
            </div>
          </div>

          {/* Floating Rounded White Footer Card Spanning Full Width */}
          <div className="relative z-10 rounded-2xl sm:rounded-[24px] bg-white px-5 py-8 sm:px-10 sm:py-11 lg:px-14 shadow-lg">
            <div className="w-full">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8">
                {/* Brand Column */}
                <div className="lg:col-span-4 text-left">
                  <Link href="/" className="inline-flex items-center gap-1.5 group">
                    <div className="relative w-11 h-11 shrink-0">
                      <Image
                        src="/Textile-Logo-2.png"
                        alt="TexaFlow Logo"
                        fill
                        className="object-contain"
                      />
                    </div>
                    <span className="text-[20px] font-extrabold tracking-tight text-slate-900">
                      TexaFlow
                    </span>
                  </Link>

                  <p className="mt-3.5 text-[13.5px] sm:text-[14px] font-medium text-slate-600 leading-relaxed max-w-sm">
                    All-in-one cloud ERP built for textile traders, godowns, and
                    wholesalers. Manage real-time stock, custom-unit delivery
                    challans, 1-click GST billing, party khata ledgers, and
                    staff payroll from one connected workspace.
                  </p>

                  <div className="mt-5 space-y-2.5 text-[13.5px] font-medium text-slate-700">
                    <div className="flex items-center gap-2.5">
                      <MapPin className="w-4 h-4 text-slate-500 shrink-0" />
                      <span>Surat, Gujarat, India</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Phone className="w-4 h-4 text-slate-500 shrink-0" />
                      <span>+91 99789 87181</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Mail className="w-4 h-4 text-slate-500 shrink-0" />
                      <span className="break-all">texaflowtextile.in@gmail.com</span>
                    </div>
                  </div>
                </div>

                {/* 4 Multi-Column Links (2x2 on Mobile, 4-col on Tablet/Desktop) */}
                <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-8">
                  {FOOTER_COLUMNS.map((col) => (
                    <div key={col.title} className="text-left">
                      <h3 className="text-[13.5px] font-bold text-slate-900 tracking-tight mb-3.5">
                        {col.title}
                      </h3>
                      <ul className="space-y-2.5">
                        {col.links.map((item) => (
                          <li key={item.label}>
                            {item.href.startsWith("/#") ? (
                              <a
                                href={item.href}
                                className="text-[13px] font-medium text-slate-700 hover:text-blue-600 transition-colors"
                              >
                                {item.label}
                              </a>
                            ) : (
                              <Link
                                href={item.href}
                                className="text-[13px] font-medium text-slate-700 hover:text-blue-600 transition-colors"
                              >
                                {item.label}
                              </Link>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bottom Copyright & Legal Links Bar */}
              <div className="mt-9 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-[12.5px] font-medium text-slate-600">
                <div>
                  &copy; {new Date().getFullYear()} TexaFlow. All rights reserved.
                </div>

                <div className="flex flex-wrap items-center justify-center gap-6">
                  <Link
                    href="/privacy"
                    className="hover:text-blue-600 transition-colors"
                  >
                    Privacy Policy
                  </Link>
                  <Link
                    href="/terms"
                    className="hover:text-blue-600 transition-colors"
                  >
                    Terms of Service
                  </Link>
                  <Link
                    href="/cookies"
                    className="hover:text-blue-600 transition-colors"
                  >
                    Cookie Policy
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </footer>

      <CookieConsent />
    </>
  );
}
