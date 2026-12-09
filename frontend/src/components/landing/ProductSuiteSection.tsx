"use client";

import React from "react";
import Link from "next/link";
import { 
  PackageCheck, 
  Receipt, 
  BookOpen, 
  ArrowRight 
} from "lucide-react";

export default function ProductSuiteSection() {
  const products = [
    {
      number: "01",
      category: "DISPATCH & FULFILLMENT",
      title: "TexaFlow Dispatch",
      description:
        "Manage lot inventory allocation, multi-unit delivery challans, vehicle gate passes, and instant dispatch sharing.",
      icon: <PackageCheck className="w-5 h-5 text-purple-600" />,
      iconBg: "bg-purple-100/80 text-purple-600",
      topGradient: "from-purple-100/50 via-purple-50/20 to-transparent",
      dotColor: "bg-purple-600",
      points: [
        "Multi-unit challans",
        "Warehouse & lot stock",
        "Transport & gate passes",
        "WhatsApp delivery slips",
      ],
      linkText: "Explore TexaFlow Dispatch",
      href: "/auth/vendor/register",
    },
    {
      number: "02",
      category: "BILLING & COMPLIANCE",
      title: "TexaFlow Invoicing",
      description:
        "Generate compliant GST tax invoices in 1 click from challans with automated tax rates and multi-firm support.",
      icon: <Receipt className="w-5 h-5 text-amber-600" />,
      iconBg: "bg-amber-100/80 text-amber-600",
      topGradient: "from-amber-100/50 via-amber-50/20 to-transparent",
      dotColor: "bg-amber-500",
      points: [
        "1-Click GST invoices",
        "Multi-firm billing",
        "Automated tax & HSN",
        "Tally & Excel export",
      ],
      linkText: "Explore Invoicing",
      href: "/auth/vendor/register",
    },
    {
      number: "03",
      category: "ACCOUNTING & KHATA",
      title: "TexaFlow Ledger",
      description:
        "Track party debit & credit entries, outstanding customer dues, payment settlements, and automated WhatsApp reminders.",
      icon: <BookOpen className="w-5 h-5 text-blue-600" />,
      iconBg: "bg-blue-100/80 text-blue-600",
      topGradient: "from-blue-100/50 via-blue-50/20 to-transparent",
      dotColor: "bg-blue-500",
      points: [
        "Real-time party khata",
        "Payment aging & dues",
        "Debit & credit notes",
        "WhatsApp reminders",
      ],
      linkText: "Explore Ledger",
      href: "/auth/vendor/register",
    },
  ];

  return (
    <section id="products" className="scroll-mt-16 py-16 sm:py-20 bg-white border-t border-slate-200/70 font-jakarta">
      <div className="max-w-[1480px] mx-auto px-5 sm:px-8 lg:px-12">
        
        {/* ================= HEADER ROW: SPLIT LAYOUT ================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end mb-10 sm:mb-12">
          <div className="lg:col-span-7 text-left">
            <span className="inline-block text-[11px] font-bold tracking-[0.16em] text-blue-600 uppercase select-none">
              THE TEXAFLOW PRODUCT SUITE
            </span>
            <h2 className="mt-3 text-2xl sm:text-3xl lg:text-[34px] font-extrabold text-slate-900 tracking-[-0.02em] leading-[1.24] sm:leading-[1.24] lg:leading-[1.24]">
              Three products. One operational backbone.
            </h2>
          </div>

          <div className="lg:col-span-5 text-left">
            <p className="text-[15px] sm:text-[16.5px] text-slate-500 leading-relaxed font-normal">
              Start with the part of your business that needs clarity most. Each TexaFlow product delivers focused depth and works even better when connected with the others.
            </p>
          </div>
        </div>

        {/* ================= 3 CARDS GRID ================= */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 items-stretch">
          {products.map((p, idx) => (
            <div
              key={idx}
              className="relative rounded-3xl p-6 sm:p-8 bg-white border border-slate-200/90 shadow-md shadow-slate-100 hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between overflow-hidden group"
            >
              {/* Soft Subtle Top Gradient Tint */}
              <div 
                className={`absolute top-0 right-0 left-0 h-40 bg-gradient-to-b ${p.topGradient} pointer-events-none -z-0`}
              />

              <div className="relative z-10">
                {/* Top Row: Icon + Number */}
                <div className="flex items-center justify-between">
                  <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${p.iconBg} shadow-2xs`}>
                    {p.icon}
                  </div>
                  <span className="text-sm font-semibold text-slate-400 font-mono tracking-wider select-none">
                    {p.number}
                  </span>
                </div>

                {/* Category Eyebrow */}
                <div className="mt-8 text-[11px] font-bold tracking-wider text-slate-500 uppercase select-none">
                  {p.category}
                </div>

                {/* Card Title */}
                <h3 className="mt-2 text-2xl font-bold text-slate-900 tracking-tight group-hover:text-blue-600 transition-colors">
                  {p.title}
                </h3>

                {/* Description */}
                <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                  {p.description}
                </p>

                {/* Bullet Points */}
                <ul className="mt-7 pt-6 border-t border-slate-100 space-y-3.5">
                  {p.points.map((pt, pIdx) => (
                    <li key={pIdx} className="flex items-center gap-3 text-[14px] sm:text-[14.5px] text-slate-800 font-semibold tracking-tight">
                      <span className={`w-2 h-2 rounded-full ${p.dotColor} shrink-0`} />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Bottom CTA Link */}
              <div className="mt-8 pt-4 relative z-10">
                <Link
                  href={p.href}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-bold text-slate-900 group-hover:text-blue-600 transition-colors"
                >
                  <span>{p.linkText}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>

            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
