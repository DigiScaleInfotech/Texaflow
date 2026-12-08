"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Calendar } from "lucide-react";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";

export interface LegalSection {
  id: string;
  title: string;
  paragraphs?: string[];
  bullets?: string[];
  callout?: string;
}

interface LegalPageLayoutProps {
  badge: string;
  title: string;
  lastUpdated: string;
  sections: LegalSection[];
}

export default function LegalPageLayout({
  badge,
  title,
  lastUpdated,
  sections,
}: LegalPageLayoutProps) {
  return (
    <div className="min-h-screen bg-white text-slate-900 antialiased font-jakarta">
      <Navbar />

      {/* Top Gradient Banner */}
      <div className="bg-gradient-to-b from-[#f3f6fb] to-white border-b border-slate-200/75 py-12 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 transition-colors mb-6"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </Link>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <span className="inline-block px-3 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-[10.5px] font-bold tracking-[0.14em] text-blue-700 uppercase">
                {badge}
              </span>
              <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                {title}
              </h1>
            </div>

            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200/90 text-xs font-medium text-slate-600 shadow-2xs self-start lg:self-auto shrink-0">
              <Calendar className="w-3.5 h-3.5 text-blue-600" />
              <span>Last updated: {lastUpdated}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Sticky Table of Contents */}
          <aside className="hidden lg:block lg:col-span-4 sticky top-24">
            <div className="rounded-2xl border border-slate-200/80 bg-[#fafbfd] p-5">
              <h2 className="text-xs font-bold tracking-wider uppercase text-slate-400 mb-3">
                On this page
              </h2>
              <nav className="space-y-1.5">
                {sections.map((sec) => (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    className="block px-3 py-1.5 rounded-lg text-[13px] font-medium text-slate-600 hover:text-blue-600 hover:bg-blue-50/60 transition-colors"
                  >
                    {sec.title}
                  </a>
                ))}
              </nav>
            </div>
          </aside>

          {/* Right Detailed Legal Sections */}
          <main className="lg:col-span-8 space-y-6">
            {sections.map((sec) => (
              <section
                key={sec.id}
                id={sec.id}
                className="scroll-mt-24 rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-7 shadow-[0_2px_10px_-6px_rgba(15,23,42,0.05)]"
              >
                <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                  {sec.title}
                </h2>

                {sec.paragraphs?.map((p, idx) => (
                  <p
                    key={idx}
                    className="mt-3 text-[13.5px] sm:text-sm text-slate-600 leading-relaxed"
                  >
                    {p}
                  </p>
                ))}

                {sec.bullets && sec.bullets.length > 0 && (
                  <ul className="mt-3.5 space-y-2 text-[13.5px] sm:text-sm text-slate-600">
                    {sec.bullets.map((bullet, bIdx) => (
                      <li key={bIdx} className="flex items-start gap-2.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0 mt-2" />
                        <span className="leading-relaxed">{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {sec.callout && (
                  <div className="mt-4 rounded-xl bg-blue-50/70 border border-blue-100 px-4 py-3 text-xs sm:text-[13px] text-blue-900 leading-relaxed">
                    {sec.callout}
                  </div>
                )}
              </section>
            ))}
          </main>
        </div>
      </div>

      <Footer />
    </div>
  );
}
