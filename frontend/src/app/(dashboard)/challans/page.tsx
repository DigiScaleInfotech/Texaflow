"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Search,
  Filter,
  Eye,
  Trash,
  CheckCircle,
  Clock,
  FileCheck2,
  FileText,
  Truck,
  Building,
  Calendar,
  AlertCircle,
  X,
  Layers,
  ArrowRight,
  Printer,
  Download,
} from "lucide-react";
import { challanAPI } from "@/utils/api";
import { toast } from "@/utils/toast";
import { Challan, ChallanStatus } from "@/types/challan";
import ActionMenu from "@/components/ui/ActionMenu";
import { saveAs } from "file-saver";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { fetchInvoiceSettings } from "@/store/slices/invoiceSettingsSlice";

export default function ChallansPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { settings: invoiceSettings } = useAppSelector(
    (state) => state.invoiceSettings
  );

  const [challans, setChallans] = useState<Challan[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [invoicedFilter, setInvoicedFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Selection for consolidating to invoice
  const [selectedChallanIds, setSelectedChallanIds] = useState<string[]>([]);
  const [isConvertModalOpen, setIsConvertModalOpen] = useState(false);
  const [applyGstOnInvoice, setApplyGstOnInvoice] = useState(false);
  const [isConverting, setIsConverting] = useState(false);

  useEffect(() => {
    dispatch(fetchInvoiceSettings());
  }, [dispatch]);

  const handleDownloadChallan = async (challan: Challan) => {
    try {
      const blob = await challanAPI.downloadChallanPDF(challan.id);
      const shortChName = String(challan.ch_id || challan.id).replace(/^CHAL-/i, "CH-");
      saveAs(blob, `${shortChName}.pdf`);
      toast.success(`Challan ${shortChName} PDF downloaded!`);
    } catch (err: any) {
      console.error("Download error:", err);
      toast.error(err?.message || "Failed to download challan PDF");
    }
  };

  const handlePrintChallan = async (challanId: string) => {
    try {
      const blob = await challanAPI.downloadChallanPDF(challanId);
      const pdfUrl = URL.createObjectURL(blob);
      const printWindow = window.open(pdfUrl);
      if (!printWindow) {
        toast.error("Please allow pop-ups to print challan");
        return;
      }
      printWindow.onload = () => {
        printWindow.print();
      };
      toast.success("Challan opened for printing");
    } catch (err: any) {
      console.error("Print error:", err);
      toast.error("Failed to prepare challan for printing");
    }
  };

  const handleConvertSingle = async (challanId: string) => {
    try {
      const res = await challanAPI.convertToInvoice({
        challanIds: [challanId],
        applyGst: false,
      });
      toast.success(res.message || "Invoice created successfully!");
      if (res.bill?.id) {
        router.push(`/billing/${res.bill.id}`);
      } else {
        fetchChallans();
      }
    } catch (error: any) {
      toast.error(error?.message || "Failed to convert challan to bill");
    }
  };

  const fetchChallans = useCallback(async () => {
    try {
      setLoading(true);
      const params: any = { page, limit: 10 };
      if (search.trim()) params.search = search.trim();
      if (statusFilter !== "all") params.status = statusFilter;
      if (invoicedFilter === "invoiced") params.isInvoiced = "true";
      if (invoicedFilter === "unbilled") params.isInvoiced = "false";

      const res = await challanAPI.getChallans(params);
      setChallans(res.challans || []);
      setTotalPages(res.totalPages || 1);
      setTotalCount(res.total || 0);
    } catch (error: any) {
      toast.error(error?.message || "Failed to load challans");
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, invoicedFilter]);

  useEffect(() => {
    fetchChallans();
  }, [fetchChallans]);

  const toggleSelectChallan = (challan: Challan) => {
    if (challan.isInvoiced) {
      toast.error("This challan is already converted to an invoice");
      return;
    }

    if (selectedChallanIds.includes(challan.id)) {
      setSelectedChallanIds(selectedChallanIds.filter((id) => id !== challan.id));
    } else {
      // Check customer match
      if (selectedChallanIds.length > 0) {
        const firstSelected = challans.find((c) => c.id === selectedChallanIds[0]);
        if (firstSelected && firstSelected.customerId !== challan.customerId) {
          toast.error("You can only consolidate challans of the same customer together!");
          return;
        }
      }
      setSelectedChallanIds([...selectedChallanIds, challan.id]);
    }
  };

  const handleConvertSelectedToInvoice = async () => {
    if (selectedChallanIds.length === 0) return;
    try {
      setIsConverting(true);
      const res = await challanAPI.convertToInvoice({
        challanIds: selectedChallanIds,
        applyGst: applyGstOnInvoice,
      });
      toast.success(res.message || "Invoice created successfully!");
      setIsConvertModalOpen(false);
      setSelectedChallanIds([]);
      fetchChallans();
      if (res.bill?.id) {
        router.push(`/billing/${res.bill.id}`);
      }
    } catch (error: any) {
      toast.error(error?.message || "Failed to generate invoice from challans");
    } finally {
      setIsConverting(false);
    }
  };

  const handleDeleteChallan = async (id: string, ch_id: string) => {
    if (!confirm(`Are you sure you want to delete delivery challan ${ch_id}?`)) return;
    try {
      await challanAPI.deleteChallan(id);
      toast.success(`Challan ${ch_id} deleted successfully`);
      fetchChallans();
    } catch (error: any) {
      toast.error(error?.message || "Failed to delete challan");
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <FileCheck2 className="text-blue-500" size={28} />
            Delivery Challans
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Manage dispatch delivery challans, without-GST sales, and month-end invoice consolidations.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {selectedChallanIds.length > 0 && (
            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              onClick={() => setIsConvertModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white font-medium flex items-center gap-2 shadow-lg shadow-emerald-500/20 text-sm"
            >
              <Layers size={18} />
              Convert to Bill ({selectedChallanIds.length})
            </motion.button>
          )}

          <Link
            href="/challans/create"
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium flex items-center gap-2 shadow-lg shadow-blue-500/20 text-sm transition"
          >
            <Plus size={18} />
            New Challan
          </Link>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="glass-card p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center justify-between border border-gray-800 bg-gray-900/60 backdrop-blur-xl">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
          <input
            type="text"
            placeholder="Search Challan No, Customer, Transport..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-800/80 border border-gray-700/60 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Invoiced / Unbilled Filter */}
          <div className="relative">
            <select
              value={invoicedFilter}
              onChange={(e) => setInvoicedFilter(e.target.value)}
              className="appearance-none pl-3.5 pr-9 py-2 bg-gray-800/90 border border-gray-700/80 rounded-xl text-white text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer shadow-sm"
            >
              <option value="all" className="bg-gray-900 text-white py-1">All Billing Status</option>
              <option value="unbilled" className="bg-gray-900 text-white py-1">Pending Invoice (Unbilled)</option>
              <option value="invoiced" className="bg-gray-900 text-white py-1">Invoiced / Billed</option>
            </select>
            <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
              <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
              </svg>
            </div>
          </div>

          {/* Status Filter */}
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="appearance-none pl-3.5 pr-9 py-2 bg-gray-800/90 border border-gray-700/80 rounded-xl text-white text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer shadow-sm"
            >
              <option value="all" className="bg-gray-900 text-white py-1">All Delivery Status</option>
              <option value="delivered" className="bg-gray-900 text-white py-1">Delivered</option>
              <option value="pending" className="bg-gray-900 text-white py-1">Pending</option>
              <option value="cancelled" className="bg-gray-900 text-white py-1">Cancelled</option>
            </select>
            <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
              <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Selected Action Floating Banner */}
      {selectedChallanIds.length > 0 && (
        <div className="p-3 px-5 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-between text-sm text-blue-300">
          <div className="flex items-center gap-2">
            <CheckCircle size={18} className="text-blue-400" />
            <span>
              <strong>{selectedChallanIds.length}</strong> challan(s) selected for combined billing.
            </span>
          </div>
          <button
            onClick={() => setSelectedChallanIds([])}
            className="text-gray-400 hover:text-white underline text-xs"
          >
            Clear selection
          </button>
        </div>
      )}

      {/* Table List */}
      <div className="glass-card rounded-2xl border border-gray-800 bg-gray-900/60 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-300">
            <thead className="bg-gray-800/50 text-gray-400 font-medium border-b border-gray-800 text-xs uppercase tracking-wider">
              <tr>
                <th className="py-4 px-4 w-10 text-center">
                  <span className="sr-only">Select</span>
                </th>
                <th className="py-4 px-4">Challan ID</th>
                <th className="py-4 px-4">Date</th>
                <th className="py-4 px-4">Customer</th>
                <th className="py-4 px-4">Vehicle / Transport</th>
                <th className="py-4 px-4">Items / Qty</th>
                <th className="py-4 px-4">Amount</th>
                <th className="py-4 px-4">Billing Status</th>
                <th className="py-4 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-gray-500">
                    <Clock className="animate-spin inline mr-2" size={20} />
                    Loading delivery challans...
                  </td>
                </tr>
              ) : challans.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-gray-500">
                    <FileCheck2 className="inline mr-2 opacity-50" size={32} />
                    <p className="mt-2">No delivery challans found.</p>
                  </td>
                </tr>
              ) : (
                challans.map((challan) => {
                  const isSelected = selectedChallanIds.includes(challan.id);
                  const totalQty = challan.items?.reduce((sum, item) => sum + (item.quantity || 0), 0) || 0;

                  return (
                    <tr
                      key={challan.id}
                      className={`hover:bg-gray-800/40 transition ${
                        isSelected ? "bg-blue-500/10" : ""
                      }`}
                    >
                      <td className="py-4 px-4 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          disabled={challan.isInvoiced}
                          onChange={() => toggleSelectChallan(challan)}
                          className="w-4 h-4 rounded border-gray-700 text-blue-600 focus:ring-blue-500 disabled:opacity-30 cursor-pointer"
                        />
                      </td>

                      <td className="py-4 px-4 font-semibold text-white">
                        <Link
                          href={`/challans/${challan.id}`}
                          className="hover:text-blue-400 flex items-center gap-1.5"
                        >
                          <FileCheck2 size={16} className="text-blue-500" />
                          {challan.ch_id}
                        </Link>
                      </td>

                      <td className="py-4 px-4 text-gray-400">
                        {new Date(challan.challanDate).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>

                      <td className="py-4 px-4">
                        <div className="font-medium text-white">
                          {challan.customerName || challan.customer?.name || "N/A"}
                        </div>
                        {challan.companyName && (
                          <div className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                            <Building size={12} />
                            {challan.companyName}
                          </div>
                        )}
                      </td>

                      <td className="py-4 px-4 text-gray-400 text-xs">
                        {challan.vehicleNumber ? (
                          <div className="text-gray-300 font-mono">{challan.vehicleNumber}</div>
                        ) : (
                          "Direct Delivery"
                        )}
                        {challan.transportName && (
                          <div className="text-gray-500 flex items-center gap-1 mt-0.5">
                            <Truck size={12} />
                            {challan.transportName}
                          </div>
                        )}
                      </td>

                      <td className="py-4 px-4 text-gray-300">
                        <span className="font-semibold text-white">{totalQty}</span> pcs
                        <span className="text-xs text-gray-500 ml-1">
                          ({challan.items?.length || 0} items)
                        </span>
                      </td>

                      <td className="py-4 px-4 font-semibold text-white">
                        ₹{Number(challan.total || 0).toLocaleString("en-IN")}
                      </td>

                      <td className="py-4 px-4">
                        {challan.isInvoiced ? (
                          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1 w-fit">
                            <CheckCircle size={12} />
                            Billed ({challan.invoiceId || "Inv"})
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center gap-1 w-fit">
                            <Clock size={12} />
                            Unbilled
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-4 text-right">
                        <ActionMenu
                          items={[
                            {
                              label: "View Details",
                              icon: <Eye size={16} className="text-blue-500" />,
                              onClick: () => router.push(`/challans/${challan.id}`),
                            },
                            {
                              label: "Download PDF",
                              icon: <Download size={16} className="text-emerald-500" />,
                              onClick: () => handleDownloadChallan(challan),
                            },
                            {
                              label: "Print Challan",
                              icon: <Printer size={16} className="text-purple-500" />,
                              onClick: () => handlePrintChallan(challan.id),
                            },
                            ...(!challan.isInvoiced
                              ? [
                                  {
                                    label: "Convert to Sales Bill",
                                    icon: <FileText size={16} className="text-amber-500" />,
                                    onClick: () => handleConvertSingle(challan.id),
                                  },
                                ]
                              : []),
                            ...(!challan.isInvoiced
                              ? [
                                  {
                                    label: "Delete Challan",
                                    icon: <Trash size={16} className="text-red-500" />,
                                    onClick: () => handleDeleteChallan(challan.id, challan.ch_id),
                                    variant: "danger" as const,
                                  },
                                ]
                              : []),
                          ]}
                          align="end"
                        />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-gray-800 flex items-center justify-between text-xs text-gray-400">
            <div>
              Total {totalCount} challans | Page {page} of {totalPages}
            </div>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 disabled:opacity-40 text-white"
              >
                Previous
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 disabled:opacity-40 text-white"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Convert to Invoice Modal */}
      <AnimatePresence>
        {isConvertModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-md p-6 shadow-2xl relative"
            >
              <button
                onClick={() => setIsConvertModalOpen(false)}
                className="absolute right-4 top-4 text-gray-400 hover:text-white"
              >
                <X size={20} />
              </button>

              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <FileText className="text-emerald-500" size={24} />
                Generate Sales Invoice
              </h3>

              <p className="text-gray-400 text-sm mt-2">
                You are about to combine <strong>{selectedChallanIds.length}</strong> delivery challan(s) into one consolidated Sales Bill.
              </p>

              <div className="mt-5 p-4 rounded-xl bg-gray-800/60 border border-gray-700/60 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-300">Apply GST on Bill</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={applyGstOnInvoice}
                      onChange={(e) => setApplyGstOnInvoice(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                  </label>
                </div>
                <p className="text-xs text-gray-400">
                  {applyGstOnInvoice
                    ? "✓ GST will be added according to company invoice settings."
                    : "✓ Bill will be generated without GST (Non-GST / Regular)."}
                </p>
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsConvertModalOpen(false)}
                  className="w-1/2 py-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-white font-medium text-sm transition"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isConverting}
                  onClick={handleConvertSelectedToInvoice}
                  className="w-1/2 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition disabled:opacity-50"
                >
                  {isConverting ? (
                    <>
                      <Clock className="animate-spin" size={16} /> Creating...
                    </>
                  ) : (
                    <>
                      Create Bill <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
