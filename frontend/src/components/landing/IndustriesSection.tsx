"use client";

import React from "react";
import Link from "next/link";
import {
  Globe,
  Package,
  Factory,
  Warehouse,
  Boxes,
  Briefcase,
  ArrowRight,
} from "lucide-react";

const INDUSTRIES = [
  {
    icon: Globe,
    title: "Textile and apparel",
    description:
      "Coordinate orders, multi-unit challans, and GST dispatch work.",
    href: "/auth/vendor/register",
  },
  {
    icon: Package,
    title: "Trading and export",
    description:
      "Manage buyers, live stock, custom-rate sales orders, and tax documentation.",
    href: "/auth/vendor/register",
  },
  {
    icon: Factory,
    title: "Manufacturing & mills",
    description:
      "Track yarn and fabric materials, grey dispatch, job slips, and finished goods.",
    href: "/auth/vendor/register",
  },
  {
    icon: Warehouse,
    title: "Wholesale and godowns",
    description:
      "Keep godown stock, delivery challans, party khata, and collections aligned.",
    href: "/auth/vendor/register",
  },
  {
    icon: Boxes,
    title: "Distribution & supply",
    description:
      "Handle bulk orders, customizable table columns, and fast PDF invoice sharing.",
    href: "/auth/vendor/register",
  },
  {
    icon: Briefcase,
    title: "Services & job work",
    description:
      "Connect job work challans, team attendance, payroll, and financial control.",
    href: "/auth/vendor/register",
  },
];

export default function IndustriesSection() {
  return (
    <section
      id="industries"
      className="scroll-mt-16 py-12 sm:py-20 bg-[#fafbfd] border-t border-slate-200/70 font-jakarta"
    >
      <div className="max-w-[1480px] mx-auto px-4 sm:px-8 lg:px-12">
        {/* Split Header Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end">
          <div className="lg:col-span-6 text-left">
            <span className="inline-block text-[11px] font-bold tracking-[0.16em] text-blue-600 uppercase select-none">
              ERP SOLUTIONS BY INDUSTRY
            </span>
            <h2 className="mt-3 text-2xl sm:text-3xl lg:text-[34px] font-extrabold text-slate-900 tracking-[-0.02em] leading-[1.24] sm:leading-[1.24] lg:leading-[1.24]">
              Built around the way
              <br />
              your industry operates.
            </h2>
          </div>

          <div className="lg:col-span-6 text-left lg:pb-1">
            <p className="text-[15px] sm:text-[16.5px] text-slate-500 leading-relaxed max-w-xl lg:ml-auto font-normal">
              TexaFlow supports businesses with physical stock, custom delivery
              challans, and growing teams. Explore the workflows that match your
              operating model.
            </p>
          </div>
        </div>

        {/* 6 Crisp Industry Cards Grid */}
        <div className="mt-10 sm:mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-5 items-stretch">
          {INDUSTRIES.map((ind) => {
            const Icon = ind.icon;
            return (
              <Link
                key={ind.title}
                href={ind.href}
                className="group rounded-2xl bg-white border border-slate-200/75 px-6 py-6 sm:px-7 sm:py-7 shadow-[0_1px_3px_rgba(15,23,42,0.03)] hover:shadow-[0_10px_28px_-14px_rgba(37,99,235,0.22)] hover:border-blue-300/80 hover:bg-[#fcfdff] transition-all duration-200 flex flex-col justify-between text-left"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-[#eef4ff] text-blue-600 group-hover:bg-blue-600 group-hover:text-white flex items-center justify-center mb-5 transition-colors duration-200">
                    <Icon className="w-[18px] h-[18px] stroke-[1.75]" />
                  </div>
                  <h3 className="text-[15.5px] sm:text-[16px] font-bold text-[#0f172a] tracking-tight">
                    {ind.title}
                  </h3>
                  <p className="mt-2 text-[12.5px] sm:text-[13px] text-[#64748b] leading-[1.55]">
                    {ind.description}
                  </p>
                </div>

                <div className="mt-5 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-blue-600 group-hover:text-blue-700 transition-colors">
                  <span>View industry solution</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
