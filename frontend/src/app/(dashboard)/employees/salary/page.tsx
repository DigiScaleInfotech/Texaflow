"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CreditCard,
  DollarSign,
  Calendar,
  ArrowDown,
  ArrowUp,
  Search,
  Filter,
  User,
  Plus,
  Loader,
  Users,
} from "lucide-react";
import Image from "next/image";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import {
  fetchSalaryPayments,
  fetchSalarySummary,
  setAutoPayDay,
  setAutoPayEnabled,
  fetchSalarySettings,
  updateSalarySettings,
  resetSalarySettingsSaved,
} from "@/store/slices/salarySlice";
import { fetchEmployees } from "@/store/slices/employeesSlice";
import CreateSalary from "@/components/Salary/Createsalary";

// Define type for salary payment history
type SalaryPayment = {
  id: string;
  date: string;
  amount: number;
  bonus: number;
  deduction: number;
  message: string;
};

// Define employee type
type Employee = {
  id: string;
  name: string;
  role: string;
  gender: string;
  image?: string;
  salary: number;
  paidSalary: number;
  lastPaymentDate?: string;
  paymentHistory?: any[];
};

// Enhanced payment display type that includes employee info
type PaymentWithEmployeeInfo = SalaryPayment & {
  employeeId: string;
  employeeName: string;
  employeeRole: string;
  employeeGender: string;
  employeeImage?: string;
};

const SalaryManagementPage = () => {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const searchParams = useSearchParams() as {
    get: (key: string) => string | null;
  };
  const selectedEmployeeId = searchParams.get("employee");

  // Get state from Redux with proper property access
  const {
    payments,
    loading: salaryLoading,
    error: salaryError,
    summary,
    settings,
    salarySettingsSaved,
  } = useSelector((state: RootState) => state.salary);

  // Extract settings values with fallbacks
  const autoPayDay = settings?.payDay || 1;
  const autoPayEnabled = settings?.autoPayEnabled || false;

  console.log(payments, "payments from redux");

  // Get employees from Redux store
  const {
    employees,
    loading: employeesLoading,
    error: employeesError,
  } = useSelector((state: RootState) => state.employee);

  // State for filter and search
  const [selectedMonth, setSelectedMonth] = useState<string>(
    new Date().toISOString().slice(0, 7) // Current year-month
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string[]>([]);
  const [showDueOnly, setShowDueOnly] = useState<boolean>(false);

  // State for payment modal
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);

  // State for settings saving
  const [settingsSaving, setSettingsSaving] = useState(false);

  // Current date for checking payment dues
  const currentDate = new Date();
  const currentDay = currentDate.getDate();
  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();

  // Fetch data when component mounts or month changes
  useEffect(() => {
    // Fetch salary data
    dispatch(fetchSalarySummary(selectedMonth));
    dispatch(
      fetchSalaryPayments({ month: selectedMonth, search: searchQuery })
    );

    // Fetch employees data
    dispatch(fetchEmployees({}));

    // Fetch organization salary settings
    dispatch(fetchSalarySettings());
  }, [dispatch, selectedMonth, searchQuery]);

  // Add retry functionality
  const handleRetryFetch = () => {
    dispatch(fetchSalarySummary(selectedMonth));
    dispatch(fetchSalaryPayments({ month: selectedMonth }));
    dispatch(fetchEmployees({}));
  };

  // Enhanced error display
  const renderError = () => {
    return (
      <div className="glass-card p-4 rounded-xl mb-6 bg-red-50 dark:bg-red-900/20">
        <p className="text-center text-red-600 dark:text-red-400 mb-3">
          {salaryError || employeesError}
        </p>
        <div className="flex justify-center">
          <button
            onClick={handleRetryFetch}
            className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  };

  // Get all payments from all employees
  const allPayments = useMemo<PaymentWithEmployeeInfo[]>(() => {
    // If we have payments from Redux, use those
    if (payments.length > 0) {
      return payments.map((payment) => ({
        ...payment,
        employeeName:
          employees.find((emp) => emp.id === payment.employeeId)?.name ||
          "Unknown",
        employeeRole:
          employees.find((emp) => emp.id === payment.employeeId)?.role ||
          "Unknown",
        employeeGender:
          employees.find((emp) => emp.id === payment.employeeId)?.gender ||
          "male",
        employeeImage: employees.find((emp) => emp.id === payment.employeeId)
          ?.image,
      }));
    }

    // Fallback: If no payments yet, return empty array
    return [];
  }, [payments, employees]);

  // Check for query parameters on component mount
  useEffect(() => {
    if (selectedEmployeeId && employees.length > 0) {
      const employee = employees.find((emp) => emp.id === selectedEmployeeId);
      if (employee) {
        openPaymentModal(employee);
      }
    }
  }, [selectedEmployeeId, employees]);

  // Function to open payment modal
  const openPaymentModal = (employee: any) => {
    setSelectedEmployee(employee);
    setShowPaymentModal(true);
  };

  // Function to get profile image based on gender
  const getProfileImage = (name: string, gender: string) => {
    if (gender === "female") {
      const randomIndex = Math.floor(Math.random() * 2) + 1;
      return `/woman${randomIndex}.jpg`;
    } else {
      const randomIndex = Math.floor(Math.random() * 3) + 1;
      return `/boy${randomIndex}.jpg`;
    }
  };

  // Filter payments based on search and filters
  const filteredPayments = useMemo(() => {
    return allPayments.filter((payment) => {
      // Filter by month if selected
      if (selectedMonth && !payment.date.startsWith(selectedMonth)) {
        return false;
      }

      // Filter by search term
      if (
        searchQuery &&
        !payment.employeeName
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) &&
        !payment.message.toLowerCase().includes(searchQuery.toLowerCase())
      ) {
        return false;
      }

      return true;
    });
  }, [allPayments, selectedMonth, searchQuery]);

  // Add function to calculate next payment date
  // Function to calculate the next payment date based on the salary pay day setting
  const calculateNextPaymentDate = (
    payDay: number,
    employee: Employee
  ): string => {
    try {
      const now = new Date();
      const currentMonth = now.getMonth();
      const currentYear = now.getFullYear();
      const lastPaymentDate = employee.lastPaymentDate
        ? new Date(employee.lastPaymentDate)
        : null;

      // Create a valid date for the specified pay day in the current month
      // Use a valid day (clamp to the last day of month if payDay is too large)
      const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
      const actualPayDay = Math.min(payDay, daysInMonth);

      // Create the payment date for current month
      let nextPaymentDate = new Date(currentYear, currentMonth, actualPayDay);

      // If today is after the pay day in the current month, schedule for next month
      if (
        now > nextPaymentDate ||
        (lastPaymentDate && lastPaymentDate >= nextPaymentDate)
      ) {
        // Move to next month
        const nextMonth = (currentMonth + 1) % 12;
        const yearAdjustment = nextMonth === 0 ? 1 : 0; // If next month is January, increment year

        // Calculate days in the next month
        const daysInNextMonth = new Date(
          currentYear + yearAdjustment,
          nextMonth + 1,
          0
        ).getDate();
        const nextMonthPayDay = Math.min(payDay, daysInNextMonth);

        nextPaymentDate = new Date(
          currentYear + yearAdjustment,
          nextMonth,
          nextMonthPayDay
        );
      }

      // Validate the date before using toISOString()
      if (isNaN(nextPaymentDate.getTime())) {
        console.warn("Invalid date calculated for employee:", employee.id);
        return "Date not available";
      }

      // Format as YYYY-MM-DD for input field
      return nextPaymentDate.toISOString().split("T")[0];
    } catch (error) {
      console.error("Error calculating next payment date:", error);
      return "Error calculating date";
    }
  };

  // Function to get the display text for next payment
  const getNextPaymentText = (employee: Employee, payDay: number): string => {
    try {
      const nextPaymentDate = calculateNextPaymentDate(payDay, employee);

      // Check if we got an error message instead of a date
      if (
        nextPaymentDate.includes("Error") ||
        nextPaymentDate.includes("not available")
      ) {
        return nextPaymentDate;
      }

      // Format the date nicely for display
      return new Date(nextPaymentDate).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch (error) {
      console.error("Error formatting next payment date:", error);
      return "Date not available";
    }
  };

  // Function to check if an employee payment is due soon (within next 7 days)
  const isPaymentDueSoon = (employee: any) => {
    if (!autoPayEnabled) return false;

    const nextPaymentDate = new Date(
      calculateNextPaymentDate(autoPayDay, employee)
    );
    const today = new Date();
    const diffTime = nextPaymentDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return diffDays >= 0 && diffDays <= 7; // Due within next 7 days
  };

  // Function to determine if an employee is due for payment
  const isEmployeeDueForPayment = (employee: any) => {
    if (!autoPayEnabled || !employee.paymentHistory) return false;

    // Check if employee has been paid this month already
    const hasBeenPaidThisMonth = employee.paymentHistory.some(
      (payment: any) => {
        const paymentDate = new Date(payment.date);
        return (
          paymentDate.getMonth() === currentMonth &&
          paymentDate.getFullYear() === currentYear
        );
      }
    );

    // Employee is due if today is >= auto pay day and they haven't been paid this month
    return !hasBeenPaidThisMonth && currentDay >= autoPayDay;
  };

  // Filter employees based on payment due status
  const employeesDueForPayment = useMemo(() => {
    if (!employees) return [];
    return employees.filter((emp) => isEmployeeDueForPayment(emp));
  }, [
    employees,
    autoPayDay,
    autoPayEnabled,
    currentDay,
    currentMonth,
    currentYear,
  ]);

  // Enhanced auto pay settings change handlers
  const handleAutoPayDayChange = (day: number) => {
    dispatch(setAutoPayDay(day));

    // Save settings to the server after a delay
    setSettingsSaving(true);
    dispatch(updateSalarySettings({ salaryPayDay: day }))
      .unwrap()
      .then(() => {
        setSettingsSaving(false);

        // Reset the saved flag after 3 seconds
        setTimeout(() => {
          dispatch(resetSalarySettingsSaved());
        }, 3000);
      })
      .catch(() => {
        setSettingsSaving(false);
      });
  };

  const handleAutoPayEnabledChange = (enabled: boolean) => {
    dispatch(setAutoPayEnabled(enabled));

    // Save settings to the server
    setSettingsSaving(true);
    dispatch(updateSalarySettings({ salaryAutoPayEnabled: enabled }))
      .unwrap()
      .then(() => {
        setSettingsSaving(false);

        // Reset the saved flag after 3 seconds
        setTimeout(() => {
          dispatch(resetSalarySettingsSaved());
        }, 3000);
      })
      .catch(() => {
        setSettingsSaving(false);
      });
  };

  // Check if loading
  const isLoading = salaryLoading || employeesLoading;
  const hasError = salaryError || employeesError;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">
        Salary Management
      </h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="stats-glass-effect p-4 rounded-xl">
          <div className="flex items-center">
            <div className="bg-blue-100 dark:bg-blue-800 p-2 rounded-lg">
              <DollarSign className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-blue-600 dark:text-blue-400 font-medium">
                Total Salary Budget
              </p>
              <p className="text-xl font-bold text-gray-800 dark:text-gray-200">
                ₹{(summary?.totalSalaryBudget || 0).toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <div className="stats-glass-effect p-4 rounded-xl">
          <div className="flex items-center">
            <div className="bg-green-100 dark:bg-green-800 p-2 rounded-lg">
              <ArrowUp className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-green-600 dark:text-green-400 font-medium">
                Total Paid ({selectedMonth})
              </p>
              <p className="text-xl font-bold text-gray-800 dark:text-gray-200">
                ₹{(summary?.totalPaid || 0).toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <div className="stats-glass-effect p-4 rounded-xl">
          <div className="flex items-center">
            <div className="bg-red-100 dark:bg-red-800 p-2 rounded-lg">
              <ArrowDown className="h-6 w-6 text-red-600 dark:text-red-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-red-600 dark:text-red-400 font-medium">
                Total Pending ({selectedMonth})
              </p>
              <p className="text-xl font-bold text-gray-800 dark:text-gray-200">
                ₹{(summary?.totalPending || 0).toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Auto Pay Settings - Enhanced */}
      {/* <div className="stats-glass-effect p-4 rounded-xl mb-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-1">
              Auto Pay Settings
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Configure automatic payment schedule for all employees
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="autoPayEnabled"
                checked={autoPayEnabled}
                onChange={(e) => handleAutoPayEnabledChange(e.target.checked)}
                className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
              />
              <label
                htmlFor="autoPayEnabled"
                className="text-gray-700 dark:text-gray-300"
              >
                Auto Pay Enabled
              </label>
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="autoPayDay"
                className="text-gray-700 dark:text-gray-300 whitespace-nowrap"
              >
                Pay Day:
              </label>
              <select
                id="autoPayDay"
                value={autoPayDay}
                onChange={(e) => handleAutoPayDayChange(Number(e.target.value))}
                disabled={!autoPayEnabled || settingsSaving}
                className="px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg w-16 disabled:opacity-60"
              >
                {Array.from({ length: 28 }, (_, i) => i + 1).map((day) => (
                  <option key={day} value={day}>
                    {day}
                  </option>
                ))}
              </select>
              <span className="text-gray-700 dark:text-gray-300">
                of each month
              </span>

              {settingsSaving && (
                <span className="text-xs text-blue-600 dark:text-blue-400 italic ml-2 flex items-center">
                  <Loader size={12} className="animate-spin mr-1" />
                  Saving...
                </span>
              )}

              {salarySettingsSaved && !settingsSaving && (
                <span className="text-xs text-green-600 dark:text-green-400 ml-2 flex items-center">
                  Settings saved
                </span>
              )}
            </div>

            {employeesDueForPayment.length > 0 && (
              <button
                onClick={() => setShowDueOnly(!showDueOnly)}
                className={`px-3 py-1 rounded-full text-sm ${
                  showDueOnly
                    ? "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"
                    : "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300"
                }`}
              >
                {showDueOnly
                  ? "Show All"
                  : `${employeesDueForPayment.length} Due for Payment`}
              </button>
            )}

            {employeesDueForPayment.length > 0 && (
              <button
                onClick={() => {
                  // Open bulk payment modal or start bulk payment process
                  if (employeesDueForPayment.length > 0) {
                    openPaymentModal(employeesDueForPayment[0]);
                  }
                }}
                className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 text-sm flex items-center gap-1"
              >
                <DollarSign size={16} />
                Pay All Due ({employeesDueForPayment.length})
              </button>
            )}
          </div>
        </div>
      </div> */}

      {/* Filter and Actions */}
      <div className="glass-card p-4 rounded-xl mb-6">
        <div className="flex flex-col gap-4 md:flex-row md:justify-between md:items-center">
          {/* Left side: Search and Month input */}
          <div className="flex flex-col sm:flex-row gap-4 w-full">
            {/* Search */}
            <div className="relative w-full sm:w-auto flex-1">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={18}
              />
              <input
                type="text"
                placeholder="Search payments..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg w-full"
              />
            </div>

            {/* Month Selector */}
            <div className="flex items-center w-full sm:w-auto">
              <label
                htmlFor="month"
                className="mr-2 text-gray-700 dark:text-gray-300 whitespace-nowrap"
              >
                Month:
              </label>
              <input
                type="month"
                id="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="p-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg w-full sm:w-auto"
              />
            </div>
          </div>

          {/* Button */}
          <div className="w-full sm:w-auto">
            <button
              onClick={() => setShowPaymentModal(true)}
              className="w-full sm:w-auto px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center justify-center gap-2 whitespace-nowrap mt-2 md:mt-0"
            >
              <Plus size={18} />
              New Payment
            </button>
          </div>
        </div>
      </div>

      {/* Show loading or error states */}
      {isLoading && (
        <div className="glass-card p-4 rounded-xl mb-6 flex justify-center items-center py-8">
          <div className="flex flex-col items-center">
            <Loader className="h-8 w-8 text-blue-500 animate-spin" />
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Loading salary data...
            </p>
          </div>
        </div>
      )}

      {hasError && renderError()}

      {!isLoading && !hasError && (
        <>
          {/* Payments Table */}
          <div className="glass-card p-4 rounded-xl">
            <h2 className="text-lg font-semibold mb-4 text-gray-800 dark:text-gray-200">
              Salary Payment History
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                      Employee
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                      Role
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                      Base Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                      Bonus
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                      Deduction
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                      Total
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {filteredPayments.length > 0 ? (
                    filteredPayments.map((payment) => {
                      // Ensure all values are proper numbers
                      const amount = Number(payment.amount) || 0;
                      const bonus = Number(payment.bonus) || 0;
                      const deduction = Number(payment.deduction) || 0;
                      const total = amount + bonus - deduction;

                      return (
                        <tr
                          key={payment.id}
                          className="hover:bg-gray-50 dark:hover:bg-gray-900/50 transition-colors"
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="relative w-8 h-8 rounded-full overflow-hidden border border-gray-200 dark:border-gray-700">
                                <Image
                                  src={
                                    payment.employeeImage ||
                                    getProfileImage(
                                      payment.employeeName,
                                      payment.employeeGender
                                    )
                                  }
                                  alt={payment.employeeName}
                                  fill
                                  className="object-cover"
                                />
                              </div>
                              <span className="text-gray-900 dark:text-gray-300">
                                {payment.employeeName}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-gray-700 dark:text-gray-300">
                            {payment.employeeRole}
                          </td>
                          <td className="px-6 py-4 text-gray-700 dark:text-gray-300">
                            {new Date(payment.date).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 text-gray-700 dark:text-gray-300">
                            ₹{amount.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 text-green-600 dark:text-green-400">
                            {bonus > 0 ? `+₹${bonus.toLocaleString()}` : "—"}
                          </td>
                          <td className="px-6 py-4 text-red-600 dark:text-red-400">
                            {deduction > 0
                              ? `-₹${deduction.toLocaleString()}`
                              : "—"}
                          </td>
                          <td className="px-6 py-4 font-medium text-gray-900 dark:text-gray-100">
                            ₹{total.toLocaleString()}
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-medium ${
                                bonus > 0 && deduction === 0
                                  ? "bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100"
                                  : deduction > 0 && bonus === 0
                                  ? "bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100"
                                  : bonus > 0 && deduction > 0
                                  ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-100"
                                  : "bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100"
                              }`}
                            >
                              {bonus > 0 && deduction === 0
                                ? "With Bonus"
                                : deduction > 0 && bonus === 0
                                ? "With Deduction"
                                : bonus > 0 && deduction > 0
                                ? "Mixed"
                                : "Regular"}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={8} className="px-6 py-20 text-center">
                        <div className="flex flex-col items-center justify-center">
                          <DollarSign
                            size={64}
                            className="text-gray-300 dark:text-gray-600 mb-4"
                          />
                          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                            No payment history found
                          </h3>
                          <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-md">
                            {searchQuery ||
                            selectedMonth !==
                              new Date().toISOString().slice(0, 7)
                              ? "No payments match your search criteria. Try adjusting your filters or search terms."
                              : "No salary payments have been made yet. Start by paying your first employee salary."}
                          </p>
                          <div className="flex gap-3">
                            <button
                              onClick={() => setShowPaymentModal(true)}
                              className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                            >
                              <Plus size={18} />
                              New Payment
                            </button>
                            {(searchQuery ||
                              selectedMonth !==
                                new Date().toISOString().slice(0, 7)) && (
                              <button
                                onClick={() => {
                                  setSearchQuery("");
                                  setSelectedMonth(
                                    new Date().toISOString().slice(0, 7)
                                  );
                                }}
                                className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                              >
                                Clear Filters
                              </button>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Employee List */}
          <div className="glass-card p-4 rounded-xl">
            <h2 className="text-lg font-semibold mb-4 text-gray-800 dark:text-gray-200">
              Employee Salary Details
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                      Employee
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                      Role
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                      Base Salary
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                      Last Paid
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                      Last Payment
                    </th>

                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {employees && employees.length > 0 ? (
                    employees
                      .filter(
                        (emp) => !showDueOnly || isEmployeeDueForPayment(emp)
                      )
                      .map((employee) => {
                        const isDue = isEmployeeDueForPayment(employee);
                        const isDueSoon = isPaymentDueSoon(employee);
                        const nextPaymentText = getNextPaymentText(
                          employee,
                          autoPayDay
                        );

                        return (
                          <tr
                            key={employee.id}
                            className={`hover:bg-gray-50 dark:hover:bg-gray-900/50 transition-colors ${
                              isDue
                                ? "bg-yellow-50 dark:bg-yellow-900/10"
                                : isDueSoon
                                ? "bg-blue-50 dark:bg-blue-900/10"
                                : ""
                            }`}
                          >
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className="relative w-8 h-8 rounded-full overflow-hidden border border-gray-200 dark:border-gray-700">
                                  <Image
                                    src={
                                      employee.image ||
                                      getProfileImage(
                                        employee.name,
                                        employee.gender
                                      )
                                    }
                                    alt={employee.name}
                                    fill
                                    className="object-cover"
                                  />
                                </div>
                                <span className="text-gray-900 dark:text-gray-300">
                                  {employee.name}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-gray-700 dark:text-gray-300">
                              {employee.role}
                            </td>
                            <td className="px-6 py-4 text-gray-700 dark:text-gray-300">
                              ₹{employee.salary.toLocaleString()}
                            </td>
                            <td className="px-6 py-4 text-gray-700 dark:text-gray-300">
                              ₹{employee.paidSalary.toLocaleString()}
                            </td>
                            <td className="px-6 py-4 text-gray-700 dark:text-gray-300">
                              {employee.lastPaymentDate
                                ? new Date(
                                    employee.lastPaymentDate
                                  ).toLocaleDateString()
                                : "Not paid yet"}
                            </td>

                            <td className="px-6 py-4">
                              {isDue ? (
                                <span className="px-2 py-1 bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-200 rounded-full text-xs font-medium">
                                  Payment Due
                                </span>
                              ) : isDueSoon ? (
                                <span className="px-2 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-200 rounded-full text-xs font-medium">
                                  Due Soon
                                </span>
                              ) : (
                                <span className="px-2 py-1 bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200 rounded-full text-xs font-medium">
                                  Paid
                                </span>
                              )}
                            </td>
                            <td className="px-6 py-4">
                              <button
                                onClick={() => openPaymentModal(employee)}
                                className={`px-3 py-1 text-white rounded hover:bg-opacity-90 text-xs flex items-center gap-1 ${
                                  isDue
                                    ? "bg-yellow-500 hover:bg-yellow-600"
                                    : isDueSoon
                                    ? "bg-blue-500 hover:bg-blue-600"
                                    : "bg-green-500 hover:bg-green-600"
                                }`}
                              >
                                <span className="text-lg mx-1 ">₹</span>
                                {isDue || isDueSoon ? "Pay Now" : "Pay Salary"}
                              </button>
                            </td>
                          </tr>
                        );
                      })
                  ) : (
                    <tr>
                      <td colSpan={8} className="px-6 py-20 text-center">
                        <div className="flex flex-col items-center justify-center">
                          <Users
                            size={64}
                            className="text-gray-300 dark:text-gray-600 mb-4"
                          />
                          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                            No employees found
                          </h3>
                          <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-md">
                            {showDueOnly
                              ? "No employees are due for payment at this time. All salaries are up to date."
                              : "No employees are registered in the system. Add employees to start managing salaries."}
                          </p>
                          <div className="flex gap-3">
                            <button
                              onClick={() => router.push("/employees/add")}
                              className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                            >
                              <Plus size={18} />
                              Add Employee
                            </button>
                            {showDueOnly && (
                              <button
                                onClick={() => setShowDueOnly(false)}
                                className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                              >
                                Show All Employees
                              </button>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Salary Payment Modal */}
      {showPaymentModal && (
        <CreateSalary
          isOpen={showPaymentModal}
          onClose={() => {
            setShowPaymentModal(false);
            if (selectedEmployeeId) {
              router.push("/employees/salary");
            }
          }}
          employee={selectedEmployee}
          autoPayDay={autoPayDay}
          autoPayEnabled={autoPayEnabled}
          calculateNextPaymentDate={(employee) =>
            calculateNextPaymentDate(autoPayDay, employee)
          }
        />
      )}
    </div>
  );
};

export default SalaryManagementPage;
