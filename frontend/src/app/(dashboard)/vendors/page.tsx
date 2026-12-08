"use client";

import React from "react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Filter,
  Plus,
  CheckCircle,
  XCircle,
  Eye,
  Edit,
  Trash,
  ClipboardCheck,
  Settings,
  Loader,
} from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import {
  VendorFilter,
  type VendorFilters,
} from "@/components/ui/vendor/vendor-filter";
import { toast } from "@/utils/toast";
import { OrganizationStatus } from "@/types/orgazation";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import {
  fetchVendors,
  deleteVendor,
  setPage as setVendorPage,
} from "@/store/slices/vendorSlice";
import ActionMenu from "@/components/ui/ActionMenu"; // Import ActionMenu component

// Define vendor interface
interface Vendor {
  id: string;
  name: string;
  email: string;
  phone: string;
  gstNumber: string;
  joinDate: string;
  status: OrganizationStatus;
  address?: string;
}

export default function VendorsPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { vendors, loading, pagination, error, statusCounts } = useAppSelector(
    (state) => state.vendor
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<VendorFilters>({
    status: [],
    location: [],
    joinDateRange: { start: "", end: "" },
  });

  // Replace custom action menu state with deleteConfirmation state only
  const [deleteConfirmation, setDeleteConfirmation] = useState<string | null>(
    null
  );

  // Fetch vendors from Redux store
  useEffect(() => {
    const fetchData = () => {
      // Build query parameters
      const params: Record<string, any> = {
        page: pagination.page,
        limit: pagination.limit,
      };

      // Add search if present
      if (searchQuery) {
        params.search = searchQuery;
      }

      // Add status filter if present
      if (filters.status.length > 0) {
        params.status = filters.status.join(",");
      }

      // Add location filter if present
      if (filters.location.length > 0) {
        params.locations = filters.location.join(",");
      }

      // Add date range if present
      if (filters.joinDateRange.start) {
        params.startDate = filters.joinDateRange.start;
      }

      if (filters.joinDateRange.end) {
        params.endDate = filters.joinDateRange.end;
      }

      // Dispatch the Redux action to fetch vendors
      dispatch(fetchVendors(params));
    };

    fetchData();
  }, [dispatch, searchQuery, filters, pagination.page, pagination.limit]);

  // Apply filters
  const handleApplyFilters = (newFilters: VendorFilters) => {
    setFilters(newFilters);
    setShowFilters(false);
    // Reset to first page when filters change
    dispatch(setVendorPage(1));
  };

  // Handle page change
  const handlePageChange = (newPage: number) => {
    dispatch(setVendorPage(newPage));
  };

  // Handle delete confirmation
  const handleDeleteConfirm = (id: string) => {
    setDeleteConfirmation(id);
  };

  // Handle vendor deletion
  const handleDelete = async (id: string) => {
    try {
      await dispatch(deleteVendor(id)).unwrap();
      setDeleteConfirmation(null);
    } catch (error) {
      toast.error("Failed to delete vendor");
    }
  };

  // Get avatar based on vendor id for consistent display
  const getAvatarForVendor = (id: string) => {
    const defaultAvatars = ["/vendor1.jpg", "/vendor2.jpg"];
    // Use the vendor ID to deterministically select an avatar
    const index = id.charCodeAt(0) % defaultAvatars.length;
    return defaultAvatars[index];
  };

  // Helper to format status badges
  const getStatusBadgeStyle = (status: OrganizationStatus) => {
    switch (status) {
      case OrganizationStatus.APPROVED:
        return {
          bg: "bg-green-100 dark:bg-green-500/10",
          text: "text-green-600 dark:text-green-400",
          icon: <CheckCircle size={14} />,
        };
      case OrganizationStatus.PENDING:
        return {
          bg: "bg-yellow-100 dark:bg-yellow-500/10",
          text: "text-yellow-600 dark:text-yellow-400",
          icon: <ClipboardCheck size={14} />,
        };
      case OrganizationStatus.REJECTED:
        return {
          bg: "bg-red-100 dark:bg-red-500/10",
          text: "text-red-600 dark:text-red-400",
          icon: <XCircle size={14} />,
        };
      case OrganizationStatus.BLOCKED:
        return {
          bg: "bg-gray-100 dark:bg-gray-500/10",
          text: "text-gray-600 dark:text-gray-400",
          icon: <XCircle size={14} />,
        };
      default:
        return {
          bg: "bg-gray-100 dark:bg-gray-500/10",
          text: "text-gray-600 dark:text-gray-400",
          icon: null,
        };
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Header section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-0">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Vendor Management
        </h1>
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          <Link
            href="/vendors/applications"
            className="flex items-center gap-1.5 text-sm px-3 py-1.5 sm:px-4 sm:py-2 bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300 border border-amber-200 dark:border-amber-800/50 rounded-lg hover:bg-amber-200 dark:hover:bg-amber-800/40 transition-colors"
          >
            <ClipboardCheck size={18} />
            <span className="whitespace-nowrap">Review Applications</span>
            {statusCounts.pending > 0 && (
              <span className="ml-1 px-1.5 py-0.5 text-xs font-bold rounded-full bg-amber-600 text-white">
                {statusCounts.pending}
              </span>
            )}
          </Link>
          <Link
            href="/vendors/settings"
            className="flex items-center gap-1 text-sm px-3 py-1.5 sm:px-4 sm:py-2 bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
          >
            <Settings size={18} />
            <span className="whitespace-nowrap">Vendor Settings</span>
          </Link>
          <Link
            href="/vendors/add"
            className="flex items-center gap-1 text-sm px-3 py-1.5 sm:px-4 sm:py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            <Plus size={18} />
            <span className="whitespace-nowrap">Add Vendor</span>
          </Link>
        </div>
      </div>

      <div className="glass-card p-4 rounded-xl">
        {/* Status Summary & Quick Filter Tabs */}
        <div className="flex flex-wrap gap-2 mb-4 pb-4 border-b border-gray-200 dark:border-gray-800">
          {[
            {
              key: "all",
              label: "All Vendors",
              count: statusCounts.all,
              activeClass: "bg-blue-600 text-white border-blue-600",
            },
            {
              key: OrganizationStatus.PENDING,
              label: "Pending",
              count: statusCounts.pending,
              activeClass: "bg-amber-500 text-white border-amber-500",
            },
            {
              key: OrganizationStatus.APPROVED,
              label: "Approved",
              count: statusCounts.approved,
              activeClass: "bg-green-600 text-white border-green-600",
            },
            {
              key: OrganizationStatus.REJECTED,
              label: "Rejected",
              count: statusCounts.rejected,
              activeClass: "bg-red-600 text-white border-red-600",
            },
            {
              key: OrganizationStatus.BLOCKED,
              label: "Blocked",
              count: statusCounts.blocked,
              activeClass: "bg-gray-700 text-white border-gray-700",
            },
          ].map((tab) => {
            const isSelected =
              tab.key === "all"
                ? filters.status.length === 0
                : filters.status.length === 1 && filters.status[0] === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  handleApplyFilters({
                    ...filters,
                    status: tab.key === "all" ? [] : [tab.key as OrganizationStatus],
                  });
                }}
                className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium border transition-colors flex items-center gap-2 ${
                  isSelected
                    ? tab.activeClass
                    : "bg-gray-50 dark:bg-gray-800/70 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-xs font-bold ${
                    isSelected
                      ? "bg-white/20 text-white"
                      : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search and filters area */}
        <div className="flex gap-4 mb-6">
          <div className="flex-1 relative">
            <Search
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              size={20}
            />
            <input
              type="text"
              placeholder="Search vendors..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:border-blue-500"
            />
          </div>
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
                {filters.status.length +
                  filters.location.length +
                  (filters.joinDateRange.start || filters.joinDateRange.end
                    ? 1
                    : 0)}
              </span>
            )}
          </button>
        </div>

        {/* Filter modal */}
        {showFilters && (
          <div
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            onClick={() => setShowFilters(false)}
          >
            <div onClick={(e) => e.stopPropagation()}>
              <VendorFilter
                onApplyFilters={handleApplyFilters}
                onClose={() => setShowFilters(false)}
                initialFilters={filters}
              />
            </div>
          </div>
        )}

        {/* Delete confirmation modal */}
        {deleteConfirmation && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                Confirm Deletion
              </h3>
              <p className="text-gray-600 dark:text-gray-300 mb-6">
                Are you sure you want to delete this vendor? This action cannot
                be undone.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setDeleteConfirmation(null)}
                  className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDelete(deleteConfirmation)}
                  className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                >
                  Delete Vendor
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Loading state */}
        {loading && vendors.length === 0 ? (
          <div className="flex justify-center items-center py-20">
            <div className="flex flex-col items-center">
              <Loader className="animate-spin text-blue-500 mb-2" size={32} />
              <p className="text-gray-500 dark:text-gray-400">
                Loading vendors...
              </p>
            </div>
          </div>
        ) : error ? (
          <div className="py-12 text-center">
            <p className="text-red-500 mb-4">{error}</p>
            <button
              onClick={() => dispatch(fetchVendors({}))}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
            >
              Try Again
            </button>
          </div>
        ) : (
          // Vendors table
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-800">
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                    Vendor
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                    GST
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                    Join Date
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                    Status
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                {vendors.length > 0 ? (
                  vendors.map((vendor) => (
                    <motion.tr
                      key={vendor.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="hover:bg-gray-50 dark:hover:bg-gray-900/50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="relative w-8 h-8 rounded-full overflow-hidden flex-shrink-0">
                            <Image
                              src={getAvatarForVendor(vendor.id)}
                              alt={vendor.name}
                              fill
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="text-gray-900 dark:text-gray-300 truncate">
                              {vendor.name}
                            </div>
                            <div className="text-xs text-gray-500 truncate">
                              {vendor.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-700 dark:text-gray-300">
                        {vendor.gstNumber || "N/A"}
                      </td>
                      <td className="px-6 py-4 text-gray-700 dark:text-gray-300">
                        {new Date((vendor as any)?.updatedAt).toLocaleDateString(
                          "en-IN",
                          {
                            year: "numeric",
                            month: "2-digit",
                            day: "2-digit",
                          }
                        )}
                      </td>

                      <td className="px-6 py-4">
                        {vendor.status && (
                          <span
                            className={`px-3 py-1 rounded-full text-xs flex items-center gap-1 w-fit ${
                              getStatusBadgeStyle(vendor.status).bg
                            } ${getStatusBadgeStyle(vendor.status).text}`}
                          >
                            {getStatusBadgeStyle(vendor.status).icon}
                            {vendor.status.charAt(0).toUpperCase() +
                              vendor.status.slice(1)}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {vendor.status === OrganizationStatus.PENDING && (
                            <Link
                              href={`/vendors/applications/${vendor.id}`}
                              className="px-2.5 py-1 text-xs font-semibold rounded-md bg-amber-500 hover:bg-amber-600 text-white transition-colors whitespace-nowrap"
                            >
                              Review
                            </Link>
                          )}
                          <ActionMenu
                            align="end"
                            items={[
                              {
                                label: "View Details",
                                icon: <Eye size={16} className="text-blue-500" />,
                                onClick: () =>
                                  router.push(`/vendors/${vendor.id}`),
                              },
                              {
                                label: "Edit",
                                icon: (
                                  <Edit size={16} className="text-amber-500" />
                                ),
                                onClick: () =>
                                  router.push(`/vendors/edit/${vendor.id}`),
                              },
                              {
                                label: "Review Application",
                                icon: (
                                  <ClipboardCheck
                                    size={16}
                                    className="text-amber-500"
                                  />
                                ),
                                onClick: () =>
                                  router.push(
                                    `/vendors/applications/${vendor.id}`
                                  ),
                              },
                              {
                                label: "Delete",
                                icon: (
                                  <Trash size={16} className="text-red-500" />
                                ),
                                onClick: () => handleDeleteConfirm(vendor.id),
                                variant: "danger",
                              },
                            ]}
                          />
                        </div>
                      </td>
                    </motion.tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-8 text-center text-gray-500 dark:text-gray-400"
                    >
                      No vendors found matching your filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {!loading && vendors.length > 0 && pagination.totalPages > 1 && (
          <div className="flex justify-center mt-6">
            <div className="flex items-center space-x-2">
              <button
                onClick={() =>
                  handlePageChange(Math.max(1, pagination.page - 1))
                }
                disabled={pagination.page === 1}
                className={`px-3 py-1 rounded ${
                  pagination.page === 1
                    ? "bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-600 cursor-not-allowed"
                    : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
                }`}
              >
                Previous
              </button>

              {Array.from(
                { length: Math.min(5, pagination.totalPages) },
                (_, i) => {
                  // Calculate which page numbers to show
                  let pageNum;
                  if (pagination.totalPages <= 5) {
                    // Show all pages if 5 or fewer
                    pageNum = i + 1;
                  } else {
                    // Show pages around the current page
                    if (pagination.page <= 3) {
                      pageNum = i + 1;
                    } else if (pagination.page >= pagination.totalPages - 2) {
                      pageNum = pagination.totalPages - 4 + i;
                    } else {
                      pageNum = pagination.page - 2 + i;
                    }
                  }

                  return (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={`px-3 py-1 rounded ${
                        pagination.page === pageNum
                          ? "bg-blue-500 text-white"
                          : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                }
              )}

              <button
                onClick={() =>
                  handlePageChange(
                    Math.min(pagination.totalPages, pagination.page + 1)
                  )
                }
                disabled={pagination.page === pagination.totalPages}
                className={`px-3 py-1 rounded ${
                  pagination.page === pagination.totalPages
                    ? "bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-600 cursor-not-allowed"
                    : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
                }`}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-between items-center text-gray-600 dark:text-gray-400">
        <div>
          {!loading && (
            <>
              Showing {vendors.length} of {pagination.total} vendors
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
}
