"use client";

import React from "react";
import { Check } from "lucide-react";

const COMPARISON_ROWS = [
  {
    before: "Challan items are re-typed again while creating GST bills",
    withTexaflow: "1-click conversion from challans to GST tax invoices",
  },
  {
    before: "Unit weights, meters, and rates are calculated manually",
    withTexaflow: "Auto-calculated totals across KG, Meter, PCS & custom columns",
  },
  {
    before: "Party khata balances and pending dues take hours to verify",
    withTexaflow: "Real-time party ledger, receivables, and payment tracking",
  },
  {
    before: "Godown stock, billing, and team records stay in separate files",
    withTexaflow: "Inventory, billing, expenses, and staff stay synced live",
  },
];

export default function ComparisonSection() {
  return (
    <section
      id="comparison"
      className="scroll-mt-16 py-16 sm:py-20 bg-white border-t border-slate-200/70 font-jakarta"
    >
      <div className="max-w-[1480px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* ==================== LEFT COLUMN: COPY ==================== */}
          <div className="lg:col-span-5 text-left">
            <span className="inline-block text-[11px] font-bold tracking-[0.16em] text-blue-600 uppercase select-none">
              WHEN TO CONSIDER TEXAFLOW
            </span>
            <h2 className="mt-3 text-2xl sm:text-3xl lg:text-[34px] font-extrabold text-slate-900 tracking-[-0.02em] leading-[1.24] sm:leading-[1.24] lg:leading-[1.24]">
              A growing business needs more than diaries &amp; spreadsheets.
            </h2>
            <p className="mt-4 text-[15px] sm:text-[16.5px] text-slate-500 leading-relaxed max-w-lg font-normal">
              Managing challans, GST billing, and party khata manually creates
              repeated work across teams. TexaFlow replaces scattered files with
              connected records and automated workflows.
            </p>
          </div>

          {/* ==================== RIGHT COLUMN: BEFORE VS WITH CARD ==================== */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-slate-200/85 bg-white shadow-[0_18px_45px_-18px_rgba(15,23,42,0.08)] overflow-hidden">
              {/* Header Row (Desktop/Tablet) */}
              <div className="hidden sm:grid sm:grid-cols-2 bg-[#f4f7fb] border-b border-slate-200/70">
                <div className="px-5 py-4 sm:px-6 text-[12.5px] sm:text-[13px] font-bold text-slate-700 border-r border-slate-200/60">
                  Before TexaFlow
                </div>
                <div className="px-5 py-4 sm:px-6 text-[12.5px] sm:text-[13px] font-bold text-slate-900">
                  With TexaFlow
                </div>
              </div>

              {/* Comparison Rows (Stacked on Mobile, Side-by-Side on sm+) */}
              <div className="divide-y divide-slate-100">
                {COMPARISON_ROWS.map((row, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 sm:grid-cols-2 hover:bg-slate-50/40 transition-colors"
                  >
                    <div className="px-4 pt-4 pb-2 sm:px-6 sm:py-5 text-[12.5px] sm:text-[13px] text-slate-500 leading-relaxed sm:border-r border-slate-100 flex flex-col sm:flex-row sm:items-center gap-1">
                      <span className="sm:hidden text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Before TexaFlow
                      </span>
                      <span>{row.before}</span>
                    </div>
                    <div className="px-4 pt-2 pb-4 sm:px-6 sm:py-5 text-[13px] font-semibold text-slate-800 leading-relaxed flex flex-col sm:flex-row sm:items-start gap-1.5 sm:gap-2.5 bg-blue-50/25 sm:bg-transparent">
                      <span className="sm:hidden text-[10px] font-bold uppercase tracking-wider text-blue-600">
                        With TexaFlow
                      </span>
                      <div className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5 stroke-[2.2]" />
                        <span>{row.withTexaflow}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
