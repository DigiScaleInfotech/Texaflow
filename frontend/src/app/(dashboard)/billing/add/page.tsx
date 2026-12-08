"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { toast } from "@/utils/toast";
import apiService from "@/utils/api";
import BillingForm from "@/components/billing/BillingForm";

export default function AddBillingPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const billType =
    (searchParams?.get("type") as "sales" | "purchase") || "sales";
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFormSubmit = async (formData: any) => {
    setIsSubmitting(true);
    try {
      const billData = {
        ...formData,
        items:
          formData.billType === "sales"
            ? formData.items.map(({ id, ...item }: any) => item)
            : [],
        type: formData.billType,
      };

      const response = await apiService.post("/bills", billData);

      toast.success(
        `${
          formData.billType === "sales" ? "Sales" : "Purchase"
        } invoice created successfully`
      );
      router.push(`/billing`);
    } catch (error) {
      console.error("Error creating invoice:", error);
      toast.error("Failed to create invoice. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/billing"
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <ArrowLeft size={20} className="text-gray-500 dark:text-gray-400" />
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Create {billType === "sales" ? "Sales" : "Purchase"} Invoice
          </h1>
        </div>
      </div>

      <BillingForm
        billType={billType}
        onSubmit={handleFormSubmit}
        isSubmitting={isSubmitting}
      />
    </motion.div>
  );
}
