"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Cookie, X } from "lucide-react";

const CONSENT_KEY = "texaflow_cookie_consent";

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CONSENT_KEY);
      if (!saved) {
        const timer = setTimeout(() => setVisible(true), 600);
        return () => clearTimeout(timer);
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, []);

  const savePreference = (choice: "accepted" | "essential") => {
    try {
      window.localStorage.setItem(CONSENT_KEY, choice);
      document.cookie = `${CONSENT_KEY}=${choice}; path=/; max-age=${
        60 * 60 * 24 * 365
      }; SameSite=Lax`;
    } catch {
      // Ignore storage errors
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 z-50 sm:max-w-md font-jakarta"
    >
      <div className="rounded-2xl bg-white border border-slate-200/90 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.22)] p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <Cookie className="w-[18px] h-[18px]" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 leading-tight">
                We use cookies
              </h3>
              <p className="text-[11px] text-slate-400">
                TexaFlow Cloud ERP Preferences
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Dismiss cookie banner"
            onClick={() => savePreference("essential")}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="mt-3 text-xs text-slate-600 leading-relaxed">
          We use essential cookies for secure login sessions and preference
          cookies to keep your workspace fast and personalized. Read our{" "}
          <Link
            href="/cookies"
            className="font-semibold text-blue-600 hover:underline"
          >
            Cookie Policy
          </Link>{" "}
          and{" "}
          <Link
            href="/privacy"
            className="font-semibold text-blue-600 hover:underline"
          >
            Privacy Policy
          </Link>
          .
        </p>

        <div className="mt-4 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={() => savePreference("essential")}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
          >
            Essential Only
          </button>
          <button
            type="button"
            onClick={() => savePreference("accepted")}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-bold text-white shadow-xs transition-colors"
          >
            Accept All
          </button>
        </div>
      </div>
    </div>
  );
}
