"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Download,
  Upload,
  Calendar,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  DollarSign,
  AlertCircle,
  CreditCard,
  ShoppingCart,
  Check,
  Clock,
  TrendingUp,
  Search,
  SlidersHorizontal,
  FileText,
  TrendingDown,
  MoreVertical,
  X,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import {
  fetchBills,
  fetchBillsByDateRange,
  recordBillPayment,
} from "@/store/slices/billSlice";
import BillsTable from "@/components/billing/BillsTable";
import DateRangePicker from "@/components/ui/DateRangePicker";
import { formatCurrency, formatIndianCurrency } from "@/utils/formatters";
import { generateCSV, billCSVHeaders } from "@/utils/csvHelper";
import BillCSVImport from "@/components/billing/BillCSVImport";
import apiService from "@/utils/api";
import { toast } from "@/utils/toast";
import ActionMenu from "@/components/ui/ActionMenu";
import Link from "next/link";
import { saveAs } from "file-saver";

export default function BillingPage() {
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(false);
  const [bills, setBills] = useState<any[]>([]);
  const [billsError, setBillsError] = useState<string | null>(null);
  const [billsLoading, setBillsLoading] = useState(false);

  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    endDate: new Date(),
  });
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");
  const [filters, setFilters] = useState<{
    type: string[];
    status: string[];
    dateRange: { start: string; end: string };
    amountRange: { min: string; max: string };
  }>({
    type: [],
    status: [],
    dateRange: { start: "", end: "" },
    amountRange: { min: "", max: "" },
  });

  const [activeActionMenu, setActiveActionMenu] = useState<string | null>(null);
  const [menuPosition, setMenuPosition] = useState("right");
  const [menuVerticalPosition, setMenuVerticalPosition] = useState("bottom");

  const toggleActionMenu = (billId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    setActiveActionMenu(activeActionMenu === billId ? null : billId);

    const rect = (event.target as HTMLElement).getBoundingClientRect();
    setMenuPosition(rect.right > window.innerWidth - 200 ? "right" : "left");
    setMenuVerticalPosition(
      rect.bottom > window.innerHeight - 200 ? "top" : "bottom"
    );
  };

  useEffect(() => {
    const handleClickOutside = () => setActiveActionMenu(null);
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleApplyFilters = (newFilters: any) => {
    setFilters(newFilters);
    setShowFilters(false);
  };

  console.log("bills", bills);
  const stats = {
    totalAmount: bills.reduce((sum, bill) => sum + Number(bill.total || 0), 0),
    pendingAmount: bills.reduce(
      (sum, bill) => sum + Math.abs(Number(bill.amountRemaining || 0)),
      0
    ),
    amountToPay: bills
      .filter(
        (bill) => bill.billType === "purchase" && bill.paymentStatus !== "paid"
      )
      .reduce(
        (sum, bill) => sum + Math.abs(Number(bill.amountRemaining || 0)),
        0
      ),
    amountToReceive: bills
      .filter(
        (bill) => bill.billType === "sales" && bill.paymentStatus !== "paid"
      )
      .reduce(
        (sum, bill) => sum + Math.abs(Number(bill.amountRemaining || 0)),
        0
      ),
    totalBills: bills.length,
    salesBills: bills.filter((bill) => bill.billType === "sales").length,
    purchaseBills: bills.filter((bill) => bill.billType === "purchase").length,
    paidBills: bills.filter((bill) => bill.paymentStatus === "paid").length,
    unpaidBills: bills.filter((bill) => bill.paymentStatus === "unpaid").length,
    partialBills: bills.filter((bill) => bill.paymentStatus === "partial")
      .length,
  };

  console.log("stats", stats);
  const fetchBillsData = async () => {
    setBillsLoading(true);
    try {
      // Create a clean params object
      const params: any = {
        startDate: dateRange.startDate.toISOString().split("T")[0],
        endDate: dateRange.endDate.toISOString().split("T")[0],
        search: debouncedSearchQuery,
      };

      // Add payment status filter if selected
      if (filters.status.length > 0) {
        params.paymentStatus = filters.status.join(",");
      }

      // Add bill type filter if selected
      // Make sure to send a valid format that the backend can process
      if (filters.type.length > 0) {
        params.type = filters.type.join(",");
      }

      const response = await apiService.get("/bills", { params });
      setBills(response.data.bills || []);
      setBillsError(null);
    } catch (error: any) {
      console.error("Error fetching bills:", error);
      setBillsError(error.response?.data?.message || "Failed to fetch bills");
      setBills([]);
    } finally {
      setBillsLoading(false);
    }
  };

  // Modified handler for marking a bill as fully paid - using Redux slice
  const handleMarkFullPayment = async (billId: string) => {
    try {
      setLoading(true);
      const bill = bills.find((b) => b.id === billId);

      if (!bill) {
        toast.error("Bill not found");
        return;
      }

      // Calculate remaining amount to be paid
      const amountRemaining = bill.amountRemaining || 0;

      if (amountRemaining <= 0) {
        toast.info("This bill is already fully paid");
        return;
      }

      // Create payment data
      const paymentData = {
        amount: amountRemaining,
        paymentMethod: "cash",
        paymentDate: new Date().toISOString().split("T")[0],
        notes: "Marked as fully paid",
      };

      // Use the Redux action instead of direct API call
      await dispatch(recordBillPayment({ id: billId, paymentData })).unwrap();

      // Refresh the bills data
      fetchBillsData();
    } catch (error) {
      console.error("Error recording payment:", error);
      toast.error("Failed to record payment");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBillsData();
  }, [dateRange, debouncedSearchQuery, filters.status, filters.type]);

  const handleExportCSV = async () => {
    try {
      setLoading(true);
      const response = await apiService.get("/bills?limit=1000");

      console.log("Exporting bills:", response.data.bills);

      if (response.data?.bills?.length) {
        const csv = generateCSV(response.data.bills, billCSVHeaders);

        const blob = new Blob([csv], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `bills_export_${
          new Date().toISOString().split("T")[0]
        }.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        toast.success(`Exported ${response.data.bills.length} bills`);
      } else {
        toast.error("No bills to export");
      }
    } catch (error) {
      console.error("Error exporting bills:", error);
      toast.error("Failed to export bills");
    } finally {
      setLoading(false);
    }
  };

  const handleDateRangeChange = (range: { startDate: Date; endDate: Date }) => {
    setDateRange(range);
    setIsDatePickerOpen(false);
  };

  const handleDownloadPDF = async (billId: string) => {
    try {
      setLoading(true);
      const response = await apiService.get(`/bills/${billId}/pdf`, {
        responseType: "blob",
      });
      const raw = (response as any)?.data || response;
      const blob = raw instanceof Blob ? raw : new Blob([raw], { type: "application/pdf" });
      const targetBill = bills.find((b: any) => b.id === billId);
      const rawInvNo = String(targetBill?.billNumber || targetBill?.invoiceId || billId).trim();
      const digitsMatch = rawInvNo.match(/(\d+)$/);
      const invFilename = /^INV-/i.test(rawInvNo)
        ? rawInvNo.toUpperCase()
        : /^(BILL|INVOICE)[-_ ]?/i.test(rawInvNo) && digitsMatch
        ? `INV-${digitsMatch[1]}`
        : `INV-${rawInvNo}`;
      saveAs(blob, `${invFilename}.pdf`);
      toast.success("PDF downloaded");
    } catch (error) {
      console.error("Error downloading PDF:", error);
      toast.error("Failed to download PDF");
    } finally {
      setLoading(false);
    }
  };

  const formatDatePeriod = (startDate: Date, endDate: Date): string => {
    const formatOptions: Intl.DateTimeFormatOptions = {
      day: "numeric",
      month: "short",
      year: "numeric",
    };

    const start = startDate.toLocaleDateString("en-US", formatOptions);
    const end = endDate.toLocaleDateString("en-US", formatOptions);

    if (
      startDate.getMonth() === endDate.getMonth() &&
      startDate.getFullYear() === endDate.getFullYear()
    ) {
      if (
        startDate.getDate() === 1 &&
        endDate.getDate() ===
          new Date(endDate.getFullYear(), endDate.getMonth() + 1, 0).getDate()
      ) {
        return `${new Intl.DateTimeFormat("en-US", {
          month: "long",
          year: "numeric",
        }).format(startDate)}`;
      }
    }

    if (startDate.getFullYear() === endDate.getFullYear()) {
      const startMonth = startDate.toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
      });
      return `${startMonth} - ${end}`;
    }

    return `${start} - ${end}`;
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div className="flex flex-wrap gap-2 justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Billing & Invoices
        </h1>
        <div className="flex gap-2 flex-wrap">
          <Link
            href="/billing/add?type=sales"
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2"
          >
            <Plus size={16} />
            Sales Invoice
          </Link>
          <Link
            href="/billing/add?type=purchase"
            className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors flex items-center gap-2"
          >
            <Plus size={16} />
            Purchase Invoice
          </Link>

          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setIsImportModalOpen(true)}
              className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors flex items-center gap-2"
            >
              <Upload size={16} />
              Import CSV
            </button>
            <button
              onClick={handleExportCSV}
              disabled={loading || bills.length === 0}
              className={`px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors flex items-center gap-2 ${
                loading || bills.length === 0
                  ? "opacity-50 cursor-not-allowed"
                  : ""
              }`}
            >
              <Download size={16} />
              Export CSV
            </button>
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Calendar size={18} className="text-blue-500" />
          <h3 className="text-md font-medium text-gray-700 dark:text-gray-300">
            Statistics for:{" "}
            {formatDatePeriod(dateRange.startDate, dateRange.endDate)}
          </h3>
        </div>

        {isDatePickerOpen && (
          <div className="absolute  mt-2 top-20 right-10  z-10">
            <DateRangePicker
              initialStartDate={dateRange.startDate}
              initialEndDate={dateRange.endDate}
              onChange={handleDateRangeChange}
              onClose={() => setIsDatePickerOpen(false)}
            />
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="stats-glass-effect rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Total Amount
              </p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                {formatIndianCurrency(stats.totalAmount)}
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {stats.totalBills} {stats.totalBills !== 1 ? "bills" : "bill"}{" "}
                in selected period
              </p>
            </div>
            <div className="h-12 w-12 rounded-full flex items-center justify-center text-blue-600">
              <DollarSign size={24} />
            </div>
          </div>
        </div>

        <div className="stats-glass-effect rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Pending Amount
              </p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                {formatIndianCurrency(stats.pendingAmount)}
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {stats.unpaidBills} unpaid{" "}
                {stats.unpaidBills > 1 ? "bills" : "bill"}
              </p>
            </div>
            <div className="h-12 w-12 rounded-full flex items-center justify-center text-amber-600 dark:text-amber-400">
              <Clock size={24} />
            </div>
          </div>
        </div>

        <div className="stats-glass-effect rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Amount to Pay
              </p>
              <h3 className="text-2xl font-bold text-red-500 dark:text-red-400 mt-1">
                {formatIndianCurrency(stats.amountToPay)}
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Purchase invoices pending
              </p>
            </div>
            <div className="h-12 w-12  rounded-full flex items-center justify-center text-red-600 dark:text-red-400">
              <TrendingDown size={24} />
            </div>
          </div>
        </div>

        <div className="stats-glass-effect rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Bills by Type
              </p>
              <div className="flex items-center gap-4 mt-1">
                <div>
                  <span className="text-xs text-blue-600 dark:text-blue-400">
                    Sales
                  </span>
                  <p className="text-lg font-bold text-gray-900 dark:text-white">
                    {stats.salesBills}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-purple-600 dark:text-purple-400">
                    Purchase
                  </span>
                  <p className="text-lg font-bold text-gray-900 dark:text-white">
                    {stats.purchaseBills}
                  </p>
                </div>
              </div>
            </div>
            <div className="h-12 w-12  rounded-full flex items-center justify-center text-green-600 dark:text-green-400">
              <ShoppingCart size={24} />
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-center mb-4 gap-4">
        <div className="flex items-center w-full sm:w-auto">
          <div className="relative flex-grow">
            <input
              type="text"
              placeholder="Search by invoice #, customer name, phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-700 w-full rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
            <Search
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500"
              size={18}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              >
                <X size={14} />
              </button>
            )}
          </div>
          <button
            onClick={() => setShowFilters(true)}
            className="ml-2 p-2 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 flex items-center justify-center"
          >
            <SlidersHorizontal
              size={18}
              className="text-gray-600 dark:text-gray-400"
            />
          </button>
          <button
            onClick={() => setIsDatePickerOpen(!isDatePickerOpen)}
            className="ml-2 px-3 py-1.5 text-sm bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-1"
          >
            <Calendar size={14} />
            Change Period
          </button>
        </div>
      </div>

      {/* Filter Modal */}
      {showFilters && (
        <div className="fixed inset-0 z-50 -top-10 flex items-center justify-center bg-black/50">
          <div
            className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium">Filter Bills</h3>
              <button
                onClick={() => setShowFilters(false)}
                className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <X size={18} />
              </button>
            </div>

            {/* Bill Type filter */}
            <div className="mb-4">
              <h4 className="text-sm font-medium mb-2">Bill Type</h4>
              <div className="flex flex-wrap gap-2">
                {["sales", "purchase"].map((type) => (
                  <button
                    key={type}
                    onClick={() => {
                      const newTypeFilters = [...filters.type];
                      if (newTypeFilters.includes(type)) {
                        const index = newTypeFilters.indexOf(type);
                        newTypeFilters.splice(index, 1);
                      } else {
                        newTypeFilters.push(type);
                      }
                      setFilters({ ...filters, type: newTypeFilters });
                    }}
                    className={`px-3 py-1 text-sm rounded-full ${
                      filters.type.includes(type)
                        ? "bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300"
                        : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                    }`}
                  >
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Payment Status filter */}
            <div className="mb-4">
              <h4 className="font-medium text-sm mb-2">Payment Status</h4>
              <div className="flex flex-wrap gap-2">
                {["paid", "unpaid", "partial"].map((status) => (
                  <button
                    key={status}
                    onClick={() => {
                      const newStatusFilters = [...filters.status];
                      if (newStatusFilters.includes(status)) {
                        const index = newStatusFilters.indexOf(status);
                        newStatusFilters.splice(index, 1);
                      } else {
                        newStatusFilters.push(status);
                      }
                      setFilters({ ...filters, status: newStatusFilters });
                    }}
                    className={`px-3 py-1 rounded-full text-sm ${
                      filters.status.includes(status)
                        ? "bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300"
                        : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                    }`}
                  >
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Amount Range filter */}
            <div className="mb-6">
              <h4 className="text-sm font-medium mb-2">Amount Range</h4>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">
                    Min Amount (₹)
                  </label>
                  <input
                    type="number"
                    value={filters.amountRange.min}
                    onChange={(e) =>
                      setFilters({
                        ...filters,
                        amountRange: {
                          ...filters.amountRange,
                          min: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800"
                    placeholder="Min"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">
                    Max Amount (₹)
                  </label>
                  <input
                    type="number"
                    value={filters.amountRange.max}
                    onChange={(e) =>
                      setFilters({
                        ...filters,
                        amountRange: {
                          ...filters.amountRange,
                          max: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800"
                    placeholder="Max"
                  />
                </div>
              </div>
            </div>

            {/* Filter actions */}
            <div className="flex justify-between">
              <button
                onClick={() => {
                  setFilters({
                    type: [],
                    status: [],
                    dateRange: { start: "", end: "" },
                    amountRange: { min: "", max: "" },
                  });
                }}
                className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400"
              >
                Clear All
              </button>
              <div className="space-x-2">
                <button
                  onClick={() => setShowFilters(false)}
                  className="px-4 py-2 text-sm border border-gray-300 dark:border-gray-700 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    fetchBillsData();
                    setShowFilters(false);
                  }}
                  className="px-4 py-2 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                >
                  Apply Filters
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="glass-card  rounded-xl">
        {showMobileFilters && (
          <div className="mb-4">
            <DateRangePicker
              initialStartDate={dateRange.startDate}
              initialEndDate={dateRange.endDate}
              onChange={handleDateRangeChange}
              onClose={() => setShowMobileFilters(false)}
            />
          </div>
        )}

        {billsLoading ? (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Loading bills...
            </p>
          </div>
        ) : billsError ? (
          <div className="text-center py-8 text-red-500">{billsError}</div>
        ) : bills.length === 0 ? (
          <div className="text-center py-8 bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <FileText size={48} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No bills found
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              There are no bills for the selected period.
            </p>
            <Link
              href="/billing/add?type=sales"
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors inline-flex items-center gap-2"
            >
              <Plus size={16} />
              Create Invoice
            </Link>
          </div>
        ) : (
          <BillsTable
            bills={bills}
            onRefresh={fetchBillsData}
            onDownloadPDF={handleDownloadPDF}
            onMarkFullPayment={handleMarkFullPayment}
          />
        )}
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-center text-gray-600 dark:text-gray-400 text-sm gap-3">
        <div>
          Showing {bills.length} of {bills.length} bills
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
            Previous
          </button>
          <button className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
            Next
          </button>
        </div>
      </div>

      <BillCSVImport
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onSuccess={() => {
          setIsImportModalOpen(false);
          fetchBillsData();
        }}
      />
    </motion.div>
  );
}
