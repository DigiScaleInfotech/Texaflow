"use client";

import React from "react";
import { useState, useEffect, useMemo } from "react";
import {
  Search,
  Filter,
  Plus,
  Loader,
  Eye,
  Edit,
  Trash,
  Users,
} from "lucide-react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import { fetchEmployees, deleteEmployee } from "@/store/slices/employeesSlice";
import Image from "next/image";
import Link from "next/link";
import {
  EmployeeFilter,
  type EmployeeFilters,
} from "@/components/ui/employee/employee-filter";
import ActionMenu from "@/components/ui/ActionMenu";

export default function EmployeesPage() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();

  // Get employees data from Redux store
  const { employees, loading, error, totalCount } = useSelector(
    (state: RootState) => state.employee
  );

  // Extract unique roles from employees
  const availableRoles = useMemo(() => {
    if (!employees || !employees.length) return [];

    // Get unique roles
    const uniqueRoles = Array.from(
      new Set(employees.map((emp) => emp.role).filter(Boolean))
    );

    // Sort alphabetically
    return uniqueRoles.sort();
  }, [employees]);

  // Extract unique states from employees
  const availableStates = useMemo(() => {
    if (!employees || !employees.length) return [];

    // Get unique states
    const uniqueStates = Array.from(
      new Set(employees.map((emp : any) => emp.state).filter(Boolean))
    );

    // Sort alphabetically
    return uniqueStates.sort();
  }, [employees]);

  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<EmployeeFilters>({
    roles: [],
    salaryRange: { min: "", max: "" },
    gender: [],
    states: [], // Add states array to the filter state
  });
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  // State for pagination
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Fetch employees when component mounts or when parameters change
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Prepare API parameters
        const params = {
          page: currentPage,
          limit: pageSize,
          search: searchQuery,
          role: filters.roles.length > 0 ? filters.roles[0] : undefined,
          gender: filters.gender.length > 0 ? filters.gender[0] : undefined,
          state: filters.states.length > 0 ? filters.states[0] : undefined, // Add state filter
          minSalary: filters.salaryRange.min
            ? Number(filters.salaryRange.min)
            : undefined,
          maxSalary: filters.salaryRange.max
            ? Number(filters.salaryRange.max)
            : undefined,
        };

        // Dispatch fetch action with actual API parameters
        await dispatch(fetchEmployees(params));
      } catch (err) {
        console.error("Error fetching employees:", err);
      }
    };

    fetchData();
  }, [dispatch, searchQuery, filters, currentPage, pageSize]);

  // Function to handle employee deletion
  const handleDeleteEmployee = async (id: string) => {
    if (confirm("Are you sure you want to delete this employee?")) {
      setIsDeleting(id);
      try {
        await dispatch(deleteEmployee(id)).unwrap();
        // Employee deleted successfully, we don't need to manually remove it from the list
        // as the redux store will be updated automatically via the reducer
      } catch (error) {
        console.error("Failed to delete employee:", error);
      } finally {
        setIsDeleting(null);
      }
    }
  };

  // Function to get profile image based on gender
  const getProfileImage = (name: string, gender: string) => {
    if (gender === "female") {
      // Randomly choose between woman1.jpg and woman2.jpg
      const randomIndex = Math.floor(Math.random() * 2) + 1;
      return `/woman${randomIndex}.jpg`;
    } else {
      // Randomly choose between boy1.jpg, boy2.jpg, and boy3.jpg
      const randomIndex = Math.floor(Math.random() * 3) + 1;
      return `/boy${randomIndex}.jpg`;
    }
  };

  const handleApplyFilters = (newFilters: EmployeeFilters) => {
    setFilters(newFilters);
    setShowFilters(false);
    setCurrentPage(1); // Reset to first page when filters change
  };

  // Add handler for filter change
  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Reset to first page when filters change
    setCurrentPage(1);
  };

  // Handle pagination
  const totalPages = Math.ceil(totalCount / pageSize);

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  // Enhanced error handling to show meaningful errors from backend
  const renderErrorMessage = () => {
    if (!error) return null;

    const errorMessage =
      typeof error === "string" ? error : "Failed to fetch employees data";

    return (
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 my-4 text-red-700 dark:text-red-400">
        <p className="flex items-center gap-2">
          <span className="font-medium">Error:</span> {errorMessage}
        </p>
        <button
          onClick={() => dispatch(fetchEmployees({}))}
          className="mt-2 text-sm underline hover:no-underline"
        >
          Try again
        </button>
      </div>
    );
  };

  const setPage = (page: number) => {
    setCurrentPage(page);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-wrap gap-2 justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Employee Management
        </h1>
        <Link
          href="/employees/add"
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2"
        >
          <Plus size={20} />
          Add Employee
        </Link>
      </div>
      {/* Search and filters */}

      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <Search
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
            size={20}
          />
          <input
            type="text"
            placeholder="Search employees..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex gap-2">
          {/* Role filter - Only show roles that exist in employees */}
          <select
            name="roles"
            value={filters.roles[0] || ""}
            onChange={(e) => {
              const value = e.target.value;
              setFilters((prev) => ({
                ...prev,
                roles: value ? [value] : [],
              }));
              setCurrentPage(1);
            }}
            className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:border-blue-500"
          >
            {/* Only render roles that are actually used by employees */}
            {availableRoles.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>

          <button
            onClick={() => setShowFilters(true)}
            className={`px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex items-center gap-2 ${
              Object.values(filters).some((val) =>
                Array.isArray(val)
                  ? val.length > 0
                  : typeof val === "object"
                  ? Object.values(val).some((v) => v !== "")
                  : val !== ""
              )
                ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800"
                : "bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-white"
            }`}
          >
            <Filter size={20} />
            Filter
            {Object.values(filters).some((val) =>
              Array.isArray(val)
                ? val.length > 0
                : typeof val === "object"
                ? Object.values(val).some((v) => v !== "")
                : val !== ""
            ) && (
              <span className="w-5 h-5 rounded-full bg-blue-500 text-white text-xs flex items-center justify-center">
                {filters.roles.length +
                  filters.gender.length +
                  (filters.salaryRange.min || filters.salaryRange.max ? 1 : 0)}
              </span>
            )}
          </button>
        </div>
      </div>
      <div className="glass-card p-4 rounded-xl">
        {/* Filter modal */}
        {showFilters && (
          <div
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            onClick={() => setShowFilters(false)}
          >
            <div onClick={(e) => e.stopPropagation()}>
              <EmployeeFilter
                onApplyFilters={handleApplyFilters}
                onClose={() => setShowFilters(false)}
                initialFilters={filters}
                availableRoles={availableRoles}
                availableStates={availableStates} // Pass available states to the filter
              />
            </div>
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <div className="flex justify-center items-center py-8">
            <div className="flex flex-col items-center">
              <Loader className="h-8 w-8 text-blue-500 animate-spin" />
              <p className="mt-2 text-gray-600 dark:text-gray-400">
                Loading employees...
              </p>
            </div>
          </div>
        )}

        {/* Error state with enhanced handling */}
        {error && !loading && renderErrorMessage()}

        {/* Employees table */}
        {!loading && !error && (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-800">
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                    Employee
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                    ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                    Mobile
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                    Role
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                    Salary
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                    Paid
                  </th>
                  {/* <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                    Total
                  </th> */}
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                {employees.length > 0 ? (
                  employees.map((employee) => (
                    <motion.tr
                      key={employee.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="hover:bg-gray-50 dark:hover:bg-gray-900/50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="relative w-8 h-8 rounded-full overflow-hidden border border-gray-200 dark:border-gray-700">
                            <Image
                              src={
                                employee?.image ||
                                getProfileImage(
                                  employee?.name,
                                  employee?.gender
                                )
                              }
                              alt={employee?.name}
                              fill
                              className="object-cover"
                            />
                          </div>
                          <span className="text-gray-900 dark:text-gray-300">
                            {employee?.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-700 dark:text-gray-300">
                        {employee?.employeeId
                          ? employee.employeeId
                          : employee?.id
                          ? employee.id
                          : "N/A"}
                      </td>
                      <td className="px-6 py-4 text-gray-700 dark:text-gray-300">
                        {employee.mobile}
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
                      {/* <td className="px-6 py-4 text-gray-700 dark:text-gray-300">
                        ₹{employee.totalSalary.toLocaleString()}
                      </td> */}
                      <td className="px-6 py-4">
                        {isDeleting === employee.id ? (
                          <div className="flex justify-center">
                            <Loader size={16} className="animate-spin" />
                          </div>
                        ) : (
                          <ActionMenu
                            items={[
                              {
                                label: "View",
                                icon: (
                                  <Eye size={16} className="text-blue-500" />
                                ),
                                onClick: () =>
                                  router.push(`/employees/${employee.id}`),
                              },
                              {
                                label: "Edit",
                                icon: (
                                  <Edit size={16} className="text-amber-500" />
                                ),
                                onClick: () =>
                                  router.push(`/employees/edit/${employee.id}`),
                              },
                              {
                                label: "Delete",
                                icon: (
                                  <Trash size={16} className="text-red-500" />
                                ),
                                onClick: () =>
                                  handleDeleteEmployee(employee.id),
                                variant: "danger",
                              },
                            ]}
                            align="end"
                          />
                        )}
                      </td>
                    </motion.tr>
                  ))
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
                          {searchQuery ||
                          Object.values(filters).some((val) =>
                            Array.isArray(val)
                              ? val.length > 0
                              : typeof val === "object"
                              ? Object.values(val).some((v) => v !== "")
                              : val !== ""
                          )
                            ? "No employees match your search criteria. Try adjusting your search terms or filters."
                            : "Get started by adding your first employee to manage your team."}
                        </p>
                        <div className="flex gap-3">
                          <Link
                            href="/employees/add"
                            className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                          >
                            <Plus size={18} />
                            Add Employee
                          </Link>
                          {(searchQuery ||
                            Object.values(filters).some((val) =>
                              Array.isArray(val)
                                ? val.length > 0
                                : typeof val === "object"
                                ? Object.values(val).some((v) => v !== "")
                                : val !== ""
                            )) && (
                            <button
                              onClick={() => {
                                setSearchQuery("");
                                setFilters({
                                  roles: [],
                                  salaryRange: { min: "", max: "" },
                                  gender: [],
                                  states: [], // Reset states filter
                                });
                                setCurrentPage(1);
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
        )}
      </div>

      {/* Pagination */}
      {!loading && !error && employees.length > 0 && (
        <div className="flex justify-between items-center text-gray-600 dark:text-gray-400 mt-4">
          <div>
            Showing {Math.min(pageSize * (currentPage - 1) + 1, totalCount)}-
            {Math.min(pageSize * currentPage, totalCount)} of {totalCount}{" "}
            employees
          </div>
          <div className="flex gap-2">
            <button
              className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={handlePreviousPage}
              disabled={currentPage === 1}
            >
              Previous
            </button>
            <button
              className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={handleNextPage}
              disabled={currentPage >= totalPages}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
}
