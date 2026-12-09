"use client";

import { useState, useEffect, useRef } from "react";
import {
  Search,
  Plus,
  Filter,
  MoreVertical,
  Eye,
  Edit,
  Trash,
  Loader,
  Package,
  Calendar,
} from "lucide-react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  CustomerFilter,
  type CustomerFilters,
} from "@/components/ui/customer/customer-filter";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import {
  fetchCustomers,
  deleteCustomer,
  setPage,
  forceDeleteCustomer, // <-- import forceDeleteCustomer
} from "@/store/slices/customerSlice";
import { toast } from "@/utils/toast";
import QuickViewModal from "@/components/ui/common/QuickViewModal";
import apiService from "@/utils/api";

export default function CustomersPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { customers, loading, pagination } = useAppSelector(
    (state) => state.customer
  );
  const organization = useAppSelector((state) => state.user.user?.organization);

  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<CustomerFilters>({
    gender: [],
    state: [],
    joinDateRange: { start: "", end: "" },
  });

  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [loadingRecent, setLoadingRecent] = useState(false);
  const [orderStats, setOrderStats] = useState({
    totalOrders: 0,
    totalSpent: 0,
    totalItems: 0,
    averageOrderValue: 0,
  });

  const [activeActionMenu, setActiveActionMenu] = useState<string | null>(null);
  const [menuPosition, setMenuPosition] = useState<"left" | "right">("right");
  const [menuVerticalPosition, setMenuVerticalPosition] = useState<
    "top" | "bottom"
  >("top");
  const [deleteConfirmation, setDeleteConfirmation] = useState<string | null>(
    null
  );

  const [activeMenuButton, setActiveMenuButton] = useState<HTMLElement | null>(
    null
  );

  // New state for force delete dialogs
  const [forceDeleteWarning, setForceDeleteWarning] = useState<string | null>(
    null
  );
  const [forceDeleteConfirm, setForceDeleteConfirm] = useState<string | null>(
    null
  );

  const isFirstSearchRender = useRef(true);

  useEffect(() => {
    fetchData();
  }, [pagination.page, filters]);

  useEffect(() => {
    if (isFirstSearchRender.current) {
      isFirstSearchRender.current = false;
      return;
    }
    const timer = setTimeout(() => {
      fetchData();
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const fetchData = () => {
    const params: any = {
      page: pagination.page,
      limit: pagination.limit,
      search: searchQuery,
    };

    if (filters.gender.length > 0) {
      params.gender = filters.gender.join(",");
    }

    if (filters.state.length > 0) {
      params.state = filters.state.join(",");
    }

    if (filters.joinDateRange.start) {
      params.startDate = filters.joinDateRange.start;
    }

    if (filters.joinDateRange.end) {
      params.endDate = filters.joinDateRange.end;
    }

    dispatch(fetchCustomers(params));
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (activeActionMenu && !target.closest(".action-menu-container")) {
        setActiveActionMenu(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [activeActionMenu]);

  const toggleActionMenu = (customerId: string, e: React.MouseEvent) => {
    e.stopPropagation();

    const button = e.currentTarget as HTMLElement;

    if (activeActionMenu === customerId) {
      setActiveActionMenu(null);
      setActiveMenuButton(null);
      return;
    }

    setActiveMenuButton(button);

    const buttonRect = button.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    const isNearRightEdge = viewportWidth - buttonRect.right < 200;
    const isNearBottomEdge = viewportHeight - buttonRect.bottom < 200;

    setMenuPosition(isNearRightEdge ? "left" : "right");
    setMenuVerticalPosition(isNearBottomEdge ? "bottom" : "top");

    setActiveActionMenu(customerId);
  };

  const handleApplyFilters = (newFilters: CustomerFilters) => {
    setFilters(newFilters);
    dispatch(setPage(1));
    setShowFilters(false);
  };

  const handlePageChange = (newPage: number) => {
    dispatch(setPage(newPage));
  };

  const handleDeleteConfirm = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeleteConfirmation(id);
  };

  let result: any;

  const handleDelete = async (id: string) => {
    result = await dispatch(deleteCustomer(id))
      .unwrap()
      .then((response: any) => {
        console.log("Delete response:", response);
        return response;
      })
      .catch((error: any) => {
        console.error("Delete error:", error);
        if (
          error ===
            "Cannot delete customer: There are existing orders linked to this customer." ||
          error?.status === 409
        ) {
          setDeleteConfirmation(null);
          setForceDeleteWarning(id);
        } else {
          toast.error("Failed to delete customer");
        }
        throw error; // Re-throw to handle in finally block
      });
    // try {
    setDeleteConfirmation(null);
    toast.success("Customer deleted successfully");
    console.log("Delete result:", result);
    // } catch (error: any) {
    // If error is 409, show force delete warning

    console.error(
      "Delete error:",
      "There are existing orders linked to this customer",
      result
    );
    // if (error?.response?.status === 409 || error?.status === 409) {
    //   setDeleteConfirmation(null);
    //   setForceDeleteWarning(id);
    // } else {
    //   toast.error("Failed to delete customer");
    // }
    // }
  };

  // Handle force delete confirmation
  const handleForceDelete = async (id: string) => {
    try {
      await dispatch(forceDeleteCustomer(id)).unwrap();
      setForceDeleteConfirm(null);
      setForceDeleteWarning(null);
      toast.success("Customer and all related orders deleted successfully");
    } catch (error) {
      toast.error("Failed to force delete customer");
    }
  };

  const getProfileImage = (gender?: string) => {
    if (gender === "female") {
      const randomIndex = 1;
      return `/woman${randomIndex}.jpg`;
    } else {
      const randomIndex = 1;
      return `/boy${randomIndex}.jpg`;
    }
  };

  const handleRowClick = (customer: any, e: React.MouseEvent) => {
    openQuickView(customer, e);
  };

  const openQuickView = async (customer: any, e: React.MouseEvent) => {
    if (e) e.stopPropagation(); // Prevent row click event
    setSelectedCustomer(customer);
    setQuickViewOpen(true);

    try {
      setLoadingRecent(true);
      console.log(`Fetching recent activity for customer ${customer.id}`);

      // Fetch recent orders for this customer - fix API path to include /api prefix
      const response = await apiService.get(
        `/customers/${customer.id}/recent-activity`
      );
      console.log("Recent activity response:", response.data);

      if (response.data && response.data.recentOrders) {
        setRecentOrders(response.data.recentOrders);
        // Store order stats as well
        setOrderStats(
          response.data.orderStats || {
            totalOrders: 0,
            totalSpent: 0,
            totalItems: 0,
            averageOrderValue: 0,
          }
        );
      } else {
        console.warn("No recent orders found in response");
        setRecentOrders([]);
        setOrderStats({
          totalOrders: 0,
          totalSpent: 0,
          totalItems: 0,
          averageOrderValue: 0,
        });
      }
    } catch (error) {
      console.error("Failed to fetch recent activity:", error);
      setRecentOrders([]);
      setOrderStats({
        totalOrders: 0,
        totalSpent: 0,
        totalItems: 0,
        averageOrderValue: 0,
      });
    } finally {
      setLoadingRecent(false);
    }
  };

  // Compute unique states and genders from loaded customers
  const availableStates = Array.from(
    new Set(customers.map((c: any) => c.state).filter(Boolean))
  );
  const availableGenders = Array.from(
    new Set(customers.map((c: any) => c.gender).filter(Boolean))
  );

  console.log(customers, "customers");

  // Add this utility function at the top or inside the component
  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Order ID copied!");
    } catch {
      toast.error("Failed to copy Order ID");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div className="flex flex-wrap gap-2 justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Customer Management
        </h1>
        <Link
          href="/customers/add"
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2"
        >
          <Plus size={20} />
          Add Customer
        </Link>
      </div>
      <div className="flex gap-4 mb-6">
        <div className="flex-1 relative">
          <Search
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
            size={20}
          />
          <input
            type="text"
            placeholder="Search customers..."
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
              : "bg-gray-50 dark:bg-gray-800/50 text-gray-700 dark:text-white"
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
              {filters.gender.length +
                filters.state.length +
                (filters.joinDateRange.start || filters.joinDateRange.end
                  ? 1
                  : 0)}
            </span>
          )}
        </button>
      </div>

      <div className="glass-card p-4 rounded-xl">
        {showFilters && (
          <div
            className=" bg-black/50  fixed inset-0  flex items-center justify-center z-50"
            onClick={() => setShowFilters(false)}
          >
            <div onClick={(e) => e.stopPropagation()}>
              <CustomerFilter
                onApplyFilters={handleApplyFilters}
                onClose={() => setShowFilters(false)}
                initialFilters={filters}
                stateOptions={availableStates}
                genderOptions={availableGenders}
              />
            </div>
          </div>
        )}

        {deleteConfirmation && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                Confirm Deletion
              </h3>
              <p className="text-gray-600 dark:text-gray-300 mb-6">
                Are you sure you want to delete this customer? This action
                cannot be undone.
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
                  Delete Customer
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Force Delete Warning Dialog */}
        {forceDeleteWarning && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                Customer Has Orders
              </h3>
              <p className="text-gray-600 dark:text-gray-300 mb-6">
                This customer has existing orders. If you delete this customer,
                all related orders will also be deleted. Are you sure you want
                to continue?
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setForceDeleteWarning(null)}
                  className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    setForceDeleteConfirm(forceDeleteWarning);
                    setForceDeleteWarning(null);
                  }}
                  className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                >
                  Force Delete
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Force Delete Confirmation Dialog */}
        {forceDeleteConfirm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                Confirm Force Deletion
              </h3>
              <p className="text-gray-600 dark:text-gray-300 mb-6">
                Are you absolutely sure? This will permanently delete the
                customer and all their orders. This action cannot be undone.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setForceDeleteConfirm(null)}
                  className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleForceDelete(forceDeleteConfirm)}
                  className="px-4 py-2 bg-red-700 text-white rounded-lg hover:bg-red-800"
                >
                  Yes, Delete All
                </button>
              </div>
            </div>
          </div>
        )}

        {loading && customers.length === 0 ? (
          <div className="flex justify-center items-center py-20">
            <Loader className="animate-spin text-blue-500 mr-2" size={24} />
            <span className="text-gray-600 dark:text-gray-300">
              Loading customers...
            </span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full relative">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-800">
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    Account Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    Phone
                  </th>

                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    GST
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    State
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                {customers.length > 0 ? (
                  customers.map((customer: any) => (
                    <motion.tr
                      key={customer.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      onClick={(e) => handleRowClick(customer, e)}
                      className="hover:bg-gray-50 dark:hover:bg-gray-900/50 transition-colors cursor-pointer"
                    >

                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-blue-600 dark:text-blue-400 font-mono">
                        {customer.cus_id || customer.id?.substring(0, 8)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="relative h-10 w-10 rounded-full overflow-hidden border border-gray-200 dark:border-gray-700">
                            <Image
                              src={
                                customer.image ||
                                getProfileImage(customer)
                              }
                              alt={customer.name}
                              layout="fill"
                              objectFit="cover"
                            />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900 dark:text-white">
                              {customer.displayName || customer.companyName || customer.name}
                            </div>
                            {customer.email && (
                              <div className="text-xs text-gray-500">
                                {customer.email}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                        {customer.accountType || "Customer"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                        {customer.mobile || customer.phone}
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                        {customer.gstNumber || "N/A"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                        {customer.state || "N/A"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300 relative">
                        <div className="relative action-menu-container">
                          <button
                            onClick={(e) => openQuickView(customer, e)}
                            className="hover:bg-gray-100 dark:hover:bg-gray-700 p-2 rounded-lg transition-colors mr-1"
                            title="Quick View"
                          >
                            <Eye size={16} className="text-blue-500" />
                          </button>
                          <button
                            onClick={(e) => toggleActionMenu(customer.id, e)}
                            className="hover:bg-gray-100 dark:hover:bg-gray-700 p-2 rounded-lg transition-colors"
                          >
                            <MoreVertical size={16} />
                          </button>

                          {activeActionMenu === customer.id && (
                            <div
                              className="fixed z-[9999] bg-white dark:bg-gray-800 shadow-lg rounded-lg border border-gray-200 dark:border-gray-700 py-2 min-w-40 whitespace-nowrap"
                              style={{
                                maxWidth: "250px",
                                minWidth: "180px",
                                left:
                                  menuPosition === "right"
                                    ? (activeMenuButton?.getBoundingClientRect()
                                        ?.right ?? 0) + 10
                                    : (activeMenuButton?.getBoundingClientRect()
                                        ?.left ?? 0) - 190,
                                top:
                                  menuVerticalPosition === "bottom"
                                    ? (activeMenuButton?.getBoundingClientRect()
                                        ?.top ?? 0) - 150
                                    : activeMenuButton?.getBoundingClientRect()
                                        ?.top ?? 0,
                              }}
                            >
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  router.push(`/customers/${customer.id}`);
                                }}
                                className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                              >
                                <Eye size={16} className="mr-2 text-blue-500" />
                                View
                              </button>
                              <button
                                className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  router.push(`/customers/edit/${customer.id}`);
                                }}
                              >
                                <Edit
                                  size={16}
                                  className="mr-2 text-amber-500"
                                />
                                Update
                              </button>
                              <button
                                className="flex items-center w-full px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                                onClick={(e) =>
                                  handleDeleteConfirm(customer.id, e)
                                }
                              >
                                <Trash size={16} className="mr-2" />
                                Delete
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </motion.tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-8 text-center text-gray-500 dark:text-gray-400"
                    >
                      No customers found matching your filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {pagination.totalPages > 1 && (
          <div className="flex justify-center mt-6">
            <div className="flex gap-2">
              <button
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page === 1}
                className={`px-4 py-2 rounded ${
                  pagination.page === 1
                    ? "bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-600 cursor-not-allowed"
                    : "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                }`}
              >
                Previous
              </button>

              {Array.from(
                { length: Math.min(5, pagination.totalPages) },
                (_, i) => {
                  let pageNum;
                  if (pagination.totalPages <= 5) {
                    pageNum = i + 1;
                  } else {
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
                      className={`px-4 py-2 rounded ${
                        pagination.page === pageNum
                          ? "bg-blue-500 text-white"
                          : "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                }
              )}

              <button
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page === pagination.totalPages}
                className={`px-4 py-2 rounded ${
                  pagination.page === pagination.totalPages
                    ? "bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-600 cursor-not-allowed"
                    : "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                }`}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* {organization && (
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 text-blue-800 dark:text-blue-300">
          <p className="text-sm">
            Showing customers for organization:{" "}
            <span className="font-semibold">{organization.name}</span>
          </p>
        </div>
      ) */}

      <div className="flex justify-between items-center text-gray-600 dark:text-gray-400 mt-4">
        <div>
          Showing {customers.length} of {pagination.total} entries
        </div>
      </div>

      <QuickViewModal
        isOpen={quickViewOpen}
        onClose={() => setQuickViewOpen(false)}
        title={
          selectedCustomer
            ? `${selectedCustomer.name} - Details`
            : "Customer Details"
        }
      >
        {selectedCustomer && (
          <div className="space-y-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="relative h-16 w-16 rounded-full overflow-hidden border border-gray-200 dark:border-gray-700">
                <Image
                  src={
                    selectedCustomer.image ||
                    getProfileImage(selectedCustomer.gender)
                  }
                  alt={selectedCustomer.name}
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                  {selectedCustomer.name}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {selectedCustomer.email || "No email provided"}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {selectedCustomer.phone}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Orders
                </p>
                <p className="text-xl font-semibold">
                  {orderStats.totalOrders ||
                    selectedCustomer.totalOrders ||
                    "0"}
                </p>
              </div>
              <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Spent
                </p>
                <p className="text-xl font-semibold">
                  ₹
                  {orderStats.totalSpent?.toLocaleString().slice(0, 7) +
                    "" ||
                    selectedCustomer.totalSpent?.toLocaleString().slice(0, 7) +
                      "" ||
                    "0"}
                </p>
              </div>
              <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Avg. Order
                </p>
                <p className="text-xl font-semibold">
                  ₹
                  {orderStats.averageOrderValue?.toLocaleString().slice(0, 7) 
                     }
                </p>
              </div>
              <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Items
                </p>
                <p className="text-xl font-semibold">
                  {orderStats.totalItems || "0"}
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-3">
                Recent Orders
              </h3>

              {loadingRecent ? (
                <div className="flex justify-center py-8">
                  <Loader className="animate-spin text-blue-500" size={24} />
                </div>
              ) : recentOrders && recentOrders.length > 0 ? (
                <div className="space-y-3">
                  {recentOrders.map((order: any) => (
                    <div
                      key={order.id}
                      className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-lg p-3 hover:shadow-md transition-shadow cursor-pointer"
                      onClick={() => router.push(`/orders/${order.id}`)}
                    >
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <Package size={18} className="text-blue-500" />
                          <span className="font-medium">
                            Order #{order.or_id || order.id.substring(0, 8)}
                          </span>
                        </div>
                        <span
                          className={`px-2 py-1 text-xs rounded-full ${
                            order.status === "delivered"
                              ? "bg-green-100 text-green-800"
                              : order.status === "shipped"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-yellow-100 text-yellow-800"
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>
                      <div className="flex justify-between items-center mt-2 text-sm text-gray-600 dark:text-gray-400">
                        <div className="flex items-center gap-1">
                          <Calendar size={14} />
                          <span>
                            {new Date(order.orderDate).toLocaleDateString()}
                          </span>
                        </div>
                        <span className="font-medium">
                          ₹{order.total?.toLocaleString()}
                        </span>
                      </div>
                      {order.items && order.items.length > 0 && (
                        <div className="mt-2 pt-2 border-t border-gray-100 dark:border-gray-700">
                          <p className="text-xs text-gray-500 mb-1">
                            {order.items.length}{" "}
                            {order.items.length === 1 ? "item" : "items"}
                          </p>
                          <div className="max-h-20 overflow-y-auto">
                            {order.items.slice(0, 3).map((item: any) => (
                              <div
                                key={item.id}
                                className="flex justify-between text-xs py-1"
                              >
                                <span>
                                  {item.product?.name || "Product"} ×{" "}
                                  {item.quantity}
                                </span>
                                <span>
                                  ₹
                                  {(
                                    item.unitPrice * item.quantity
                                  ).toLocaleString()}
                                </span>
                              </div>
                            ))}
                            {order.items.length > 3 && (
                              <div className="text-xs text-blue-500 mt-1">
                                +{order.items.length - 3} more items
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  No recent orders found
                </div>
              )}

              <div className="mt-4 text-center">
                <button
                  onClick={() =>
                    router.push(`/customers/${selectedCustomer.id}`)
                  }
                  className="text-blue-600 dark:text-blue-400 hover:underline font-medium text-sm"
                >
                  View Full Customer Profile
                </button>
              </div>
            </div>
          </div>
        )}
      </QuickViewModal>
    </motion.div>
  );
}
