"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  WalletCards,
  Calendar,
  Plus,
  Search,
  Download,
  Clock,
  X,
  CreditCard,
  FileText,
  Trash2,
  Edit2,
  TrendingUp,
  Banknote,
  Receipt,
  Filter,
  Check,
  ChevronDown,
  ArrowDownUp,
} from "lucide-react";
import { expenseAPI } from "@/utils/api";
import { toast } from "@/utils/toast";
import DateRangePicker from "@/components/ui/DateRangePicker";

const CATEGORIES = [
  "Factory & Mill",
  "Office & Admin",
  "Transport & Freight",
  "Machine Repair & Maintenance",
  "Daily Wages & Labor",
  "Tea & Refreshments",
  "Rent & Utilities",
  "Other Miscellaneous",
];

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const datePickerRef = useRef<HTMLDivElement>(null);

  // Sorting
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExpenseId, setEditingExpenseId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Factory & Mill");
  const [amount, setAmount] = useState("");
  const [expenseDate, setExpenseDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [paidTo, setPaidTo] = useState("");
  const [paymentMode, setPaymentMode] = useState("Cash");
  const [referenceNumber, setReferenceNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Delete modal state
  const [deletingId, setDeletingId] = useState<string | null>(null);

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

  const fetchExpenses = useCallback(async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (searchQuery.trim()) params.search = searchQuery.trim();
      if (selectedCategory) params.category = selectedCategory;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const [listRes, summaryRes] = await Promise.all([
        expenseAPI.getExpenses(params),
        expenseAPI.getSummary(),
      ]);

      setExpenses(listRes.expenses || []);
      setSummary(summaryRes);
    } catch (error: any) {
      toast.error(error?.message || "Failed to load expenses");
    } finally {
      setLoading(false);
    }
  }, [searchQuery, selectedCategory, startDate, endDate]);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  // Open Add Modal
  const handleOpenAdd = () => {
    setEditingExpenseId(null);
    setTitle("");
    setCategory("Factory & Mill");
    setAmount("");
    setExpenseDate(new Date().toISOString().split("T")[0]);
    setPaidTo("");
    setPaymentMode("Cash");
    setReferenceNumber("");
    setNotes("");
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (exp: any) => {
    setEditingExpenseId(exp.id);
    setTitle(exp.title || "");
    setCategory(exp.category || "Factory & Mill");
    setAmount(String(exp.amount || ""));
    setExpenseDate(
      exp.expenseDate
        ? new Date(exp.expenseDate).toISOString().split("T")[0]
        : new Date().toISOString().split("T")[0]
    );
    setPaidTo(exp.paidTo || "");
    setPaymentMode(exp.paymentMode || "Cash");
    setReferenceNumber(exp.referenceNumber || "");
    setNotes(exp.notes || "");
    setIsModalOpen(true);
  };

  // Submit Add / Edit
  const handleSubmitExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Please enter expense title");
      return;
    }
    const numAmt = parseFloat(amount);
    if (isNaN(numAmt) || numAmt <= 0) {
      toast.error("Please enter a valid amount greater than 0");
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        title: title.trim(),
        category,
        amount: numAmt,
        expenseDate,
        paidTo: paidTo.trim() || undefined,
        paymentMode,
        referenceNumber: referenceNumber.trim() || undefined,
        notes: notes.trim() || undefined,
      };

      if (editingExpenseId) {
        await expenseAPI.updateExpense(editingExpenseId, payload);
        toast.success("Expense updated successfully");
      } else {
        await expenseAPI.createExpense(payload);
        toast.success("Expense recorded successfully");
      }

      setIsModalOpen(false);
      fetchExpenses();
    } catch (error: any) {
      toast.error(error?.message || "Failed to save expense");
    } finally {
      setSubmitting(false);
    }
  };

  // Handle Delete
  const handleDeleteExpense = async (id: string) => {
    try {
      setDeletingId(id);
      await expenseAPI.deleteExpense(id);
      toast.success("Expense deleted successfully");
      fetchExpenses();
    } catch (error: any) {
      toast.error(error?.message || "Failed to delete expense");
    } finally {
      setDeletingId(null);
    }
  };

  // Export CSV
  const handleExportCSV = () => {
    if (expenses.length === 0) {
      toast.error("No expenses to export");
      return;
    }

    const headers = [
      "Exp #",
      "Date",
      "Category",
      "Title",
      "Paid To",
      "Mode",
      "Ref #",
      "Amount",
      "Notes",
    ];

    const rows = expenses.map((e) => [
      e.exp_id,
      new Date(e.expenseDate).toLocaleDateString("en-IN"),
      `"${e.category || ""}"`,
      `"${e.title || ""}"`,
      `"${e.paidTo || ""}"`,
      e.paymentMode,
      `"${e.referenceNumber || ""}"`,
      e.amount,
      `"${e.notes || ""}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `expenses_${new Date().toISOString().split("T")[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Expenses exported to CSV");
  };

  // Sorted list
  const sortedExpenses = useMemo(() => {
    const list = [...expenses];
    if (sortOrder === "asc") {
      return list.reverse();
    }
    return list;
  }, [expenses, sortOrder]);

  // Total amount in current view
  const currentTotal = useMemo(() => {
    return expenses.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  }, [expenses]);

  return (
    <div className="space-y-6 w-full pb-12">
      {/* Top Header: Left Title | Center Search & Category | Right Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Left: Title */}
        <div className="flex items-center gap-2.5">
          <WalletCards className="text-blue-600 dark:text-blue-500" size={26} />
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white whitespace-nowrap">
            Company Expenses
          </h1>
        </div>

        {/* Center: Search & Category Filter */}
        <div className="flex items-center gap-2.5 flex-1 max-w-xl">
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Search expense, paid to, voucher..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 pl-9 pr-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
            />
          </div>

          <div className="relative w-48">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full h-10 pl-3 pr-8 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer shadow-sm appearance-none"
            >
              <option value="">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
              <ChevronDown size={14} />
            </div>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Change Period */}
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
                  headerText="Select Expense Period"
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

          {/* Add Expense Button */}
          <button
            onClick={handleOpenAdd}
            className="h-10 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium flex items-center gap-2 text-sm transition shadow-sm"
          >
            <Plus size={18} />
            Add Expense
          </button>

          {/* Export CSV */}
          <button
            onClick={handleExportCSV}
            disabled={expenses.length === 0}
            className="h-10 px-4 rounded-xl bg-white hover:bg-gray-50 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-white font-medium flex items-center gap-2 border border-gray-200 dark:border-gray-700 text-sm transition shadow-sm disabled:opacity-50"
          >
            <Download size={16} />
            Export CSV
          </button>
        </div>
      </div>

      {/* KPI Cards styled matching Orders and Ledger pages */}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Today's Expense */}
          <div className="stats-glass-effect rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Today&apos;s Expense
                </p>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                  ₹{Number(summary.todayExpense || 0).toLocaleString("en-IN")}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Expenses recorded today
                </p>
              </div>
              <div className="h-12 w-12 rounded-full flex items-center justify-center text-blue-600 dark:text-blue-400">
                <Clock size={24} />
              </div>
            </div>
          </div>

          {/* This Month's Expense */}
          <div className="stats-glass-effect rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  This Month
                </p>
                <h3 className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mt-1">
                  ₹{Number(summary.thisMonthExpense || 0).toLocaleString("en-IN")}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Current month total
                </p>
              </div>
              <div className="h-12 w-12 rounded-full flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                <TrendingUp size={24} />
              </div>
            </div>
          </div>

          {/* Cash vs Online (Expenses by Mode) */}
          <div className="stats-glass-effect rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Cash vs Online
                </p>
                <div className="flex items-center gap-4 mt-1">
                  <div>
                    <span className="text-xs text-blue-600 dark:text-blue-400">
                      Cash
                    </span>
                    <p className="text-lg font-bold text-gray-900 dark:text-white">
                      ₹{Number(summary.cashTotal || 0).toLocaleString("en-IN")}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-purple-600 dark:text-purple-400">
                      Online
                    </span>
                    <p className="text-lg font-bold text-gray-900 dark:text-white">
                      ₹{Number(summary.onlineTotal || 0).toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>
              </div>
              <div className="h-12 w-12 rounded-full flex items-center justify-center text-green-600 dark:text-green-400">
                <Banknote size={24} />
              </div>
            </div>
          </div>

          {/* Total Recorded */}
          <div className="stats-glass-effect rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Total Expenses
                </p>
                <h3 className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1">
                  ₹{Number(summary.totalExpense || 0).toLocaleString("en-IN")}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {summary.count || 0} entries recorded
                </p>
              </div>
              <div className="h-12 w-12 rounded-full flex items-center justify-center text-amber-600 dark:text-amber-400">
                <Receipt size={24} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Expenses Table - Exactly sized and padded like BillsTable */}
      <div className="relative overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700/60 shadow-sm bg-white dark:bg-gray-800/40">
        <div className="p-4 sm:p-5 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Receipt size={18} className="text-blue-500" />
            <h3 className="text-base font-semibold text-gray-900 dark:text-white">
              All Expenses
            </h3>
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            Showing <span className="font-semibold text-gray-900 dark:text-white">{expenses.length}</span> entries
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-semibold border-b border-gray-200 dark:border-gray-700">
              <tr>
                <th
                  className="px-4 py-3.5 whitespace-nowrap cursor-pointer select-none group"
                  onClick={() => setSortOrder(sortOrder === "desc" ? "asc" : "desc")}
                  title="Click to toggle sorting"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Date</span>
                    <ArrowDownUp size={13} className="text-gray-400 group-hover:text-blue-500 transition-colors" />
                    <span className="text-[10px] font-normal text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-1.5 py-0.5 rounded">
                      {sortOrder === "desc" ? "Newest First" : "Oldest First"}
                    </span>
                  </div>
                </th>
                <th className="px-4 py-3.5 whitespace-nowrap">Exp #</th>
                <th className="px-4 py-3.5 whitespace-nowrap">Category</th>
                <th className="px-4 py-3.5">Title / Description</th>
                <th className="px-4 py-3.5 whitespace-nowrap">Paid To</th>
                <th className="px-4 py-3.5 whitespace-nowrap">Mode</th>
                <th className="px-4 py-3.5 whitespace-nowrap">Ref / Voucher #</th>
                <th className="px-4 py-3.5 text-right whitespace-nowrap">Amount (₹)</th>
                <th className="px-4 py-3.5 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-gray-400">
                    <Clock className="animate-spin inline mr-2 text-blue-500" size={20} />
                    Loading expenses...
                  </td>
                </tr>
              ) : sortedExpenses.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-gray-400">
                    <FileText className="inline mr-2 opacity-40" size={28} />
                    <p className="mt-1">No expense records found.</p>
                  </td>
                </tr>
              ) : (
                sortedExpenses.map((exp) => (
                  <tr
                    key={exp.id}
                    className="bg-white dark:bg-gray-800/50 hover:bg-gray-50 dark:hover:bg-gray-900/80 transition-colors"
                  >
                    {/* Date DD/MM/YYYY */}
                    <td className="px-4 py-3.5 text-gray-700 dark:text-gray-300 whitespace-nowrap font-mono text-xs">
                      {new Date(exp.expenseDate).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                      })}
                    </td>

                    {/* Exp # */}
                    <td className="px-4 py-3.5 font-semibold text-gray-900 dark:text-white whitespace-nowrap">
                      {exp.exp_id}
                    </td>

                    {/* Category */}
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className="px-2.5 py-1 rounded text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                        {exp.category}
                      </span>
                    </td>

                    {/* Title */}
                    <td className="px-4 py-3.5 font-medium text-gray-900 dark:text-gray-100">
                      <div>{exp.title}</div>
                      {exp.notes && (
                        <div className="text-xs text-gray-400 font-normal mt-0.5">
                          {exp.notes}
                        </div>
                      )}
                    </td>

                    {/* Paid To */}
                    <td className="px-4 py-3.5 text-gray-700 dark:text-gray-300 whitespace-nowrap text-xs">
                      {exp.paidTo || "-"}
                    </td>

                    {/* Mode */}
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200">
                        {exp.paymentMode}
                      </span>
                    </td>

                    {/* Ref Number */}
                    <td className="px-4 py-3.5 text-gray-500 dark:text-gray-400 font-mono text-xs whitespace-nowrap">
                      {exp.referenceNumber || "-"}
                    </td>

                    {/* Amount */}
                    <td className="px-4 py-3.5 text-right font-bold font-mono text-gray-900 dark:text-white whitespace-nowrap">
                      ₹{Number(exp.amount).toLocaleString("en-IN")}
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenEdit(exp)}
                          className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg text-gray-500 hover:text-blue-600 transition"
                          title="Edit Expense"
                        >
                          <Edit2 size={15} />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Are you sure you want to delete ${exp.exp_id}?`)) {
                              handleDeleteExpense(exp.id);
                            }
                          }}
                          disabled={deletingId === exp.id}
                          className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg text-gray-500 hover:text-red-600 transition disabled:opacity-50"
                          title="Delete Expense"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {expenses.length > 0 && (
              <tfoot className="bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white font-bold border-t-2 border-gray-200 dark:border-gray-700">
                <tr>
                  <td colSpan={7} className="px-4 py-3.5 text-right uppercase tracking-wider text-xs">
                    Total in View:
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono font-extrabold text-base whitespace-nowrap">
                    ₹{Number(currentTotal).toLocaleString("en-IN")}
                  </td>
                  <td></td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      {/* Record / Edit Expense Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl relative"
            >
              <button
                onClick={() => setIsModalOpen(false)}
                className="absolute right-4 top-4 text-gray-400 hover:text-gray-700 dark:hover:text-white transition"
              >
                <X size={20} />
              </button>

              <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Receipt className="text-emerald-600 dark:text-emerald-500" size={24} />
                {editingExpenseId ? "Edit Expense" : "Record New Expense"}
              </h3>

              <form onSubmit={handleSubmitExpense} className="mt-5 space-y-4">
                {/* Title & Amount */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      Amount (₹) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="1"
                      required
                      placeholder="e.g. 5000"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full h-11 px-3.5 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white text-base font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      Category <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full h-11 px-3 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Title / Description */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Expense Title / For What <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Machinery Belt & Oil, Tempo freight to Ring Road, Chai Nashto"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full h-11 px-3.5 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Date & Payment Mode */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      Date
                    </label>
                    <input
                      type="date"
                      value={expenseDate}
                      onChange={(e) => setExpenseDate(e.target.value)}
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
                      <option value="UPI">UPI / GPay / PhonePe</option>
                      <option value="Bank Transfer">Bank Transfer (NEFT/RTGS)</option>
                      <option value="Cheque">Cheque</option>
                    </select>
                  </div>
                </div>

                {/* Paid To & Reference Number */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      Paid To (Vendor / Person)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Ramesh Patel, Shree Ram Transport"
                      value={paidTo}
                      onChange={(e) => setPaidTo(e.target.value)}
                      className="w-full h-11 px-3.5 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      Voucher / Bill / UTR No.
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. VCH-102, UTR-987654"
                      value={referenceNumber}
                      onChange={(e) => setReferenceNumber(e.target.value)}
                      className="w-full h-11 px-3.5 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Notes / Remarks (Optional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Any additional remarks..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-3.5 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  ></textarea>
                </div>

                {/* Modal Buttons */}
                <div className="pt-2 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="w-1/2 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-white font-medium text-sm transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-1/2 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-sm flex items-center justify-center gap-2 transition disabled:opacity-50 shadow-sm"
                  >
                    {submitting ? "Saving..." : editingExpenseId ? "Update Expense" : "Save Expense"}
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
