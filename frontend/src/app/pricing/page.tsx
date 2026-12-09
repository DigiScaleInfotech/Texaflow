"use client";

import React, { useEffect, useState } from "react";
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

interface LiveSubscriptionPlan {
  id: string;
  name: string;
  description?: string | null;
  price: number | string;
  billingCycle: string;
  features: string[];
  isActive: boolean;
}

interface ComparisonGroup {
  category: string;
  rows: {
    label: string;
    getValue: (plan: LiveSubscriptionPlan, idx: number, total: number) => CellValue;
  }[];
}

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:9000/api";

function formatCycleLabel(cycle?: string): string {
  switch (cycle) {
    case "free":
      return "Free";
    case "monthly":
      return "month";
    case "3 months":
      return "3 months";
    case "6 months":
      return "6 months";
    case "1 year":
      return "year";
    default:
      return cycle || "month";
  }
}

function defaultDescriptionForPlan(plan: LiveSubscriptionPlan): string {
  if (plan.description && plan.description.trim()) {
    return plan.description.trim();
  }
  const lower = plan.name.toLowerCase();
  if (lower.includes("basic") || lower.includes("essential")) {
    return "Bring your everyday orders, challans, GST billing, and stock into one connected workspace.";
  }
  if (lower.includes("starter")) {
    return "Built for growing teams ready to streamline challans, party khata, and regular GST invoicing.";
  }
  if (lower.includes("pro") || lower.includes("business")) {
    return "Connect multi-staff teams, daily attendance, payroll, and deeper financial & dues control.";
  }
  if (lower.includes("premium") || lower.includes("enterprise")) {
    return "Maximum value with full platform modules, priority onboarding, and dedicated team support.";
  }
  return "Full-featured TexaFlow ERP access configured from the Admin Portal.";
}

const FALLBACK_PLANS: LiveSubscriptionPlan[] = [
  {
    id: "basic",
    name: "Basic",
    description: "For solo weavers & single textile shops getting started",
    price: 0,
    billingCycle: "free",
    isActive: true,
    features: [
      "1 GST firm & bank profile",
      "Up to 2 staff user accounts",
      "Customer & party GST directory",
      "Delivery challans (A5 print & PDF)",
      "1-click GST tax invoices (A4 PDF)",
      "Godown inventory & HSN catalog",
    ],
  },
  {
    id: "starter",
    name: "Starter",
    description: "For growing traders & wholesalers streamlining daily billing",
    price: 0,
    billingCycle: "free",
    isActive: true,
    features: [
      "Up to 2 GST firm profiles",
      "Up to 5 staff user accounts",
      "Sales orders & custom party rates",
      "Bulk challan-to-bill invoice merge",
      "Party khata ledger & expenses",
      "Receivable aging & payment dues",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    description: "Complete ERP for mills & scaling teams with staff payroll",
    price: 0,
    billingCycle: "free",
    isActive: true,
    features: [
      "Up to 5 GST firm profiles",
      "Up to 15 staff accounts & roles",
      "Employee profiles & daily attendance",
      "Monthly salary & payroll tracking",
      "Custom invoice & challan columns",
      "Excel & accounting report exports",
    ],
  },
  {
    id: "premium",
    name: "Premium",
    description: "Full platform access for multi-branch textile enterprises",
    price: 0,
    billingCycle: "free",
    isActive: true,
    features: [
      "Unlimited GST firms & branches",
      "Unlimited staff users & roles",
      "Multi-branch & godown workflows",
      "Tailored PDF & challan layouts",
      "Dedicated Excel & Tally migration",
      "Priority WhatsApp & phone support",
    ],
  },
];

function tierLevel(plan: LiveSubscriptionPlan, idx: number, total: number): number {
  const name = plan.name.toLowerCase();
  if (name.includes("basic") || name.includes("essential")) return 0;
  if (name.includes("starter")) return 1;
  if (name.includes("pro") || name.includes("business")) return 2;
  if (name.includes("premium") || name.includes("enterprise")) return 3;
  if (total <= 1) return 3;
  if (total === 2) return idx === 0 ? 0 : 2;
  if (total === 3) return idx === 0 ? 0 : idx === 1 ? 2 : 3;
  return Math.min(3, idx);
}

const COMPARISON_GROUPS: ComparisonGroup[] = [
  {
    category: "Plan Access & Limits",
    rows: [
      {
        label: "Current price (controlled via Admin Panel)",
        getValue: (plan) => {
          const n = Number(plan.price) || 0;
          return n === 0 || plan.billingCycle === "free"
            ? "₹0 (Free)"
            : `₹${n.toLocaleString("en-IN")}`;
        },
      },
      {
        label: "Billing duration",
        getValue: (plan) =>
          plan.billingCycle === "free"
            ? "Free Launch Access"
            : formatCycleLabel(plan.billingCycle).replace(/^\w/, (c) =>
                c.toUpperCase()
              ),
      },
      {
        label: "Staff accounts & role permissions",
        getValue: (plan, idx, total) => {
          const level = tierLevel(plan, idx, total);
          return level === 0
            ? "Up to 2 users"
            : level === 1
            ? "Up to 5 users"
            : level === 2
            ? "Up to 15 users"
            : "Unlimited";
        },
      },
      {
        label: "GST firms & bank detail profiles",
        getValue: (plan, idx, total) => {
          const level = tierLevel(plan, idx, total);
          return level === 0
            ? "1 firm"
            : level === 1
            ? "Up to 2 firms"
            : level === 2
            ? "Up to 5 firms"
            : "Unlimited";
        },
      },
      {
        label: "Monthly delivery challans & GST invoices",
        getValue: () => "Unlimited",
      },
    ],
  },
  {
    category: "Core billing & inventory",
    rows: [
      {
        label: "Customer & party CRM directory",
        getValue: () => true,
      },
      {
        label: "Sales orders & custom rate management",
        getValue: () => true,
      },
      {
        label: "Delivery challans (A5 print & CH-XX.pdf)",
        getValue: () => true,
      },
      {
        label: "1-click GST tax invoices (A4 print & INV-XX.pdf)",
        getValue: () => true,
      },
      {
        label: "Godown inventory, categories & HSN codes",
        getValue: () => true,
      },
      {
        label: "Party khata ledger & daily expenses",
        getValue: () => true,
      },
    ],
  },
  {
    category: "Connected operations & team",
    rows: [
      {
        label: "Bulk challan-to-bill invoice merging",
        getValue: (plan, idx, total) => tierLevel(plan, idx, total) >= 1,
      },
      {
        label: "Receivable aging & outstanding dues tracking",
        getValue: (plan, idx, total) => tierLevel(plan, idx, total) >= 1,
      },
      {
        label: "Employee profiles & daily attendance",
        getValue: (plan, idx, total) => tierLevel(plan, idx, total) >= 2,
      },
      {
        label: "Monthly salary & payroll calculation",
        getValue: (plan, idx, total) => tierLevel(plan, idx, total) >= 2,
      },
      {
        label: "Excel & accounting report exports",
        getValue: (plan, idx, total) => tierLevel(plan, idx, total) >= 2,
      },
    ],
  },
  {
    category: "Enterprise scale, migration & support",
    rows: [
      {
        label: "Multi-branch & godown coordination",
        getValue: (plan, idx, total) => tierLevel(plan, idx, total) >= 3,
      },
      {
        label: "Custom PDF, challan & column layouts",
        getValue: (plan, idx, total) => tierLevel(plan, idx, total) >= 3,
      },
      {
        label: "Data migration (Excel & Tally import)",
        getValue: (plan, idx, total) => {
          const level = tierLevel(plan, idx, total);
          return level === 0
            ? "Self-serve"
            : level === 1
            ? "Email guide"
            : level === 2
            ? "Guided setup"
            : "Dedicated specialist";
        },
      },
      {
        label: "WhatsApp & phone technical support",
        getValue: (plan, idx, total) => {
          const level = tierLevel(plan, idx, total);
          return level === 0
            ? "Standard"
            : level === 1
            ? "Email + Chat"
            : level === 2
            ? "Priority support"
            : "Dedicated 1-on-1";
        },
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
  const [plans, setPlans] = useState<LiveSubscriptionPlan[]>([]);
  const [loadingPlans, setLoadingPlans] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadPlans() {
      try {
        const res = await fetch(`${API_BASE_URL}/subscription/plans`, {
          cache: "no-store",
        });
        if (!res.ok) throw new Error("Failed to load plans");
        const data = await res.json();
        if (active && Array.isArray(data.plans)) {
          setPlans(data.plans);
        }
      } catch (err) {
        console.error("Failed to fetch live subscription plans:", err);
        if (active) {
          setPlans(FALLBACK_PLANS);
        }
      } finally {
        if (active) setLoadingPlans(false);
      }
    }
    loadPlans();
    return () => {
      active = false;
    };
  }, []);

  const allFree =
    plans.length > 0 &&
    plans.every((p) => Number(p.price) === 0 || p.billingCycle === "free");

  const gridClass =
    plans.length === 1
      ? "grid-cols-1 max-w-md mx-auto"
      : plans.length === 2
      ? "grid-cols-1 sm:grid-cols-2 max-w-4xl mx-auto"
      : plans.length >= 4
      ? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4"
      : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";

  const recommendedIndex =
    plans.length >= 3 ? Math.min(plans.length - 1, Math.floor(plans.length / 2)) : -1;

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#f9fbfe] text-slate-900 antialiased font-jakarta">
      <Navbar />

      {/* ==================== TOP PLANS SECTION ==================== */}
      <section className="pt-12 pb-10 sm:pt-16 sm:pb-12">
        <div className="max-w-[1480px] mx-auto px-5 sm:px-8 lg:px-12">
          {/* Split Header Row */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl text-left">
              <div className="inline-flex items-center gap-1.5 text-[10.5px] font-bold tracking-[0.14em] text-blue-600 uppercase select-none">
                <Layers className="w-3.5 h-3.5" />
                <span>{allFree ? "TEXAFLOW EARLY ACCESS" : "TEXAFLOW PLANS"}</span>
              </div>
              <h1 className="mt-2.5 text-2xl sm:text-3xl lg:text-[36px] font-extrabold text-slate-900 tracking-[-0.02em] leading-[1.22]">
                {allFree
                  ? "Your business. Free to start."
                  : "Your business. Working as one."}
              </h1>
              <p className="mt-3 text-[15px] sm:text-[16px] text-slate-500 leading-relaxed max-w-xl">
                {allFree
                  ? "Every active TexaFlow plan is currently 100% free during Early Access. Connect orders, challans, GST billing, and party khata with zero setup cost."
                  : "Connect customers, orders, challans, stock, and GST finance. Pick a plan managed directly in TexaFlow Admin and scale anytime."}
              </p>
            </div>

            {/* Right Controls: Offer Badge + Compare Anchor */}
            <div className="flex flex-wrap items-center gap-4 lg:pb-1">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-xs font-bold text-emerald-700">
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  {allFree ? "100% Free Launch Offer" : "GST Ready Cloud ERP"}
                </span>
              </span>

              <a
                href="#compare-plans"
                className="inline-flex items-center gap-1.5 text-[13px] font-bold text-blue-600 hover:text-blue-700 transition-colors"
              >
                <span>Compare all features</span>
                <ArrowDown className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Dynamic Plans Grid synced from Admin Subscription Settings */}
          {loadingPlans ? (
            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-7">
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-white border border-slate-200/80 p-8 h-[420px] animate-pulse"
                >
                  <div className="h-5 w-28 bg-slate-200 rounded mb-3" />
                  <div className="h-4 w-full bg-slate-100 rounded mb-2" />
                  <div className="h-4 w-2/3 bg-slate-100 rounded mb-8" />
                  <div className="h-8 w-24 bg-slate-200 rounded mb-6" />
                  <div className="h-10 w-full bg-slate-100 rounded-xl mb-6" />
                  <div className="space-y-3">
                    <div className="h-3.5 w-3/4 bg-slate-100 rounded" />
                    <div className="h-3.5 w-2/3 bg-slate-100 rounded" />
                    <div className="h-3.5 w-5/6 bg-slate-100 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : plans.length === 0 ? (
            <div className="mt-10 rounded-2xl bg-white border border-slate-200/90 p-10 text-center max-w-2xl mx-auto shadow-2xs">
              <h2 className="text-lg font-bold text-slate-900">
                Free Early Access Open
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Register your textile business today for free onboarding and
                admin approval.
              </p>
              <Link
                href="/auth/vendor/register"
                className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold transition-colors"
              >
                <span>Start Free Registration</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className={`mt-10 grid gap-6 lg:gap-7 items-stretch ${gridClass}`}>
              {plans.map((plan, index) => {
                const numericPrice = Number(plan.price) || 0;
                const isFree = numericPrice === 0 || plan.billingCycle === "free";
                const isRecommended = index === recommendedIndex;
                const priceLabel = isFree
                  ? "₹0"
                  : `₹${numericPrice.toLocaleString("en-IN")}`;
                const priceUnit = isFree
                  ? "/ Free"
                  : `/ ${formatCycleLabel(plan.billingCycle)}`;
                const priceSubtext = isFree
                  ? "Free during Early Access • No credit card needed"
                  : `Billed per ${formatCycleLabel(plan.billingCycle)} • GST compliant`;
                const registerHref = `/auth/vendor/register?plan=${encodeURIComponent(
                  plan.id
                )}&planName=${encodeURIComponent(plan.name)}`;

                return (
                  <div
                    key={plan.id}
                    className={`relative rounded-2xl bg-white p-7 sm:p-8 flex flex-col justify-between transition-all ${
                      isRecommended
                        ? "border-2 border-blue-600 shadow-[0_22px_50px_-18px_rgba(37,99,235,0.22)]"
                        : "border border-slate-200/90 shadow-[0_4px_20px_-8px_rgba(15,23,42,0.06)] hover:border-slate-300"
                    }`}
                  >
                    {isRecommended && (
                      <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-blue-600 text-white text-[11px] font-bold shadow-xs">
                        <Sparkles className="w-3 h-3" />
                        <span>Recommended</span>
                      </span>
                    )}

                    <div>
                      {/* Top Row: Plan Name + Index */}
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h2 className="text-[19px] font-extrabold text-slate-900 tracking-tight">
                            {plan.name}
                          </h2>
                          <p className="text-[11.5px] font-medium text-slate-400 mt-0.5 capitalize">
                            {isFree
                              ? "Free Launch Access"
                              : `${plan.billingCycle} plan`}
                          </p>
                        </div>
                        <span className="text-xs font-mono font-semibold text-slate-300 select-none">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </div>

                      <p className="mt-3 text-[13px] text-slate-500 leading-relaxed min-h-[42px]">
                        {defaultDescriptionForPlan(plan)}
                      </p>

                      {/* Price Display */}
                      <div className="mt-5 pb-5 border-b border-slate-100">
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-[28px] font-extrabold text-slate-900 tracking-tight">
                            {priceLabel}
                          </span>
                          <span
                            className={`text-xs font-bold ${
                              isFree ? "text-emerald-600" : "text-slate-500"
                            }`}
                          >
                            {priceUnit}
                          </span>
                        </div>
                        <p className="text-[11.5px] text-slate-400 mt-0.5">
                          {priceSubtext}
                        </p>

                        {/* Action Button */}
                        <Link
                          href={registerHref}
                          className={`mt-5 w-full py-2.5 px-4 rounded-xl text-[13px] font-bold flex items-center justify-center gap-1.5 transition-all ${
                            isRecommended
                              ? "bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
                              : "bg-white hover:bg-slate-50 text-slate-800 border border-slate-200/90 hover:border-slate-300"
                          }`}
                        >
                          <span>
                            {isFree ? "Get started free" : `Choose ${plan.name}`}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>

                      {/* Features Checklist */}
                      <div className="mt-5">
                        <div className="text-[11.5px] font-bold text-slate-800 mb-3.5">
                          Included in {plan.name}
                        </div>
                        <ul className="space-y-2.5">
                          {(plan.features || []).map((feat, featIdx) => (
                            <li
                              key={`${plan.id}-feat-${featIdx}`}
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
          )}

          <p className="mt-6 text-center text-[11.5px] text-slate-400">
            {allFree
              ? "All active plans are completely free during Early Access. Onboarding support included with zero credit card required."
              : "Plans update live from Admin Subscription Settings. Need a custom multi-branch setup? Talk to our team."}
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
        className="scroll-mt-20 pt-8 pb-16 sm:pt-10 sm:pb-20"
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

          {/* Dynamic Side-by-Side Table Card synced with all active plans (4 plans = 4 columns) */}
          {(() => {
            const comparePlans = plans.length > 0 ? plans : FALLBACK_PLANS;
            const compareRecIndex =
              comparePlans.length >= 3
                ? Math.min(comparePlans.length - 1, Math.floor(comparePlans.length / 2))
                : -1;
            const tableGridTemplate = `minmax(260px, 2.2fr) repeat(${comparePlans.length}, minmax(135px, 1fr))`;

            return (
              <div>
                <div className="mb-2.5 flex items-center justify-end gap-1.5 text-[11px] font-semibold text-blue-600 lg:hidden">
                  <span>Swipe table horizontally to compare all plans</span>
                  <ArrowRight className="w-3 h-3" />
                </div>
                <div className="rounded-2xl bg-white border border-slate-200/90 shadow-[0_14px_40px_-16px_rgba(15,23,42,0.08)] overflow-x-auto">
                  <div className="min-w-[780px] sm:min-w-[880px]">
                  {/* Column Header Row */}
                  <div
                    className="grid border-b border-slate-200/80"
                    style={{ gridTemplateColumns: tableGridTemplate }}
                  >
                    <div className="px-6 py-7 flex flex-col justify-center">
                      <div className="text-[15.5px] font-extrabold text-slate-900">
                        Compare plans
                      </div>
                      <p className="mt-1.5 text-[13px] text-slate-500 max-w-sm leading-relaxed">
                        {allFree
                          ? `All ${comparePlans.length} plans are 100% free during Early Access — compare limits and included workflows.`
                          : `Compare limits, billing workflows, team payroll, and onboarding support across all ${comparePlans.length} active plans.`}
                      </p>
                    </div>

                    {comparePlans.map((plan, idx) => {
                      const isRec = idx === compareRecIndex;
                      const numericPrice = Number(plan.price) || 0;
                      const isFree =
                        numericPrice === 0 || plan.billingCycle === "free";
                      const registerHref = `/auth/vendor/register?plan=${encodeURIComponent(
                        plan.id
                      )}&planName=${encodeURIComponent(plan.name)}`;

                      return (
                        <div
                          key={`cmp-head-${plan.id}`}
                          className={`px-4 py-6 border-l border-slate-100 text-center flex flex-col items-center justify-between ${
                            isRec ? "bg-[#f4f8ff]" : ""
                          }`}
                        >
                          <div>
                            {isRec && (
                              <span className="inline-block px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold mb-1">
                                Recommended
                              </span>
                            )}
                            <div className="text-[15px] font-bold text-slate-900">
                              {plan.name}
                            </div>
                            <div
                              className={`text-[11px] font-semibold mt-0.5 ${
                                isFree ? "text-emerald-600" : "text-slate-500"
                              }`}
                            >
                              {isFree
                                ? "₹0 (Free)"
                                : `₹${numericPrice.toLocaleString("en-IN")} / ${formatCycleLabel(
                                    plan.billingCycle
                                  )}`}
                            </div>
                          </div>
                          <Link
                            href={registerHref}
                            className={`mt-4 w-full py-2 px-3 rounded-lg text-[12px] font-bold inline-flex items-center justify-center gap-1 transition-colors ${
                              isRec
                                ? "bg-blue-600 hover:bg-blue-700 text-white shadow-2xs"
                                : "border border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                            }`}
                          >
                            <span>{isFree ? "Start free" : "Choose"}</span>
                            <ArrowRight className="w-3 h-3" />
                          </Link>
                        </div>
                      );
                    })}
                  </div>

                  {/* Grouped Feature Rows */}
                  {COMPARISON_GROUPS.map((group) => (
                    <div key={group.category}>
                      {/* Category Banner Row */}
                      <div className="bg-[#f8fafc] border-b border-slate-100">
                        <div className="px-6 py-2.5 text-[11.5px] font-bold tracking-wide text-slate-700 uppercase">
                          {group.category}
                        </div>
                      </div>

                      {/* Feature Rows */}
                      {group.rows.map((row) => (
                        <div
                          key={row.label}
                          className="grid border-b border-slate-100 last:border-b-0 hover:bg-slate-50/40 transition-colors"
                          style={{ gridTemplateColumns: tableGridTemplate }}
                        >
                          <div className="px-6 py-3.5 text-[13px] text-slate-700 flex items-center">
                            {row.label}
                          </div>
                          {comparePlans.map((plan, idx) => (
                            <div key={`cmp-cell-${row.label}-${plan.id}`}>
                              <ComparisonCell
                                value={row.getValue(plan, idx, comparePlans.length)}
                                highlighted={idx === compareRecIndex}
                              />
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
              </div>
            );
          })()}

          <p className="mt-4 text-[11.5px] text-slate-400 text-left">
            All plans are free during Early Access and follow your
            organization&apos;s role permissions. Need custom setup?{" "}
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
