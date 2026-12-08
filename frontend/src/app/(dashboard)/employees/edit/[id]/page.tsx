"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import {
  fetchEmployeeById,
  Employee as StoreEmployee,
} from "@/store/slices/employeesSlice";
import EmployeeForm from "@/components/Employee/EmployeeForm";

// Map Redux employee type to EmployeeForm expected type
const mapEmployeeForForm = (employee: StoreEmployee | null) => {
  if (!employee) return null;

  return {
    ...employee,
    // Ensure optional fields have default values as needed
    email: employee.email || "",
    department: employee.department || "Production",
    address: employee.address || "",
    joiningDate: employee.joiningDate || new Date().toISOString().split("T")[0],
    // Ensure gender is properly typed as "male" or "female"
    gender:
      employee.gender === "male" || employee.gender === "female"
        ? employee.gender
        : ("male" as "male" | "female"), // Explicitly type as "male" | "female"
  };
};

export default function EditEmployeePage({
  params,
}: {
  params: { id: string };
}) {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const employeeId = params.id;

  // Get employee data and loading state from Redux store
  const { selectedEmployee, loading, error } = useSelector(
    (state: RootState) => state.employee
  );

  // Fetch employee data when component mounts
  useEffect(() => {
    dispatch(fetchEmployeeById(employeeId));
  }, [dispatch, employeeId]);

  // Function to handle successful form submission
  const handleSuccess = () => {
    // Use both methods to ensure redirect works reliably
    router.push("/employees");

    // Add a small delay and then use window.location as a fallback
    setTimeout(() => {
      window.location.href = "/employees";
    }, 500);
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
            Edit Employee
          </h1>
        </div>
      </div>

      {/* Show error state if there was a problem loading employee data */}
      {error && (
        <div className="glass-card p-4 rounded-xl bg-red-50 dark:bg-red-900/20">
          <p className="text-center text-red-600 dark:text-red-400">{error}</p>
          <div className="mt-4 flex justify-center">
            <Link
              href="/employees"
              className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-colors"
            >
              Back to Employees
            </Link>
          </div>
        </div>
      )}

      {/* Show loading state or form */}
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
              Loading employee data...
            </p>
          </div>
        </div>
      ) : (
        !error && (
          <EmployeeForm
            initialData={mapEmployeeForForm(selectedEmployee)}
            isEdit={true}
            onSuccess={handleSuccess}
            employeeId={employeeId}
          />
        )
      )}
    </motion.div>
  );
}
