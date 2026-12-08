"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { toast } from "../../../../utils/toast";
import { adminAPI } from "../../../../utils/api";
import {
  ArrowLeft,
  Search,
  Filter,
  Calendar,
  Briefcase,
  User,
  CheckCircle,
  XCircle,
  Clock,
  RefreshCw,
  ChevronRight,
  ChevronLeft,
  Building,
  MapPin,
  Eye,
  ShieldAlert,
} from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectValue,
  SelectTrigger,
  SelectItem,
  SelectContent,
} from "@/components/ui/select";
import { OrganizationStatus } from "@/types/orgazation";
import { format } from "date-fns";

// Custom debounce function instead of importing from lodash
function debounce<F extends (...args: any[]) => any>(func: F, wait: number) {
  let timeout: ReturnType<typeof setTimeout> | null = null;

  return function (...args: Parameters<F>) {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

// Application interface
interface Application {
  id: string;
  organizationName: string;
  businessName?: string;
  contactPerson: string;
  email: string;
  phone: string;
  gstNumber: string;
  businessType: string;
  applicationDate: string;
  status: OrganizationStatus;
  address: any;
  notes: string;
  documents: {
    id: string;
    name: string;
    type: string;
    url: string;
    status: string;
  }[];
}

export default function VendorApplicationsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Get pagination parameters from URL
  const currentPage = parseInt(searchParams?.get("page") || "1");
  const currentLimit = parseInt(searchParams?.get("limit") || "10");
  const currentStatus = searchParams?.get("status") || "all";
  const currentSearch = searchParams?.get("search") || "";

  // State for applications data
  const [applications, setApplications] = useState<Application[]>([]);
  const [statusCounts, setStatusCounts] = useState({
    all: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    blocked: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Pagination state
  const [pagination, setPagination] = useState({
    page: currentPage,
    limit: currentLimit,
    total: 0,
    totalPages: 0,
  });

  // Filters state
  const [filters, setFilters] = useState({
    status: currentStatus,
    search: currentSearch,
  });

  // Search input state (separate from filters to handle debouncing)
  const [searchInput, setSearchInput] = useState(currentSearch);

  // Fetch applications with current pagination and filters
  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await adminAPI.getVendorApplications({
        page: pagination.page,
        limit: pagination.limit,
        status: filters.status,
        search: filters.search,
      });

      setApplications(response.applications || []);
      if (response.statusCounts) {
        setStatusCounts(response.statusCounts);
      }
      setPagination({
        page: response.page || 1,
        limit: response.limit || 10,
        total: response.total || 0,
        totalPages: response.totalPages || 0,
      });
    } catch (error: any) {
      console.error("Error fetching vendor applications:", error);
      setError(error.message || "Failed to load vendor applications");
      toast.error("Failed to load vendor applications");
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, filters.status, filters.search]);

  // Update URL when pagination or filters change
  const updateURL = useCallback(() => {
    const params = new URLSearchParams();

    if (pagination.page !== 1) params.set("page", pagination.page.toString());
    if (pagination.limit !== 10)
      params.set("limit", pagination.limit.toString());
    if (filters.status !== "all") params.set("status", filters.status);
    if (filters.search) params.set("search", filters.search);

    const newURL = `${window.location.pathname}${
      params.toString() ? `?${params.toString()}` : ""
    }`;
    router.push(newURL, { scroll: false });
  }, [
    pagination.page,
    pagination.limit,
    filters.status,
    filters.search,
    router,
  ]);

  // Load applications on mount and when dependencies change
  useEffect(() => {
    fetchApplications();
    updateURL();
  }, [fetchApplications, updateURL]);

  // Debounced search function
  const debouncedSearch = useCallback(
    debounce((value: string) => {
      setFilters((prev) => ({ ...prev, search: value }));
      setPagination((prev) => ({ ...prev, page: 1 })); // Reset to first page on search
    }, 500),
    []
  );

  // Handle search input change
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchInput(value);
    debouncedSearch(value);
  };

  // Handle status filter change
  const handleStatusChange = (value: string) => {
    setFilters((prev) => ({ ...prev, status: value }));
    setPagination((prev) => ({ ...prev, page: 1 })); // Reset to first page on filter change
  };

  // Handle page change
  const handlePageChange = (page: number) => {
    setPagination((prev) => ({ ...prev, page }));
  };

  // Handle limit change
  const handleLimitChange = (value: string) => {
    const limit = parseInt(value);
    setPagination((prev) => ({ ...prev, limit, page: 1 })); // Reset to first page when changing limit
  };

  // Get status badge style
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
          icon: <Clock size={14} />,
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
          icon: <ShieldAlert size={14} />,
        };
      default:
        return {
          bg: "bg-gray-100 dark:bg-gray-500/10",
          text: "text-gray-600 dark:text-gray-400",
          icon: null,
        };
    }
  };

  // Format date with time
  const formatDateTime = (dateString: string) => {
    try {
      return format(new Date(dateString), "yyyy-MM-dd");
    } catch (error) {
      return "Invalid date";
    }
  };

  // Render pagination controls
  const renderPagination = () => {
    const { page, totalPages } = pagination;

    if (totalPages <= 1) return null;

    return (
      <div className="flex items-center justify-between mt-4">
        <div className="text-sm text-gray-500 dark:text-gray-400">
          Showing page {page} of {totalPages} (total: {pagination.total})
        </div>

        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePageChange(page - 1)}
            disabled={page <= 1 || loading}
          >
            <ChevronLeft size={16} />
          </Button>

          {/* Show limited number of page buttons */}
          {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
            // Logic to show current page and pages around it
            let pageNumber;
            if (totalPages <= 5) {
              pageNumber = i + 1;
            } else if (page <= 3) {
              pageNumber = i + 1;
            } else if (page >= totalPages - 2) {
              pageNumber = totalPages - 4 + i;
            } else {
              pageNumber = page - 2 + i;
            }

            return (
              <Button
                key={i}
                variant={pageNumber === page ? "default" : "outline"}
                size="sm"
                onClick={() => handlePageChange(pageNumber)}
                disabled={loading}
              >
                {pageNumber}
              </Button>
            );
          })}

          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePageChange(page + 1)}
            disabled={page >= totalPages || loading}
          >
            <ChevronRight size={16} />
          </Button>
        </div>
      </div>
    );
  };

  // Get a random avatar for each application with better error handling
  const getVendorAvatar = (id: string) => {
    try {
      const index = parseInt(id.slice(-1), 16) % 2;
      return `/vendor${index + 1}.jpg`;
    } catch (error) {
      // Fallback to default image if any error occurs
      return "/vendor1.jpg";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Header with back button - improved mobile layout */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/vendors"
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 transition-colors"
          >
            <ArrowLeft size={18} />
          </Link>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
            Vendor Applications
          </h1>
        </div>

        <Button
          variant="outline"
          onClick={() => fetchApplications()}
          disabled={loading}
          className="self-end sm:self-auto"
        >
          <RefreshCw
            size={16}
            className={`mr-2 ${loading ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      </div>

      {/* Search and filter bar - improved responsiveness */}
      <div className="glass-card p-3 sm:p-4 rounded-xl">
        <div className="flex flex-col gap-3 mb-6">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              size={20}
            />
            <input
              type="text"
              placeholder="Search applications..."
              value={searchInput}
              onChange={handleSearchChange}
              className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex flex-wrap gap-3 items-center justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { key: "all", label: "All", count: statusCounts.all },
                {
                  key: OrganizationStatus.PENDING,
                  label: "Pending",
                  count: statusCounts.pending,
                },
                {
                  key: OrganizationStatus.APPROVED,
                  label: "Approved",
                  count: statusCounts.approved,
                },
                {
                  key: OrganizationStatus.REJECTED,
                  label: "Rejected",
                  count: statusCounts.rejected,
                },
                {
                  key: OrganizationStatus.BLOCKED,
                  label: "Blocked",
                  count: statusCounts.blocked,
                },
              ].map((tab) => {
                const active = filters.status === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => handleStatusChange(tab.key)}
                    className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium border transition-colors flex items-center gap-1.5 ${
                      active
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-gray-50 dark:bg-gray-800/70 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-xs font-bold ${
                        active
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

            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500 dark:text-gray-400">
                Show:
              </span>
              <Select
                value={pagination.limit.toString()}
                onValueChange={handleLimitChange}
              >
                <SelectTrigger className="w-[90px] sm:w-[100px]">
                  <SelectValue placeholder="10 items" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="6">6 items</SelectItem>
                  <SelectItem value="12">12 items</SelectItem>
                  <SelectItem value="24">24 items</SelectItem>
                  <SelectItem value="48">48 items</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Applications cards - improved grid responsiveness */}
        {loading ? (
          <div className="flex justify-center items-center py-24">
            <RefreshCw className="h-8 w-8 animate-spin text-blue-500" />
          </div>
        ) : error ? (
          <div className="flex justify-center items-center py-24 flex-col">
            <div className="text-red-500 mb-2">
              <XCircle size={40} />
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
              Failed to load applications
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-4">{error}</p>
            <Button onClick={() => fetchApplications()}>Try Again</Button>
          </div>
        ) : applications.length === 0 ? (
          <div className="flex justify-center items-center py-24 flex-col">
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
              No applications found
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              There are no vendor applications matching your criteria.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {applications.map((app) => {
              const { bg, text, icon } = getStatusBadgeStyle(app.status);
              return (
                <motion.div
                  key={app.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-3 sm:p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-2 sm:gap-3">
                      <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden border border-gray-200 dark:border-gray-700 flex-shrink-0">
                        <Image
                          src={getVendorAvatar(app.id)}
                          alt={app.organizationName}
                          fill
                          sizes="(max-width: 640px) 36px, 40px"
                          className="object-cover"
                          onError={(e) => {
                            // Fallback if image fails to load
                            const target = e.target as HTMLImageElement;
                            target.src = "/vendor1.jpg";
                          }}
                        />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-medium text-gray-900 dark:text-white text-sm sm:text-base truncate max-w-[150px] sm:max-w-[180px]">
                          {app.organizationName || app.businessName}
                        </h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                          {app.id.slice(0,6)}...
                        </p>
                      </div>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 sm:gap-1.5 sm:px-2.5 sm:py-1 rounded-full text-xs font-medium ${bg} ${text}`}
                    >
                      {icon}
                      <span className="capitalize">{app.status}</span>
                    </span>
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-start gap-2">
                      <Building
                        size={16}
                        className="text-gray-500 dark:text-gray-400 mt-0.5 flex-shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          GST Number
                        </p>
                        <p className="text-sm text-gray-900 dark:text-white truncate">
                          {app.gstNumber || "N/A"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <MapPin
                        size={16}
                        className="text-gray-500 dark:text-gray-400 mt-0.5 flex-shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Address
                        </p>
                        <p className="text-sm text-gray-900 dark:text-white truncate">
                          {app.address?.city && app.address?.state
                            ? `${app.address.city}, ${app.address.state}`
                            : "N/A"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Calendar
                        size={16}
                        className="text-gray-500 dark:text-gray-400 mt-0.5 flex-shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Submitted Date
                        </p>
                        <p className="text-sm text-gray-900 dark:text-white">
                          {formatDateTime(app.applicationDate)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-gray-200 dark:border-gray-700 pt-3 mt-3">
                    <Link
                      href={`/vendors/applications/${app.id}`}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-800/30 transition-colors"
                    >
                      <Eye size={16} />
                      {app.status === "pending"
                        ? "Review Application"
                        : "View Details"}
                    </Link>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Pagination - improved for mobile */}
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div className="text-sm text-gray-500 dark:text-gray-400 order-2 sm:order-1">
          Showing {applications.length} of {pagination.total} applications
        </div>

        <div className="order-1 sm:order-2">{renderPagination()}</div>
      </div>
    </motion.div>
  );
}
