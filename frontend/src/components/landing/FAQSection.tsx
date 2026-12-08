"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Plus, Minus, ArrowRight } from "lucide-react";

const FAQS = [
  {
    question: "What is TexaFlow textile ERP?",
    answer:
      "TexaFlow is a cloud-based ERP, inventory, and GST billing software built specifically for textile traders, wholesalers, godowns, weavers, and manufacturers. It brings customer orders, delivery challans, GST tax invoices, party khata ledgers, daily expenses, and staff payroll into one connected platform.",
  },
  {
    question: "How to convert challans to GST bills?",
    answer:
      "With TexaFlow's 1-click challan-to-bill workflow, you never need to re-type items. Select any pending delivery challan—or merge multiple challans for the same party—and generate a compliant GST invoice complete with HSN codes, item units, tax rates, and your organization bank details.",
  },
  {
    question: "Does TexaFlow support KG, Meter & Taka?",
    answer:
      "Yes. TexaFlow supports flexible textile unit measurements such as KG, Meter, PCS, Roll, and Taka. When you enter a numeric measurement in your custom unit column (like KG or Meter), the software automatically calculates Unit × Rate, and falls back to Quantity × Rate when left blank.",
  },
  {
    question: "Can I customize invoice & challan columns?",
    answer:
      "Yes. Inside Settings → Invoice Settings → Table Columns, you can turn columns ON or OFF and rename headings across the entire software—for example renaming Quantity to PCS, Weight to CON WT, Unit to KG or Meter, and Carton to Taka. Your custom headings sync automatically across forms, screens, and PDF printouts.",
  },
  {
    question: "Does TexaFlow track party khata & dues?",
    answer:
      "Every GST invoice and payment entry updates your party khata ledger in real time. You can monitor customer receivables, payables, partial settlements, and daily business expenses from one dashboard without maintaining separate khata books or Excel sheets.",
  },
  {
    question: "Is TexaFlow suitable for small textile firms?",
    answer:
      "Yes. TexaFlow is designed for both independent textile traders and growing multi-staff firms. There are no complicated servers or LAN setups required—you can start with core billing and challan workflows and scale into inventory, ledger, and payroll anytime.",
  },
  {
    question: "How does godown stock & HSN work?",
    answer:
      "Yes. You can organize your complete textile product catalog by category, assign default HSN codes, prices, and units of measure (KG, Meter, PCS, Roll), and track live inventory updates directly during order creation and dispatch.",
  },
  {
    question: "Does TexaFlow include attendance & payroll?",
    answer:
      "Yes. TexaFlow includes built-in team management tools covering employee profiles, daily attendance tracking, and monthly salary records alongside your business expenses and billing operations.",
  },
  {
    question: "Can we migrate from Excel or Tally?",
    answer:
      "Yes. Businesses moving from manual challan books, spreadsheets, or offline accounting tools can quickly set up their customer GSTIN directory, product catalog, and invoice settings in minutes—replacing duplicate data entry with one unified cloud system.",
  },
  {
    question: "Does TexaFlow work on mobile & desktop?",
    answer:
      "Yes. Because TexaFlow is a cloud ERP, your office accountants and godown dispatch team can log in securely from desktop computers, laptops, tablets, or mobile browsers to create challans, check stock, and download or print PDF bills anywhere.",
  },
];

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <section
      id="faq"
      className="scroll-mt-16 py-16 sm:py-20 bg-white border-t border-slate-200/70 font-jakarta"
    >
      {/* Structured FAQ Schema for Google Search Rich Snippets */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <div className="max-w-[1480px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* ==================== LEFT STICKY COLUMN ==================== */}
          <div className="lg:col-span-4 lg:sticky lg:top-24 text-left">
            <span className="inline-block text-[11px] font-bold tracking-[0.16em] text-blue-600 uppercase select-none">
              FREQUENTLY ASKED QUESTIONS
            </span>
            <h2 className="mt-3 text-2xl sm:text-3xl lg:text-[34px] font-extrabold text-slate-900 tracking-[-0.02em] leading-[1.24] sm:leading-[1.24] lg:leading-[1.24]">
              A clearer way to evaluate TexaFlow.
            </h2>
            <p className="mt-4 text-[15px] sm:text-[16.5px] text-slate-500 leading-relaxed max-w-sm font-normal">
              Start with the essentials. Explore how TexaFlow handles textile
              billing, challans, GST invoices, party khata, and stock control.
            </p>
            <div className="mt-5">
              <Link
                href="/auth/vendor/register"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 transition-colors group"
              >
                <span>Ask us a question</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>

          {/* ==================== RIGHT ACCORDION LIST ==================== */}
          <div className="lg:col-span-8">
            <div className="divide-y divide-slate-200/70 border-t border-b border-slate-200/70">
              {FAQS.map((faq, idx) => {
                const isOpen = openIndex === idx;

                return (
                  <div key={faq.question} className="bg-white">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenIndex(isOpen ? null : idx)}
                      className="w-full flex items-center justify-between gap-6 py-5 sm:py-6 text-left group focus:outline-none"
                    >
                      <span className="text-[14.5px] sm:text-[15.5px] font-bold text-[#0f172a] group-hover:text-blue-600 transition-colors leading-snug">
                        {faq.question}
                      </span>
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
                          isOpen
                            ? "bg-blue-600 text-white rotate-180"
                            : "bg-[#f0f5ff] text-blue-600 group-hover:bg-blue-100/80 rotate-0"
                        }`}
                      >
                        {isOpen ? (
                          <Minus className="w-3.5 h-3.5 stroke-[2.2]" />
                        ) : (
                          <Plus className="w-3.5 h-3.5 stroke-[2.2]" />
                        )}
                      </span>
                    </button>

                    <div
                      className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                        isOpen
                          ? "grid-rows-[1fr] opacity-100"
                          : "grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="pb-6 pr-10 text-[13.5px] sm:text-[14px] text-slate-500 leading-relaxed">
                          {faq.answer}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
