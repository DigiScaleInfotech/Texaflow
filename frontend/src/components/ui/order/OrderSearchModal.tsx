import React, { useState, useEffect } from "react";
import { Search, X, ArrowUp, ArrowDown } from "lucide-react";
import Image from "next/image";
import { toast } from "@/utils/toast";
import axios from "axios";
import { DialogModal } from "@/components/ui/DialogModal";
import { OrderStatus, PaymentStatus } from "@/types/order";

// Status badge component for order status
const StatusBadge = ({ status }: { status: string }) => {
  const getStatusDetails = (status: string) => {
    switch (status?.toLowerCase()) {
      case "pending":
        return {
          bg: "bg-yellow-100",
          text: "text-yellow-800",
          label: "Pending",
        };
      case "processing":
        return {
          bg: "bg-blue-100",
          text: "text-blue-800",
          label: "Processing",
        };
      case "shipped":
        return {
          bg: "bg-purple-100",
          text: "text-purple-800",
          label: "Shipped",
        };
      case "delivered":
        return {
          bg: "bg-green-100",
          text: "text-green-800",
          label: "Delivered",
        };
      case "cancelled":
        return { bg: "bg-red-100", text: "text-red-800", label: "Cancelled" };
      default:
        return {
          bg: "bg-gray-100",
          text: "text-gray-800",
          label: status || "Unknown",
        };
    }
  };

  const { bg, text, label } = getStatusDetails(status);
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${bg} ${text}`}
    >
      {label}
    </span>
  );
};

// Payment status badge component
const PaymentStatusBadge = ({ status }: { status: string }) => {
  const getStatusDetails = (status: string) => {
    switch (status?.toLowerCase()) {
      case "paid":
        return { bg: "bg-green-100", text: "text-green-800", label: "Paid" };
      case "pending":
        return {
          bg: "bg-yellow-100",
          text: "text-yellow-800",
          label: "Pending",
        };
      case "partially_paid":
        return { bg: "bg-blue-100", text: "text-blue-800", label: "Partial" };
      case "refunded":
        return {
          bg: "bg-purple-100",
          text: "text-purple-800",
          label: "Refunded",
        };
      default:
        return {
          bg: "bg-gray-100",
          text: "text-gray-800",
          label: status || "Unknown",
        };
    }
  };

  const { bg, text, label } = getStatusDetails(status);
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${bg} ${text}`}
    >
      {label}
    </span>
  );
};

interface OrderSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (order: any) => void;
}

export const OrderSearchModal: React.FC<OrderSearchModalProps> = ({
  isOpen,
  onClose,
  onSelect,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [orders, setOrders] = useState<any[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sortField, setSortField] = useState<string>("orderDate");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");

  // Fetch orders when component mounts
  useEffect(() => {
    if (isOpen) {
      fetchOrders();
    }
  }, [isOpen]);

  // Filter orders when search term changes
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredOrders(orders);
      return;
    }

    const lowercaseSearch = searchTerm.toLowerCase();
    const filtered = orders.filter(
      (order) =>
        (order.customer?.name &&
          order.customer.name.toLowerCase().includes(lowercaseSearch)) ||
        (order.id && order.id.toLowerCase().includes(lowercaseSearch)) ||
        (order.customer?.phone &&
          order.customer.phone.includes(lowercaseSearch))
    );
    setFilteredOrders(filtered);
  }, [searchTerm, orders]);

  // Fetch orders from API
  const fetchOrders = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get("/api/orders?limit=50");
      setOrders(response.data.orders || []);
      setFilteredOrders(response.data.orders || []);
    } catch (error) {
      console.error("Error fetching orders:", error);
      toast.error("Failed to load orders");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle sort click
  const handleSortClick = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }

    // Sort the orders
    const sorted = [...filteredOrders].sort((a, b) => {
      let valueA, valueB;

      if (field === "orderDate") {
        valueA = new Date(a.orderDate || 0).getTime();
        valueB = new Date(b.orderDate || 0).getTime();
      } else if (field === "customer") {
        valueA = a.customer?.name || "";
        valueB = b.customer?.name || "";
      } else if (field === "total") {
        valueA = parseFloat(a.total || 0);
        valueB = parseFloat(b.total || 0);
      } else {
        valueA = a[field] || "";
        valueB = b[field] || "";
      }

      if (sortDirection === "asc") {
        return valueA > valueB ? 1 : -1;
      } else {
        return valueA < valueB ? 1 : -1;
      }
    });

    setFilteredOrders(sorted);
  };

  // Format date
  const formatDate = (dateString: string) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  return (
    <DialogModal
      isOpen={isOpen}
      onClose={onClose}
      title="Select Order"
      maxWidth="max-w-3xl"
    >
      <div className="mb-4">
        <div className="relative">
          <input
            type="text"
            placeholder="Search by customer name, phone, or order ID..."
            className="w-full px-4 py-2 pl-10 rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
        </div>
      </div>

      <div className="overflow-x-auto max-h-[60vh] overflow-y-auto">
        {isLoading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            No orders found
          </div>
        ) : (
          <table className="min-w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th
                  className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer"
                  onClick={() => handleSortClick("orderDate")}
                >
                  <div className="flex items-center">
                    Date
                    {sortField === "orderDate" &&
                      (sortDirection === "asc" ? (
                        <ArrowUp size={14} className="ml-1" />
                      ) : (
                        <ArrowDown size={14} className="ml-1" />
                      ))}
                  </div>
                </th>
                <th
                  className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer"
                  onClick={() => handleSortClick("customer")}
                >
                  <div className="flex items-center">
                    Customer
                    {sortField === "customer" &&
                      (sortDirection === "asc" ? (
                        <ArrowUp size={14} className="ml-1" />
                      ) : (
                        <ArrowDown size={14} className="ml-1" />
                      ))}
                  </div>
                </th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Status
                </th>
                <th
                  className="px-4 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer"
                  onClick={() => handleSortClick("total")}
                >
                  <div className="flex items-center justify-end">
                    Total
                    {sortField === "total" &&
                      (sortDirection === "asc" ? (
                        <ArrowUp size={14} className="ml-1" />
                      ) : (
                        <ArrowDown size={14} className="ml-1" />
                      ))}
                  </div>
                </th>
                <th className="px-4 py-2 text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"></th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {filteredOrders.map((order) => (
                <tr
                  key={order.id}
                  className="hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
                  onClick={() => onSelect(order)}
                >
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="text-sm text-gray-900 dark:text-gray-100">
                      {formatDate(order.orderDate)}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      #{order.or_id || order.id.substring(0, 8)}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {order.customer?.name || "Unknown Customer"}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {order.customer?.phone || "No phone"}
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex flex-col gap-1">
                      <StatusBadge status={order.status} />
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-right">
                    <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      ₹{parseFloat(order.total).toLocaleString()}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {order.items?.length || 0} items
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      className="text-blue-600 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelect(order);
                      }}
                    >
                      Select
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </DialogModal>
  );
};
