"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import BillingForm from "../../../../../components/billing/BillingForm";
import { toast } from "../../../../../utils/toast";
import { useAppDispatch, useAppSelector } from "../../../../../hooks/redux";
import {
  fetchBillById,
  updateBill,
} from "../../../../../store/slices/billSlice";

// Helper function to transform bill data to BillingForm format
const transformBillDataToFormData = (bill: any) => {
  if (!bill) return null;

  return {
    customerName: bill.customerName || "",
    customerEmail: bill.customerEmail || "",
    customerPhone: bill.customerPhone || "",
    customerId: bill.customerId || undefined,
    companyName: bill.companyName || "",
    vendorGstNumber: bill.vendorGstNumber || bill.gstNumber || "",
    vendorPanNumber: bill.vendorPanNumber || bill.panNumber || "",
    vendorWebsite: bill.vendorWebsite || bill.website || "",
    billingStreet: bill.billingStreet || bill.addressLine1 || "",
    billingCity: bill.billingCity || bill.city || "",
    billingState: bill.billingState || bill.state || "",
    billingZip: bill.billingZip || bill.postalCode || "",
    billingCountry: bill.billingCountry || bill.country || "India",
    issueDate: bill.issueDate || new Date().toISOString().split("T")[0],
    dueDate: bill.dueDate || "",
    invoiceId: bill.invoiceId || bill.billNumber || "",
    paymentMethod: bill.paymentMethod || "cash",
    notes: bill.notes || "",
    items: Array.isArray(bill.items) ? bill.items : [],
    subtotal: bill.subtotal || 0,
    tax: bill.tax || 0,
    discount: bill.discount || 0,
    total: bill.total || 0,
    amountPaid: bill.amountPaid || 0,
    amountRemaining: bill.amountRemaining || 0,
    billType: bill.billType || "sales",
    billNumber: bill.billNumber || "",
    invoiceDocument: bill.invoiceDocument || "",
    invoiceReference: bill.invoiceReference || "",
    // Include other properties from the original bill
    ...bill,
  };
};

// Helper function to validate UUID
const isValidUUID = (uuid: string) => {
  const regex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return regex.test(uuid);
};

export default function EditBillingPage({
  params,
}: {
  params: { id: string };
}) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const billId = params.id;

  // Get data from Redux store
  const { currentBill, loading: isLoading } = useAppSelector(
    (state) => state.bill
  );

  // Transform bill data for BillingForm
  const formattedBillData = transformBillDataToFormData(currentBill);

  useEffect(() => {
    // Validate ID is a valid UUID before fetching
    if (billId && billId !== "undefined" && isValidUUID(billId)) {
      // Fetch bill data using Redux action
      dispatch(fetchBillById(billId));
    } else {
      toast.error("Invalid bill ID");
      router.push("/billing");
    }
  }, [billId, dispatch, router]);

  const handleSubmit = async (formData: any) => {
    setIsSubmitting(true);
    try {
      // Use the updateBill action from the slice
      await dispatch(updateBill({ id: billId, billData: formData })).unwrap();
      router.push("/billing");
    } catch (error) {
      console.error("Error updating bill:", error);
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
      {/* Header with back button */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/billing"
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 transition-colors"
          >
            <ArrowLeft size={18} />
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Edit Bill
          </h1>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <div className="flex flex-col items-center">
            <svg
              className="animate-spin h-8 w-8 text-blue-500"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Loading bill data...
            </p>
          </div>
        </div>
      ) : formattedBillData ? (
        <BillingForm
          initialData={formattedBillData}
          isEdit={true}
          billType={formattedBillData.billType as "sales" | "purchase"}
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
        />
      ) : (
        <div className="flex justify-center items-center h-64">
          <p className="text-gray-600 dark:text-gray-400">Bill not found</p>
        </div>
      )}
    </motion.div>
  );
}
