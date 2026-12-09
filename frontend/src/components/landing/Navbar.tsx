"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  ArrowRight,
  ChevronDown,
  Shirt,
  Globe,
  Factory,
  Warehouse,
  Boxes,
  Briefcase,
  ShoppingCart,
  FileCheck2,
  Receipt,
  BookOpen,
  Users,
  Wallet,
  Settings2,
  PackageCheck,
  Sparkles,
  Truck,
  Calculator,
  ClipboardList,
  Layers,
  Clock,
  BadgeIndianRupee,
} from "lucide-react";

type MegaMenuKey = "solutions" | "modules" | "products" | null;

const SOLUTIONS_ITEMS = [
  {
    icon: Shirt,
    title: "Textile & Apparel",
    description: "Coordinate orders, multi-unit challans, and GST dispatch.",
    href: "/#industries",
  },
  {
    icon: Globe,
    title: "Trading & Export",
    description: "Manage buyers, live stock, custom-rate sales orders, and tax documents.",
    href: "/#industries",
  },
  {
    icon: Factory,
    title: "Manufacturing & Mills",
    description: "Track yarn and fabric materials, grey dispatch, job slips, and finished goods.",
    href: "/#industries",
  },
  {
    icon: Warehouse,
    title: "Wholesale & Godowns",
    description: "Keep godown stock, delivery challans, party khata, and collections aligned.",
    href: "/#industries",
  },
  {
    icon: Boxes,
    title: "Distribution & Supply",
    description: "Handle bulk orders, customizable table columns, and fast PDF invoice sharing.",
    href: "/#industries",
  },
  {
    icon: Briefcase,
    title: "Services & Job Work",
    description: "Connect job work challans, team attendance, payroll, and daily expenses.",
    href: "/#industries",
  },
];

const MODULES_ITEMS = [
  {
    icon: ShoppingCart,
    title: "Orders & Sales",
    description: "Customer orders, rate confirmation, and end-to-end dispatch tracking.",
    href: "/#features",
  },
  {
    icon: FileCheck2,
    title: "Delivery Challans",
    description: "Custom-unit A5 challans with 1-click bill conversion.",
    href: "/#workspaces",
  },
  {
    icon: Receipt,
    title: "GST Billing",
    description: "Automated A4 GST tax invoices with HSN codes, bank details, and PDF export.",
    href: "/#workspaces",
  },
  {
    icon: Boxes,
    title: "Inventory & Stock",
    description: "Live godown stock, product categories, unit rules, and stock valuation.",
    href: "/#features",
  },
  {
    icon: BookOpen,
    title: "Party Khata Ledger",
    description: "Real-time receivables, payables, payment aging, and party statements.",
    href: "/#features",
  },
  {
    icon: Users,
    title: "Customers & CRM",
    description: "Manage party profiles, GSTIN directory, order history, and dues follow-up.",
    href: "/#features",
  },
  {
    icon: Wallet,
    title: "Daily Expenses",
    description: "Record operational expenses, transport costs, and monitor cash flow.",
    href: "/#features",
  },
  {
    icon: Clock,
    title: "Team & Payroll",
    description: "Track staff roles, daily attendance logs, and monthly salary payouts.",
    href: "/#workspaces",
  },
  {
    icon: Settings2,
    title: "Invoice Settings",
    description: "Customize PDF table columns, GST rates, prefixes, and terms globally.",
    href: "/#workspaces",
  },
];

const PRODUCT_COLUMNS = [
  {
    icon: PackageCheck,
    title: "TexaFlow Dispatch",
    description: "Manage godown stock, flexible units, and instant challan workflows.",
    sectionLabel: "DISPATCH MODULES",
    count: "6",
    ctaLabel: "Explore Dispatch",
    href: "/#products",
    features: [
      { icon: ShoppingCart, label: "Orders & Allocation" },
      { icon: FileCheck2, label: "Multi-Unit Challans" },
      { icon: Truck, label: "Transport & Gate Pass" },
      { icon: Warehouse, label: "Godown Inventory" },
      { icon: Layers, label: "Custom Table Columns" },
      { icon: ClipboardList, label: "A5 Challan Print & PDF" },
    ],
  },
  {
    icon: Receipt,
    title: "TexaFlow Invoicing",
    description: "Convert challans into compliant GST bills with automated tax precision.",
    sectionLabel: "BILLING CAPABILITIES",
    count: "6",
    ctaLabel: "Explore Invoicing",
    href: "/#products",
    features: [
      { icon: Receipt, label: "1-Click GST Invoices" },
      { icon: Calculator, label: "HSN & Tax Calculation" },
      { icon: Briefcase, label: "Multi-Firm Billing" },
      { icon: FileCheck2, label: "A4 PDF & Print" },
      { icon: Settings2, label: "Custom Column Headings" },
      { icon: Boxes, label: "Tally & Excel Ready" },
    ],
  },
  {
    icon: BookOpen,
    title: "TexaFlow Ledger & People",
    description: "Connect party khata, cash flow expenses, and staff payroll in one place.",
    sectionLabel: "FINANCE & TEAM",
    count: "6",
    ctaLabel: "Explore Workspaces",
    href: "/#workspaces",
    features: [
      { icon: BookOpen, label: "Party Khata Ledger" },
      { icon: BadgeIndianRupee, label: "Receivables & Dues" },
      { icon: Wallet, label: "Daily Expenses" },
      { icon: Users, label: "Customer GST Directory" },
      { icon: Clock, label: "Staff Attendance" },
      { icon: ClipboardList, label: "Salary & Payroll" },
    ],
  },
];

export default function Navbar() {
  const pathname = usePathname();
  const [openMenu, setOpenMenu] = useState<MegaMenuKey>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<MegaMenuKey>(null);
  const headerRef = useRef<HTMLElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearCloseTimer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const handleOpen = (menu: MegaMenuKey) => {
    clearCloseTimer();
    setOpenMenu(menu);
  };

  const handleDelayedClose = () => {
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      setOpenMenu(null);
    }, 130);
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      clearCloseTimer();
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const isHome = pathname === "/";
  const isPricing = pathname === "/pricing";
  const isContact = pathname === "/contact";

  return (
    <header
      ref={headerRef}
      onMouseLeave={handleDelayedClose}
      className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/80 font-jakarta"
    >
      <div className="max-w-[1480px] mx-auto px-5 sm:px-8 lg:px-12 relative">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <Link
            href="/"
            onClick={() => setOpenMenu(null)}
            className="flex items-center gap-1.5 group shrink-0"
          >
            <div className="relative w-11 h-11 shrink-0">
              <Image
                src="/Textile-Logo-2.png"
                alt="TexaFlow Logo"
                fill
                className="object-contain"
                priority
              />
            </div>
            <span className="text-[20px] font-extrabold tracking-tight text-slate-900">
              TexaFlow
            </span>
          </Link>

          {/* Center SaaS Navigation */}
          <nav className="hidden lg:flex items-center gap-1 text-[13.5px] font-medium text-slate-600">
            <Link
              href="/"
              onMouseEnter={() => handleOpen(null)}
              onClick={() => setOpenMenu(null)}
              className={`px-3.5 py-2 rounded-xl transition-colors ${
                isHome && !openMenu
                  ? "bg-blue-50/90 text-blue-600 font-semibold"
                  : "hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              Home
            </Link>

            {/* Solutions Trigger */}
            <button
              type="button"
              onMouseEnter={() => handleOpen("solutions")}
              onClick={() =>
                setOpenMenu(openMenu === "solutions" ? null : "solutions")
              }
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl transition-colors ${
                openMenu === "solutions"
                  ? "bg-blue-50/90 text-blue-600 font-semibold"
                  : "hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              <span>Solutions</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  openMenu === "solutions" ? "rotate-180 text-blue-600" : ""
                }`}
              />
            </button>

            {/* Modules Trigger */}
            <button
              type="button"
              onMouseEnter={() => handleOpen("modules")}
              onClick={() =>
                setOpenMenu(openMenu === "modules" ? null : "modules")
              }
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl transition-colors ${
                openMenu === "modules"
                  ? "bg-blue-50/90 text-blue-600 font-semibold"
                  : "hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              <span>Modules</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  openMenu === "modules" ? "rotate-180 text-blue-600" : ""
                }`}
              />
            </button>

            {/* Products Trigger */}
            <button
              type="button"
              onMouseEnter={() => handleOpen("products")}
              onClick={() =>
                setOpenMenu(openMenu === "products" ? null : "products")
              }
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl transition-colors ${
                openMenu === "products"
                  ? "bg-blue-50/90 text-blue-600 font-semibold"
                  : "hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              <span>Products</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  openMenu === "products" ? "rotate-180 text-blue-600" : ""
                }`}
              />
            </button>

            <Link
              href="/pricing"
              onMouseEnter={() => handleOpen(null)}
              onClick={() => setOpenMenu(null)}
              className={`px-3.5 py-2 rounded-xl transition-colors ${
                isPricing && !openMenu
                  ? "bg-blue-50/90 text-blue-600 font-semibold"
                  : "hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              Pricing
            </Link>

            <Link
              href="/contact"
              onMouseEnter={() => handleOpen(null)}
              onClick={() => setOpenMenu(null)}
              className={`px-3.5 py-2 rounded-xl transition-colors ${
                isContact && !openMenu
                  ? "bg-blue-50/90 text-blue-600 font-semibold"
                  : "hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              Contact Us
            </Link>
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            <Link
              href="/auth/login"
              onMouseEnter={() => handleOpen(null)}
              className="px-3.5 py-2 text-[13.5px] font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/auth/vendor/register"
              onMouseEnter={() => handleOpen(null)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-[13.5px] font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-all active:scale-[0.98]"
            >
              <span>Get Started Free</span>
              <ArrowRight className="w-3.5 h-3.5 stroke-[2.4]" />
            </Link>
          </div>

          {/* Mobile / Tablet Controls */}
          <div className="flex lg:hidden items-center gap-2">
            <Link
              href="/auth/login"
              className="px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900"
            >
              Sign In
            </Link>
            <Link
              href="/auth/vendor/register"
              className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-white bg-blue-600 rounded-lg"
            >
              <span>Start Free</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
            <button
              type="button"
              aria-label="Toggle navigation menu"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-600 hover:text-slate-900 rounded-xl hover:bg-slate-100"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* ==================== DESKTOP MEGA MENU DROPDOWNS ==================== */}
        {openMenu && (
          <div
            onMouseEnter={clearCloseTimer}
            onMouseLeave={handleDelayedClose}
            className="hidden lg:block absolute left-5 right-5 xl:left-12 xl:right-12 top-[68px] z-50"
          >
            <div className="rounded-2xl bg-gradient-to-b from-[#f3f8ff] via-[#f7faff] to-[#fbfdff] border border-blue-200/75 overflow-hidden">
              {/* ---------- 1. SOLUTIONS MEGA MENU ---------- */}
              {openMenu === "solutions" && (
                <>
                  <div className="px-8 pt-7 pb-6">
                    {/* Top Split Header */}
                    <div className="flex items-start justify-between gap-8 pb-6 border-b border-blue-100/90">
                      <div>
                        <span className="block text-[10.5px] font-bold tracking-[0.14em] text-blue-600 uppercase">
                          BUILT FOR YOUR INDUSTRY
                        </span>
                        <h3 className="mt-1 text-xl font-extrabold text-slate-900 tracking-tight">
                          Solutions
                        </h3>
                      </div>
                      <p className="text-[13px] text-slate-600 max-w-sm leading-relaxed text-left">
                        Purpose-built workflows for textile &amp; B2B businesses
                        that need clarity from order to billing.
                      </p>
                    </div>

                    {/* 3x2 Industry Grid */}
                    <div className="mt-6 grid grid-cols-3 gap-x-7 gap-y-5">
                      {SOLUTIONS_ITEMS.map((item) => {
                        const Icon = item.icon;
                        return (
                          <Link
                            key={item.title}
                            href={item.href}
                            onClick={() => setOpenMenu(null)}
                            className="group flex items-start gap-3.5 p-2.5 -m-2.5 rounded-xl hover:bg-white/95 hover:shadow-2xs transition-all"
                          >
                            <div className="w-9 h-9 rounded-xl bg-white border border-blue-100/90 text-blue-600 shadow-2xs group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 flex items-center justify-center shrink-0 transition-colors">
                              <Icon className="w-[17px] h-[17px]" />
                            </div>
                            <div>
                              <div className="text-[13.5px] font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                                {item.title}
                              </div>
                              <p className="mt-0.5 text-[12px] text-slate-600 leading-relaxed">
                                {item.description}
                              </p>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>

                  {/* Bottom Bar */}
                  <div className="px-8 py-3.5 bg-[#eef5ff]/75 border-t border-blue-100/90 flex items-center justify-between text-[12.5px]">
                    <div className="flex items-center gap-2 text-slate-500 font-medium">
                      <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                      <span>Built for textile &amp; B2B trade</span>
                    </div>
                    <div className="flex items-center gap-6 font-semibold">
                      <Link
                        href="/#industries"
                        onClick={() => setOpenMenu(null)}
                        className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900 transition-colors"
                      >
                        <span>Explore all solutions</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                      <Link
                        href="/auth/vendor/register"
                        onClick={() => setOpenMenu(null)}
                        className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 transition-colors"
                      >
                        <span>Get started free</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </>
              )}

              {/* ---------- 2. MODULES MEGA MENU ---------- */}
              {openMenu === "modules" && (
                <>
                  <div className="px-8 pt-7 pb-6">
                    {/* Top Split Header */}
                    <div className="flex items-start justify-between gap-8 pb-6 border-b border-blue-100/90">
                      <div>
                        <span className="block text-[10.5px] font-bold tracking-[0.14em] text-blue-600 uppercase">
                          ONE CONNECTED PLATFORM
                        </span>
                        <h3 className="mt-1 text-xl font-extrabold text-slate-900 tracking-tight">
                          Modules
                        </h3>
                      </div>
                      <p className="text-[13px] text-slate-600 max-w-sm leading-relaxed text-left">
                        Choose the capabilities you need today, then scale every
                        department without disconnected spreadsheets.
                      </p>
                    </div>

                    {/* 3x3 Modules Grid */}
                    <div className="mt-6 grid grid-cols-3 gap-x-7 gap-y-5">
                      {MODULES_ITEMS.map((item) => {
                        const Icon = item.icon;
                        return (
                          <Link
                            key={item.title}
                            href={item.href}
                            onClick={() => setOpenMenu(null)}
                            className="group flex items-start gap-3.5 p-2.5 -m-2.5 rounded-xl hover:bg-white/95 hover:shadow-2xs transition-all"
                          >
                            <div className="w-9 h-9 rounded-xl bg-white border border-blue-100/90 text-blue-600 shadow-2xs group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 flex items-center justify-center shrink-0 transition-colors">
                              <Icon className="w-[17px] h-[17px]" />
                            </div>
                            <div>
                              <div className="text-[13.5px] font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                                {item.title}
                              </div>
                              <p className="mt-0.5 text-[12px] text-slate-600 leading-relaxed">
                                {item.description}
                              </p>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>

                  {/* Bottom Bar */}
                  <div className="px-8 py-3.5 bg-[#eef5ff]/75 border-t border-blue-100/90 flex items-center justify-between text-[12.5px]">
                    <div className="flex items-center gap-2 text-slate-500 font-medium">
                      <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                      <span>One connected platform</span>
                    </div>
                    <div className="flex items-center gap-6 font-semibold">
                      <Link
                        href="/#features"
                        onClick={() => setOpenMenu(null)}
                        className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900 transition-colors"
                      >
                        <span>View all modules</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                      <Link
                        href="/auth/vendor/register"
                        onClick={() => setOpenMenu(null)}
                        className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 transition-colors"
                      >
                        <span>Get started free</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </>
              )}

              {/* ---------- 3. PRODUCTS MEGA MENU ---------- */}
              {openMenu === "products" && (
                <>
                  <div className="px-8 pt-7 pb-6">
                    {/* Top Split Header */}
                    <div className="flex items-start justify-between gap-8 pb-6 border-b border-blue-100/90">
                      <div>
                        <span className="block text-[10.5px] font-bold tracking-[0.14em] text-blue-600 uppercase">
                          TEXAFLOW PRODUCT SUITE
                        </span>
                        <h3 className="mt-1 text-xl font-extrabold text-slate-900 tracking-tight">
                          Products
                        </h3>
                      </div>
                      <p className="text-[13px] text-slate-600 max-w-md leading-relaxed text-left">
                        Focused tools for dispatch, GST billing, party khata, and
                        team payroll—all built on one connected platform.
                      </p>
                    </div>

                    {/* 3 Product Suite Columns */}
                    <div className="mt-6 grid grid-cols-3 gap-7 divide-x divide-blue-200/55">
                      {PRODUCT_COLUMNS.map((col, idx) => {
                        const Icon = col.icon;
                        return (
                          <div
                            key={col.title}
                            className={idx > 0 ? "pl-7" : ""}
                          >
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-lg bg-white border border-blue-100/90 text-blue-600 shadow-2xs flex items-center justify-center shrink-0">
                                <Icon className="w-4 h-4" />
                              </div>
                              <div className="text-[14.5px] font-extrabold text-slate-900">
                                {col.title}
                              </div>
                            </div>
                            <p className="mt-2 text-[12px] text-slate-600 leading-relaxed">
                              {col.description}
                            </p>

                            <div className="mt-4 flex items-center gap-2 text-[10.5px] font-bold tracking-[0.1em] text-slate-500 uppercase">
                              <span>{col.sectionLabel}</span>
                              <span className="px-1.5 py-0.5 rounded bg-white border border-blue-100 text-blue-700 text-[10px]">
                                {col.count}
                              </span>
                            </div>

                            <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2.5">
                              {col.features.map((feat) => {
                                const FIcon = feat.icon;
                                return (
                                  <Link
                                    key={feat.label}
                                    href={col.href}
                                    onClick={() => setOpenMenu(null)}
                                    className="flex items-center gap-1.5 text-[12px] font-medium text-slate-600 hover:text-blue-600 transition-colors"
                                  >
                                    <FIcon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                    <span className="truncate">{feat.label}</span>
                                  </Link>
                                );
                              })}
                            </div>

                            <div className="mt-5 pt-2">
                              <Link
                                href={col.href}
                                onClick={() => setOpenMenu(null)}
                                className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-blue-600 hover:text-blue-700 transition-colors"
                              >
                                <span>{col.ctaLabel}</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </Link>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Bottom Bar */}
                  <div className="px-8 py-3.5 bg-[#eef5ff]/75 border-t border-blue-100/90 flex items-center justify-between text-[12.5px]">
                    <div className="flex items-center gap-2 text-slate-500 font-medium">
                      <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                      <span>One platform. Connected possibilities.</span>
                    </div>
                    <Link
                      href="/#comparison"
                      onClick={() => setOpenMenu(null)}
                      className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:text-blue-700 transition-colors"
                    >
                      <span>Compare workflows</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ==================== MOBILE / TABLET DRAWER ==================== */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200/80 bg-white px-5 py-4 space-y-1.5 max-h-[80vh] overflow-y-auto">
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-sm font-semibold text-blue-600 bg-blue-50/70 rounded-xl"
          >
            Home
          </Link>

          {/* Mobile Accordion: Solutions */}
          <div>
            <button
              type="button"
              onClick={() =>
                setMobileExpanded(
                  mobileExpanded === "solutions" ? null : "solutions"
                )
              }
              className="w-full flex items-center justify-between px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 rounded-xl"
            >
              <span>Solutions</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${
                  mobileExpanded === "solutions" ? "rotate-180 text-blue-600" : ""
                }`}
              />
            </button>
            {mobileExpanded === "solutions" && (
              <div className="pl-3 pr-2 py-1 space-y-1">
                {SOLUTIONS_ITEMS.map((item) => (
                  <Link
                    key={item.title}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-1.5 text-[13px] font-medium text-slate-600 hover:text-blue-600 rounded-lg"
                  >
                    {item.title}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Mobile Accordion: Modules */}
          <div>
            <button
              type="button"
              onClick={() =>
                setMobileExpanded(mobileExpanded === "modules" ? null : "modules")
              }
              className="w-full flex items-center justify-between px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 rounded-xl"
            >
              <span>Modules</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${
                  mobileExpanded === "modules" ? "rotate-180 text-blue-600" : ""
                }`}
              />
            </button>
            {mobileExpanded === "modules" && (
              <div className="pl-3 pr-2 py-1 space-y-1">
                {MODULES_ITEMS.map((item) => (
                  <Link
                    key={item.title}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-1.5 text-[13px] font-medium text-slate-600 hover:text-blue-600 rounded-lg"
                  >
                    {item.title}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Mobile Accordion: Products */}
          <div>
            <button
              type="button"
              onClick={() =>
                setMobileExpanded(
                  mobileExpanded === "products" ? null : "products"
                )
              }
              className="w-full flex items-center justify-between px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 rounded-xl"
            >
              <span>Products</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${
                  mobileExpanded === "products" ? "rotate-180 text-blue-600" : ""
                }`}
              />
            </button>
            {mobileExpanded === "products" && (
              <div className="pl-3 pr-2 py-1 space-y-1">
                {PRODUCT_COLUMNS.map((col) => (
                  <Link
                    key={col.title}
                    href={col.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-1.5 text-[13px] font-medium text-slate-600 hover:text-blue-600 rounded-lg"
                  >
                    {col.title}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link
            href="/pricing"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 rounded-xl"
          >
            Pricing
          </Link>
          <Link
            href="/contact"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 rounded-xl"
          >
            Contact Us
          </Link>

          <div className="pt-3 mt-2 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <Link
              href="/auth/login"
              onClick={() => setMobileMenuOpen(false)}
              className="flex-1 text-center px-4 py-2.5 text-sm font-semibold text-slate-700 border border-slate-200 rounded-xl hover:bg-slate-50"
            >
              Sign In
            </Link>
            <Link
              href="/auth/vendor/register"
              onClick={() => setMobileMenuOpen(false)}
              className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl"
            >
              <span>Get Started Free</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
