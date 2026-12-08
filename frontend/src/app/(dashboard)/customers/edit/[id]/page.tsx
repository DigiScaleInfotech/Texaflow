"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Save,
  User,
  Phone,
  MapPin,
  Mail,
  Home,
  FileText,
  CheckCircle,
} from "lucide-react";
import { toast } from "@/utils/toast";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { getCustomerById } from "@/store/slices/customerSlice";
import CustomerForm from "@/components/customer/CustomerFrom";

export default function EditCustomerPage({
  params,
}: {
  params: { id: string };
}) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { loading, customers, selectedCustomer } = useAppSelector(
    (state) => state.customer
  );
  const customerId = params.id;

  useEffect(() => {
    dispatch(getCustomerById(customerId));
  }, [customerId, dispatch]);


  const handleSuccess = () => {
    router.push("/customers");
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
            href={`/customers/${customerId}`}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 transition-colors"
          >
            <ArrowLeft size={18} />
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Edit Customer
          </h1>
        </div>
      </div>

      {loading ? (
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
              Loading customer data...
            </p>
          </div>
        </div>
      ) : (
        <CustomerForm
          initialData={selectedCustomer}
          isEdit={true}
          onSuccess={handleSuccess}
          isLoading={loading}
        />
      )}
    </motion.div>
  );
}
