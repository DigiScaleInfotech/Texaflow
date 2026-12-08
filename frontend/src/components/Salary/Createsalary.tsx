import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import { createSalaryPayment } from "@/store/slices/salarySlice";
import {
  fetchEmployees,
  setSelectedEmployee,
  Employee,
} from "@/store/slices/employeesSlice";
import { Calendar, DollarSign, Search, User } from "lucide-react";
import Image from "next/image";

interface CreateSalaryProps {
  isOpen: boolean;
  onClose: () => void;
  employee: Employee | null;
  autoPayDay: number;
  autoPayEnabled: boolean;
  calculateNextPaymentDate: (employee: Employee) => string;
}

const CreateSalary: React.FC<CreateSalaryProps> = ({
  isOpen,
  onClose,
  employee,
  autoPayDay,
  autoPayEnabled,
  calculateNextPaymentDate,
}) => {
  const dispatch = useDispatch<AppDispatch>();

  // Get employees state from Redux
  const { employees, loading: employeesLoading } = useSelector(
    (state: RootState) => state.employee
  );

  // State for payment fields
  const [paymentAmount, setPaymentAmount] = useState(0);
  const [paymentDate, setPaymentDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [paymentBonus, setPaymentBonus] = useState(0);
  const [paymentDeduction, setPaymentDeduction] = useState(0);
  const [paymentMessage, setPaymentMessage] = useState("");
  const [paymentError, setPaymentError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [showEmployeeDropdown, setShowEmployeeDropdown] = useState(false);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(
    null
  );
  const [selectedEmployeeObj, setSelectedEmployeeObj] =
    useState<Employee | null>(null);
  const [paymentSubmitting, setPaymentSubmitting] = useState(false);

  // Maximum number of digits allowed in amount fields
  const MAX_AMOUNT_DIGITS = 10;

  // Helper function to limit digits in amount fields
  const limitDigits = (
    value: string,
    maxDigits: number = MAX_AMOUNT_DIGITS
  ): number => {
    // Remove non-numeric characters
    const numericValue = value.replace(/[^0-9]/g, "");

    // Limit to maximum number of digits
    const limitedValue = numericValue.slice(0, maxDigits);

    // Return as number or 0 if empty
    return limitedValue ? Number(limitedValue) : 0;
  };

  // Reset form when modal is closed
  useEffect(() => {
    if (!isOpen) {
      // Reset form state when modal closes
      setSearchQuery("");
      setSelectedEmployeeObj(null);
      setSelectedEmployeeId(null);
      setPaymentAmount(0);
      setPaymentBonus(0);
      setPaymentDeduction(0);
      setPaymentMessage("");
      setPaymentError("");
      setShowEmployeeDropdown(false);
    }
  }, [isOpen]);

  // Only fetch employees when search query has enough characters
  useEffect(() => {
    if (searchQuery.length >= 2) {
      dispatch(fetchEmployees({ search: searchQuery }));
    }
  }, [dispatch, searchQuery]);

  // Initialize form with employee data only if provided explicitly
  useEffect(() => {
    if (isOpen && employee) {
      setSelectedEmployeeId(employee.id);
      setSelectedEmployeeObj(employee);
      setPaymentAmount(employee.salary);

      // Calculate and use next payment date based on auto pay settings
      if (autoPayEnabled) {
        const nextPayDate = calculateNextPaymentDate(employee);
        setPaymentDate(nextPayDate);

        // Set month name for the payment message based on next payment date
        const nextPayMonth = new Date(nextPayDate).toLocaleString("default", {
          month: "long",
          year: "numeric",
        });
        setPaymentMessage(`Salary for ${nextPayMonth}`);
      } else {
        // If auto pay disabled, default to today
        setPaymentDate(new Date().toISOString().split("T")[0]);
        setPaymentMessage(
          `Salary for ${new Date().toLocaleString("default", {
            month: "long",
            year: "numeric",
          })}`
        );
      }
    } else if (isOpen) {
      // Set only the date if no employee is selected
      setPaymentDate(new Date().toISOString().split("T")[0]);
      setPaymentMessage(
        `Salary for ${new Date().toLocaleString("default", {
          month: "long",
          year: "numeric",
        })}`
      );
    }
  }, [isOpen, employee, autoPayEnabled, calculateNextPaymentDate]);

  // Select employee from the dropdown
  const handleSelectEmployee = (emp: Employee) => {
    setSelectedEmployeeId(emp.id);
    setSelectedEmployeeObj(emp);
    setPaymentAmount(emp.salary);
    setSearchQuery(emp.name); // Update search field with selected name

    if (autoPayEnabled) {
      const nextPayDate = calculateNextPaymentDate(emp);
      setPaymentDate(nextPayDate);

      const nextPayMonth = new Date(nextPayDate).toLocaleString("default", {
        month: "long",
        year: "numeric",
      });
      setPaymentMessage(`Salary for ${nextPayMonth}`);
    }

    setShowEmployeeDropdown(false);
    dispatch(setSelectedEmployee(emp));
  };

  // Filter employees based on search query - only do this if we have a search query
  const filteredEmployees =
    searchQuery.length >= 2
      ? employees.filter(
          (emp) =>
            emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            emp.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (emp.mobile && emp.mobile.includes(searchQuery))
        )
      : [];

  // Improved function to check if employee already received salary this month
  const hasSalaryForCurrentMonth = (employee: Employee, payDate: string) => {
    // First, check if the employee has any salary payments
    if (!employee || !employee.salaryPayments) return false;

    const paymentMonth = new Date(payDate).getMonth();
    const paymentYear = new Date(payDate).getFullYear();

    // Check both paymentHistory (for frontend data) and salaryPayments (from API)
    const payments = employee.paymentHistory || employee.salaryPayments || [];

    return payments.some((payment: any) => {
      if (!payment.date) return false;

      // Parse the payment date properly
      const paymentDate = new Date(payment.date);

      // Compare year and month only
      return (
        paymentDate.getMonth() === paymentMonth &&
        paymentDate.getFullYear() === paymentYear
      );
    });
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

  // Improved processSalaryPayment function with better validation
  const processSalaryPayment = async () => {
    if (!selectedEmployeeObj) {
      setPaymentError("No employee selected");
      return;
    }

    // Validate payment date
    if (!paymentDate) {
      setPaymentError("Payment date is required");
      return;
    }

    // Get the current payment date month and year
    const currentPaymentDate = new Date(paymentDate);
    const month = currentPaymentDate.getMonth();
    const year = currentPaymentDate.getFullYear();

    // Check for existing payments in the same month with improved function
    const alreadyPaid = hasSalaryForCurrentMonth(
      selectedEmployeeObj,
      paymentDate
    );
    if (alreadyPaid) {
      setPaymentError(
        `${selectedEmployeeObj.name} has already been paid for ${new Date(
          year,
          month
        ).toLocaleString("default", { month: "long", year: "numeric" })}`
      );
      return;
    }

    // Convert values to numbers to ensure they're numeric
    const salaryAmount = Number(paymentAmount) || 0;
    const bonusAmount = Number(paymentBonus) || 0;
    const deductionAmount = Number(paymentDeduction) || 0;

    // Calculate final amount
    const finalAmount = salaryAmount + bonusAmount - deductionAmount;

    if (finalAmount < 0) {
      setPaymentError("Final payment amount cannot be negative");
      return;
    }

    setPaymentSubmitting(true);

    try {
      // Dispatch the create payment action with numeric values
      await dispatch(
        createSalaryPayment({
          employeeId: selectedEmployeeObj.id,
          date: paymentDate,
          amount: salaryAmount,
          bonus: bonusAmount,
          deduction: deductionAmount,
          message: paymentMessage,
        })
      ).unwrap();

      // Close the modal after successful processing
      onClose();
    } catch (error) {
      // Error is already handled in the thunk with toast
      setPaymentSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 text-gray-700 dark:text-gray-300"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-gray-800 rounded-xl p-5 w-full max-w-3xl shadow-xl overflow-auto max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4 border-b border-gray-200 dark:border-gray-700 pb-3">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Process Salary Payment
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            ✕
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            {/* Employee Selection Section */}
            <div className="relative mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Select Employee
              </label>
              <div className="relative">
                <User
                  size={18}
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (e.target.value.length >= 2) {
                      setShowEmployeeDropdown(true);
                    } else {
                      setShowEmployeeDropdown(false);
                    }
                    // Clear selected employee if search field is changed
                    if (
                      selectedEmployeeObj &&
                      e.target.value !== selectedEmployeeObj.name
                    ) {
                      setSelectedEmployeeObj(null);
                      setSelectedEmployeeId(null);
                    }
                  }}
                  onClick={() => {
                    if (searchQuery.length >= 2) {
                      setShowEmployeeDropdown(true);
                    }
                  }}
                  placeholder="Type employee name to search"
                  className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
                {showEmployeeDropdown && searchQuery.length >= 2 && (
                  <div className="absolute z-10 mt-1 w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                    {employeesLoading ? (
                      <div className="p-3 text-center text-gray-600 dark:text-gray-400">
                        Loading employees...
                      </div>
                    ) : filteredEmployees.length > 0 ? (
                      filteredEmployees.map((emp) => (
                        <div
                          key={emp.id}
                          className="flex items-center gap-3 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer"
                          onClick={() => handleSelectEmployee(emp)}
                        >
                          <div className="relative w-8 h-8 rounded-full overflow-hidden border border-gray-200 dark:border-gray-700">
                            <Image
                              src={getProfileImage(emp.name, emp.gender)}
                              alt={emp.name}
                              fill
                              className="object-cover"
                            />
                          </div>
                          <div>
                            <div className="font-medium text-gray-900 dark:text-gray-100">
                              {emp.name}
                            </div>
                            <div className="text-xs text-gray-600 dark:text-gray-400">
                              {emp.role} • ₹{emp.salary.toLocaleString()}
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-3 text-center text-gray-600 dark:text-gray-400">
                        No employees found
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {selectedEmployeeObj && (
              <div className="bg-gray-50 dark:bg-gray-800/60 p-3 rounded-lg mb-4">
                <p className="text-gray-700 dark:text-gray-300">
                  <span className="font-medium">Employee:</span>{" "}
                  <span className="font-semibold">
                    {selectedEmployeeObj.name}
                  </span>
                </p>
                <p className="text-gray-700 dark:text-gray-300">
                  <span className="font-medium">Standard Salary:</span>{" "}
                  <span className="font-semibold">
                    ₹{selectedEmployeeObj.salary.toLocaleString()}
                  </span>
                </p>
              </div>
            )}

            {paymentError && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded mb-4 text-sm">
                {paymentError}
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Payment Date
                </label>
                <div className="relative">
                  <Calendar
                    size={16}
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  />
                  <input
                    type="date"
                    value={paymentDate}
                    onChange={(e) => {
                      setPaymentDate(e.target.value);
                      // Update the payment message when date changes
                      const selectedDate = new Date(e.target.value);
                      const monthYear = selectedDate.toLocaleString("default", {
                        month: "long",
                        year: "numeric",
                      });
                      setPaymentMessage(`Salary for ${monthYear}`);
                    }}
                    className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg"
                  />
                </div>
                {autoPayEnabled && selectedEmployeeObj && (
                  <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                    Auto-selected next payment date based on your pay day
                    settings
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Salary Amount (₹)
                </label>
                <input
                  type="number"
                  value={paymentAmount === 0 ? "" : paymentAmount}
                  onChange={(e) => {
                    // Limit to max digits
                    const limitedValue = limitDigits(e.target.value);
                    setPaymentAmount(limitedValue);
                  }}
                  max={Number("9".repeat(MAX_AMOUNT_DIGITS))}
                  className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg"
                  placeholder="Enter salary amount"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Maximum {MAX_AMOUNT_DIGITS} digits allowed
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Bonus (₹)
                  </label>
                  <input
                    type="number"
                    value={paymentBonus === 0 ? "" : paymentBonus}
                    onChange={(e) => {
                      // Limit to max digits
                      const limitedValue = limitDigits(e.target.value);
                      setPaymentBonus(limitedValue);
                    }}
                    max={Number("9".repeat(MAX_AMOUNT_DIGITS))}
                    className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Deduction (₹)
                  </label>
                  <input
                    type="number"
                    value={paymentDeduction === 0 ? "" : paymentDeduction}
                    onChange={(e) => {
                      // Limit to max digits
                      const limitedValue = limitDigits(e.target.value);
                      setPaymentDeduction(limitedValue);
                    }}
                    max={Number("9".repeat(MAX_AMOUNT_DIGITS))}
                    className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg"
                  />
                </div>
              </div>
            </div>
          </div>

          <div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Message/Note
              </label>
              <textarea
                value={paymentMessage}
                onChange={(e) => setPaymentMessage(e.target.value)}
                className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg"
                rows={3}
                placeholder="e.g., Salary for June 2023"
              />
            </div>

            <div className="mt-4 bg-gray-50 dark:bg-gray-800/60 rounded-lg p-3">
              <h3 className="font-medium mb-2 text-gray-800 dark:text-gray-200">
                Payment Summary
              </h3>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="flex justify-between mb-1">
                  <span className="text-gray-600 dark:text-gray-400">
                    Base Salary:
                  </span>
                  <span className="font-medium">
                    ₹{paymentAmount.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between mb-1">
                  <span className="text-gray-600 dark:text-gray-400">
                    Bonus:
                  </span>
                  <span className="font-medium text-green-600">
                    +₹{paymentBonus.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between mb-1">
                  <span className="text-gray-600 dark:text-gray-400">
                    Deduction:
                  </span>
                  <span className="font-medium text-red-600">
                    -₹{paymentDeduction.toLocaleString()}
                  </span>
                </div>
                <div className="col-span-2 mt-2 pt-2 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex justify-between font-bold">
                    <span className="text-gray-900 dark:text-white">
                      Total Payment:
                    </span>
                    <span className="text-lg">
                      ₹
                      {(
                        paymentAmount +
                        paymentBonus -
                        paymentDeduction
                      ).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 flex gap-3 justify-end">
              <button
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={processSalaryPayment}
                disabled={!selectedEmployeeObj || paymentSubmitting}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {paymentSubmitting ? (
                  <div className="flex items-center gap-2">
                    <svg
                      className="animate-spin h-4 w-4 text-white"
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
                    Processing...
                  </div>
                ) : (
                  "Process Payment"
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateSalary;
