"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { toast } from "@/utils/toast";
import apiService from "@/utils/api";
import BillingForm from "@/components/billing/BillingForm";

export default function EditBillingPage() {
  const router = useRouter();
  const params = useParams();
  const billId = params?.id as string;

  const [bill, setBill] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchBill = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await apiService.get(`/bills/${billId}`);
        setBill(response.data);
      } catch (err: any) {
        setError(err.message || "Failed to fetch invoice");
        toast.error("Could not load invoice details. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    if (billId) {
      fetchBill();
    }
  }, [billId]);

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

      await apiService.put(`/bills/${billId}`, billData);

      toast.success(
        `${
          formData.billType === "sales" ? "Sales" : "Purchase"
        } invoice updated successfully`
      );
      router.push(`/billing/${billId}`);
    } catch (error) {
      console.error("Error updating invoice:", error);
      toast.error("Failed to update invoice. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <p className="text-red-500 mb-4">{error}</p>
        <button
          onClick={() => router.push("/billing")}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg"
        >
          Return to Billing
        </button>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href={`/billing/${billId}`}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <ArrowLeft size={20} className="text-gray-500 dark:text-gray-400" />
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Edit {bill.billType === "sales" ? "Sales" : "Purchase"} Invoice
          </h1>
        </div>
      </div>

      {bill && (
        <BillingForm
          initialData={bill}
          isEdit={true}
          billType={bill.billType}
          onSubmit={handleFormSubmit}
          isSubmitting={isSubmitting}
        />
      )}
    </motion.div>
  );
}
