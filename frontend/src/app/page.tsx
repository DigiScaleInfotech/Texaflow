"use client";

import React from "react";
import Navbar from "@/components/landing/Navbar";
import HeroSection from "@/components/landing/HeroSection";
import AboutSection from "@/components/landing/AboutSection";
import ProductSuiteSection from "@/components/landing/ProductSuiteSection";
import ModulesSection from "@/components/landing/ModulesSection";
import WorkspacesSection from "@/components/landing/WorkspacesSection";
import ComparisonSection from "@/components/landing/ComparisonSection";
import IndustriesSection from "@/components/landing/IndustriesSection";
import FAQSection from "@/components/landing/FAQSection";
import Footer from "@/components/landing/Footer";

export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-white text-slate-900 antialiased selection:bg-blue-100 selection:text-blue-900">
      <Navbar />
      <main>
        <HeroSection />
        <AboutSection />
        <ProductSuiteSection />
        <ModulesSection />
        <WorkspacesSection />
        <ComparisonSection />
        <IndustriesSection />
        <FAQSection />
      </main>
      <Footer />
    </div>
  );
}
