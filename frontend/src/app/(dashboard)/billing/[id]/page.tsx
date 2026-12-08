"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Download,
  Printer,
  CircleCheck,
  Clock,
  AlertCircle,
  X,
  ChevronDown,
  Edit,
  CreditCard,
  FileText,
} from "lucide-react";
import Image from "next/image";
import { generateInvoicePdf } from "@/utils/generateInvoicePdf";
import { toast } from "@/utils/toast";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { fetchBillById, recordBillPayment } from "@/store/slices/billSlice";
import { fetchInvoiceSettings } from "@/store/slices/invoiceSettingsSlice";
import ActionMenu from "@/components/ui/ActionMenu";
import apiService from "@/utils/api";

type InvoiceStatus = "paid" | "pending" | "overdue" | "cancelled";

interface InvoiceItem {
  id: string;
  description: string;
  hsnCode?: string;
  quantity: number;
  weight?: number;
  unit?: string;
  carton?: number;
  unitPrice: number;
  total: number;
}

interface Invoice {
  id: string;
  billNumber: string;
  customer: {
    name: string;
    email: string;
    phone: string;
    avatar?: string;
    companyName?: string;
  };
  issueDate: string;
  dueDate: string;
  items: InvoiceItem[];
  subTotal: number;
  tax: number;
  total: number;
  status: InvoiceStatus;
  orderId?: string;
  paymentMethod: string;
  billingAddress: {
    street: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
  notes?: string;
  applyGst?: boolean;
  gstRate?: number;
  paymentHistory?: {
    date: string;
    amount: number;
    method: string;
    reference: string;
  }[];
}

// Component for rendering the invoice status badge
const StatusBadge = ({ status }: { status: InvoiceStatus }) => {
  const getStatusDetails = (status: InvoiceStatus) => {
    switch (status) {
      case "paid":
        return {
          bgColor: "bg-green-100 dark:bg-green-500/10",
          textColor: "text-green-600 dark:text-green-400",
          icon: <CircleCheck size={14} />,
        };
      case "pending":
        return {
          bgColor: "bg-yellow-100 dark:bg-yellow-500/10",
          textColor: "text-yellow-600 dark:text-yellow-400",
          icon: <Clock size={14} />,
        };
      case "overdue":
        return {
          bgColor: "bg-red-100 dark:bg-red-500/10",
          textColor: "text-red-600 dark:text-red-400",
          icon: <AlertCircle size={14} />,
        };
      case "cancelled":
        return {
          bgColor: "bg-gray-100 dark:bg-gray-700/50",
          textColor: "text-gray-600 dark:text-gray-400",
          icon: <X size={14} />,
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

// Component for the payment history section
const PaymentHistory = ({
  payments,
  totalAmount,
  onRecordPayment,
}: {
  payments?: {
    date: string;
    amount: number;
    method: string;
    reference: string;
  }[];
  totalAmount: number;
  onRecordPayment: () => void;
}) => {
  const totalPaid =
    payments?.reduce((sum, payment) => sum + payment.amount, 0) || 0;
  const balance = totalAmount - totalPaid;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-base font-semibold text-gray-900 dark:text-white">
          Payment History
        </h3>
        {balance > 0 && (
          <button
            onClick={onRecordPayment}
            className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
          >
            Record Payment
          </button>
        )}
      </div>

      {payments && payments.length > 0 ? (
        <div className="space-y-3">
          {payments.map((payment, index) => (
            <div
              key={index}
              className="flex justify-between p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg"
            >
              <div>
                <div className="text-sm font-medium text-gray-900 dark:text-white">
                  {payment.method}
                </div>
                <div className="text-xs text-gray-500">
                  Ref: {payment.reference}
                </div>
                <div className="text-xs text-gray-500">{payment.date}</div>
              </div>
              <div className="text-right font-medium text-gray-900 dark:text-white">
                ₹{payment.amount.toFixed(2)}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg text-center">
          <div className="text-gray-500 mb-2">No payments recorded yet</div>
        </div>
      )}

      <div className="mt-6 space-y-2 pt-3 border-t dark:border-gray-700">
        <div className="flex justify-between text-sm">
          <span className="text-gray-500">Total Invoice Value:</span>
          <span className="font-medium text-gray-900 dark:text-white">
            ₹{Number(totalAmount || 0).toFixed(2)}
          </span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-500">Total Paid:</span>
          <span className="font-medium text-gray-900 dark:text-white">
            ₹{totalPaid.toFixed(2)}
          </span>
        </div>
        <div className="flex justify-between pt-2 border-t dark:border-gray-700">
          <span className="text-gray-500">Balance:</span>
          <span className="font-bold text-blue-600 dark:text-blue-400">
            ₹{balance.toFixed(2)}
          </span>
        </div>
      </div>
    </div>
  );
};

// Component for the invoice items table
const InvoiceItems = ({
  items,
  subTotal,
  tax,
  total,
  customColumns,
}: {
  items: InvoiceItem[];
  subTotal: number;
  tax: number;
  total: number;
  customColumns?: any[];
}) => {
  // Calculate if GST is applied using the same logic from PDF service
  const isGstApplied = () => {
    if (subTotal <= 0 || tax <= 0) return false;
    return true;
  };

  // Calculate the GST rate if applied
  const calculateGstRate = () => {
    if (subTotal <= 0 || tax <= 0) return 0;
    const gstRate = (tax / subTotal) * 100;
    return Number(gstRate.toFixed(1)); // Round to 1 decimal place
  };

  const gstApplied = isGstApplied();
  const gstRate = calculateGstRate();

  const defaultBillCols = [
    { key: "sr", label: "SR", enabled: true, align: "center", widthClass: "w-12 text-center px-3" },
    { key: "item", label: "DESCRIPTION", enabled: true, align: "left", widthClass: "text-left px-4" },
    { key: "hsnCode", label: "HSN CODE", enabled: true, align: "center", widthClass: "w-24 text-center px-3" },
    { key: "qty", label: "QTY", enabled: true, align: "right", widthClass: "w-20 text-right px-3" },
    { key: "weight", label: "WEIGHT", enabled: true, align: "right", widthClass: "w-24 text-right px-3" },
    { key: "unit", label: "UNIT", enabled: true, align: "center", widthClass: "w-14 text-center px-3" },
    { key: "carton", label: "CARTOON", enabled: true, align: "right", widthClass: "w-20 text-right px-3" },
    { key: "rate", label: "UNIT PRICE", enabled: true, align: "right", widthClass: "w-28 text-right px-3" },
    { key: "amount", label: "TOTAL", enabled: true, align: "right", widthClass: "w-32 text-right px-4" },
  ];

  let activeCols = defaultBillCols;
  if (customColumns && Array.isArray(customColumns) && customColumns.length > 0) {
    const customMap = new Map(customColumns.map((c: any) => [c.key, c]));
    activeCols = defaultBillCols
      .map((def) => {
        const custom: any = customMap.get(def.key);
        if (custom) {
          return {
            ...def,
            label: custom.label || def.label,
            enabled: custom.enabled !== undefined ? custom.enabled : def.enabled,
          };
        }
        return def;
      })
      .filter((col) => col.enabled !== false);
  }

  if (activeCols.length === 0) {
    activeCols = defaultBillCols.filter((c) => c.key === "sr" || c.key === "item" || c.key === "amount");
  }

  const footerColSpan = Math.max(1, activeCols.length - 1);

  return (
    <div className="overflow-x-auto -mx-6">
      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-200 dark:border-gray-700">
            {activeCols.map((col) => (
              <th
                key={col.key}
                className={`py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase ${col.widthClass}`}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((item, idx) => (
            <tr
              key={item.id || idx}
              className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors"
            >
              {activeCols.map((col) => {
                if (col.key === "sr") {
                  return (
                    <td
                      key={col.key}
                      className="px-3 py-4 text-center text-sm font-semibold text-gray-600 dark:text-gray-400"
                    >
                      {idx + 1}
                    </td>
                  );
                }
                if (col.key === "item") {
                  return (
                    <td
                      key={col.key}
                      className="px-4 py-4 text-sm font-medium text-gray-900 dark:text-white"
                    >
                      {item.description}
                    </td>
                  );
                }
                if (col.key === "hsnCode") {
                  return (
                    <td
                      key={col.key}
                      className="px-3 py-4 text-center text-sm text-gray-600 dark:text-gray-400 font-mono"
                    >
                      {item.hsnCode || "-"}
                    </td>
                  );
                }
                if (col.key === "qty") {
                  return (
                    <td
                      key={col.key}
                      className="px-3 py-4 text-sm text-right font-semibold text-gray-900 dark:text-white"
                    >
                      {item.quantity}
                    </td>
                  );
                }
                if (col.key === "weight") {
                  return (
                    <td
                      key={col.key}
                      className="px-3 py-4 text-sm text-right text-gray-700 dark:text-gray-300 font-mono"
                    >
                      {item.weight !== undefined && item.weight !== null
                        ? Number(item.weight).toFixed(2)
                        : "-"}
                    </td>
                  );
                }
                if (col.key === "unit") {
                  return (
                    <td key={col.key} className="px-3 py-4 text-center">
                      <span className="inline-block px-1.5 py-0.5 text-[10px] font-bold uppercase bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded">
                        {item.unit || "KG"}
                      </span>
                    </td>
                  );
                }
                if (col.key === "carton") {
                  return (
                    <td
                      key={col.key}
                      className="px-3 py-4 text-sm text-right text-gray-700 dark:text-gray-300"
                    >
                      {item.carton !== undefined && item.carton !== null
                        ? item.carton
                        : "-"}
                    </td>
                  );
                }
                if (col.key === "rate") {
                  return (
                    <td
                      key={col.key}
                      className="px-3 py-4 text-sm text-right text-gray-700 dark:text-gray-300"
                    >
                      ₹{Number(item.unitPrice || 0).toFixed(2)}
                    </td>
                  );
                }
                if (col.key === "amount") {
                  return (
                    <td
                      key={col.key}
                      className="px-4 py-4 text-sm text-right text-gray-900 dark:text-white font-semibold"
                    >
                      ₹{Number(item.total || 0).toFixed(2)}
                    </td>
                  );
                }
                return null;
              })}
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td
              colSpan={footerColSpan}
              className="px-6 py-2 text-right text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Subtotal:
            </td>
            <td className="px-6 py-2 text-right text-sm font-medium text-gray-700 dark:text-gray-300">
              ₹{Number(subTotal || 0).toFixed(2)}
            </td>
          </tr>
          {/* Only show tax row if GST is applied */}
          {gstApplied && (
            <tr>
              <td
                colSpan={footerColSpan}
                className="px-6 py-2 text-right text-sm text-gray-500"
              >
                GST ({gstRate}%):
              </td>
              <td className="px-6 py-2 text-right text-sm text-gray-700 dark:text-gray-300">
                ₹{Number(tax || 0).toFixed(2)}
              </td>
            </tr>
          )}
          <tr>
            <td
              colSpan={footerColSpan}
              className="px-6 py-3 text-right text-base font-semibold text-gray-900 dark:text-white"
            >
              Total:
            </td>
            <td className="px-6 py-3 text-right text-base font-bold text-gray-900 dark:text-white">
              ₹{Number(total || 0).toFixed(2)}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
};

// Main component
export default function InvoiceDetailsPage() {
  const params = useParams() as {
    id: string;
    [key: string]: string | undefined;
  };
  const router = useRouter();
  const invoiceId = params.id;
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  // Get data from Redux
  const dispatch = useAppDispatch();
  const {
    currentBill: billData,
    loading,
    error,
  } = useAppSelector((state: any) => state.bill) as any;

  const { settings: invoiceSettings } = useAppSelector(
    (state) => state.invoiceSettings
  );

  useEffect(() => {
    dispatch(fetchInvoiceSettings());
  }, [dispatch]);

  // State for formatted invoice data
  const [invoice, setInvoice] = useState<Invoice | null>(null);

  // Fetch bill data on component mount using Redux
  useEffect(() => {
    const fetchBill = async () => {
      if (!invoiceId) return;

      try {
        await dispatch(fetchBillById(invoiceId)).unwrap();
      } catch (err) {
        console.error("Error fetching bill:", err);
        toast.error("Could not load bill details");
      }
    };

    fetchBill();
  }, [dispatch, invoiceId]);

  // Transform bill data from Redux to invoice format for UI
  useEffect(() => {
    if (!billData) return;

    // Check if GST is applied
    const isGstApplied = billData.tax > 0;

    setInvoice({
      id: billData.id,
      billNumber:
        billData.billNumber || (billData.id ? billData.id.substring(0, 8) : ""),
      customer: {
        name: billData.customerName || "Customer",
        email: billData.customerEmail || "",
        phone: billData.customerPhone || "",
        companyName: billData.companyName || "",
      },
      issueDate: billData.issueDate || new Date().toISOString(),
      dueDate: billData.dueDate || new Date().toISOString(),
      items: Array.isArray(billData.items)
        ? billData.items.map((item: any) => ({
            id: item.id || `item-${Math.random().toString(36).substring(2, 9)}`,
            description: item.description || "Item",
            quantity: item.quantity || 1,
            unitPrice: item.unitPrice || 0,
            total: item.total || 0,
          }))
        : [],
      subTotal: billData.subtotal || 0,
      tax: billData.tax || 0,
      total: billData.total || 0,
      status:
        billData.paymentStatus === "paid"
          ? "paid"
          : billData.paymentStatus === "partial"
          ? "pending"
          : new Date(billData.dueDate) < new Date()
          ? "overdue"
          : "pending",
      orderId: billData.invoiceId,
      paymentMethod: billData.paymentMethod || "Bank Transfer",
      billingAddress: {
        street: billData.billingAddress?.street || "",
        city: billData.billingAddress?.city || "",
        state: billData.billingAddress?.state || "",
        zip:
          billData.billingAddress?.postalCode ||
          billData.billingAddress?.zip ||
          "",
        country: billData.billingAddress?.country || "India",
      },
      notes: billData.notes || "",
      applyGst: isGstApplied,
      gstRate: isGstApplied
        ? Number(((billData.tax / billData.subtotal) * 100).toFixed(1))
        : 0,
      paymentHistory: Array.isArray(billData.payments)
        ? billData.payments.map((payment: any) => ({
            date: payment.date || new Date().toISOString().split("T")[0],
            amount: payment.amount || 0,
            method: payment.method || "Unknown",
            reference: payment.reference || "",
          }))
        : [],
    });
  }, [billData]);

  const handleRecordPayment = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);
    const amount = parseFloat(formData.get("amount") as string);
    const method = formData.get("paymentMethod") as string;
    const reference = formData.get("reference") as string;

    try {
      // Use Redux action to record payment
      await dispatch(
        recordBillPayment({
          id: invoiceId,
          paymentData: { amount, method, reference },
        })
      ).unwrap();

      // Refresh bill data
      await dispatch(fetchBillById(invoiceId)).unwrap();
      toast.success("Payment recorded successfully");
      setShowPaymentModal(false);
    } catch (err) {
      console.error("Error recording payment:", err);
      toast.error("Failed to record payment");
    }
  };

  const handleDownloadInvoice = () => {
    if (!invoice) return;

    // Create invoice data structure from the current invoice
    const invoiceData = {
      id: invoice.billNumber || (invoice as any).invoiceId || invoice.id,
      billNumber: invoice.billNumber,
      date: invoice.issueDate,
      dueDate: invoice.dueDate,
      customerName: invoice.customer.name,
      customerEmail: invoice.customer.email,
      customerPhone: invoice.customer.phone,
      companyName: invoice.customer.companyName,
      customerAddress: {
        street: invoice.billingAddress.street,
        city: invoice.billingAddress.city,
        state: invoice.billingAddress.state,
        zip: invoice.billingAddress.zip,
        country: invoice.billingAddress.country,
      },
      items: invoice.items,
      subtotal: invoice.subTotal,
      tax: invoice.tax,
      total: invoice.total,
      notes: invoice.notes,
      paymentMethod: invoice.paymentMethod,
      status: invoice.status,
    };

    generateInvoicePdf(invoiceData);
    toast.success("Invoice downloaded successfully");
  };

  // Show loading state
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="flex flex-col items-center">
          <svg
            className="animate-spin h-8 w-8 text-blue-500"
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
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Loading bill details...
          </p>
        </div>
      </div>
    );
  }

  // Show error state
  if (error || !invoice) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <div className="p-4 bg-red-50 dark:bg-red-900/10 text-red-600 dark:text-red-400 rounded-lg mb-4">
          {error || "Failed to load bill details"}
        </div>
        <button
          onClick={() => router.push("/billing")}
          className="px-4 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
        >
          Return to Billing
        </button>
      </div>
    );
  }

  const handlePrintInvoice = async () => {
    try {
      try {
        
  
  
        // Create a PDF blob using the same endpoint as the download function
        const response = await apiService.get(`/bills/${params.id}/pdf`, {
          responseType: "blob",
        });
  
        // Convert blob to object URL safely
        const raw = (response as any)?.data || response;
        const blob = raw instanceof Blob ? raw : new Blob([raw], { type: "application/pdf" });
        const pdfUrl = URL.createObjectURL(blob);
  
        // Open in a new tab
        const printWindow = window.open(pdfUrl);
  
        if (!printWindow) {
          toast.error("Please allow pop-ups to print invoice");
          return;
        }
  
        // When the window is loaded, trigger print
        printWindow.onload = () => {
          printWindow.print();
        };
  
        toast.success("Invoice opened for printing");
      } catch (error) {
        console.error("Error preparing invoice:", error);
        toast.error("Failed to prepare invoice for printing");
      } 
    } catch (error) {
      console.error("Error printing invoice:", error);
      toast.error("Failed to print invoice");
      
    }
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
            href="/billing"
            className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
          >
            <ArrowLeft size={16} />
            <span>Back to Invoices</span>
          </Link>
        </div>
        <div className="flex items-center gap-2">
          <ActionMenu
            items={[
              {
                label: "Edit Invoice",
                icon: <Edit size={16} className="text-amber-500" />,
                onClick: () => router.push(`/billing/edit/${params.id}`),
              },
              {
                label: "Print Invoice",
                icon: <Printer size={16} className="text-purple-500" />,
                onClick: handlePrintInvoice,
              },
              {
                label: "Download PDF",
                icon: <FileText size={16} className="text-green-500" />,
                onClick: handleDownloadInvoice,
              },
            ]}
            align="start"
            triggerIcon={
              <div className="flex items-center gap-1 px-3 py-1.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600">
                <span>Actions</span>
                <ChevronDown size={14} />
              </div>
            }
          />
        </div>
      </div>

      {/* Status and Info Card */}
      <div className="glass-card rounded-xl p-6 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Side - Invoice Info */}
          <div className="space-y-6">
            <div className="flex justify-between items-start">
              <div>
                <div className="text-sm font-medium text-gray-500 mb-1">
                  Invoice Status
                </div>
                <StatusBadge status={invoice.status} />
              </div>
              <div className="text-right">
                <div className="text-sm font-medium text-gray-500 mb-1">
                  Amount Due
                </div>
                <div className="text-xl font-semibold text-blue-600 dark:text-blue-400">
                  ₹
                  {(
                    invoice.total -
                    (invoice.paymentHistory?.reduce(
                      (sum, payment) => sum + payment.amount,
                      0
                    ) || 0)
                  ).toFixed(2)}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t dark:border-gray-700">
              <div>
                <div className="text-xs text-gray-500 mb-1">Billed To</div>
                <div className="text-sm font-medium text-gray-900 dark:text-white mb-1">
                  {invoice.customer.name}
                </div>
                {invoice.customer.companyName && (
                  <div className="text-sm text-gray-700 dark:text-gray-300 mb-1">
                    {invoice.customer.companyName}
                  </div>
                )}
                <div className="text-xs text-gray-500">
                  {invoice.customer.email}
                </div>
                <div className="text-xs text-gray-500">
                  {invoice.customer.phone}
                </div>
              </div>

              <div>
                <div className="text-xs text-gray-500 mb-1">
                  Billing Address
                </div>
                <address className="not-italic text-sm text-gray-700 dark:text-gray-300">
                  {invoice.billingAddress.street}
                  <br />
                  {invoice.billingAddress.city}, {invoice.billingAddress.state}{" "}
                  {invoice.billingAddress.zip}
                  <br />
                  {invoice.billingAddress.country}
                </address>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <div className="text-xs text-gray-500 mb-1">Payment Method</div>
                <div className="text-sm text-gray-700 dark:text-gray-300">
                  {invoice.paymentMethod}
                </div>
              </div>
              {invoice.orderId && (
                <div>
                  <div className="text-xs text-gray-500 mb-1">Order ID</div>
                  <div className="text-sm">
                    <Link
                      href={`/orders/${invoice.orderId}`}
                      className="text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      {invoice.orderId}
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Side - Payment History */}
          <div className="lg:border-l lg:pl-8 dark:border-gray-700">
            <PaymentHistory
              payments={invoice.paymentHistory}
              totalAmount={invoice.total}
              onRecordPayment={() => setShowPaymentModal(true)}
            />
          </div>
        </div>
      </div>

      {/* Invoice Items */}
      <div className="glass-card rounded-xl p-6">
        <h2 className="text-base font-semibold mb-4 text-gray-900 dark:text-white">
          Invoice Items
        </h2>
        <InvoiceItems
          items={invoice.items}
          subTotal={invoice.subTotal}
          tax={invoice.tax}
          total={invoice.total}
          customColumns={
            invoiceSettings?.additionalFields?.itemColumns ||
            invoiceSettings?.additionalFields?.challanColumns
          }
        />
      </div>

      {/* Notes */}
      {invoice.notes && (
        <div className="glass-card rounded-xl p-6">
          <h2 className="text-base font-semibold mb-4 text-gray-900 dark:text-white">
            Notes
          </h2>
          <p className="text-sm text-gray-700 dark:text-gray-300">
            {invoice.notes}
          </p>
        </div>
      )}

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-md p-6 shadow-xl">
            <div className="mb-5">
              <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">
                Record Payment
              </h3>
              <p className="text-sm text-gray-500">
                Record a payment for bill #{invoiceId}
              </p>
            </div>

            <form onSubmit={handleRecordPayment}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                    Amount
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500">
                      ₹
                    </span>
                    <input
                      type="number"
                      name="amount"
                      className="w-full pl-8 p-2 border border-gray-200 dark:border-gray-700 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                      step="0.01"
                      min="0.01"
                      max={
                        invoice.total -
                        (invoice.paymentHistory?.reduce(
                          (sum, payment) => sum + payment.amount,
                          0
                        ) || 0)
                      }
                      defaultValue={
                        (
                          invoice.total -
                          (invoice.paymentHistory?.reduce(
                            (sum, payment) => sum + payment.amount,
                            0
                          ) || 0)
                        ).toFixed(2) || ""
                      }
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                    Payment Method
                  </label>
                  <select
                    name="paymentMethod"
                    className="w-full p-2 border border-gray-200 dark:border-gray-700 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    required
                  >
                    <option value="Credit Card">Credit Card</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Cash">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                    Reference Number
                  </label>
                  <input
                    type="text"
                    name="reference"
                    className="w-full p-2 border border-gray-200 dark:border-gray-700 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    placeholder="e.g., Transaction ID, Check #"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(false)}
                  className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-gray-700 dark:text-gray-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors"
                >
                  Record Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </motion.div>
  );
}
