"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpenCheck,
  Calendar,
  Printer,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  Clock,
  X,
  CreditCard,
  FileText,
  ChevronDown,
  Wallet,
  AlertCircle,
  CheckCircle,
  ArrowDownUp,
  Users,
  Building2,
} from "lucide-react";
import { ledgerAPI, customerAPI } from "@/utils/api";
import { toast } from "@/utils/toast";
import DateRangePicker from "@/components/ui/DateRangePicker";

export default function LedgerPage() {
  // Ledger Type: "customer" (ગ્રાહક - લેવાના) | "supplier" (વેપારી - આપવાના)
  const [ledgerType, setLedgerType] = useState<"customer" | "supplier">("customer");

  // Customers state
  const [customers, setCustomers] = useState<any[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>("");
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);

  // Suppliers state
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [selectedSupplierId, setSelectedSupplierId] = useState<string>("");
  const [selectedSupplier, setSelectedSupplier] = useState<any>(null);

  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const datePickerRef = useRef<HTMLDivElement>(null);

  const [ledgerData, setLedgerData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");

  // Sorted entries - Newest (latest) transactions on top by default
  const sortedEntries = useMemo(() => {
    if (!ledgerData?.entries) return [];
    const list = [...ledgerData.entries];
    if (sortOrder === "asc") {
      return [...list].reverse();
    }
    return list;
  }, [ledgerData?.entries, sortOrder]);

  // Payment modal state
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState<string>("");
  const [paymentDate, setPaymentDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );
  const [paymentMode, setPaymentMode] = useState<string>("Cash");
  const [referenceNumber, setReferenceNumber] = useState<string>("");
  const [paymentNotes, setPaymentNotes] = useState<string>("");
  const [recordingPayment, setRecordingPayment] = useState(false);

  // Close datepicker popup when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        datePickerRef.current &&
        !datePickerRef.current.contains(event.target as Node)
      ) {
        setIsDatePickerOpen(false);
      }
    };
    if (isDatePickerOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isDatePickerOpen]);

  // Load customer list
  useEffect(() => {
    customerAPI
      .getCustomers({ limit: 200 })
      .then((res: any) => {
        const list = res.customers || [];
        setCustomers(list);
        if (list.length > 0 && !selectedCustomerId) {
          setSelectedCustomerId(list[0].id);
        }
      })
      .catch((err) => console.error("Error loading customers", err));
  }, []);

  // Load suppliers list
  const loadSuppliers = useCallback(() => {
    ledgerAPI
      .getSuppliers()
      .then((res: any) => {
        const list = res.suppliers || [];
        setSuppliers(list);
        if (list.length > 0 && !selectedSupplierId) {
          setSelectedSupplierId(list[0].id);
        }
      })
      .catch((err) => console.error("Error loading suppliers", err));
  }, [selectedSupplierId]);

  useEffect(() => {
    loadSuppliers();
  }, [loadSuppliers]);

  // Fetch Customer Ledger
  const fetchCustomerLedger = useCallback(async () => {
    if (!selectedCustomerId) return;
    try {
      setLoading(true);
      const params: any = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const data = await ledgerAPI.getCustomerLedger(selectedCustomerId, params);
      setLedgerData(data);
      setSelectedCustomer(data.customer);
    } catch (error: any) {
      toast.error(error?.message || "Failed to load customer ledger statement");
    } finally {
      setLoading(false);
    }
  }, [selectedCustomerId, startDate, endDate]);

  // Fetch Supplier Ledger
  const fetchSupplierLedger = useCallback(async () => {
    if (!selectedSupplierId) return;
    try {
      setLoading(true);
      const params: any = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const data = await ledgerAPI.getSupplierLedger(selectedSupplierId, params);
      setLedgerData(data);
      setSelectedSupplier(data.supplier);
    } catch (error: any) {
      toast.error(error?.message || "Failed to load supplier ledger statement");
    } finally {
      setLoading(false);
    }
  }, [selectedSupplierId, startDate, endDate]);

  // Switch tabs & trigger fetch
  useEffect(() => {
    if (ledgerType === "customer") {
      if (selectedCustomerId) {
        fetchCustomerLedger();
      }
    } else {
      if (selectedSupplierId) {
        fetchSupplierLedger();
      }
    }
  }, [ledgerType, selectedCustomerId, selectedSupplierId, fetchCustomerLedger, fetchSupplierLedger]);

  const handleTabSwitch = (tab: "customer" | "supplier") => {
    setLedgerType(tab);
    setLedgerData(null);
    if (tab === "supplier" && suppliers.length === 0) {
      loadSuppliers();
    }
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    const currentPartyId = ledgerType === "customer" ? selectedCustomerId : selectedSupplierId;
    if (!currentPartyId) return;

    if (!paymentAmount || parseFloat(paymentAmount) <= 0) {
      toast.error("Please enter a valid payment amount");
      return;
    }

    try {
      setRecordingPayment(true);
      const partyDisplayName =
        ledgerType === "customer"
          ? selectedCustomer?.companyName || selectedCustomer?.displayName || selectedCustomer?.name || ""
          : selectedSupplier?.companyName || selectedSupplier?.name || "";

      const res = await ledgerAPI.recordPayment({
        partyId: currentPartyId,
        partyType: ledgerType === "customer" ? "Customer" : "Vendor",
        partyName: partyDisplayName,
        amount: parseFloat(paymentAmount),
        paymentDate,
        paymentMode,
        referenceNumber,
        notes: paymentNotes,
      });

      toast.success(res.message || "Payment recorded successfully!");
      setIsPaymentModalOpen(false);
      setPaymentAmount("");
      setReferenceNumber("");
      setPaymentNotes("");

      if (ledgerType === "customer") {
        fetchCustomerLedger();
      } else {
        fetchSupplierLedger();
      }
    } catch (error: any) {
      toast.error(error?.message || "Failed to record payment");
    } finally {
      setRecordingPayment(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const activePartyName =
    ledgerType === "customer"
      ? selectedCustomer?.companyName || selectedCustomer?.displayName || selectedCustomer?.name || ""
      : selectedSupplier?.companyName || selectedSupplier?.name || "";

  const activePartyPhone =
    ledgerType === "customer" ? selectedCustomer?.phone : selectedSupplier?.phone;

  return (
    <div className="space-y-6 w-full pb-12 print:p-0 print:m-0 print:space-y-2">
      {/* Top Header: Left Title & Segmented Toggle | Center Dropdown | Right Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 print:hidden">
        {/* Left: Title + Segmented Customer / Supplier Switch */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <BookOpenCheck className="text-blue-600 dark:text-blue-500" size={26} />
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white whitespace-nowrap">
              {ledgerType === "customer" ? "Customer Ledger" : "Supplier Ledger"}
            </h1>
          </div>

          {/* Segmented Toggle Pill (Customers vs Suppliers) */}
          <div className="flex items-center h-10 p-1 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
            <button
              type="button"
              onClick={() => handleTabSwitch("customer")}
              className={`h-8 px-3.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                ledgerType === "customer"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
              }`}
            >
              <Users size={14} />
              <span>Customers</span>
            </button>

            <button
              type="button"
              onClick={() => handleTabSwitch("supplier")}
              className={`h-8 px-3.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                ledgerType === "supplier"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
              }`}
            >
              <Building2 size={14} />
              <span>Suppliers</span>
            </button>
          </div>
        </div>

        {/* Center: Dynamic Dropdown (Customer or Supplier) */}
        <div className="w-full lg:w-80 max-w-md">
          <div className="relative w-full">
            {ledgerType === "customer" ? (
              <select
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
                className="w-full h-10 pl-3.5 pr-8 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer shadow-sm appearance-none"
              >
                {customers.map((c) => {
                  const comp = c.companyName || c.displayName || c.name;
                  return (
                    <option key={c.id} value={c.id}>
                      {comp}
                    </option>
                  );
                })}
              </select>
            ) : (
              <select
                value={selectedSupplierId}
                onChange={(e) => setSelectedSupplierId(e.target.value)}
                className="w-full h-10 pl-3.5 pr-8 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-purple-500 cursor-pointer shadow-sm appearance-none"
              >
                {suppliers.length === 0 ? (
                  <option value="">No suppliers found</option>
                ) : (
                  suppliers.map((s) => {
                    const comp = s.companyName || s.name;
                    return (
                      <option key={s.id} value={s.id}>
                        {comp}
                      </option>
                    );
                  })
                )}
              </select>
            )}
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-gray-400">
              <ChevronDown size={16} />
            </div>
          </div>
        </div>

        {/* Right: Change Period, Add Payment, Print Statement */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Change Period Button */}
          <div className="relative" ref={datePickerRef}>
            <button
              type="button"
              onClick={() => setIsDatePickerOpen(!isDatePickerOpen)}
              className="h-10 px-4 rounded-xl bg-white hover:bg-gray-50 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-white font-medium flex items-center gap-2 border border-gray-200 dark:border-gray-700 text-sm transition shadow-sm"
            >
              <Calendar size={16} className="text-blue-500" />
              <span>
                {startDate && endDate
                  ? `${new Date(startDate).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                    })} - ${new Date(endDate).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                    })}`
                  : "Change Period"}
              </span>
              {startDate && endDate && (
                <span
                  onClick={(e) => {
                    e.stopPropagation();
                    setStartDate("");
                    setEndDate("");
                  }}
                  className="ml-1 p-0.5 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-full"
                  title="Clear Period"
                >
                  <X size={13} className="text-gray-400 hover:text-gray-600 dark:hover:text-white" />
                </span>
              )}
            </button>

            {isDatePickerOpen && (
              <div className="absolute right-0 mt-2 z-50 shadow-2xl origin-top-right">
                <DateRangePicker
                  initialStartDate={startDate ? new Date(startDate) : new Date()}
                  initialEndDate={endDate ? new Date(endDate) : new Date()}
                  headerText="Select Period"
                  onChange={(range) => {
                    const formatLocal = (d: Date) => {
                      const year = d.getFullYear();
                      const month = String(d.getMonth() + 1).padStart(2, "0");
                      const day = String(d.getDate()).padStart(2, "0");
                      return `${year}-${month}-${day}`;
                    };
                    setStartDate(formatLocal(range.startDate));
                    setEndDate(formatLocal(range.endDate));
                    setIsDatePickerOpen(false);
                  }}
                  onClose={() => setIsDatePickerOpen(false)}
                />
              </div>
            )}
          </div>

          {/* Action Button: Add Payment (Customer) or Pay Supplier (Supplier) */}
          <button
            onClick={() => setIsPaymentModalOpen(true)}
            disabled={ledgerType === "customer" ? !selectedCustomerId : !selectedSupplierId}
            className={`h-10 px-4 rounded-xl text-white font-medium flex items-center gap-2 text-sm transition shadow-sm disabled:opacity-50 ${
              ledgerType === "customer"
                ? "bg-emerald-600 hover:bg-emerald-500"
                : "bg-purple-600 hover:bg-purple-500"
            }`}
          >
            <Plus size={18} />
            {ledgerType === "customer" ? "Add Payment" : "Pay Supplier"}
          </button>

          {/* Print Statement Button */}
          <button
            onClick={handlePrint}
            disabled={!ledgerData}
            className="h-10 px-4 rounded-xl bg-white hover:bg-gray-50 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-white font-medium flex items-center gap-2 border border-gray-200 dark:border-gray-700 text-sm transition shadow-sm disabled:opacity-50"
          >
            <Printer size={18} />
            Print Statement
          </button>
        </div>
      </div>

      {/* KPI Cards styled matching Billing / Orders page */}
      {ledgerData && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 print:hidden">
          {/* Opening Balance */}
          <div className="stats-glass-effect rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                  Opening Balance
                </p>
                <div className="flex items-baseline mt-1">
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white font-mono">
                    ₹{Number(ledgerData.summary.openingBalance || 0).toLocaleString("en-IN")}
                  </h3>
                </div>
              </div>
              <div className="h-12 w-12 bg-gray-100 dark:bg-gray-800/60 rounded-full flex items-center justify-center">
                <Wallet className="text-blue-500" size={22} />
              </div>
            </div>
          </div>

          {/* Card 2: Total Debit (Sales) for Customer OR Total Purchases for Supplier */}
          <div className="stats-glass-effect rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                  {ledgerType === "customer" ? "Total Debit (Sales)" : "Total Purchases (Credit)"}
                </p>
                <div className="flex items-baseline mt-1">
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white font-mono">
                    ₹{Number(
                      ledgerType === "customer"
                        ? ledgerData.summary.totalDebit || 0
                        : ledgerData.summary.totalPurchase || 0
                    ).toLocaleString("en-IN")}
                  </h3>
                </div>
              </div>
              <div className="h-12 w-12 bg-gray-100 dark:bg-gray-800/60 rounded-full flex items-center justify-center">
                <ArrowUpRight className="text-indigo-500" size={22} />
              </div>
            </div>
          </div>

          {/* Card 3: Total Credit (Customer Paid) OR Total Debit (Paid to Supplier) */}
          <div className="stats-glass-effect rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                  {ledgerType === "customer" ? "Total Credit (Paid)" : "Total Paid (Debit)"}
                </p>
                <div className="flex items-baseline mt-1">
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white font-mono">
                    ₹{Number(
                      ledgerType === "customer"
                        ? ledgerData.summary.totalCredit || 0
                        : ledgerData.summary.totalPaid || 0
                    ).toLocaleString("en-IN")}
                  </h3>
                </div>
              </div>
              <div className="h-12 w-12 bg-gray-100 dark:bg-gray-800/60 rounded-full flex items-center justify-center">
                <CheckCircle className="text-emerald-500" size={22} />
              </div>
            </div>
          </div>

          {/* Card 4: Net Balance Due (Receivable from Customer OR Payable to Supplier) */}
          <div className="stats-glass-effect rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                  {ledgerType === "customer" ? "Net Balance Due" : "Net Balance Payable"}
                </p>
                <div className="flex items-baseline mt-1">
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white font-mono">
                    ₹{Number(ledgerData.summary.closingBalance || 0).toLocaleString("en-IN")}
                  </h3>
                </div>
                <p className="text-xs text-gray-400 mt-1">
                  {ledgerType === "customer" ? "Receivable (લેવાના બાકી)" : "Payable (આપવાના બાકી)"}
                </p>
              </div>
              <div className="h-12 w-12 bg-gray-100 dark:bg-gray-800/60 rounded-full flex items-center justify-center">
                <AlertCircle className="text-amber-500" size={22} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Clean, Simple Print Header */}
      {ledgerData && (
        <div className="hidden print:block pb-3 mb-2 border-b-2 border-black text-black">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-xl font-bold tracking-tight text-black uppercase">
                TexaFlow Textiles
              </h1>
              <p className="text-xs text-gray-800 mt-0.5">
                Surat, Gujarat - India | Phone: +91 99789 87181
              </p>
              <div className="mt-2 text-sm font-bold text-black">
                {ledgerType === "customer" ? "Party: " : "Supplier: "}
                <span className="font-extrabold">{activePartyName}</span>
                {activePartyPhone && (
                  <span className="text-xs font-normal text-gray-700 ml-2">
                    (Mo: {activePartyPhone})
                  </span>
                )}
              </div>
            </div>

            <div className="text-right text-xs text-black space-y-1">
              <div>
                <span className="font-semibold">Statement Date:</span>{" "}
                {new Date().toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                })}
              </div>
              <div>
                <span className="font-semibold">Period:</span>{" "}
                {startDate
                  ? new Date(startDate).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                    })
                  : "Opening"}{" "}
                to{" "}
                {endDate
                  ? new Date(endDate).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                    })
                  : new Date().toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                    })}
              </div>
              {ledgerData?.summary?.closingBalance !== undefined && (
                <div className="text-sm font-bold text-black pt-0.5">
                  {ledgerType === "customer" ? "Balance Due: " : "Payable Balance: "}
                  ₹{Number(ledgerData.summary.closingBalance || 0).toLocaleString("en-IN")}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Ledger Statement Table */}
      <div className="relative overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700/60 shadow-sm print:border-none print:shadow-none bg-white dark:bg-gray-800/40">
        <div className="p-4 sm:p-5 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <BookOpenCheck size={18} className="text-blue-500" />
            <h3 className="text-base font-semibold text-gray-900 dark:text-white">
              {ledgerType === "customer" ? "Party Statement of Accounts" : "Supplier Statement of Accounts"}
            </h3>
          </div>
          {activePartyName && (
            <div className="text-xs text-gray-500 dark:text-gray-400">
              {ledgerType === "customer" ? "Customer: " : "Supplier: "}
              <span className="text-gray-900 dark:text-white font-semibold">
                {activePartyName}
              </span>
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm print:text-[11px]">
            <thead className="bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-semibold border-b border-gray-200 dark:border-gray-700 print:bg-transparent print:text-black print:border-b-2 print:border-black">
              <tr>
                <th
                  className="px-4 py-3.5 whitespace-nowrap cursor-pointer select-none group"
                  onClick={() => setSortOrder(sortOrder === "desc" ? "asc" : "desc")}
                  title="Click to toggle sorting"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Date</span>
                    <ArrowDownUp size={13} className="text-gray-400 group-hover:text-blue-500 transition-colors print:hidden" />
                    <span className="text-[10px] font-normal text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-1.5 py-0.5 rounded print:hidden">
                      {sortOrder === "desc" ? "Newest First" : "Oldest First"}
                    </span>
                  </div>
                </th>
                <th className="px-4 py-3.5 whitespace-nowrap">Type</th>
                <th className="px-4 py-3.5 whitespace-nowrap">Voucher No</th>
                <th className="px-4 py-3.5">Particulars</th>
                <th className="px-4 py-3.5 text-right whitespace-nowrap">
                  {ledgerType === "customer" ? "Debit (₹)" : "Paid (Debit ₹)"}
                </th>
                <th className="px-4 py-3.5 text-right whitespace-nowrap">
                  {ledgerType === "customer" ? "Credit (₹)" : "Purchase (Credit ₹)"}
                </th>
                <th className="px-4 py-3.5 text-right whitespace-nowrap">Balance (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700 print:divide-y-0">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-gray-400 print:hidden">
                    <Clock className="animate-spin inline mr-2 text-blue-500" size={20} />
                    Calculating statement...
                  </td>
                </tr>
              ) : !ledgerData || sortedEntries.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-gray-400">
                    <FileText className="inline mr-2 opacity-40" size={28} />
                    <p className="mt-1">No transaction records found for this period.</p>
                  </td>
                </tr>
              ) : (
                sortedEntries.map((entry: any) => (
                  <tr
                    key={entry.id + entry.voucherNo}
                    className="bg-white dark:bg-gray-800/50 hover:bg-gray-50 dark:hover:bg-gray-900/80 transition-colors print:hover:bg-transparent print:border-none"
                  >
                    <td className="px-4 py-3.5 text-gray-700 dark:text-gray-300 whitespace-nowrap print:text-black print:py-1.5 print:px-2 print:border-none">
                      {new Date(entry.date).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                      })}
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap print:py-1.5 print:px-2 print:border-none">
                      {entry.voucherType === "Sales Invoice" && (
                        <div className="px-2.5 py-1 rounded text-xs inline-flex font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 print:border-none print:p-0 print:text-black">
                          Sales
                        </div>
                      )}
                      {entry.voucherType === "Delivery Challan" && (
                        <div className="px-2.5 py-1 rounded text-xs inline-flex font-medium bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300 print:border-none print:p-0 print:text-black">
                          Challan
                        </div>
                      )}
                      {entry.voucherType === "Payment Received" && (
                        <div className="px-2.5 py-1 rounded text-xs inline-flex font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300 print:border-none print:p-0 print:text-emerald-800">
                          Payment In
                        </div>
                      )}
                      {entry.voucherType === "Purchase Invoice" && (
                        <div className="px-2.5 py-1 rounded text-xs inline-flex font-medium bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300 print:border-none print:p-0 print:text-black">
                          Purchase
                        </div>
                      )}
                      {entry.voucherType === "Payment Given" && (
                        <div className="px-2.5 py-1 rounded text-xs inline-flex font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300 print:border-none print:p-0 print:text-emerald-800">
                          Payment Out
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-3.5 font-semibold text-gray-900 dark:text-white whitespace-nowrap print:text-black print:py-1.5 print:px-2 print:border-none">
                      {entry.voucherNo}
                    </td>

                    <td className="px-4 py-3.5 text-gray-800 dark:text-gray-200 print:text-black print:py-1.5 print:px-2 print:border-none">
                      {entry.particulars}
                    </td>

                    <td className="px-4 py-3.5 text-right font-medium font-mono text-gray-900 dark:text-white whitespace-nowrap print:text-black print:py-1.5 print:px-2 print:border-none">
                      {entry.debit > 0
                        ? `₹${Number(entry.debit).toLocaleString("en-IN")}`
                        : "-"}
                    </td>

                    <td className="px-4 py-3.5 text-right font-medium font-mono text-emerald-600 dark:text-emerald-400 whitespace-nowrap print:text-emerald-800 print:py-1.5 print:px-2 print:border-none">
                      {entry.credit > 0
                        ? `₹${Number(entry.credit).toLocaleString("en-IN")}`
                        : "-"}
                    </td>

                    <td className="px-4 py-3.5 text-right font-bold font-mono text-gray-900 dark:text-white whitespace-nowrap print:text-black print:py-1.5 print:px-2 print:border-none">
                      ₹{Number(entry.balance).toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {ledgerData && (
              <tfoot className="bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white font-bold border-t-2 border-gray-200 dark:border-gray-700 print:bg-transparent print:text-black print:border-t-2 print:border-b-2 print:border-black">
                <tr>
                  <td colSpan={4} className="px-4 py-3.5 text-right uppercase tracking-wider text-xs print:py-2 print:px-2">
                    Total:
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono font-bold whitespace-nowrap print:py-2 print:px-2">
                    ₹{Number(
                      ledgerType === "customer"
                        ? ledgerData.summary.totalDebit || 0
                        : ledgerData.summary.totalPaid || 0
                    ).toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400 whitespace-nowrap print:text-emerald-800 print:py-2 print:px-2">
                    ₹{Number(
                      ledgerType === "customer"
                        ? ledgerData.summary.totalCredit || 0
                        : ledgerData.summary.totalPurchase || 0
                    ).toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono font-extrabold text-gray-900 dark:text-white whitespace-nowrap print:text-black print:py-2 print:px-2">
                    ₹{Number(ledgerData.summary.closingBalance || 0).toLocaleString("en-IN")}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      {/* Record Payment Modal */}
      <AnimatePresence>
        {isPaymentModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl w-full max-w-md p-6 shadow-2xl relative"
            >
              <button
                onClick={() => setIsPaymentModalOpen(false)}
                className="absolute right-4 top-4 text-gray-400 hover:text-gray-700 dark:hover:text-white transition"
              >
                <X size={20} />
              </button>

              <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <CreditCard className="text-emerald-600 dark:text-emerald-500" size={24} />
                {ledgerType === "customer" ? "Record Customer Payment" : "Pay Supplier / Outward Payment"}
              </h3>

              <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                Party: <span className="font-semibold text-gray-800 dark:text-gray-200">{activePartyName}</span>
              </div>

              <form onSubmit={handleRecordPayment} className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Amount (₹) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    required
                    placeholder="e.g. 15000"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                    className="w-full h-11 px-3.5 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white text-base font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      Payment Date
                    </label>
                    <input
                      type="date"
                      value={paymentDate}
                      onChange={(e) => setPaymentDate(e.target.value)}
                      className="w-full h-11 px-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      Payment Mode
                    </label>
                    <select
                      value={paymentMode}
                      onChange={(e) => setPaymentMode(e.target.value)}
                      className="w-full h-11 px-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="Cash">Cash</option>
                      <option value="Bank Transfer">Bank Transfer (NEFT/RTGS)</option>
                      <option value="UPI">UPI / GPay</option>
                      <option value="Cheque">Cheque</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Reference No. / UTR / Cheque No
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. UTR-987654 or Cheque-123456"
                    value={referenceNumber}
                    onChange={(e) => setReferenceNumber(e.target.value)}
                    className="w-full h-11 px-3.5 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Notes / Remarks
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Optional remarks"
                    value={paymentNotes}
                    onChange={(e) => setPaymentNotes(e.target.value)}
                    className="w-full px-3.5 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  ></textarea>
                </div>

                <div className="pt-2 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIsPaymentModalOpen(false)}
                    className="w-1/2 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-white font-medium text-sm transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={recordingPayment}
                    className="w-1/2 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-sm flex items-center justify-center gap-2 transition disabled:opacity-50 shadow-sm"
                  >
                    {recordingPayment ? "Saving..." : "Save Payment"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
