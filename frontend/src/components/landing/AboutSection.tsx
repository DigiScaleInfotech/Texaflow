"use client";

import React from "react";

export default function AboutSection() {
  return (
    <section id="about" className="scroll-mt-16 py-16 sm:py-20 bg-[#f8fafc] border-t border-slate-200/70 font-jakarta">
      <div className="max-w-[1480px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          
          {/* ================= LEFT COLUMN: EYEBROW & TITLE ================= */}
          <div className="lg:col-span-5 text-left">
            <span className="inline-block text-[11px] font-bold tracking-[0.16em] text-blue-600 uppercase select-none">
              CLOUD ERP FOR GROWING BUSINESSES
            </span>
            <h2 className="mt-3 text-2xl sm:text-3xl lg:text-[34px] font-extrabold text-slate-900 tracking-[-0.02em] leading-[1.24] sm:leading-[1.24] lg:leading-[1.24]">
              What is TexaFlow?
            </h2>
          </div>

          {/* ================= RIGHT COLUMN: NARRATIVE & 3 PILLARS ================= */}
          <div className="lg:col-span-7 text-left">
            {/* Primary Paragraph */}
            <p className="text-[15px] sm:text-[16.5px] font-normal text-slate-600 leading-relaxed">
              TexaFlow is a modern cloud enterprise resource planning platform engineered specifically for traders, godowns, wholesalers, and manufacturers. It gives businesses one unified command center to manage inventory, dispatch challans, automated GST billing, customer ledgers, and cash flow.
            </p>

            {/* Secondary Paragraph */}
            <p className="mt-4 text-[15px] sm:text-[16.5px] text-slate-500 leading-relaxed">
              Instead of keeping your vital business data scattered across paper books, physical khata diaries, and disconnected spreadsheets, TexaFlow synchronizes your entire workflow in real time. Your team can issue custom-unit delivery challans from anywhere, convert them into compliant GST tax invoices in 1 click, and monitor live party outstanding balances with automatic WhatsApp statements.
            </p>

            {/* Divider */}
            <div className="border-t border-slate-200/80 my-7 sm:my-8" />

            {/* 3 Pillars Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div>
                <h3 className="text-sm font-bold text-slate-900 inline-block border-b-2 border-slate-900 pb-0.5 tracking-tight">
                  TexaFlow Dispatch
                </h3>
                <p className="mt-2 text-[13px] text-slate-500 leading-relaxed">
                  Delivery challans with flexible custom units (Taka, Rolls, Meters, Weight), lot numbers, and instant WhatsApp PDF dispatch slips.
                </p>
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-900 inline-block border-b-2 border-slate-900 pb-0.5 tracking-tight">
                  TexaFlow Invoicing
                </h3>
                <p className="mt-2 text-[13px] text-slate-500 leading-relaxed">
                  1-click conversion from challan to GST invoice, multi-firm billing, automated HSN codes, and Tally-compatible export reports.
                </p>
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-900 inline-block border-b-2 border-slate-900 pb-0.5 tracking-tight">
                  TexaFlow Ledger
                </h3>
                <p className="mt-2 text-[13px] text-slate-500 leading-relaxed">
                  Real-time party khata, debit &amp; credit tracking, payment age analysis, and automated customer payment reminders.
                </p>
              </div>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
}
