"use client";

import { useState, useEffect } from "react";
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Briefcase,
  DollarSign,
  Edit,
  Trash2,
  FileText,
  ChevronDown,
  CheckCircle,
  XCircle,
  Clock,
  Loader,
} from "lucide-react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import { fetchEmployeeById } from "@/store/slices/employeesSlice";
import Image from "next/image";

// Component for employee status badge
const EmployeeStatusBadge = ({ status }: { status: string }) => {
  const getStatusDetails = (status: string) => {
    switch (status) {
      case "active":
        return {
          bgColor: "bg-green-100 dark:bg-green-500/10",
          textColor: "text-green-600 dark:text-green-400",
          icon: <CheckCircle size={14} />,
        };
      case "on-leave":
        return {
          bgColor: "bg-yellow-100 dark:bg-yellow-500/10",
          textColor: "text-yellow-600 dark:text-yellow-400",
          icon: <Clock size={14} />,
        };
      case "inactive":
        return {
          bgColor: "bg-red-100 dark:bg-red-500/10",
          textColor: "text-red-600 dark:text-red-400",
          icon: <XCircle size={14} />,
        };
      default:
        return {
          bgColor: "bg-gray-100 dark:bg-gray-700/50",
          textColor: "text-gray-600 dark:text-gray-400",
          icon: null,
        };
    }
  };

  const { bgColor, textColor, icon } = getStatusDetails(status);

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${bgColor} ${textColor}`}
    >
      {icon}
      <span className="capitalize">{status}</span>
    </span>
  );
};

export default function EmployeeDetailsPage({
  params,
}: {
  params: { id: string };
}) {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const [activeActionMenu, setActiveActionMenu] = useState(false);
  const [showFullAttendance, setShowFullAttendance] = useState(false);
  const [showFullSalaryHistory, setShowFullSalaryHistory] = useState(false);

  // Get employee data from Redux
  const {
    selectedEmployee: employee,
    loading,
    error,
  } = useSelector((state: RootState) => state.employee) as any;

  // Fetch employee data when component mounts
  useEffect(() => {
    dispatch(fetchEmployeeById(params.id));
  }, [dispatch, params.id]);

  // Enhanced error handling with retry functionality
  const renderError = () => {
    return (
      <div className="glass-card p-4 rounded-xl bg-red-50 dark:bg-red-900/20">
        <p className="text-center text-red-600 dark:text-red-400">{error}</p>
        <div className="mt-4 flex justify-center gap-4">
          <button
            onClick={() => dispatch(fetchEmployeeById(params.id))}
            className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-colors"
          >
            Retry
          </button>
          <Link
            href="/employees"
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium transition-colors"
          >
            Back to Employees
          </Link>
        </div>
      </div>
    );
  };

  // Function to get profile image based on gender
  const getProfileImage = (gender?: string) => {
    if (gender === "female") {
      const randomIndex = Math.floor(Math.random() * 2) + 1;
      return `/woman${randomIndex}.jpg`;
    } else {
      const randomIndex = Math.floor(Math.random() * 3) + 1;
      return `/boy${randomIndex}.jpg`;
    }
  };

  // Add click outside handler to close the menu
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (activeActionMenu && !target.closest(".action-menu-container")) {
        setActiveActionMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [activeActionMenu]);

  // Show loading state
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="flex flex-col items-center">
          <Loader className="h-8 w-8 text-blue-500 animate-spin" />
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Loading employee data...
          </p>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return renderError();
  }

  if (!employee) {
    return (
      <div className="glass-card p-4 rounded-xl">
        <p className="text-center text-gray-600 dark:text-gray-400">
          Employee not found.
        </p>
        <div className="mt-4 flex justify-center">
          <Link
            href="/employees"
            className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-colors"
          >
            Back to Employees
          </Link>
        </div>
      </div>
    );
  }

  // Helper function to format date
  const formatDate = (dateString: string | Date | undefined) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Header with back button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/employees"
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 transition-colors"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              {employee.name}
            </h1>
            <p className="text-sm text-gray-500">
              ID: {employee.employeeId ?? employee.id} • Joined:{" "}
              {formatDate(employee.joiningDate)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative group action-menu-container">
            <button
              onClick={() => setActiveActionMenu(!activeActionMenu)}
              className="flex items-center gap-2 px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              <ChevronDown size={16} />
              Actions
            </button>
            {activeActionMenu && (
              <div className="absolute right-0 z-10 mt-2 w-48 origin-top-right rounded-md bg-white dark:bg-gray-800 shadow-lg border border-gray-200 dark:border-gray-700">
                <div className="py-1" role="menu" aria-orientation="vertical">
                  <Link
                    href={`/employees/salary?employee=${employee.id}`}
                    className="flex w-full items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <DollarSign size={14} className="mr-3" />
                    Pay Salary
                  </Link>
                  <Link
                    href={`/employees/edit/${employee.id}`}
                    className="flex w-full items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <Edit size={14} className="mr-3" />
                    Edit Employee
                  </Link>
                  <button className="flex w-full items-center px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700">
                    <Trash2 size={14} className="mr-3" />
                    Remove Employee
                  </button>
                </div>
              </div>
            )}
          </div>
          <button
            onClick={() => router.push(`mailto:${employee.email}`)}
            className="flex items-center gap-2 px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <Mail size={16} />
            Contact
          </button>
          <Link
            href={`/employees/salary?employee=${employee.id}`}
            className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-colors"
          >
            <DollarSign size={16} />
            Pay Salary
          </Link>
        </div>
      </div>

      {/* Employee Info Card */}
      <div className="glass-card rounded-xl p-6 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Side - Basic Info */}
          <div className="lg:col-span-1">
            <div className="flex flex-col items-center sm:items-start gap-4">
              <div className="w-24 h-24 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="relative h-full w-full">
                  <Image
                    src={employee.image || getProfileImage(employee.gender)}
                    alt={employee.name}
                    fill
                    className="object-cover"
                  />
                </div>
              </div>

              <div className="space-y-4 w-full">
                <div className="flex justify-between">
                  <div>
                    <div className="text-sm font-medium text-gray-500 mb-1">
                      Status
                    </div>
                    <EmployeeStatusBadge status="active" />
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-gray-500 mb-1">
                      Attendance
                    </div>
                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                      {employee.performanceRating
                        ? `${employee.performanceRating * 20}%`
                        : "N/A"}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t dark:border-gray-700 grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs text-gray-500 mb-1">Department</div>
                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                      {employee.department || "N/A"}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 mb-1">Role</div>
                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                      {employee.role}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Middle - Contact Info */}
          <div className="lg:col-span-1">
            <div className="space-y-4">
              <div>
                <div className="text-sm font-medium text-gray-500 mb-2">
                  Contact Information
                </div>
                <div className="space-y-3">
                  {employee.email && (
                    <div className="flex items-center gap-3">
                      <Mail size={16} className="text-gray-500" />
                      <a
                        href={`mailto:${employee.email}`}
                        className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        {employee.email}
                      </a>
                    </div>
                  )}
                  {employee.mobile && (
                    <div className="flex items-center gap-3">
                      <Phone size={16} className="text-gray-500" />
                      <a
                        href={`tel:${employee.mobile}`}
                        className="text-sm text-gray-700 dark:text-gray-300"
                      >
                        {employee.mobile}
                      </a>
                    </div>
                  )}
                  {employee.emergencyContact && (
                    <div className="flex items-center gap-3">
                      <Phone size={16} className="text-gray-500" />
                      <a
                        href={`tel:${employee.emergencyContact}`}
                        className="text-sm text-gray-700 dark:text-gray-300"
                      >
                        {employee.emergencyContact} (Emergency)
                      </a>
                    </div>
                  )}
                  {employee.address && (
                    <div className="flex items-start gap-3">
                      <MapPin size={16} className="text-gray-500 mt-0.5" />
                      <address className="not-italic text-sm text-gray-700 dark:text-gray-300">
                        {employee.address}
                      </address>
                    </div>
                  )}
                </div>
              </div>

              {/* <div className="pt-4 border-t dark:border-gray-700">
                <div className="text-sm font-medium text-gray-500 mb-2">
                  Personal Information
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs text-gray-500 mb-1">Birthday</div>
                    <div className="text-sm text-gray-700 dark:text-gray-300">
                      {employee.birthDate
                        ? formatDate(employee.birthDate)
                        : "N/A"}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 mb-1">Education</div>
                    <div className="text-sm text-gray-700 dark:text-gray-300">
                      {employee.education || "N/A"}
                    </div>
                  </div>
                </div>
              </div> */}
            </div>
          </div>

          {/* Right Side - Financial & Skills */}
          <div className="lg:col-span-1">
            <div className="space-y-4">
              <div>
                <div className="text-sm font-medium text-gray-500 mb-2">
                  Salary Information
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs text-gray-500 mb-1">
                      Monthly Salary
                    </div>
                    <div className="text-sm text-gray-700 dark:text-gray-300">
                      ₹{employee?.salary?.toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 mb-1">
                      Performance
                    </div>
                    <div className="text-sm text-gray-700 dark:text-gray-300">
                      {employee.performanceRating
                        ? `${employee.performanceRating}/5`
                        : "N/A"}
                    </div>
                  </div>
                </div>
              </div>

              {employee.skills && employee.skills.length > 0 && (
                <div className="pt-4 border-t dark:border-gray-700">
                  <div className="text-sm font-medium text-gray-500 mb-2">
                    Skills
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {employee.skills.map((skill : string, index : number) => (
                      <span
                        key={index}
                        className="px-2.5 py-1 rounded-full text-xs bg-blue-100 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Salary History */}
      <div className="glass-card rounded-xl p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">
            Salary History
          </h2>
          <button
            className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
            onClick={() => setShowFullSalaryHistory(!showFullSalaryHistory)}
          >
            {showFullSalaryHistory ? "Show Less" : "View All Transactions"}
          </button>
        </div>
        <div className="overflow-x-auto -mx-6">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  Message
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  Base
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  Bonus
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  Deduction
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {employee.salaryHistory && employee.salaryHistory.length > 0 ? (
                (showFullSalaryHistory
                  ? employee.salaryHistory
                  : employee.salaryHistory.slice(0, 5)
                ).map((payment : {
                  id: string | number;
                  date: string | Date;
                  amount: number;
                  bonus?: number;
                  deduction?: number;
                  message?: string;
                }, index : number) => {
                  const total =
                    payment.amount +
                    (payment.bonus || 0) -
                    (payment.deduction || 0);

                  return (
                    <tr
                      key={payment.id || index}
                      className="border-b border-gray-200 dark:border-gray-700"
                    >
                      <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300">
                        {formatDate(payment.date)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300">
                        {payment.message || "Salary payment"}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300">
                        ₹{payment.amount.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-sm text-green-600 dark:text-green-400">
                        {payment.bonus
                          ? `+₹${payment.bonus.toLocaleString()}`
                          : "—"}
                      </td>
                      <td className="px-6 py-4 text-sm text-red-600 dark:text-red-400">
                        {payment.deduction
                          ? `-₹${payment.deduction.toLocaleString()}`
                          : "—"}
                      </td>
                      <td className="px-6 py-4 text-sm text-right font-medium text-gray-900 dark:text-white">
                        ₹{total.toLocaleString()}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-8 text-center text-gray-500 dark:text-gray-400"
                  >
                    No salary history available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Attendance History */}
      {employee.attendanceHistory && employee.attendanceHistory.length > 0 && (
        <div className="glass-card rounded-xl p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">
              Attendance History
            </h2>
            <button
              className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
              onClick={() => setShowFullAttendance(!showFullAttendance)}
            >
              {showFullAttendance ? "Show Less" : "View Full History"}
            </button>
          </div>
          <div className="overflow-x-auto -mx-6">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {(showFullAttendance
                  ? employee?.attendanceHistory
                  : employee.attendanceHistory.slice(0, 5)
                ).map((record : {
                  date: string | Date;
                  status: string;
                }, index : number) => (
                  <tr
                    key={index}
                    className="border-b border-gray-200 dark:border-gray-700"
                  >
                    <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300">
                      {formatDate(record.date)}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs ${
                          record.status === "present"
                            ? "bg-green-100 dark:bg-green-500/10 text-green-600 dark:text-green-400"
                            : record.status === "late"
                            ? "bg-yellow-100 dark:bg-yellow-500/10 text-yellow-600 dark:text-yellow-400"
                            : record.status === "leave"
                            ? "bg-blue-100 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400"
                            : "bg-red-100 dark:bg-red-500/10 text-red-600 dark:text-red-400"
                        }`}
                      >
                        {record.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </motion.div>
  );
}
