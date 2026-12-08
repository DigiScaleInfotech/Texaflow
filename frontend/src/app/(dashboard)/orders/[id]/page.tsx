"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Edit,
  Printer,
  Download,
  Package,
  User,
  Truck,
  Calendar,
  CreditCard,
  MapPin,
  CheckCircle,
  Clock,
  AlertTriangle,
  Loader,
  Phone,
  Mail,
  UserCircle,
  ChevronDown,
  Check,
  XCircle,
  ArrowLeft as ArrowLeftIcon,
} from "lucide-react";
import Image from "next/image";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { fetchOrderById, updateOrderStatus } from "@/store/slices/orderSlice";
import { fetchInvoiceSettings } from "@/store/slices/invoiceSettingsSlice";
import { toast } from "@/utils/toast";
import apiService from "@/utils/api";
import { saveAs } from "file-saver";
import { set } from "lodash";

export default function OrderDetailsPage({
  params,
}: {
  params: { id: string };
}) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { currentOrder, loading, error } = useAppSelector(
    (state) =>
      state.orders || { currentOrder: null, loading: false, error: null }
  );
  const { settings: invoiceSettings } = useAppSelector(
    (state) => state.invoiceSettings
  );
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);

  const isColEnabled = (key: string, defaultVal: boolean = true) => {
    const cols =
      (invoiceSettings as any)?.additionalFields?.itemColumns ||
      (invoiceSettings as any)?.additionalFields?.challanColumns;
    if (Array.isArray(cols)) {
      const match = cols.find((c: any) => c.key === key);
      if (match && typeof match.enabled === "boolean") {
        return match.enabled;
      }
    }
    return defaultVal;
  };

  const getColLabel = (key: string, defaultLabel: string) => {
    const cols =
      (invoiceSettings as any)?.additionalFields?.itemColumns ||
      (invoiceSettings as any)?.additionalFields?.challanColumns;
    if (Array.isArray(cols)) {
      const match = cols.find((c: any) => c.key === key);
      if (match && match.label && match.label.trim()) {
        return match.label;
      }
    }
    return defaultLabel;
  };

  // Available status options array
  const statusOptions = [
    "pending",
    "processing",
    "shipped",
    "delivered",
    "cancelled",
    "returned",
  ];

  // Function to update order status
  const handleStatusUpdate = async (newStatus: string) => {
    if (newStatus === currentOrder.status) {
      setShowStatusDropdown(false);
      return;
    }

    setIsUpdatingStatus(true);
    try {
      await dispatch(
        updateOrderStatus({ orderId: params.id, status: newStatus })
      ).unwrap();
      toast.success(`Order status updated to ${newStatus}`);

      // Refetch order data to ensure UI shows the latest status
      await dispatch(fetchOrderById(params.id)).unwrap();
    } catch (error) {
      console.error("Failed to update order status:", error);
      toast.error("Failed to update order status");
    } finally {
      setIsUpdatingStatus(false);
      setShowStatusDropdown(false);
    }
  };

  // Fetch order with complete customer details
  useEffect(() => {
    const fetchOrderData = async () => {
      try {
        if (params.id) {
          await dispatch(fetchOrderById(params.id)).unwrap();
        }
      } catch (err) {
        toast.error("Failed to load order details");
      }
    };

    fetchOrderData();
    dispatch(fetchInvoiceSettings());
  }, [dispatch, params.id]);

  // Add a helper function to format address objects
  const formatAddress = (address: any): string => {
    if (!address) return "No address provided";

    if (typeof address === "string") return address;

    const parts = [
      address.street,
      address.city,
      address.state,
      address.postalCode || address.zip,
      address.country,
    ].filter(Boolean); // Remove empty values

    return parts.join(", ");
  };

  // Function to get profile image based on gender
  const getProfileImage = (gender = "male") => {
    if (gender === "female") {
      const randomIndex = Math.floor(Math.random() * 2) + 1;
      return `/woman${randomIndex}.jpg`;
    } else {
      const randomIndex = Math.floor(Math.random() * 3) + 1;
      return `/boy${randomIndex}.jpg`;
    }
  };

  // Function to get product image URL with fallbacks
  const getProductImageUrl = (item: any): string => {
    return (
      item.productImageUrl ||
      item.product?.imageUrl ||
      item.product?.image ||
      "/placeholder-product.png"
    );
  };

  // Status badge styling
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "delivered":
        return {
          bg: "bg-green-100 dark:bg-green-900/20",
          text: "text-green-700 dark:text-green-400",
          icon: <CheckCircle size={14} className="mr-1" />,
        };
      case "processing":
        return {
          bg: "bg-blue-100 dark:bg-blue-900/20",
          text: "text-blue-700 dark:text-blue-400",
          icon: <Clock size={14} className="mr-1" />,
        };
      case "pending":
        return {
          bg: "bg-amber-100 dark:bg-amber-900/20",
          text: "text-amber-700 dark:text-amber-400",
          icon: <AlertTriangle size={14} className="mr-1" />,
        };
      case "cancelled":
        return {
          bg: "bg-red-100 dark:bg-red-900/20",
          text: "text-red-700 dark:text-red-400",
          icon: <XCircle size={14} className="mr-1" />,
        };
      case "returned":
        return {
          bg: "bg-purple-100 dark:bg-purple-900/20",
          text: "text-purple-700 dark:text-purple-400",
          icon: <ArrowLeftIcon size={14} className="mr-1" />,
        };
      case "shipped":
        return {
          bg: "bg-cyan-100 dark:bg-cyan-900/20",
          text: "text-cyan-700 dark:text-cyan-400",
          icon: <Truck size={14} className="mr-1" />,
        };
      default:
        return {
          bg: "bg-gray-100 dark:bg-gray-800",
          text: "text-gray-700 dark:text-gray-400",
          icon: null,
        };
    }
  };

  // Function to handle printing the order
  const handlePrint = () => {
    window.print();
  };

  const handlePrintInvoice = async () => {
    try {
      const response = await apiService.get(`/bills/order/${params.id}/pdf`, {
        responseType: "blob",
      });

      const raw = (response as any)?.data || response;
      const blob = raw instanceof Blob ? raw : new Blob([raw], { type: "application/pdf" });
      const pdfUrl = URL.createObjectURL(blob);

      // Open in a new tab for printing
      const printWindow = window.open(pdfUrl, "_blank");

      if (!printWindow) {
        window.print();
        return;
      }

      printWindow.onload = () => {
        try {
          printWindow.print();
        } catch (e) {
          console.warn("Auto-print on new window failed", e);
        }
      };

      toast.success("Invoice opened for printing");
    } catch (error) {
      console.error("Error preparing invoice:", error);
      window.print();
    }
  };

  const handleGeneratePdf = async () => {
    try {
      setIsGeneratingPdf(true);

      const response = await apiService.get(`/bills/order/${params.id}/pdf`, {
        responseType: "blob",
      });
      const raw = (response as any)?.data || response;
      const blob = raw instanceof Blob ? raw : new Blob([raw], { type: "application/pdf" });
      const rawOrderNo = String(currentOrder?.or_id || params.id).trim();
      const digitsMatch = rawOrderNo.match(/(\d+)$/);
      const invFilename = /^INV-/i.test(rawOrderNo)
        ? rawOrderNo.toUpperCase()
        : /^(OR|BILL|INVOICE)[-_ ]?/i.test(rawOrderNo) && digitsMatch
        ? `INV-${digitsMatch[1]}`
        : `INV-${rawOrderNo}`;
      saveAs(blob, `${invFilename}.pdf`);
      toast.success("PDF downloaded");
    } catch (error) {
      console.error("Error downloading PDF:", error);
      toast.error("Failed to download PDF");
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // Show loading state
  if (loading && !currentOrder) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader className="h-8 w-8 text-blue-500 animate-spin" />
        <p className="ml-2 text-gray-600 dark:text-gray-400">
          Loading order details...
        </p>
      </div>
    );
  }

  // Show error state
  if (error && !currentOrder) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <AlertTriangle className="h-12 w-12 text-red-500 mb-4" />
        <p className="text-lg font-medium text-gray-900 dark:text-white mb-2">
          Failed to load order
        </p>
        <p className="text-gray-600 dark:text-gray-400 mb-4">{error}</p>
        <Link
          href="/orders"
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          Return to Orders
        </Link>
      </div>
    );
  }

  // Handle case where order is not found
  if (!currentOrder) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <AlertTriangle className="h-12 w-12 text-amber-500 mb-4" />
        <p className="text-lg font-medium text-gray-900 dark:text-white mb-2">
          Order not found
        </p>
        <p className="text-gray-600 dark:text-gray-400 mb-4">
          The order you're looking for doesn't exist or has been deleted.
        </p>
        <Link
          href="/orders"
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          Return to Orders
        </Link>
      </div>
    );
  }

  // Get status badge styling
  const statusStyle = getStatusBadge(currentOrder?.status || "pending");

  // Get customer data from the order
  const customer = currentOrder.customer || {};

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6 print:space-y-3"
    >
      {/* Header with back button and actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 print:hidden">
        <div className="flex items-center gap-3">
          <Link
            href="/orders"
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 transition-colors"
          >
            <ArrowLeft size={18} />
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Order #{currentOrder.or_id || currentOrder.id?.substring(0, 8)}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrintInvoice}
            className="px-4 py-2 flex items-center gap-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <Printer size={16} />
            <span className="hidden sm:inline">Print</span>
          </button>
          <button
            onClick={handleGeneratePdf}
            disabled={isGeneratingPdf}
            className="px-4 py-2 flex items-center gap-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            {isGeneratingPdf ? (
              <>
                <Loader size={16} className="animate-spin" />
                <span className="hidden sm:inline">Generating...</span>
              </>
            ) : (
              <>
                <Download size={16} />
                <span className="hidden sm:inline">Download PDF</span>
              </>
            )}
          </button>
          <Link
            href={`/orders/edit/${params.id}`}
            className="px-4 py-2 flex items-center gap-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            <Edit size={16} />
            <span className="hidden sm:inline">Edit Order</span>
          </Link>
        </div>
      </div>

      {/* Order Title for Print */}
      <div className="hidden print:block">
        <h1 className="text-2xl font-bold text-center">
          Order #{currentOrder.or_id || currentOrder.id?.substring(0, 8)}
        </h1>
        <p className="text-center text-gray-500">
          {new Date(currentOrder.orderDate).toLocaleDateString()}
        </p>
      </div>

      {/* Order Summary */}
      <div className="grid grid-cols-2  space-x-5 max-md:flex max-md:flex-col max-md:space-x-0 max-md:space-y-4">
        <div className="glass-card rounded-xl p-6 print:border print:shadow-none">
          <div className="flex flex-col md:flex-row gap-6">
            {/* Enhanced Customer Info */}
            <div className="flex-1 min-w-0">
              <h2 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase mb-3 flex items-center">
                <User size={16} className="mr-2 text-blue-500" />
                Customer Information
              </h2>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 rounded-full overflow-hidden">
                  <Image
                    src={customer.image || getProfileImage(customer.gender)}
                    alt={customer.name || "Customer"}
                    width={48}
                    height={48}
                    className="object-cover w-full h-full"
                  />
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {customer.name ||
                      currentOrder.customerName ||
                      "Unknown Customer"}
                  </p>
                  <Link
                    href={customer.id ? `/customers/${customer.id}` : "#"}
                    className="text-xs text-blue-500 hover:underline"
                  >
                    View customer profile
                  </Link>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Mail size={14} className="text-gray-400" />
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    {customer.email ||
                      currentOrder.customerEmail ||
                      "No email provided"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Phone size={14} className="text-gray-400" />
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    {customer.phone ||
                      currentOrder.customerPhone ||
                      "No phone provided"}
                  </p>
                </div>
                {customer.companyName && (
                  <div className="flex items-center gap-2">
                    <UserCircle size={14} className="text-gray-400" />
                    <p className="text-gray-600 dark:text-gray-400 text-sm">
                      {customer.companyName}
                    </p>
                  </div>
                )}
                <p className="text-gray-500 dark:text-gray-400 text-xs mt-1">
                  Customer ID:{" "}
                  {customer.cus_id ||
                    customer.id?.substring(0, 8) ||
                    currentOrder.customerId?.substring(0, 8)}
                </p>
              </div>
            </div>

            {/* Enhanced Shipping & Billing Address */}
            <div className="flex-1 min-w-0">
              <h2 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase mb-4 flex items-center">
                <MapPin size={16} className="mr-2 text-blue-500" />
                Addresses
              </h2>
              <div className="flex flex-col gap-4">
                {/* Shipping Address */}
                <div className="flex items-start gap-3">
                  <MapPin size={18} className="text-blue-500 mt-1" />
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Shipping Address
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      {formatAddress({
                        street: currentOrder.shippingAddress,
                        city: currentOrder.shippingCity,
                        state: currentOrder.shippingState,
                        postalCode: currentOrder.shippingZip,
                        country: currentOrder.shippingCountry,
                      }) || "No shipping address provided"}
                    </p>
                  </div>
                </div>
                {/* Billing Address */}
                <div className="flex items-start gap-3">
                  <MapPin size={18} className="text-blue-500 mt-1" />
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Billing Address
                    </h3>

                    <p className="text-gray-600 dark:text-gray-400">
                      {customer.address
                        ? formatAddress({
                            street: customer.address,
                            city: customer.city,
                            state: customer.state,
                            postalCode: customer.postalCode,
                            country: customer.country,
                          })
                        : "Same as shipping address"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Order Status */}
        <div className="glass-card rounded-xl p-6 print:border print:shadow-none">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h2 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase mb-3 flex items-center">
                <Truck size={16} className="mr-2 text-blue-500" />
                Order Status
              </h2>
              <div className="space-y-3">
                {/* Status with dropdown */}
                <div className="relative flex items-center w-32">
                  <button
                    onClick={() => setShowStatusDropdown(!showStatusDropdown)}
                    disabled={isUpdatingStatus}
                    className={`inline-flex items-center justify-between px-2 py-1 rounded-lg ${
                      statusStyle.bg
                    } ${
                      statusStyle.text
                    } w-32 text-sm hover:bg-opacity-80 transition-colors ${
                      isUpdatingStatus ? "opacity-70 cursor-not-allowed" : ""
                    }`}
                  >
                    <span className="flex items-center overflow-hidden">
                      {statusStyle.icon}
                      <span className="ml-1 capitalize truncate">
                        {isUpdatingStatus ? (
                          <Loader size={14} className="animate-spin ml-1" />
                        ) : (
                          currentOrder.status
                        )}
                      </span>
                    </span>
                    <ChevronDown size={14} className="ml-1 shrink-0" />
                  </button>

                  {showStatusDropdown && (
                    <div className="absolute top-full left-0 mt-1 w-32 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-10">
                      <ul className="py-1">
                        {statusOptions.map((status) => {
                          const style = getStatusBadge(status);
                          return (
                            <li key={status}>
                              <button
                                onClick={() => handleStatusUpdate(status)}
                                className={`flex items-center justify-between w-full px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 ${style.text}`}
                              >
                                <span className="flex items-center overflow-hidden">
                                  {style.icon}
                                  <span className="ml-1 capitalize truncate">
                                    {status}
                                  </span>
                                </span>
                                {status === currentOrder.status && (
                                  <Check size={14} />
                                )}
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-3 mt-3">
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Order Date
                    </p>
                    <p className="text-gray-900 dark:text-white">
                      {new Date(currentOrder.orderDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Delivery Date
                    </p>
                    <p className="text-gray-900 dark:text-white">
                      {currentOrder.deliveryDate
                        ? new Date(
                            currentOrder.deliveryDate
                          ).toLocaleDateString()
                        : "Not scheduled"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Info */}
            <div>
              <h2 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase mb-3 flex items-center">
                <CreditCard size={16} className="mr-2 text-blue-500" />
                Payment Details
              </h2>
              <div className="space-y-2">
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Payment Method
                  </p>
                  <p className="text-gray-900 dark:text-white capitalize">
                    {currentOrder.paymentMethod || "Not specified"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Payment Status
                  </p>
                  <p className="text-gray-900 dark:text-white capitalize">
                    {currentOrder.paymentStatus || "pending"}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3 mt-3">
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Subtotal
                    </p>
                    <p className="text-gray-900 dark:text-white">
                      ₹{currentOrder.subtotal?.toLocaleString() || "0"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Total
                    </p>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      ₹{currentOrder.total?.toLocaleString() || "0"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Order Items */}
      <div className="glass-card rounded-xl p-6 print:border print:shadow-none">
        <h2 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase mb-4 flex items-center">
          <Package size={16} className="mr-2 text-blue-500" />
          Order Items
        </h2>

        <div className="overflow-x-auto -mx-6">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="px-3 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase w-12">
                  {getColLabel("sr", "SR")}
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  {getColLabel("item", "ITEM")}
                </th>
                {isColEnabled("hsnCode") && (
                  <th className="px-3 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase w-24">
                    {getColLabel("hsnCode", "HSN CODE")}
                  </th>
                )}
                {isColEnabled("qty") && (
                  <th className="px-3 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase w-20">
                    {getColLabel("qty", "QTY")}
                  </th>
                )}
                {isColEnabled("weight") && (
                  <th className="px-3 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase w-24">
                    {getColLabel("weight", "WEIGHT")}
                  </th>
                )}
                {isColEnabled("unit") && (
                  <th className="px-3 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase w-16">
                    {getColLabel("unit", "UNIT")}
                  </th>
                )}
                {isColEnabled("carton") && (
                  <th className="px-3 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase w-24">
                    {getColLabel("carton", "CARTOON")}
                  </th>
                )}
                {isColEnabled("rate") && (
                  <th className="px-3 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase w-28">
                    {getColLabel("rate", "RATE (₹)")}
                  </th>
                )}
                {isColEnabled("amount") && (
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase w-32">
                    {getColLabel("amount", "AMOUNT (₹)")}
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {currentOrder.items?.map((item: any, index: number) => (
                <tr
                  key={item.id || index}
                  className="border-b border-gray-200 dark:border-gray-700"
                >
                  <td className="px-3 py-4 text-center text-sm font-semibold text-gray-600 dark:text-gray-400">
                    {index + 1}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center">
                      <div className="w-10 h-10 flex-shrink-0 mr-3 bg-gray-100 dark:bg-gray-700 rounded-md flex items-center justify-center overflow-hidden">
                        {item.productImageUrl ? (
                          <Image
                            src={getProductImageUrl(item)}
                            alt={item.productName || item.name}
                            width={40}
                            height={40}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              // Fallback if image fails to load
                              (e.target as HTMLImageElement).src =
                                "/placeholder-product.png";
                            }}
                          />
                        ) : (
                          <Package size={18} className="text-gray-400" />
                        )}
                      </div>
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">
                          {item.productName || item.name || "Unnamed Product"}
                        </div>
                        {item.productId && (
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            ID: {item.productId?.substring(0, 8)}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  {isColEnabled("hsnCode") && (
                    <td className="px-3 py-4 text-center text-sm text-gray-700 dark:text-gray-300 font-mono">
                      {item.hsnCode || "-"}
                    </td>
                  )}
                  {isColEnabled("qty") && (
                    <td className="px-3 py-4 text-right text-sm font-semibold text-gray-900 dark:text-white">
                      {item.quantity}
                    </td>
                  )}
                  {isColEnabled("weight") && (
                    <td className="px-3 py-4 text-right text-sm text-gray-700 dark:text-gray-300 font-mono">
                      {item.weight !== undefined && item.weight !== null
                        ? Number(item.weight).toFixed(2)
                        : "-"}
                    </td>
                  )}
                  {isColEnabled("unit") && (
                    <td className="px-3 py-4 text-center">
                      <span className="inline-block px-2 py-0.5 text-xs font-semibold uppercase bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded">
                        {item.unit || "-"}
                      </span>
                    </td>
                  )}
                  {isColEnabled("carton") && (
                    <td className="px-3 py-4 text-right text-sm text-gray-700 dark:text-gray-300">
                      {item.carton !== undefined && item.carton !== null
                        ? item.carton
                        : "-"}
                    </td>
                  )}
                  {isColEnabled("rate") && (
                    <td className="px-3 py-4 text-right text-sm text-gray-900 dark:text-white">
                      ₹{(item.price || item.unitPrice)?.toLocaleString()}
                    </td>
                  )}
                  {isColEnabled("amount") && (
                    <td className="px-4 py-4 text-right text-sm font-semibold text-gray-900 dark:text-white">
                      ₹{Number(item.total)?.toLocaleString()}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
            {(() => {
              const footerColSpan = [
                true,
                true,
                isColEnabled("hsnCode"),
                isColEnabled("qty"),
                isColEnabled("weight"),
                isColEnabled("unit"),
                isColEnabled("carton"),
              ].filter(Boolean).length;
              const hasRateAndAmount = isColEnabled("rate") && isColEnabled("amount");

              return (
                <tfoot>
                  <tr className="border-t border-gray-200 dark:border-gray-700">
                    <td colSpan={footerColSpan} className="px-6 py-4"></td>
                    <td className="px-6 py-4 text-right text-gray-700 dark:text-gray-300">
                      Subtotal
                    </td>
                    <td className="px-6 py-4 text-right font-medium text-gray-900 dark:text-white">
                      ₹{currentOrder.subtotal?.toLocaleString() || "0"}
                    </td>
                  </tr>
                  {currentOrder.discount > 0 && (
                    <tr>
                      <td colSpan={footerColSpan} className="px-6 py-1"></td>
                      <td className="px-6 py-1 text-right text-gray-700 dark:text-gray-300">
                        Discount
                      </td>
                      <td className="px-6 py-1 text-right font-medium text-green-600 dark:text-green-400">
                        -₹{currentOrder.discount?.toLocaleString()}
                      </td>
                    </tr>
                  )}
                  {currentOrder.tax > 0 && (
                    <tr>
                      <td colSpan={footerColSpan} className="px-6 py-1"></td>
                      <td className="px-6 py-1 text-right text-gray-700 dark:text-gray-300">
                        Tax
                      </td>
                      <td className="px-6 py-1 text-right font-medium text-gray-900 dark:text-white">
                        ₹{Number(currentOrder.tax)?.toFixed(2).toLocaleString()}
                      </td>
                    </tr>
                  )}
                  <tr>
                    <td colSpan={footerColSpan} className="px-6 py-4"></td>
                    <td className="px-6 py-4 text-right text-lg font-semibold text-gray-900 dark:text-white">
                      Total
                    </td>
                    <td className="px-6 py-4 text-right text-lg font-bold text-gray-900 dark:text-white">
                      ₹{currentOrder.total?.toLocaleString() || "0"}
                    </td>
                  </tr>
                </tfoot>
              );
            })()}
          </table>
        </div>
      </div>

      {/* Notes */}
      {currentOrder.notes && (
        <div className="glass-card rounded-xl p-6 print:border print:shadow-none">
          <h2 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase mb-3">
            Order Notes
          </h2>
          <p className="text-gray-900 dark:text-white whitespace-pre-line">
            {currentOrder.notes}
          </p>
        </div>
      )}

      {/* Print footer */}
      <div className="hidden print:block mt-8 text-center text-sm text-gray-500">
        <p>Thank you for your business!</p>
        <p className="mt-1">
          This is a computer-generated document. No signature is required.
        </p>
      </div>
    </motion.div>
  );
}
