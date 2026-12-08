"use client";

import React from "react";
import Link from "next/link";
import {
  TrendingUp,
  FileCheck2,
  Warehouse,
  BadgeIndianRupee,
  Users,
  Briefcase,
  ArrowRight,
} from "lucide-react";

const MODULES = [
  {
    icon: TrendingUp,
    title: "Orders & Dispatch",
    description:
      "Move from customer orders to challans with flexible units (KG, Meter, PCS) without re-entering data.",
    href: "/auth/vendor/register",
  },
  {
    icon: FileCheck2,
    title: "Delivery Challans",
    description:
      "Generate custom-column dispatch slips with transport details and convert to bills in one click.",
    href: "/auth/vendor/register",
  },
  {
    icon: Warehouse,
    title: "Inventory & Stock",
    description:
      "See live stock, categories, HSN codes, unit measurements, and product valuation in context.",
    href: "/auth/vendor/register",
  },
  {
    icon: BadgeIndianRupee,
    title: "Billing & Ledger",
    description:
      "Keep GST invoices, party khata ledgers, receivables, payables, and daily expenses connected.",
    href: "/auth/vendor/register",
  },
  {
    icon: Users,
    title: "Customers & Parties",
    description:
      "Manage buyer profiles, GSTIN details, order history, and outstanding payment follow-ups.",
    href: "/auth/vendor/register",
  },
  {
    icon: Briefcase,
    title: "Team & Payroll",
    description:
      "Track staff roles, daily attendance records, and monthly salary payouts across your business.",
    href: "/auth/vendor/register",
  },
];

export default function ModulesSection() {
  return (
    <section
      id="features"
      className="scroll-mt-16 py-16 sm:py-20 bg-[#f8fafc] border-t border-slate-200/70 font-jakarta"
    >
      <div className="max-w-[1480px] mx-auto px-5 sm:px-8 lg:px-12">
        {/* Centered Header (Unified SaaS Typography) */}
        <div className="text-center max-w-2xl mx-auto">
          <span className="inline-block text-[11px] font-bold tracking-[0.16em] text-blue-600 uppercase select-none">
            INSIDE TEXAFLOW BUSINESS
          </span>
          <h2 className="mt-3 text-2xl sm:text-3xl lg:text-[34px] font-extrabold text-slate-900 tracking-[-0.02em] leading-[1.24] sm:leading-[1.24] lg:leading-[1.24]">
            Six modules designed to run together.
          </h2>
          <p className="mt-4 text-[15px] sm:text-[16.5px] text-slate-500 leading-relaxed max-w-xl mx-auto font-normal">
            From orders and challans to stock, GST billing, khata, and team
            payroll in one connected flow.
          </p>
        </div>

        {/* Connected Wide 3x2 White Grid Card */}
        <div className="mt-10 sm:mt-12 rounded-3xl border border-slate-200/80 bg-white shadow-[0_20px_50px_-15px_rgba(15,23,42,0.08)] overflow-hidden">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-slate-100">
            {MODULES.map((mod) => {
              const Icon = mod.icon;
              return (
                <Link
                  key={mod.title}
                  href={mod.href}
                  className="group relative bg-white px-7 py-8 sm:px-8 sm:py-10 text-left hover:bg-[#f4f8ff] transition-colors duration-200 block"
                >
                  {/* Top Row: Icon Box + Hover Arrow */}
                  <div className="flex items-start justify-between mb-5">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white group-hover:shadow-md group-hover:shadow-blue-600/25 flex items-center justify-center transition-all duration-200">
                      <Icon className="w-[18px] h-[18px] stroke-[2]" />
                    </div>
                    <ArrowRight className="w-4 h-4 text-blue-600 opacity-0 -translate-x-1.5 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 mt-1" />
                  </div>

                  {/* Module Title */}
                  <h3 className="text-[16px] sm:text-[17px] font-bold text-slate-900 tracking-tight">
                    {mod.title}
                  </h3>

                  {/* Concise 2-line Description */}
                  <p className="mt-2 text-[12.5px] sm:text-[13px] text-slate-500 leading-relaxed">
                    {mod.description}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
