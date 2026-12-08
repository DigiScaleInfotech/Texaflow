"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  Plus,
  Search,
  Filter,
  Eye,
  Edit,
  Trash,
  CheckCircle,
  Clock,
  Package,
  Loader,
  Truck,
  XCircle,
  MoreVertical,
  ArrowLeft,
  ShoppingBag,
  AlertCircle,
  TrendingUp,
  TrendingDown,
  X,
  Calendar,
} from "lucide-react";
import Image from "next/image";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import {
  fetchOrders,
  deleteOrder,
  setPage,
  setFilters,
} from "@/store/slices/orderSlice";
import { toast } from "@/utils/toast";
import ActionMenu from "@/components/ui/ActionMenu";
import QuickViewModal from "@/components/ui/common/QuickViewModal";
import OrderCard from "@/components/orders/OrderCard";
import OrderProductImages from "@/components/orders/OrderProductImages";
import DateRangePicker from "@/components/ui/DateRangePicker";
import { OrderFilter } from "@/components/ui/order/order-filter";
import { orderAPI } from "@/utils/api";

// Order status badge component
type OrderStatus =
  | "delivered"
  | "processing"
  | "pending"
  | "cancelled"
  | string;

const OrderStatusBadge = ({ status }: { status: OrderStatus }) => {
  const getStatusConfig = () => {
    switch (status) {
      case "delivered":
        return {
          bg: "bg-green-100 dark:bg-green-500/10",
          text: "text-green-600 dark:text-green-400",
          icon: <CheckCircle size={14} />,
        };
      case "processing":
        return {
          bg: "bg-amber-100 dark:bg-amber-500/10",
          text: "text-amber-600 dark:text-amber-400",
          icon: <Truck size={14} />,
        };
      case "pending":
        return {
          bg: "bg-blue-100 dark:bg-blue-500/10",
          text: "text-blue-600 dark:text-blue-400",
          icon: <Clock size={14} />,
        };
      case "cancelled":
        return {
          bg: "bg-red-100 dark:bg-red-500/10",
          text: "text-red-600 dark:text-red-400",
          icon: <XCircle size={14} />,
        };
      default:
        return {
          bg: "bg-gray-100 dark:bg-gray-500/10",
          text: "text-gray-600 dark:text-gray-400",
          icon: <Package size={14} />,
        };
    }
  };

  const { bg, text, icon } = getStatusConfig();

  return (
    <div
      className={`px-2 py-1 rounded-full flex items-center gap-1 w-fit ${bg} ${text}`}
    >
      {icon}
      <span className="text-xs font-medium capitalize">{status}</span>
    </div>
  );
};

interface OrdersPageProps {
  params: {
    id: string;
  };
}

export default function OrdersPage({ params }: OrdersPageProps) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const searchParams = useSearchParams();
  const customerIdParam = params.id;
  const [customerName, setCustomerName] = useState<string>("");

  // Provide default values to avoid destructuring errors
  const {
    orders = [],
    loading = false,
    pagination = { page: 1, limit: 10, total: 0, totalPages: 1 },
    filters = {
      status: [],
      dateRange: { start: "", end: "" },
      search: "",
      customerId: "",
    },
  } = useAppSelector((state) => state.orders) || {};

  // Local state
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteConfirmation, setDeleteConfirmation] = useState<string | null>(
    null
  );
  const [activeFilters, setActiveFilters] = useState({
    status: [] as string[],
    dateRange: { start: "", end: "" },
    amountRange: { min: "", max: "" },
    customer: null as { id: string; name: string } | null,
  });
  const [showFilters, setShowFilters] = useState(false);
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [activeActionMenu, setActiveActionMenu] = useState<string | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Add effect to set customer filter from URL
  useEffect(() => {
    if (customerIdParam) {
      // Set the customerId filter in Redux
      dispatch(setFilters({ customerId: customerIdParam }));

      // Fetch customer name to display in filter badge
      const fetchCustomerName = async () => {
        try {
          const response = await fetch(`/api/customers/${customerIdParam}`);
          const data = await response.json();
          if (data && data.name) {
            setCustomerName(data.name);
          }
        } catch (error) {
          console.error("Error fetching customer name:", error);
          setCustomerName("Customer");
        }
      };

      fetchCustomerName();
    }
  }, [customerIdParam, dispatch]);

  // Function to clear customer filter
  const clearCustomerFilter = () => {
    dispatch(setFilters({ customerId: "" }));
    setCustomerName("");
    router.push("/orders");
  };

  // Add state for order stats and trends
  const [orderStats, setOrderStats] = useState({
    total: {
      value: 0,
      trend: { value: 0, isPositive: true },
    },
    completed: {
      value: 0,
      trend: { value: 0, isPositive: true },
    },
    processing: {
      value: 0,
      trend: { value: 0, isPositive: true },
    },
    pending: {
      value: 0,
      trend: { value: 0, isPositive: true },
    },
  });

  // Fetch orders when filters change
  useEffect(() => {
    const fetchData = () => {
      // Build the parameters for the API request
      const params: any = {
        page: pagination.page,
        limit: pagination.limit,
      };

      // Add search parameter if present
      if (searchQuery) {
        params.search = searchQuery;
      }

      // Handle status filter
      if (activeFilters.status.length > 0) {
        // Send as a single comma-separated string
        params.status = activeFilters.status.join(",");
      }

      // Handle date range filters
      if (activeFilters.dateRange.start) {
        params.startDate = activeFilters.dateRange.start;
      }

      if (activeFilters.dateRange.end) {
        params.endDate = activeFilters.dateRange.end;
      }

      // Handle amount range filters - ensure they're parsed as numbers
      if (activeFilters.amountRange.min) {
        params.minAmount = parseFloat(activeFilters.amountRange.min);
      }

      if (activeFilters.amountRange.max) {
        params.maxAmount = parseFloat(activeFilters.amountRange.max);
      }

      // Add customer ID filter if present
      if (filters.customerId) {
        params.customerId = filters.customerId;
      }

      console.log("Fetching orders with params:", params);
      dispatch(fetchOrders({ params }));
    };

    fetchData();
    fetchOrderStats(); // Add this function call
  }, [
    dispatch,
    pagination.page,
    pagination.limit,
    searchQuery,
    activeFilters,
    filters.customerId,
  ]);

  // Update the fetchOrderStats function to correctly map the API response
  const fetchOrderStats = async () => {
    try {
      const data = await orderAPI.getOrderStats();

      if (data) {
        // Create a mapping object to transform status to our state structure
        const statusCounts: Record<string, number> = {};
        const statusTrends: Record<string, any> = {};

        // Parse counts from ordersByStatus array
        if (data.ordersByStatus && Array.isArray(data.ordersByStatus)) {
          data.ordersByStatus.forEach((item : any) => {
            statusCounts[item.status] = parseInt(item.count) || 0;
          });
        }

        // Parse trends from statusTrends object
        if (data.statusTrends) {
          statusTrends.pending = data.statusTrends.pending || {
            value: 0,
            isPositive: true,
          };
          statusTrends.processing = data.statusTrends.processing || {
            value: 0,
            isPositive: true,
          };
          statusTrends.delivered = data.statusTrends.delivered || {
            value: 0,
            isPositive: true,
          };
        }

        // Calculate total from summary
        const totalOrders = data.summary?.totalOrders || 0;
        const totalTrend = data.summary?.trends?.orders || {
          value: 0,
          isPositive: true,
        };

        // Format the trend values to include just percentChange and isPositive
        const formatTrend = (trend: any) => ({
          value: trend.percentChange || 0,
          isPositive: trend.isPositive || false,
        });

        setOrderStats({
          total: {
            value: totalOrders,
            trend: formatTrend(totalTrend),
          },
          pending: {
            value: statusCounts.pending || 0,
            trend: formatTrend(data.statusTrends?.pending || {}),
          },
          processing: {
            value: statusCounts.processing || statusCounts.shipped || 0,
            trend: formatTrend(
              data.statusTrends?.processing || data.statusTrends?.shipped || {}
            ),
          },
          completed: {
            value: statusCounts.delivered || statusCounts.completed || 0,
            trend: formatTrend(
              data.statusTrends?.delivered || data.statusTrends?.completed || {}
            ),
          },
        });
      }
    } catch (error) {
      console.error("Error fetching order stats:", error);
      // Fallback to default values if the API call fails
      setOrderStats({
        total: { value: 0, trend: { value: 0, isPositive: true } },
        completed: { value: 0, trend: { value: 0, isPositive: true } },
        processing: { value: 0, trend: { value: 0, isPositive: true } },
        pending: { value: 0, trend: { value: 0, isPositive: true } },
      });
    }
  };

  // Handle search with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(setFilters({ search: searchQuery }));
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery, dispatch]);

  // Apply filters
  const handleApplyFilters = (newFilters: any) => {
    console.log("Applying filters:", newFilters);
    setActiveFilters(newFilters);
    dispatch(setFilters(newFilters));
    setShowFilters(false);
  };

  // Handle page change
  const handlePageChange = (newPage: number) => {
    dispatch(setPage(newPage));
  };

  // Delete order
  const handleDeleteOrder = async (orderId: string) => {
    try {
      await dispatch(deleteOrder(orderId)).unwrap();
      setDeleteConfirmation(null);
      toast.success("Order deleted successfully");
    } catch (error) {
      console.error("Failed to delete order:", error);
      toast.error("Failed to delete order");
    }
  };

  // View order details - Updated to show popup instead of redirect
  const handleViewOrder = (orderId: string, e?: React.MouseEvent) => {
    // If event exists, prevent default behavior
    if (e) e.stopPropagation();

    // Find the order in the orders array
    const order = orders.find((o) => o.id === orderId);
    if (order) {
      // Show the order in quick view modal instead of redirecting
      router.push(`/orders/${orderId}`);
    }
  };

  // Edit order
  const handleEditOrder = (orderId: string) => {
    router.push(`/orders/edit/${orderId}`);
  };

  // Open delete confirmation
  const handleDeleteConfirmation = (orderId: string) => {
    setDeleteConfirmation(orderId);
  };

  // Get customer avatar
  const getCustomerAvatar = (gender = "male", name = "") => {
    if (gender === "female") {
      const randomIndex = Math.floor(Math.random() * 2) + 1;
      return `/woman${randomIndex}.jpg`;
    } else {
      const randomIndex = Math.floor(Math.random() * 3) + 1;
      return `/boy${randomIndex}.jpg`;
    }
  };

  const openQuickView = (order: any) => {
    setSelectedOrder(order);
    setQuickViewOpen(true);
  };

  const getProfileImage = (gender: string) => {
    return gender === "female" ? "/woman1.jpg" : "/boy1.jpg";
  };

  // Remove quick view panel opening on action button click
  // Only open quick view (or set activeActionMenu) when clicking the action menu button, not when clicking Delete

  const toggleActionMenu = (orderId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveActionMenu(activeActionMenu === orderId ? null : orderId);
  };

  // Handle date range selection from DateRangePicker
  const handleDateRangeChange = (range: { startDate: Date; endDate: Date }) => {
    // Format dates as YYYY-MM-DD for consistency with API expectations
    const formatDate = (date: Date): string => {
      return date.toISOString().split("T")[0];
    };

    setActiveFilters({
      ...activeFilters,
      dateRange: {
        start: formatDate(range.startDate),
        end: formatDate(range.endDate),
      },
    });

    // Close the date picker after selection
    setShowDatePicker(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Order Management
          </h1>
          {/* Add customer filter indicator */}
          {filters.customerId && customerName && (
            <div className="flex items-center mt-2">
              <span className="text-sm bg-purple-100 dark:bg-purple-900/20 text-purple-800 dark:text-purple-300 px-3 py-1 rounded-full flex items-center gap-1">
                <Package size={14} className="mr-1" />
                Filtered by customer: {customerName}
                <button
                  onClick={clearCustomerFilter}
                  className="ml-2 text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-200"
                >
                  <XCircle size={14} />
                </button>
              </span>
              <Link
                href={`/customers/${filters.customerId}`}
                className="ml-2 text-sm text-blue-600 dark:text-blue-400 hover:underline"
              >
                <ArrowLeft size={14} className="inline mr-1" />
                Back to customer
              </Link>
            </div>
          )}
        </div>

        <Link
          href="/orders/add"
          className="flex items-center gap-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          <Plus size={18} />
          Create Order
        </Link>
      </div>
      {/* Order Stats with Card Component */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <OrderCard
          title="Pending Orders"
          value={orderStats.pending.value}
          icon={<AlertCircle className="text-orange-500" />}
          trend={orderStats.pending.trend}
        />
        <OrderCard
          title="Processing Orders"
          value={orderStats.processing.value}
          icon={<Clock className="text-amber-500" />}
          trend={orderStats.processing.trend}
        />
        <OrderCard
          title="Completed Orders"
          value={orderStats.completed.value}
          icon={<CheckCircle className="text-green-500" />}
          trend={orderStats.completed.trend}
        />

        <OrderCard
          title="Total Orders"
          value={orderStats.total.value}
          icon={<ShoppingBag className="text-blue-500" />}
          trend={orderStats.total.trend}
        />
      </div>

      {/* Remove old order stats section */}

      <div className="flex gap-4 mb-6">
        <div className="flex-1 relative">
          <Search
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
            size={20}
          />
          <input
            type="text"
            placeholder="Search orders (by customer name)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:border-blue-500"
          />
        </div>
        <button
          onClick={() => setShowFilters(true)}
          className={`px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex items-center gap-2 ${
            activeFilters.status.length > 0 ||
            activeFilters.dateRange.start ||
            activeFilters.dateRange.end ||
            activeFilters.amountRange.min ||
            activeFilters.amountRange.max ||
            filters.customerId
              ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800"
              : "bg-gray-50 dark:bg-gray-800/50 text-gray-700 dark:text-white"
          }`}
        >
          <Filter size={20} />
          Filter
          {(activeFilters.status.length > 0 ||
            activeFilters.dateRange.start ||
            activeFilters.dateRange.end ||
            activeFilters.amountRange.min ||
            activeFilters.amountRange.max ||
            filters.customerId) && (
            <span className="w-5 h-5 rounded-full bg-blue-500 text-white text-xs flex items-center justify-center">
              {activeFilters.status.length +
                (activeFilters.dateRange.start || activeFilters.dateRange.end
                  ? 1
                  : 0) +
                (activeFilters.amountRange.min || activeFilters.amountRange.max
                  ? 1
                  : 0) +
                (filters.customerId ? 1 : 0)}
            </span>
          )}
        </button>
      </div>
      <div className="glass-card p-4 rounded-xl">
        {" "}
        {/* Filter modal - replace with OrderFilter component */}
        {showFilters && (
          <div
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            onClick={() => setShowFilters(false)}
          >
            <div onClick={(e) => e.stopPropagation()}>
              <OrderFilter
                initialFilters={activeFilters}
                onApplyFilters={handleApplyFilters}
                onClose={() => setShowFilters(false)}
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
                Are you sure you want to delete this order? This action cannot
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
                  onClick={() => handleDeleteOrder(deleteConfirmation)}
                  className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                >
                  Delete Order
                </button>
              </div>
            </div>
          </div>
        )}{" "}
        {/* Orders table */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <Loader className="animate-spin text-blue-500 mr-2" size={24} />
            <span className="text-gray-600 dark:text-gray-300">
              Loading orders...
            </span>
          </div>
        ) : orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <ShoppingBag
              size={64}
              className="text-gray-300 dark:text-gray-600 mb-4"
            />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No orders found
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-md">
              {activeFilters.status.length > 0 ||
              activeFilters.dateRange.start ||
              activeFilters.dateRange.end ||
              activeFilters.amountRange.min ||
              activeFilters.amountRange.max ||
              filters.customerId
                ? "No orders match your current filters. Try adjusting your search criteria."
                : "Get started by creating your first order."}
            </p>
            <div className="flex gap-3">
              <Link
                href="/orders/add"
                className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                <Plus size={18} />
                Create First Order
              </Link>
              {(activeFilters.status.length > 0 ||
                activeFilters.dateRange.start ||
                activeFilters.dateRange.end ||
                activeFilters.amountRange.min ||
                activeFilters.amountRange.max ||
                filters.customerId) && (
                <button
                  onClick={() => {
                    setActiveFilters({
                      status: [],
                      dateRange: { start: "", end: "" },
                      amountRange: { min: "", max: "" },
                      customer: null,
                    });
                    dispatch(setFilters({ customerId: "" }));
                    setCustomerName("");
                  }}
                  className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Clear All Filters
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-800">
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    Order ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    Items
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                {orders.map((order) => (
                  <motion.tr
                    key={order.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="hover:bg-gray-50 dark:hover:bg-gray-900/50 transition-colors cursor-pointer"
                  >
                    <td
                      onClick={(e) => {
                        if (e) e.stopPropagation();

                        openQuickView(order);
                      }}
                      className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-blue-600 dark:text-blue-400 font-mono"
                    >
                      {order.or_id || `#${order.id?.substring(0, 8)}`}
                    </td>
                    <td
                      onClick={(e) => {
                        if (e) e.stopPropagation();

                        openQuickView(order);
                      }}
                      className="px-6 py-4 whitespace-nowrap"
                    >
                      <div className="flex items-center">
                        <div className="h-8 w-8 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-800 flex-shrink-0">
                          <img
                            src={order.customer?.image || getCustomerAvatar()}
                            alt={order.customerName || "Customer"}
                            className="object-cover h-full w-full"
                          />
                        </div>
                        <div className="ml-3">
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {order.customerName}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {order.customer?.email || "No email"}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {order.customer?.phone || order.customerPhone || ""}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td
                      onClick={(e) => {
                        if (e) e.stopPropagation();

                        openQuickView(order);
                      }}
                      className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300"
                    >
                      {new Date(order.orderDate).toLocaleDateString()}
                    </td>
                    <td
                      onClick={(e) => {
                        if (e) e.stopPropagation();

                        openQuickView(order);
                      }}
                      className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300"
                    >
                      <div
                        onClick={(e) => {
                          if (e) e.stopPropagation();

                          openQuickView(order);
                        }}
                        className="flex items-center gap-3"
                      >
                        <OrderProductImages
                          items={order.items || []}
                          maxVisible={4}
                        />
                        <span>{order.items?.length || 0} items</span>
                      </div>
                    </td>
                    <td
                      onClick={(e) => {
                        if (e) e.stopPropagation();

                        openQuickView(order);
                      }}
                      className="px-6 py-4 whitespace-nowrap"
                    >
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td
                      onClick={(e) => {
                        if (e) e.stopPropagation();

                        openQuickView(order);
                      }}
                      className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white"
                    >
                      ₹{order.total?.toLocaleString() || 0}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <ActionMenu
                        items={[
                          {
                            label: "View Details",
                            icon: <Eye size={16} className="text-blue-500" />,
                            onClick: () => handleViewOrder(order.id),
                          },
                          {
                            label: "Edit Order",
                            icon: <Edit size={16} className="text-amber-500" />,
                            onClick: () => handleEditOrder(order.id),
                          },
                          {
                            label: "Delete Order",
                            icon: <Trash size={16} className="text-red-500" />,
                            onClick: () => handleDeleteConfirmation(order.id),
                            variant: "danger",
                          },
                        ]}
                        align="end"
                      />
                      {activeActionMenu === order.id && (
                        <div className="absolute right-0 z-10 mt-2 w-48 origin-top-right rounded-md bg-white dark:bg-gray-800 shadow-lg border border-gray-200 dark:border-gray-700 py-1">
                          <Link
                            href={`/orders/${order.id}`}
                            className="flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                            // No onClick for quick view here; navigation only
                          >
                            <Eye size={16} className="mr-2 text-blue-500" />
                            View Details
                          </Link>
                          <Link
                            href={`/orders/edit/${order.id}`}
                            className="flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                            // No onClick for quick view here; navigation only
                          >
                            <Edit size={16} className="mr-2 text-amber-500" />
                            Edit
                          </Link>
                          <button
                            onClick={() => {
                              setActiveActionMenu(null);
                              setDeleteConfirmation(order.id);
                            }}
                            className="flex w-full items-center px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                          >
                            <Trash size={16} className="mr-2" />
                            Delete
                          </button>
                        </div>
                      )}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex justify-center mt-6">
            <div className="flex gap-2">
              <button
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page === 1}
                className={`px-3 py-1 rounded ${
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
                      className={`px-3 py-1 rounded ${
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
                className={`px-3 py-1 rounded ${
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

      {/* Page info */}
      <div className="flex justify-between items-center text-gray-600 dark:text-gray-400">
        <div>
          Showing {orders.length} of {pagination.total || 0} orders
        </div>
      </div>

      {/* Quick View Modal */}
      <QuickViewModal
        isOpen={quickViewOpen}
        onClose={() => setQuickViewOpen(false)}
        title={
          selectedOrder
            ? `Order #${selectedOrder.or_id || selectedOrder.id?.substring(0, 8)}`
            : "Order Details"
        }
      >
        {selectedOrder && (
          <div className="space-y-6">
            {/* Order Summary */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                  Order Summaryss
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {new Date(selectedOrder.orderDate).toLocaleDateString()}
                </p>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  selectedOrder.status === "delivered"
                    ? "bg-green-100 text-green-800"
                    : selectedOrder.status === "shipped"
                    ? "bg-blue-100 text-blue-800"
                    : "bg-yellow-100 text-yellow-800"
                }`}
              >
                {selectedOrder.status}
              </span>
            </div>

            {/* Customer Info */}
            {selectedOrder.customer && (
              <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg">
                <h4 className="font-medium mb-2">Customer</h4>
                <div className="flex items-center gap-3">
                  <div className="relative h-10 w-10 rounded-full overflow-hidden border border-gray-200 dark:border-gray-700">
                    {
                      <Image
                        src={
                          selectedOrder.customer.image || getCustomerAvatar()
                        }
                        alt={selectedOrder.customer.name}
                        fill
                        className="object-cover"
                      />
                    }
                  </div>
                  <div>
                    <p className="font-medium">{selectedOrder.customer.name}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {selectedOrder.customer.phone}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Order Items */}
            <div>
              <h4 className="font-medium mb-2">Items</h4>
              <div className="border rounded-lg divide-y divide-gray-200 dark:divide-gray-700">
                {selectedOrder.items?.map((item: any) => (
                  <div
                    key={item.id}
                    className="p-3 flex justify-between items-center"
                  >
                    <div className="flex gap-2 ">
                      {/* Use plain img tag to avoid Next.js Image errors */}
                      <div className="w-[80px] h-[80px] flex-shrink-0">
                        <img
                          src={
                            (item.product && item.product.imageUrl) ||
                            item.productImageUrl ||
                            "/placeholder-product.png"
                          }
                          width={80}
                          height={80}
                          className="object-cover rounded-lg max-h-[80px] w-full h-full"
                          alt={
                            (item.product && item.product.name) ||
                            item.description ||
                            "Product"
                          }
                          onError={(e) => {
                            e.currentTarget.src = "/placeholder-product.jpg";
                          }}
                        />
                      </div>
                      <div className="flex gap-2 mb-1 flex-col">
                        <span className="font-medium">
                          {(item.product && item.product.name) ||
                            item.description ||
                            item.productName ||
                            "Product"}
                        </span>
                        <div className="text-sm space-y-1">
                          {/* Handle cases where unitPrice may be stored as price or vice versa */}
                          <div className="flex items-center gap-2">
                            <span className="text-gray-600 dark:text-gray-400">
                              ₹
                              {(
                                item.unitPrice ||
                                item.price ||
                                0
                              ).toLocaleString()}{" "}
                              × {item.quantity}
                            </span>
                          </div>
                          {/* Show variant if available */}
                          {item.variant && (
                            <span className="text-xs text-gray-500">
                              Variant: {item.variant}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <span className="font-medium">
                      ₹
                      {(
                        (item.unitPrice || item.price || 0) * item.quantity
                      ).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Totals */}
            <div className="border-t border-gray-200 dark:border-gray-700 pt-4 mt-4">
              <div className="flex justify-between mb-2">
                <span className="text-gray-600 dark:text-gray-400">
                  Subtotal
                </span>
                <span>₹{selectedOrder.subtotal?.toLocaleString()}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-gray-600 dark:text-gray-400">Tax</span>
                <span>
                  ₹{Number(selectedOrder.tax).toFixed(2)?.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between font-medium">
                <span>Total</span>
                <span>₹{selectedOrder.total?.toLocaleString()}</span>
              </div>
            </div>

            <div className="mt-4 text-center">
              <button
                onClick={() => router.push(`/orders/${selectedOrder.id}`)}
                className="text-blue-600 dark:text-blue-400 hover:underline font-medium text-sm"
              >
                View Full Order Details
              </button>
            </div>
          </div>
        )}
      </QuickViewModal>
    </motion.div>
  );
}
