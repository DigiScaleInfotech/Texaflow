"use client";

import React, { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import {
  Check,
  ArrowDown,
  ArrowRight,
  Layers,
  Sparkles,
  Minus,
} from "lucide-react";

type CellValue = boolean | string;

interface ComparisonGroup {
  category: string;
  rows: {
    label: string;
    essentials: CellValue;
    business: CellValue;
    enterprise: CellValue;
  }[];
}

const PLANS = [
  {
    number: "01",
    name: "Essentials",
    audience: "For growing businesses",
    description:
      "Bring your everyday orders, challans, GST billing, and stock into one connected workspace.",
    monthlyPrice: 999,
    annualPrice: 799,
    recommended: false,
    ctaLabel: "Start free trial",
    ctaHref: "/auth/vendor/register?plan=essentials",
    listHeading: "Your operational foundation",
    features: [
      "Customer & party GST directory",
      "Sales orders & custom rates",
      "Delivery challans (A5 PDF & print)",
      "1-click GST invoices (A4 PDF)",
      "Inventory & HSN code catalog",
      "Party khata ledger & expenses",
      "Custom table columns & unit rules",
      "Onboarding support included",
    ],
  },
  {
    number: "02",
    name: "Business",
    audience: "For scaling operations",
    description:
      "Connect multi-staff teams, daily attendance, payroll, and deeper financial & dues control.",
    monthlyPrice: 1999,
    annualPrice: 1599,
    recommended: true,
    ctaLabel: "Start free trial",
    ctaHref: "/auth/vendor/register?plan=business",
    listHeading: "Everything in Essentials, plus",
    features: [
      "Up to 10 staff users & roles",
      "Bulk challan-to-bill invoice merge",
      "Employee directory & attendance",
      "Monthly salary & payroll tracking",
      "Receivable aging & payment dues",
      "Multi-firm bank & prefix settings",
      "Excel & accounting report exports",
      "Priority WhatsApp & phone support",
    ],
  },
  {
    number: "03",
    name: "Enterprise",
    audience: "For complex operations",
    description:
      "Bring multi-branch operations, custom invoice formats, and dedicated migration into one platform.",
    monthlyPrice: null,
    annualPrice: null,
    recommended: false,
    ctaLabel: "Get a quote",
    ctaHref: "/contact",
    listHeading: "Everything in Business, plus",
    features: [
      "Unlimited staff users & roles",
      "Multi-branch & godown workflows",
      "Custom challan & GST PDF layouts",
      "Dedicated Excel & Tally migration",
      "Custom column & workflow presets",
      "Dedicated onboarding specialist",
      "Guided staff training sessions",
      "SLA-backed priority support desk",
    ],
  },
];

const COMPARISON_GROUPS: ComparisonGroup[] = [
  {
    category: "Plan limits & usage",
    rows: [
      {
        label: "Staff accounts & role permissions",
        essentials: "Up to 2 users",
        business: "Up to 10 users",
        enterprise: "Unlimited",
      },
      {
        label: "Monthly delivery challans & GST invoices",
        essentials: "Up to 500 / mo",
        business: "Unlimited",
        enterprise: "Unlimited",
      },
      {
        label: "GST firms & bank detail profiles",
        essentials: "1 firm",
        business: "Up to 3 firms",
        enterprise: "Unlimited",
      },
      {
        label: "14-day full-access free trial",
        essentials: true,
        business: true,
        enterprise: true,
      },
    ],
  },
  {
    category: "Core billing & inventory",
    rows: [
      {
        label: "Customer & party CRM directory",
        essentials: true,
        business: true,
        enterprise: true,
      },
      {
        label: "Sales orders & custom rate management",
        essentials: true,
        business: true,
        enterprise: true,
      },
      {
        label: "Delivery challans (A5 print & CH-XX.pdf)",
        essentials: true,
        business: true,
        enterprise: true,
      },
      {
        label: "1-click GST tax invoices (A4 print & INV-XX.pdf)",
        essentials: true,
        business: true,
        enterprise: true,
      },
      {
        label: "Godown inventory, categories & HSN codes",
        essentials: true,
        business: true,
        enterprise: true,
      },
      {
        label: "Party khata ledger & daily expenses",
        essentials: true,
        business: true,
        enterprise: true,
      },
      {
        label: "Custom document columns & unit measurements",
        essentials: true,
        business: true,
        enterprise: true,
      },
    ],
  },
  {
    category: "Connected operations & team",
    rows: [
      {
        label: "Bulk challan-to-bill invoice merging",
        essentials: false,
        business: true,
        enterprise: true,
      },
      {
        label: "Employee profiles & daily attendance",
        essentials: false,
        business: true,
        enterprise: true,
      },
      {
        label: "Monthly salary & payroll calculation",
        essentials: false,
        business: true,
        enterprise: true,
      },
      {
        label: "Receivable aging & outstanding dues tracking",
        essentials: false,
        business: true,
        enterprise: true,
      },
    ],
  },
  {
    category: "Scale, migration & support",
    rows: [
      {
        label: "Multi-branch & godown coordination",
        essentials: false,
        business: false,
        enterprise: true,
      },
      {
        label: "Tailored PDF & challan layout customization",
        essentials: false,
        business: false,
        enterprise: true,
      },
      {
        label: "Assisted Excel & Tally data migration",
        essentials: "Self-serve",
        business: "Guided",
        enterprise: "Dedicated",
      },
      {
        label: "WhatsApp & phone technical support",
        essentials: "Standard",
        business: "Priority",
        enterprise: "Dedicated SLA",
      },
    ],
  },
];

function ComparisonCell({
  value,
  highlighted = false,
}: {
  value: CellValue;
  highlighted?: boolean;
}) {
  return (
    <div
      className={`h-full px-4 py-3.5 flex items-center justify-center text-center border-l border-slate-100 ${
        highlighted ? "bg-[#f4f8ff]" : ""
      }`}
    >
      {typeof value === "boolean" ? (
        value ? (
          <span className="w-5 h-5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-600 flex items-center justify-center">
            <Check className="w-3 h-3 stroke-[2.6]" />
          </span>
        ) : (
          <Minus className="w-3.5 h-3.5 text-slate-300" />
        )
      ) : (
        <span className="text-[12.5px] font-semibold text-slate-700">
          {value}
        </span>
      )}
    </div>
  );
}

export default function PricingPage() {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">(
    "annual"
  );

  return (
    <div className="min-h-screen bg-[#f9fbfe] text-slate-900 antialiased font-jakarta">
      <Navbar />

      {/* ==================== TOP PLANS SECTION ==================== */}
      <section className="pt-12 pb-10 sm:pt-16 sm:pb-12">
        <div className="max-w-[1480px] mx-auto px-5 sm:px-8 lg:px-12">
          {/* Split Header Row */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl text-left">
              <div className="inline-flex items-center gap-1.5 text-[10.5px] font-bold tracking-[0.14em] text-blue-600 uppercase select-none">
                <Layers className="w-3.5 h-3.5" />
                <span>TEXAFLOW CORE</span>
              </div>
              <h1 className="mt-2.5 text-2xl sm:text-3xl lg:text-[36px] font-extrabold text-slate-900 tracking-[-0.02em] leading-[1.22]">
                Your business. Working as one.
              </h1>
              <p className="mt-3 text-[15px] sm:text-[16px] text-slate-500 leading-relaxed max-w-xl">
                Connect customers, orders, challans, stock, and GST finance. Add
                team payroll and multi-branch workflows as your operations grow.
              </p>
            </div>

            {/* Right Controls: Billing Toggle + Compare Anchor */}
            <div className="flex flex-wrap items-center gap-4 lg:pb-1">
              <div className="inline-flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200/80 text-xs">
                <button
                  type="button"
                  onClick={() => setBillingCycle("monthly")}
                  className={`px-3.5 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                    billingCycle === "monthly"
                      ? "bg-white text-slate-900 shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle("annual")}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                    billingCycle === "annual"
                      ? "bg-blue-600 text-white shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <span>Annual</span>
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                      billingCycle === "annual"
                        ? "bg-white/20 text-white"
                        : "bg-blue-100 text-blue-700"
                    }`}
                  >
                    Save 20%
                  </span>
                </button>
              </div>

              <a
                href="#compare-plans"
                className="inline-flex items-center gap-1.5 text-[13px] font-bold text-blue-600 hover:text-blue-700 transition-colors"
              >
                <span>Compare all features</span>
                <ArrowDown className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* 3-Column Tier Cards */}
          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-7 items-stretch">
            {PLANS.map((plan) => {
              const displayPrice =
                plan.annualPrice !== null && plan.monthlyPrice !== null
                  ? billingCycle === "annual"
                    ? plan.annualPrice
                    : plan.monthlyPrice
                  : null;

              return (
                <div
                  key={plan.name}
                  className={`relative rounded-2xl bg-white p-7 sm:p-8 flex flex-col justify-between transition-all ${
                    plan.recommended
                      ? "border-2 border-blue-600 shadow-[0_22px_50px_-18px_rgba(37,99,235,0.22)]"
                      : "border border-slate-200/90 shadow-[0_4px_20px_-8px_rgba(15,23,42,0.06)] hover:border-slate-300"
                  }`}
                >
                  {plan.recommended && (
                    <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-blue-600 text-white text-[11px] font-bold shadow-xs">
                      <Sparkles className="w-3 h-3" />
                      <span>Recommended</span>
                    </span>
                  )}

                  <div>
                    {/* Top Row: Plan Name + Number */}
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="text-[19px] font-extrabold text-slate-900 tracking-tight">
                          {plan.name}
                        </h2>
                        <p className="text-[11.5px] font-medium text-slate-400 mt-0.5">
                          {plan.audience}
                        </p>
                      </div>
                      <span className="text-xs font-mono font-semibold text-slate-300 select-none">
                        {plan.number}
                      </span>
                    </div>

                    <p className="mt-3 text-[13px] text-slate-500 leading-relaxed min-h-[42px]">
                      {plan.description}
                    </p>

                    {/* Price / Custom Quote */}
                    <div className="mt-5 pb-5 border-b border-slate-100">
                      {displayPrice !== null ? (
                        <>
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-[28px] font-extrabold text-slate-900 tracking-tight">
                              ₹{displayPrice.toLocaleString("en-IN")}
                            </span>
                            <span className="text-xs font-medium text-slate-500">
                              / month
                            </span>
                          </div>
                          <p className="text-[11.5px] text-slate-400 mt-0.5">
                            {billingCycle === "annual"
                              ? "Billed annually • 14-day free trial"
                              : "Billed monthly • 14-day free trial"}
                          </p>
                        </>
                      ) : (
                        <>
                          <div className="text-[26px] font-extrabold text-slate-900 tracking-tight leading-[36px]">
                            Contact sales
                          </div>
                          <p className="text-[11.5px] text-slate-400 mt-0.5">
                            A quote built around your team &amp; firms
                          </p>
                        </>
                      )}

                      {/* Primary / Outline Action Button */}
                      <Link
                        href={plan.ctaHref}
                        className={`mt-5 w-full py-2.5 px-4 rounded-xl text-[13px] font-bold flex items-center justify-center gap-1.5 transition-all ${
                          plan.recommended
                            ? "bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
                            : "bg-white hover:bg-slate-50 text-slate-800 border border-slate-200/90 hover:border-slate-300"
                        }`}
                      >
                        <span>{plan.ctaLabel}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>

                    {/* Features Checklist */}
                    <div className="mt-5">
                      <div className="text-[11.5px] font-bold text-slate-800 mb-3.5">
                        {plan.listHeading}
                      </div>
                      <ul className="space-y-2.5">
                        {plan.features.map((feat) => (
                          <li
                            key={feat}
                            className="flex items-start gap-2.5 text-[12.5px] text-slate-600"
                          >
                            <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5 stroke-[2.5]" />
                            <span className="leading-snug">{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <p className="mt-6 text-center text-[11.5px] text-slate-400">
            Onboarding support is included in every plan. 14-day free trial with
            no credit card required.
          </p>

          {/* Horizontal Strip Card: What belongs in TexaFlow Core */}
          <div className="mt-8 rounded-2xl bg-white border border-slate-200/90 px-6 py-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-[14px] font-bold text-slate-900">
                  What belongs in TexaFlow Cloud ERP?
                </h3>
                <p className="mt-0.5 text-[12.5px] text-slate-500 leading-relaxed">
                  Customers, sales orders, custom-unit challans, GST billing,
                  inventory, party khata ledger, expenses, team payroll, and
                  invoice settings.
                </p>
              </div>
            </div>

            <Link
              href="/#features"
              className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-blue-600 hover:text-blue-700 shrink-0 transition-colors"
            >
              <span>Explore business modules</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ==================== SIDE-BY-SIDE COMPARISON TABLE ==================== */}
      <section
        id="compare-plans"
        className="scroll-mt-20 pt-8 pb-12 sm:pt-10 sm:pb-14"
      >
        <div className="max-w-[1480px] mx-auto px-5 sm:px-8 lg:px-12">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
            <div className="text-left">
              <span className="inline-block text-[10.5px] font-bold tracking-[0.14em] text-blue-600 uppercase select-none">
                THE DETAILS, SIDE BY SIDE
              </span>
              <h2 className="mt-2 text-2xl sm:text-3xl lg:text-[34px] font-extrabold text-slate-900 tracking-[-0.02em] leading-[1.24]">
                Find your fit in TexaFlow.
              </h2>
            </div>

            <div className="flex items-center gap-5 text-[12px] font-medium text-slate-500">
              <div className="flex items-center gap-1.5">
                <span className="w-4 h-4 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 inline-flex items-center justify-center">
                  <Check className="w-2.5 h-2.5 stroke-[2.6]" />
                </span>
                <span>Included</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Minus className="w-3.5 h-3.5 text-slate-400" />
                <span>Not included</span>
              </div>
            </div>
          </div>

          {/* Wide Symmetrical Table Card (50% Feature Label | 3 Equal Plan Columns) */}
          <div className="rounded-2xl bg-white border border-slate-200/90 shadow-[0_14px_40px_-16px_rgba(15,23,42,0.08)] overflow-x-auto">
            <div className="min-w-[820px]">
              {/* Column Header Row */}
              <div className="grid grid-cols-12 border-b border-slate-200/80">
                <div className="col-span-6 px-6 py-7 flex flex-col justify-center">
                  <div className="text-[15.5px] font-extrabold text-slate-900">
                    Compare plans
                  </div>
                  <p className="mt-1.5 text-[13px] text-slate-500 max-w-sm leading-relaxed">
                    Compare limits, billing workflows, team payroll, and
                    onboarding support across all three plans.
                  </p>
                </div>

                {/* Essentials Header */}
                <div className="col-span-2 px-4 py-6 border-l border-slate-100 text-center flex flex-col items-center justify-between">
                  <div>
                    <div className="text-[15px] font-bold text-slate-900">
                      Essentials
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      ₹{(billingCycle === "annual" ? 799 : 999).toLocaleString("en-IN")}/mo
                    </div>
                  </div>
                  <Link
                    href="/auth/vendor/register?plan=essentials"
                    className="mt-4 w-full py-2 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[12px] font-bold text-slate-700 inline-flex items-center justify-center gap-1 transition-colors"
                  >
                    <span>Start trial</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>

                {/* Business Header (Recommended Highlight — Equal Width) */}
                <div className="col-span-2 px-4 py-6 border-l border-slate-100 bg-[#f4f8ff] text-center flex flex-col items-center justify-between">
                  <div>
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold mb-1">
                      Recommended
                    </span>
                    <div className="text-[15px] font-bold text-slate-900">
                      Business
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      ₹{(billingCycle === "annual" ? 1599 : 1999).toLocaleString("en-IN")}/mo
                    </div>
                  </div>
                  <Link
                    href="/auth/vendor/register?plan=business"
                    className="mt-4 w-full py-2 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-[12px] font-bold text-white inline-flex items-center justify-center gap-1 shadow-2xs transition-colors"
                  >
                    <span>Start trial</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>

                {/* Enterprise Header */}
                <div className="col-span-2 px-4 py-6 border-l border-slate-100 text-center flex flex-col items-center justify-between">
                  <div>
                    <div className="text-[15px] font-bold text-slate-900">
                      Enterprise
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      Custom quote
                    </div>
                  </div>
                  <Link
                    href="/contact"
                    className="mt-4 w-full py-2 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[12px] font-bold text-slate-700 inline-flex items-center justify-center gap-1 transition-colors"
                  >
                    <span>Let&apos;s talk</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>

              {/* Grouped Feature Rows */}
              {COMPARISON_GROUPS.map((group) => (
                <div key={group.category}>
                  {/* Category Banner Row */}
                  <div className="grid grid-cols-12 bg-[#f8fafc] border-b border-slate-100">
                    <div className="col-span-12 px-6 py-2.5 text-[11.5px] font-bold tracking-wide text-slate-700 uppercase">
                      {group.category}
                    </div>
                  </div>

                  {/* Feature Rows */}
                  {group.rows.map((row) => (
                    <div
                      key={row.label}
                      className="grid grid-cols-12 border-b border-slate-100 last:border-b-0 hover:bg-slate-50/40 transition-colors"
                    >
                      <div className="col-span-6 px-6 py-3.5 text-[13px] text-slate-700 flex items-center">
                        {row.label}
                      </div>
                      <div className="col-span-2">
                        <ComparisonCell value={row.essentials} />
                      </div>
                      <div className="col-span-2">
                        <ComparisonCell value={row.business} highlighted />
                      </div>
                      <div className="col-span-2">
                        <ComparisonCell value={row.enterprise} />
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <p className="mt-4 text-[11.5px] text-slate-400 text-left">
            All capabilities apply to supported workflows and follow your
            organization&apos;s role permissions. Need help picking a plan?{" "}
            <Link
              href="/contact"
              className="text-blue-600 hover:underline font-semibold"
            >
              Talk to our team
            </Link>
            .
          </p>
        </div>
      </section>

      <Footer />
    </div>
  );
}
