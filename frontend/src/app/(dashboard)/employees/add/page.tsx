"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import EmployeeForm from "@/components/Employee/EmployeeForm";

export default function AddEmployeePage() {
  const router = useRouter();

  // Function to handle successful form submission
  const handleSuccess = () => {
    router.push("/employees");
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
            href="/employees"
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 transition-colors"
          >
            <ArrowLeft size={18} />
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Add New Employee
          </h1>
        </div>
      </div>

      {/* Use the reusable employee form component */}
      <EmployeeForm onSuccess={handleSuccess} />
    </motion.div>
  );
}
