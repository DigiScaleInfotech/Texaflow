"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ChevronRight,
  CheckCircle2,
  Factory,
  Shirt,
  Package,
  Globe,
  Store,
  Briefcase,
  PlayCircle,
} from "lucide-react";

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-white pt-10 pb-14 sm:pt-14 sm:pb-16 lg:pt-16 lg:pb-20 font-jakarta">
      {/* Subtle Architectural Background Grid + Soft Radial Glow */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-45"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(226,232,240,0.55) 1px, transparent 1px), linear-gradient(to bottom, rgba(226,232,240,0.55) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage:
            "radial-gradient(ellipse 85% 75% at 50% 45%, black 35%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 85% 75% at 50% 45%, black 35%, transparent 100%)",
        }}
      />
      <div className="absolute -top-24 right-0 w-[720px] h-[720px] bg-blue-50/75 rounded-full blur-3xl pointer-events-none -z-0" />
      <div className="absolute top-1/3 -left-24 w-[460px] h-[460px] bg-indigo-50/40 rounded-full blur-3xl pointer-events-none -z-0" />

      <div className="max-w-[1480px] mx-auto px-5 sm:px-8 lg:px-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 xl:gap-20 items-center">
          {/* ================= LEFT COLUMN: TYPOGRAPHY & CTA ================= */}
          <div className="lg:col-span-5 text-left">
            {/* SaaS Eyebrow Pill */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50/90 border border-blue-200/80 text-[11px] font-bold tracking-[0.12em] text-blue-700 uppercase mb-4 select-none">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
              <span>Cloud ERP for Textile &amp; B2B Trade</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-4xl lg:text-[44px] xl:text-[48px] font-extrabold text-slate-900 tracking-[-0.02em] leading-[1.25] sm:leading-[1.25] lg:leading-[1.25] xl:leading-[1.25]">
              The all-in-one platform for{" "}
              <span className="text-blue-600 block sm:inline">
                inventory &amp; billing
              </span>
            </h1>

            {/* Subtitle / Description */}
            <p className="mt-4 text-[15px] sm:text-[16.5px] text-slate-500 leading-[1.95] max-w-xl font-normal">
              Manage{" "}
              <span className="inline-block leading-[1.3] px-1.5 py-[1px] rounded-md bg-amber-100/90 text-amber-950 font-medium border border-amber-200/80">
                real-time godown stock
              </span>
              , custom-unit delivery challans,{" "}
              <span className="inline-block leading-[1.3] px-1.5 py-[1px] rounded-md bg-amber-100/90 text-amber-950 font-medium border border-amber-200/80">
                GST tax invoices
              </span>
              , and party khata ledgers in one connected system. Built for{" "}
              <span className="inline-block leading-[1.3] px-1.5 py-[1px] rounded-md bg-amber-100/90 text-amber-950 font-medium border border-amber-200/80">
                B2B traders, godowns &amp; wholesalers
              </span>{" "}
              ready to replace manual spreadsheets.
            </p>

            {/* Primary + Secondary CTA Buttons */}
            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <Link
                href="/auth/vendor/register"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-[14.5px] font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-500/25 active:scale-[0.98] transition-all"
              >
                <span>Start 14-day free trial</span>
                <ChevronRight className="w-4 h-4 stroke-[2.5]" />
              </Link>

              <a
                href="#workspaces"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-[14px] font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200/90 shadow-2xs transition-all"
              >
                <PlayCircle className="w-4 h-4 text-blue-600" />
                <span>Explore workspaces</span>
              </a>
            </div>

            {/* Micro Trust Indicators */}
            <div className="mt-9 pt-6 border-t border-slate-200/70 flex flex-wrap items-center gap-6 sm:gap-7 text-sm sm:text-[14.5px] text-slate-600 font-medium">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-[18px] h-[18px] text-emerald-500 shrink-0" />
                <span>14-day free trial</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-[18px] h-[18px] text-emerald-500 shrink-0" />
                <span>No credit card required</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-[18px] h-[18px] text-emerald-500 shrink-0" />
                <span>Free Data Migration</span>
              </div>
            </div>
          </div>

          {/* ================= RIGHT COLUMN: AUTHENTIC SOFTWARE DASHBOARD ================= */}
          <div className="lg:col-span-7 relative flex items-center justify-center lg:justify-end">
            <div className="relative w-full rounded-2xl overflow-hidden border border-slate-200/90 shadow-[0_25px_65px_-20px_rgba(15,23,42,0.22)] bg-slate-900">
              <div className="relative aspect-[16/9] w-full">
                <Image
                  src="/images/dashboard-poster.png"
                  alt="TexaFlow Cloud ERP Dashboard"
                  fill
                  priority
                  className="object-cover object-top select-none pointer-events-none"
                  sizes="(max-width: 1024px) 100vw, 60vw"
                />
              </div>
            </div>
          </div>
        </div>

        {/* ================= BUILT FOR: INDUSTRY PILLS BAR ================= */}
        <div className="mt-16 sm:mt-20 pt-2 flex items-center justify-center w-full">
          <div className="flex flex-wrap items-center justify-center gap-3.5 sm:gap-4 text-center">
            <span className="text-xs sm:text-[13.5px] font-black tracking-[0.14em] text-slate-800 uppercase select-none mr-1.5">
              Built for
            </span>

            <div className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-white border border-slate-200/90 text-slate-700 text-[13.5px] sm:text-sm font-semibold shadow-2xs hover:border-blue-300 hover:text-blue-600 transition select-none">
              <Factory className="w-[18px] h-[18px] text-blue-500" />
              <span>Manufacturing</span>
            </div>

            <div className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-white border border-slate-200/90 text-slate-700 text-[13.5px] sm:text-sm font-semibold shadow-2xs hover:border-blue-300 hover:text-blue-600 transition select-none">
              <Shirt className="w-[18px] h-[18px] text-blue-500" />
              <span>Textile &amp; apparel</span>
            </div>

            <div className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-white border border-slate-200/90 text-slate-700 text-[13.5px] sm:text-sm font-semibold shadow-2xs hover:border-blue-300 hover:text-blue-600 transition select-none">
              <Package className="w-[18px] h-[18px] text-blue-500" />
              <span>Distribution</span>
            </div>

            <div className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-white border border-slate-200/90 text-slate-700 text-[13.5px] sm:text-sm font-semibold shadow-2xs hover:border-blue-300 hover:text-blue-600 transition select-none">
              <Globe className="w-[18px] h-[18px] text-blue-500" />
              <span>Trading &amp; export</span>
            </div>

            <div className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-white border border-slate-200/90 text-slate-700 text-[13.5px] sm:text-sm font-semibold shadow-2xs hover:border-blue-300 hover:text-blue-600 transition select-none">
              <Briefcase className="w-[18px] h-[18px] text-blue-500" />
              <span>Services</span>
            </div>

            <div className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-white border border-slate-200/90 text-slate-700 text-[13.5px] sm:text-sm font-semibold shadow-2xs hover:border-blue-300 hover:text-blue-600 transition select-none">
              <Store className="w-[18px] h-[18px] text-blue-500" />
              <span>Wholesale &amp; Godowns</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
