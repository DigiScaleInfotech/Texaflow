"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  FileText,
  Receipt,
  BookOpen,
  Wallet,
  QrCode,
  FileSpreadsheet,
  ShoppingCart,
  Boxes,
} from "lucide-react";

export default function WorkspacesSection() {
  return (
    <section
      id="workspaces"
      className="scroll-mt-16 py-16 sm:py-20 bg-[#f3f6fb] border-t border-slate-200/80 font-jakarta"
    >
      <div className="max-w-[1480px] mx-auto px-5 sm:px-8 lg:px-12">
        {/* Centered Header */}
        <div className="text-center max-w-2xl mx-auto">
          <span className="inline-block text-[11px] font-bold tracking-[0.16em] text-blue-600 uppercase select-none">
            A CLOSER LOOK AT TEXAFLOW
          </span>
          <h2 className="mt-3 text-2xl sm:text-3xl lg:text-[34px] font-extrabold text-slate-900 tracking-[-0.02em] leading-[1.24] sm:leading-[1.24] lg:leading-[1.24]">
            Purpose-built workspaces for every team.
          </h2>
          <p className="mt-4 text-[15px] sm:text-[16.5px] text-slate-500 leading-relaxed max-w-xl mx-auto font-normal">
            People, dispatch, and finance teams get the exact workflows they
            need in one consistent experience.
          </p>
        </div>

        {/* 3 Workspace Showcase Cards */}
        <div className="mt-10 sm:mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7 items-stretch">
          {/* ==================== CARD 1: TEXAFLOW PEOPLE & CRM ==================== */}
          <div className="group rounded-2xl bg-white border border-slate-200/90 shadow-[0_14px_38px_-14px_rgba(15,23,42,0.1)] hover:shadow-xl hover:border-blue-300/80 hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col">
            {/* Clean Layered Preview (No Overlapping Text) */}
            <div className="relative min-h-[224px] sm:h-56 bg-gradient-to-br from-indigo-50/90 via-blue-50/50 to-slate-50 border-b border-slate-100 p-3.5 overflow-hidden select-none pointer-events-none flex flex-col justify-between gap-2.5">
              {/* Top Row: Two Side-by-Side Floating Cards */}
              <div className="grid grid-cols-12 gap-2.5 items-stretch">
                {/* Top Left: Staff List */}
                <div className="col-span-7 rounded-xl bg-white border border-slate-200/80 shadow-xs p-2.5 flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[8px] font-bold text-slate-800">Team Attendance</span>
                    <span className="text-[6.5px] px-1.5 py-0.5 rounded-full bg-blue-50 text-blue-600 font-bold">
                      24 Staff
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {[
                      { name: "Ramesh Patel", dept: "Godown", tag: "In" },
                      { name: "Suresh Shah", dept: "Billing", tag: "In" },
                    ].map((emp) => (
                      <div
                        key={emp.name}
                        className="flex items-center justify-between text-[7px] border-t border-slate-100 pt-1"
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="w-4 h-4 rounded-full bg-indigo-100 text-indigo-700 font-bold text-[6.5px] flex items-center justify-center shrink-0">
                            {emp.name[0]}
                          </span>
                          <div className="truncate">
                            <p className="font-semibold text-slate-800 leading-none truncate">
                              {emp.name}
                            </p>
                            <p className="text-[6px] text-slate-400 mt-0.5">{emp.dept}</p>
                          </div>
                        </div>
                        <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-600 font-bold text-[6px]">
                          {emp.tag}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Top Right: Crisp SVG Ring */}
                <div className="col-span-5 rounded-xl bg-white border border-slate-200/80 shadow-xs p-2.5 flex flex-col items-center justify-center text-center">
                  <div className="relative w-11 h-11 flex items-center justify-center">
                    <svg className="w-11 h-11 -rotate-90" viewBox="0 0 36 36">
                      <circle
                        cx="18"
                        cy="18"
                        r="14.5"
                        fill="none"
                        stroke="#e2e8f0"
                        strokeWidth="3.5"
                      />
                      <circle
                        cx="18"
                        cy="18"
                        r="14.5"
                        fill="none"
                        stroke="#10b981"
                        strokeWidth="3.5"
                        strokeDasharray="91.1"
                        strokeDashoffset="5.5"
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="absolute text-[8px] font-extrabold text-slate-900">
                      96%
                    </span>
                  </div>
                  <p className="text-[7px] font-bold text-slate-700 mt-1.5">Present Today</p>
                  <p className="text-[6px] text-slate-400">23 of 24 Active</p>
                </div>
              </div>

              {/* Bottom Full-Width Floating Card: Salary & CRM */}
              <div className="rounded-xl bg-white border border-slate-200/90 shadow-sm p-2.5">
                <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
                  <div>
                    <p className="text-[8.5px] font-bold text-slate-900 leading-tight">
                      Payroll &amp; B2B Party CRM
                    </p>
                    <p className="text-[6.5px] text-slate-400">
                      Monthly Salary Slips &amp; Verified GSTIN Parties
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-blue-600 text-white text-[6.5px] font-semibold">
                    Salary Ready
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-1.5">
                  <div className="rounded-lg bg-slate-50 px-2 py-1.5">
                    <p className="text-[6px] text-slate-400">Monthly Payroll</p>
                    <p className="text-[8.5px] font-extrabold text-slate-900 mt-0.5">
                      ₹3,42,000
                    </p>
                  </div>
                  <div className="rounded-lg bg-blue-50/70 px-2 py-1.5">
                    <p className="text-[6px] text-blue-600">B2B Customers</p>
                    <p className="text-[8.5px] font-extrabold text-blue-700 mt-0.5">
                      480+ Parties
                    </p>
                  </div>
                  <div className="rounded-lg bg-emerald-50/70 px-2 py-1.5">
                    <p className="text-[6px] text-emerald-700">GSTIN Sync</p>
                    <p className="text-[8.5px] font-extrabold text-emerald-700 mt-0.5">
                      Verified
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Card Content */}
            <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="text-[17px] font-bold text-slate-900 tracking-tight">
                  TexaFlow People &amp; CRM
                </h3>
                <p className="mt-1.5 text-[13px] text-slate-500 leading-relaxed">
                  Staff profiles, attendance, monthly salary, and B2B party
                  records in one workspace.
                </p>
              </div>
              <div className="mt-5">
                <Link
                  href="/auth/vendor/register"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 transition-colors"
                >
                  <span>View workspace details</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          </div>

          {/* ==================== CARD 2: TEXAFLOW DISPATCH & STOCK ==================== */}
          <div className="group rounded-2xl bg-white border border-slate-200/90 shadow-[0_14px_38px_-14px_rgba(15,23,42,0.1)] hover:shadow-xl hover:border-blue-300/80 hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col">
            {/* App Window with Real Dark Sidebar + Order Table */}
            <div className="relative min-h-[224px] sm:h-56 bg-gradient-to-br from-sky-50/80 via-blue-50/35 to-slate-50 border-b border-slate-100 pt-3.5 px-3.5 overflow-hidden select-none pointer-events-none">
              <div className="w-full h-full rounded-t-xl bg-white border border-b-0 border-slate-200/90 shadow-md overflow-hidden flex">
                {/* Mini TexaFlow Dark Sidebar Rail */}
                <div className="w-8 bg-slate-900 py-2.5 flex flex-col items-center gap-2 shrink-0">
                  <div className="w-4 h-4 rounded-md bg-blue-600 flex items-center justify-center">
                    <div className="w-1.5 h-1.5 rounded-xs bg-white" />
                  </div>
                  <div className="w-4 h-[1px] bg-slate-700 my-0.5" />
                  <div className="w-4 h-4 rounded bg-blue-600/20 text-blue-400 flex items-center justify-center">
                    <ShoppingCart className="w-2.5 h-2.5" />
                  </div>
                  <div className="w-4 h-4 rounded text-slate-400 flex items-center justify-center">
                    <FileText className="w-2.5 h-2.5" />
                  </div>
                  <div className="w-4 h-4 rounded text-slate-400 flex items-center justify-center">
                    <Boxes className="w-2.5 h-2.5" />
                  </div>
                </div>

                {/* Main App Area */}
                <div className="flex-1 flex flex-col min-w-0">
                  {/* Top Bar */}
                  <div className="px-2.5 py-2 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
                    <span className="text-[8px] font-bold text-slate-800 truncate">
                      Order &amp; Challan Items
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-blue-600 text-[6.5px] font-semibold text-white shrink-0">
                      + Add Product
                    </span>
                  </div>

                  <div className="p-2.5 flex-1 flex flex-col justify-between">
                    {/* KPI Row */}
                    <div className="grid grid-cols-3 gap-1.5">
                      <div className="px-1.5 py-1 rounded-md bg-blue-50/70 border border-blue-100">
                        <p className="text-[5.5px] text-slate-500 uppercase">Challan</p>
                        <p className="text-[8px] font-bold text-slate-900">#CH-1042</p>
                      </div>
                      <div className="px-1.5 py-1 rounded-md bg-slate-50 border border-slate-100">
                        <p className="text-[5.5px] text-slate-500 uppercase">Columns</p>
                        <p className="text-[8px] font-bold text-slate-900">Custom</p>
                      </div>
                      <div className="px-1.5 py-1 rounded-md bg-emerald-50/80 border border-emerald-100">
                        <p className="text-[5.5px] text-emerald-700 uppercase">Stock</p>
                        <p className="text-[8px] font-bold text-emerald-700">Live Sync</p>
                      </div>
                    </div>

                    {/* Mini Table */}
                    <div>
                      <div className="grid grid-cols-12 gap-1 text-[6px] font-bold text-slate-400 uppercase pb-1 border-b border-slate-100">
                        <span className="col-span-4">Item</span>
                        <span className="col-span-2 text-right">PCS</span>
                        <span className="col-span-2 text-right">KG</span>
                        <span className="col-span-2 text-right">Rate</span>
                        <span className="col-span-2 text-right">Amt</span>
                      </div>
                      <div className="divide-y divide-slate-100 text-[6.8px]">
                        <div className="grid grid-cols-12 gap-1 py-1.5 items-center">
                          <span className="col-span-4 font-semibold text-slate-800 truncate">
                            LY = 91 Pink
                          </span>
                          <span className="col-span-2 text-right text-slate-600">150</span>
                          <span className="col-span-2 text-right font-mono text-blue-600 font-bold">
                            37.50
                          </span>
                          <span className="col-span-2 text-right text-slate-600">₹285</span>
                          <span className="col-span-2 text-right font-bold text-slate-900">
                            ₹10,687
                          </span>
                        </div>
                        <div className="grid grid-cols-12 gap-1 py-1.5 items-center">
                          <span className="col-span-4 font-semibold text-slate-800 truncate">
                            2mm #BS145
                          </span>
                          <span className="col-span-2 text-right text-slate-600">80</span>
                          <span className="col-span-2 text-right font-mono text-blue-600 font-bold">
                            40.00
                          </span>
                          <span className="col-span-2 text-right text-slate-600">₹670</span>
                          <span className="col-span-2 text-right font-bold text-slate-900">
                            ₹26,800
                          </span>
                        </div>
                        <div className="grid grid-cols-12 gap-1 py-1.5 items-center">
                          <span className="col-span-4 font-semibold text-slate-800 truncate">
                            Grey Roll 60&quot;
                          </span>
                          <span className="col-span-2 text-right text-slate-600">24</span>
                          <span className="col-span-2 text-right font-mono text-blue-600 font-bold">
                            120
                          </span>
                          <span className="col-span-2 text-right text-slate-600">₹145</span>
                          <span className="col-span-2 text-right font-bold text-slate-900">
                            ₹17,400
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Card Content */}
            <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="text-[17px] font-bold text-slate-900 tracking-tight">
                  TexaFlow Dispatch
                </h3>
                <p className="mt-1.5 text-[13px] text-slate-500 leading-relaxed">
                  Orders, custom-unit challans (KG, Meter, PCS), and godown
                  stock in one controlled flow.
                </p>
              </div>
              <div className="mt-5">
                <Link
                  href="/auth/vendor/register"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 transition-colors"
                >
                  <span>View workspace details</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          </div>

          {/* ==================== CARD 3: TEXAFLOW FINANCE & BILLING ==================== */}
          <div className="group md:col-span-2 lg:col-span-1 rounded-2xl bg-white border border-slate-200/90 shadow-[0_14px_38px_-14px_rgba(15,23,42,0.1)] hover:shadow-xl hover:border-blue-300/80 hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col">
            {/* Finance & Billing Grid Overview */}
            <div className="relative min-h-[224px] sm:h-56 bg-gradient-to-br from-emerald-50/55 via-slate-50 to-blue-50/70 border-b border-slate-100 pt-3.5 px-3.5 overflow-hidden select-none pointer-events-none">
              <div className="absolute -bottom-8 -right-8 w-28 h-28 rounded-full border-[12px] border-blue-200/40 pointer-events-none" />

              <div className="w-full h-full rounded-t-xl bg-white border border-b-0 border-slate-200/90 shadow-md p-3 flex flex-col justify-between">
                {/* Header + Receivables Bar */}
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <div>
                    <p className="text-[8.5px] font-extrabold text-slate-900">
                      Finance &amp; GST Command Center
                    </p>
                    <p className="text-[6.5px] text-slate-400">
                      Invoices, Khata Ledger &amp; Expenses synced
                    </p>
                  </div>
                  <span className="text-[6.5px] font-bold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                    GST Ready
                  </span>
                </div>

                {/* Mini Finance Metrics */}
                <div className="grid grid-cols-2 gap-1.5 my-1.5">
                  <div className="rounded-lg bg-slate-50 border border-slate-100 px-2 py-1">
                    <span className="text-[6px] text-slate-400 block">Monthly Billing</span>
                    <span className="text-[9px] font-extrabold text-slate-900">₹14,85,200</span>
                  </div>
                  <div className="rounded-lg bg-blue-50/60 border border-blue-100 px-2 py-1">
                    <span className="text-[6px] text-blue-600 block">Party Khata Collected</span>
                    <span className="text-[9px] font-extrabold text-blue-700">₹11,40,000</span>
                  </div>
                </div>

                {/* 3x2 Finance Tiles */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {[
                    { label: "GST Invoices", sub: "1-Click Bill", icon: Receipt, color: "bg-amber-50 text-amber-600" },
                    { label: "Khata Ledger", sub: "Dr / Cr Dues", icon: BookOpen, color: "bg-emerald-50 text-emerald-600" },
                    { label: "Expenses", sub: "Daily Cash", icon: Wallet, color: "bg-rose-50 text-rose-600" },
                    { label: "Bank & UPI", sub: "Print Ready", icon: QrCode, color: "bg-blue-50 text-blue-600" },
                    { label: "Challan Merge", sub: "Multi-Slip", icon: FileText, color: "bg-indigo-50 text-indigo-600" },
                    { label: "PDF & Tally", sub: "Export Sheet", icon: FileSpreadsheet, color: "bg-sky-50 text-sky-600" },
                  ].map((tile) => {
                    const TileIcon = tile.icon;
                    return (
                      <div
                        key={tile.label}
                        className="rounded-lg border border-slate-100 bg-slate-50/60 p-1.5 flex items-center gap-1.5"
                      >
                        <div
                          className={`w-5 h-5 rounded-md ${tile.color} flex items-center justify-center shrink-0`}
                        >
                          <TileIcon className="w-2.5 h-2.5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[7px] font-bold text-slate-800 leading-tight truncate">
                            {tile.label}
                          </p>
                          <p className="text-[5.5px] text-slate-400 leading-tight truncate">
                            {tile.sub}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Card Content */}
            <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="text-[17px] font-bold text-slate-900 tracking-tight">
                  TexaFlow Finance &amp; Billing
                </h3>
                <p className="mt-1.5 text-[13px] text-slate-500 leading-relaxed">
                  GST invoices, party khata ledgers, daily expenses, and PDF
                  reports in one system.
                </p>
              </div>
              <div className="mt-5">
                <Link
                  href="/auth/vendor/register"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 transition-colors"
                >
                  <span>View workspace details</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
