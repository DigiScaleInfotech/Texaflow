"use client";

import React, { useState } from "react";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  CheckCircle2,
  Send,
  Building2,
  Loader2,
} from "lucide-react";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:9000/api";

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    businessName: "",
    phone: "",
    email: "",
    businessType: "Textile & Apparel",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim() || submitting) return;

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const response = await fetch(`${API_BASE_URL}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data?.success) {
        setErrorMsg(
          data?.message ||
            "Could not submit right now. Please try again or call +91 99789 87181."
        );
        return;
      }

      setSubmitted(true);
    } catch {
      setErrorMsg(
        "Network error while submitting inquiry. Please try again shortly."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 antialiased font-jakarta">
      <Navbar />

      {/* Top Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#f3f6fb] via-white to-white py-14 sm:py-20">
        <div className="max-w-[1480px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Left Info Column */}
            <div className="lg:col-span-5 text-left">
              <span className="inline-block text-[11px] font-bold tracking-[0.16em] text-blue-600 uppercase select-none">
                CONTACT TEXAFLOW
              </span>
              <h1 className="mt-3 text-2xl sm:text-3xl lg:text-[32px] font-extrabold text-slate-900 tracking-[-0.02em] leading-[1.25]">
                Let&apos;s streamline your textile &amp; B2B billing.
              </h1>
              <p className="mt-3.5 text-[14.5px] sm:text-[15.5px] text-slate-500 leading-relaxed max-w-lg">
                Have questions about custom challan columns, GST invoicing,
                multi-firm setup, or migrating from Excel &amp; Tally? Reach out
                to our Surat support team directly.
              </p>

              {/* Contact Cards */}
              <div className="mt-8 space-y-4">
                <a
                  href="tel:+919978987181"
                  className="flex items-start gap-4 rounded-2xl bg-white border border-slate-200/90 p-5 shadow-2xs hover:border-blue-300 transition-colors"
                >
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Phone &amp; Sales Desk
                    </div>
                    <div className="mt-0.5 text-[15px] font-bold text-slate-900">
                      +91 99789 87181
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500">
                      Mon – Sat, 9:30 AM to 7:30 PM IST
                    </div>
                  </div>
                </a>

                <a
                  href="mailto:texaflowtextile.in@gmail.com"
                  className="flex items-start gap-4 rounded-2xl bg-white border border-slate-200/90 p-5 shadow-2xs hover:border-blue-300 transition-colors"
                >
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Email Support
                    </div>
                    <div className="mt-0.5 text-[15px] font-bold text-slate-900 break-all">
                      texaflowtextile.in@gmail.com
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500">
                      Onboarding, pricing &amp; technical support
                    </div>
                  </div>
                </a>

                <div className="flex items-start gap-4 rounded-2xl bg-white border border-slate-200/90 p-5 shadow-2xs">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Office Location
                    </div>
                    <div className="mt-0.5 text-[15px] font-bold text-slate-900">
                      Surat, Gujarat, India
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Fast onboarding assistance</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Interactive Contact Form Card */}
            <div className="lg:col-span-7">
              <div className="rounded-3xl bg-white border border-slate-200/90 shadow-[0_20px_50px_-18px_rgba(15,23,42,0.1)] p-6 sm:p-9">
                <div className="flex items-center justify-between gap-4 pb-6 border-b border-slate-100">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                      Book a Free Live Demo
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Share your details and our team will contact you shortly.
                    </p>
                  </div>
                  <div className="hidden sm:flex w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5" />
                  </div>
                </div>

                {submitted ? (
                  <div className="py-10 text-center space-y-4">
                    <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-7 h-7" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900">
                      Thank you, {formData.name}!
                    </h3>
                    <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                      Your inquiry has been submitted to our team. We will
                      contact you shortly.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setFormData({
                          name: "",
                          businessName: "",
                          phone: "",
                          email: "",
                          businessType: "Textile & Apparel",
                          message: "",
                        });
                      }}
                      className="inline-flex items-center px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 transition-colors cursor-pointer"
                    >
                      Send Another Inquiry
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                    {errorMsg && (
                      <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-700">
                        {errorMsg}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Your Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.name}
                          onChange={(e) =>
                            setFormData({ ...formData, name: e.target.value })
                          }
                          placeholder="e.g. TexaFlow Partner"
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 outline-none text-sm text-slate-900 transition"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Firm / Business Name
                        </label>
                        <input
                          type="text"
                          value={formData.businessName}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              businessName: e.target.value,
                            })
                          }
                          placeholder="e.g. TexaFlow Textiles"
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 outline-none text-sm text-slate-900 transition"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Phone / WhatsApp Number *
                        </label>
                        <input
                          type="tel"
                          required
                          value={formData.phone}
                          onChange={(e) =>
                            setFormData({ ...formData, phone: e.target.value })
                          }
                          placeholder="+91 98XXX XXXXX"
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 outline-none text-sm text-slate-900 transition"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Business Type
                        </label>
                        <select
                          value={formData.businessType}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              businessType: e.target.value,
                            })
                          }
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 outline-none text-sm text-slate-900 transition"
                        >
                          <option value="Textile & Apparel">
                            Textile &amp; Apparel
                          </option>
                          <option value="Wholesale & Godown">
                            Wholesale &amp; Godown
                          </option>
                          <option value="Manufacturing & Mills">
                            Manufacturing &amp; Mills
                          </option>
                          <option value="Trading & Export">
                            Trading &amp; Export
                          </option>
                          <option value="Job Work & Services">
                            Job Work &amp; Services
                          </option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Email Address (Optional)
                      </label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        placeholder="yourname@texaflow.in"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 outline-none text-sm text-slate-900 transition"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        What would you like to discuss?
                      </label>
                      <textarea
                        rows={4}
                        value={formData.message}
                        onChange={(e) =>
                          setFormData({ ...formData, message: e.target.value })
                        }
                        placeholder="Tell us how TexaFlow can help with your challans, GST billing, stock, or team..."
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 outline-none text-sm text-slate-900 transition resize-none"
                      />
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-sm font-bold text-white shadow-sm transition-all cursor-pointer"
                      >
                        {submitting ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Send className="w-4 h-4" />
                        )}
                        <span>{submitting ? "Submitting..." : "Submit"}</span>
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
