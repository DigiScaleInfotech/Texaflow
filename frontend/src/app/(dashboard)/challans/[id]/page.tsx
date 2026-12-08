"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { saveAs } from "file-saver";
import {
  ArrowLeft,
  Printer,
  Download,
  Eye,
  CircleCheck,
  Clock,
  AlertCircle,
  FileText,
  Truck,
  Building,
  User,
  Phone,
  Mail,
  MapPin,
  Calendar,
  SlidersHorizontal,
  RotateCcw,
  X,
  Check,
} from "lucide-react";
import { challanAPI } from "@/utils/api";
import { toast } from "@/utils/toast";
import { Challan, ChallanStatus } from "@/types/challan";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { fetchInvoiceSettings, updateInvoiceSettings } from "@/store/slices/invoiceSettingsSlice";

interface ChallanColumnConfig {
  key: string;
  label: string;
  hint: string;
  enabled: boolean;
  align: "left" | "center" | "right";
  widthClass: string;
}

const DEFAULT_CHALLAN_COLUMNS: ChallanColumnConfig[] = [
  { key: "sr", label: "SR", hint: "Serial No. (1, 2, ...)", enabled: true, align: "center", widthClass: "w-7" },
  { key: "item", label: "ITEM", hint: "Item Name / Quality / Description", enabled: true, align: "left", widthClass: "flex-1" },
  { key: "hsnCode", label: "HSN CODE", hint: "Harmonized System Code", enabled: true, align: "center", widthClass: "w-14" },
  { key: "qty", label: "QTY", hint: "Quantity (Meters / Pcs / Than)", enabled: true, align: "center", widthClass: "w-12" },
  { key: "weight", label: "WEIGHT", hint: "Weight in KG", enabled: true, align: "center", widthClass: "w-12" },
  { key: "unit", label: "UNIT", hint: "Unit (KG, MTR, PCS)", enabled: true, align: "center", widthClass: "w-8" },
  { key: "carton", label: "CARTOON", hint: "Carton / Taka / Box / Roll / Parcel", enabled: true, align: "center", widthClass: "w-14" },
  { key: "rate", label: "RATE (RS.)", hint: "Price / Rate per unit", enabled: true, align: "right", widthClass: "w-14" },
  { key: "amount", label: "AMOUNT (RS.)", hint: "Total Amount per item", enabled: true, align: "right", widthClass: "w-16" },
];

// Helper function to format address objects or strings safely
function formatAddress(addr: any): string {
  if (!addr) return "";
  if (typeof addr === "string") return addr;
  if (typeof addr === "object") {
    const parts = [
      addr.street,
      addr.city,
      addr.state,
      addr.postalCode || addr.zipCode || addr.zip,
      addr.country,
    ].filter(Boolean);
    return parts.join(", ");
  }
  return String(addr);
}

// Convert number to Indian words representation
function numberToIndianWords(num: number): string {
  const a = [
    "", "One ", "Two ", "Three ", "Four ", "Five ", "Six ", "Seven ", "Eight ", "Nine ",
    "Ten ", "Eleven ", "Twelve ", "Thirteen ", "Fourteen ", "Fifteen ", "Sixteen ",
    "Seventeen ", "Eighteen ", "Nineteen ",
  ];
  const b = [
    "", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety",
  ];

  const n = Math.floor(Math.abs(num));
  if (n === 0) return "Zero";

  const inWords = (num: number): string => {
    let str = "";
    if (num > 99) {
      str += a[Math.floor(num / 100)] + "Hundred ";
      num %= 100;
    }
    if (num > 19) {
      str += b[Math.floor(num / 10)] + " " + a[num % 10];
    } else if (num > 0) {
      str += a[num];
    }
    return str;
  };

  let result = "";
  const crores = Math.floor(n / 10000000);
  const lakhs = Math.floor((n % 10000000) / 100000);
  const thousands = Math.floor((n % 100000) / 1000);
  const hundreds = n % 1000;

  if (crores > 0) result += inWords(crores) + "Crore ";
  if (lakhs > 0) result += inWords(lakhs) + "Lakh ";
  if (thousands > 0) result += inWords(thousands) + "Thousand ";
  if (hundreds > 0) result += inWords(hundreds);

  return result.trim();
}

// Status badge matching billing module
const StatusBadge = ({ status }: { status: ChallanStatus | string }) => {
  const getStatusDetails = (s: string) => {
    switch (s?.toLowerCase()) {
      case "delivered":
      case "invoiced":
        return {
          bgColor: "bg-green-100 dark:bg-green-500/10",
          textColor: "text-green-600 dark:text-green-400",
          icon: <CircleCheck size={14} />,
          label: s === "invoiced" ? "Invoiced" : "Delivered",
        };
      case "pending":
        return {
          bgColor: "bg-yellow-100 dark:bg-yellow-500/10",
          textColor: "text-yellow-600 dark:text-yellow-400",
          icon: <Clock size={14} />,
          label: "Pending",
        };
      case "cancelled":
        return {
          bgColor: "bg-red-100 dark:bg-red-500/10",
          textColor: "text-red-600 dark:text-red-400",
          icon: <AlertCircle size={14} />,
          label: "Cancelled",
        };
      default:
        return {
          bgColor: "bg-blue-100 dark:bg-blue-500/10",
          textColor: "text-blue-600 dark:text-blue-400",
          icon: <CircleCheck size={14} />,
          label: s || "Active",
        };
    }
  };

  const details = getStatusDetails(status);

  return (
    <div
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${details.bgColor} ${details.textColor}`}
    >
      {details.icon}
      <span className="capitalize">{details.label}</span>
    </div>
  );
};

export default function ChallanDetailPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();
  const id = params?.id as string;

  const [challan, setChallan] = useState<Challan | null>(null);
  const [loading, setLoading] = useState(true);
  const [converting, setConverting] = useState(false);
  const [pdfPreviewUrl, setPdfPreviewUrl] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"preview" | "details">("preview");

  const [columns, setColumns] = useState<ChallanColumnConfig[]>(DEFAULT_CHALLAN_COLUMNS);

  const { settings: invoiceSettings } = useAppSelector(
    (state) => state.invoiceSettings
  );
  const user = useAppSelector((state) => state.user?.user);

  // Sync columns with saved settings (configured in Settings module)
  useEffect(() => {
    const savedCols =
      invoiceSettings?.additionalFields?.itemColumns ||
      invoiceSettings?.additionalFields?.challanColumns;
    if (Array.isArray(savedCols) && savedCols.length > 0) {
      const savedMap = new Map(savedCols.map((c: any) => [c.key, c]));
      setColumns(
        DEFAULT_CHALLAN_COLUMNS.map((def) => {
          const custom: any = savedMap.get(def.key);
          if (custom) {
            return {
              ...def,
              label:
                custom.label !== undefined && custom.label !== ""
                  ? custom.label
                  : def.label,
              enabled:
                custom.enabled !== undefined ? custom.enabled : def.enabled,
            };
          }
          return def;
        })
      );
    } else {
      setColumns(DEFAULT_CHALLAN_COLUMNS);
    }
  }, [invoiceSettings]);

  const handlePrintPdf = async (challanId?: string) => {
    const targetId = challanId || challan?.id;
    if (!targetId) return;
    try {
      const blob = await challanAPI.downloadChallanPDF(targetId);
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

  const handleDownloadPdf = async () => {
    if (!challan) return;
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

  useEffect(() => {
    dispatch(fetchInvoiceSettings());
  }, [dispatch]);

  useEffect(() => {
    if (id) {
      challanAPI
        .getChallanById(id)
        .then((res) => {
          setChallan(res);
          // If query has print=true, trigger print
          if (searchParams?.get("print") === "true") {
            setTimeout(() => {
              handlePrintPdf(res.id);
            }, 300);
          }
        })
        .catch((err) => {
          console.error("Error fetching challan:", err);
          toast.error("Failed to load delivery challan");
        })
        .finally(() => setLoading(false));

      // Fetch PDF for immediate live preview matching the downloaded bill
      challanAPI
        .downloadChallanPDF(id)
        .then((blob) => {
          const url = URL.createObjectURL(blob);
          setPdfPreviewUrl(url);
        })
        .catch((err) => {
          console.error("Error loading preview PDF:", err);
        });
    }
  }, [id, searchParams]);

  useEffect(() => {
    return () => {
      if (pdfPreviewUrl) {
        URL.revokeObjectURL(pdfPreviewUrl);
      }
    };
  }, [pdfPreviewUrl]);

  const handleConvertToBill = async () => {
    if (!challan) return;
    try {
      setConverting(true);
      const res = await challanAPI.convertToInvoice({
        challanIds: [challan.id],
        applyGst: false,
      });
      toast.success(res.message || "Invoice generated successfully!");
      if (res.bill?.id) {
        router.push(`/billing/${res.bill.id}`);
      }
    } catch (error: any) {
      toast.error(error?.message || "Failed to convert challan to bill");
    } finally {
      setConverting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="flex flex-col items-center">
          <Clock className="animate-spin h-8 w-8 text-blue-500 mb-2" />
          <p className="text-gray-600 dark:text-gray-400">
            Loading delivery challan...
          </p>
        </div>
      </div>
    );
  }

  if (!challan) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <div className="p-4 bg-red-50 dark:bg-red-900/10 text-red-600 dark:text-red-400 rounded-lg mb-4">
          Challan not found
        </div>
        <button
          onClick={() => router.push("/challans")}
          className="px-4 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors text-sm"
        >
          Return to Challans
        </button>
      </div>
    );
  }

  // Calculated totals
  const totalQty =
    challan.items?.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0) || 0;
  const totalCarton =
    challan.items?.reduce((sum, item) => sum + (Number(item.carton) || 0), 0) || 0;
  const totalWeight =
    challan.items?.reduce((sum, item) => sum + (Number(item.weight) || 0), 0) || 0;
  const totalAmount = Number(challan.total || challan.subtotal || 0);

  // Sender info
  const companyName =
    invoiceSettings?.organizationName ||
    user?.organization?.name ||
    "";
  const companyAddress =
    typeof invoiceSettings?.organizationAddress === "string"
      ? (invoiceSettings.organizationAddress as string).trim()
      : ((invoiceSettings?.organizationAddress as any)?.street || "").trim();
  const companyPhone =
    invoiceSettings?.phoneNumber ||
    user?.organization?.phone ||
    "";
  const companyGst =
    invoiceSettings?.gstNumber ||
    user?.organization?.gstNumber ||
    "";

  // Receiver info
  const customerName =
    challan.customerName || challan.customer?.name || "Customer";
  const customerCompany =
    challan.companyName || challan.customer?.companyName || "";
  const customerPhone =
    challan.customerPhone || challan.customer?.phone || "";
  const customerEmail =
    challan.customerEmail || challan.customer?.email || "";
  const customerAddress =
    formatAddress(challan.deliveryAddress) ||
    formatAddress(challan.customer?.address) ||
    "-";
  const customerGst =
    challan.customer?.gstNumber ||
    (challan as any).customerGst ||
    challan.customerGst ||
    "";

  const formattedDate = new Date(
    challan.challanDate || new Date()
  ).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const formattedDeliveryDate = challan.deliveryDate
    ? new Date(challan.deliveryDate).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "Immediate";

  const companyStateCode = companyGst ? companyGst.substring(0, 2) : "24";
  const customerStateCode = customerGst ? customerGst.substring(0, 2) : "33";
  const customerDisplayName =
    customerCompany && customerCompany !== customerName
      ? `${customerName} ( ${customerCompany} )`
      : customerName;
  const amountInWords = numberToIndianWords(totalAmount);

  const bankName =
    invoiceSettings?.bankDetails?.bankName ||
    (invoiceSettings as any)?.bankName ||
    "";
  const bankAccount =
    invoiceSettings?.bankDetails?.accountNumber ||
    (invoiceSettings as any)?.bankAccount ||
    "";
  const bankIfsc =
    invoiceSettings?.bankDetails?.ifscCode ||
    (invoiceSettings as any)?.bankIfsc ||
    "";
  const bankUpi =
    (invoiceSettings?.bankDetails as any)?.upiId ||
    (invoiceSettings as any)?.upiId ||
    "";
  const hasBankData = Boolean(bankName || bankAccount || bankIfsc || bankUpi);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-4"
    >
      {/* Header with back button & actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 print:hidden">
        <div className="flex items-center gap-3">
          <Link
            href="/challans"
            className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white text-sm"
          >
            <ArrowLeft size={16} />
            <span>Back to Challans</span>
          </Link>
          <span className="text-gray-400">/</span>
          <span className="text-sm font-semibold text-blue-600 dark:text-blue-400 font-mono">
            {challan.ch_id}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!challan.isInvoiced && (
            <button
              onClick={handleConvertToBill}
              disabled={converting}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-sm flex items-center gap-2 shadow-lg shadow-emerald-500/20 transition disabled:opacity-50"
            >
              <FileText size={16} />
              {converting ? "Creating Bill..." : "Convert to Sales Bill"}
            </button>
          )}

          <button
            onClick={handleDownloadPdf}
            className="px-4 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-200 hover:text-white font-medium text-sm flex items-center gap-2 border border-gray-700 shadow-lg transition"
          >
            <Download size={16} className="text-emerald-400" /> Download PDF
          </button>

          <button
            onClick={() => handlePrintPdf()}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium text-sm flex items-center gap-2 shadow-lg shadow-blue-500/20 transition"
          >
            <Printer size={16} /> Print Challan
          </button>
        </div>
      </div>

      {/* Direct A5 Delivery Challan Bill (NO outer container box, exact A5 dimensions) */}
      <div className="w-full flex justify-center py-2 print:p-0">
        <div className="w-full max-w-[550px] bg-white text-black font-sans border border-black print:border-black print:max-w-none">
          {/* 1. Header Banner */}
          <div className="bg-[#e5e7eb] text-black font-bold text-center py-2 text-sm sm:text-base border-b border-black uppercase tracking-wider">
            {companyName}
          </div>

          {/* 2. Company Address Line (Street Address only, shown only if filled) */}
          {companyAddress && (
            <div className="text-center font-bold text-[10px] sm:text-[11px] py-1 border-b border-black text-gray-900 uppercase px-2">
              {companyAddress}
            </div>
          )}

          {/* 3. Sub-bar: Short Challan ID | Delivery Challan | Date */}
          <div className="flex justify-between items-center px-3 py-1 border-b border-black text-[10px] sm:text-[11px] font-bold">
            <span>{String(challan.ch_id || "CH-1").replace(/^CHAL-/i, "CH-")}</span>
            <span className="text-[11px] sm:text-xs">DELIVERY CHALLAN</span>
            <span>DATE : {formattedDate}</span>
          </div>

          {/* 4. Party Details Section: Software User / Seller (Left) and Customer (Right) */}
          <div className="grid grid-cols-2 divide-x divide-black border-b border-black text-[10px] sm:text-[11px]">
            {/* Left Column: Software User / Seller */}
            <div className="p-2 sm:p-2.5 flex flex-col justify-between">
              <div>
                <div className="font-bold">M/s. : {companyName}</div>
                {companyAddress && (
                  <div className="text-[9px] sm:text-[10px] text-gray-800 mt-1 line-clamp-2">
                    {companyAddress}
                  </div>
                )}
                {companyPhone && (
                  <div className="font-bold mt-1.5 text-[9px] sm:text-[10px]">
                    Mo : {companyPhone}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Buyer / Customer */}
            <div className="p-2 sm:p-2.5 flex flex-col justify-between">
              <div>
                <div className="font-bold">M/s. : {customerDisplayName}</div>
                <div className="text-[9px] sm:text-[10px] text-gray-800 mt-1 line-clamp-2">
                  {customerAddress || "Surat, Gujarat"}
                </div>
                {customerPhone && (
                  <div className="font-bold mt-1.5 text-[9px] sm:text-[10px]">
                    Mo : {customerPhone}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 5. Dynamic Items Table */}
          <div className="w-full border-b border-black overflow-x-auto">
            {(() => {
              const activeColumns = columns.filter((c) => c.enabled);
              return (
                <table className="w-full border-collapse text-[9px] sm:text-[10px]">
                  <thead>
                    <tr className="bg-[#f3f4f6] border-b border-black font-bold">
                      {activeColumns.map((col, idx) => (
                        <th
                          key={col.key}
                          className={`py-1 px-1.5 ${
                            col.align === "left"
                              ? "text-left"
                              : col.align === "right"
                              ? "text-right"
                              : "text-center"
                          } ${
                            idx < activeColumns.length - 1 ? "border-r border-black" : ""
                          }`}
                        >
                          {col.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {challan.items?.map((item, idx) => {
                      const qty = Number(item.quantity || 0);
                      const weight = Number(item.weight || 0);
                      const carton = Number(item.carton || 0);
                      const unitPrice = Number(item.unitPrice || 0);
                      const amount = Number(item.total || qty * unitPrice);

                      return (
                        <tr key={item.id || idx} className="border-b border-black/30">
                          {activeColumns.map((col, cIdx) => {
                            const isLast = cIdx === activeColumns.length - 1;
                            const borderCls = isLast ? "" : "border-r border-black";

                            if (col.key === "sr") {
                              return (
                                <td key={col.key} className={`py-1 px-1 text-center ${borderCls}`}>
                                  {idx + 1}
                                </td>
                              );
                            }
                            if (col.key === "item") {
                              return (
                                <td key={col.key} className={`py-1 px-2 text-left font-bold ${borderCls}`}>
                                  {item.productName || item.description || `Item ${idx + 1}`}
                                </td>
                              );
                            }
                            if (col.key === "hsnCode") {
                              return (
                                <td key={col.key} className={`py-1 px-1 text-center ${borderCls}`}>
                                  {item.hsnCode || "-"}
                                </td>
                              );
                            }
                            if (col.key === "qty") {
                              return (
                                <td key={col.key} className={`py-1 px-1 text-center ${borderCls}`}>
                                  {qty.toFixed(3)}
                                </td>
                              );
                            }
                            if (col.key === "weight") {
                              return (
                                <td key={col.key} className={`py-1 px-1 text-center ${borderCls}`}>
                                  {weight.toFixed(2)}
                                </td>
                              );
                            }
                            if (col.key === "unit") {
                              return (
                                <td key={col.key} className={`py-1 px-1 text-center ${borderCls}`}>
                                  {item.unit || "KG"}
                                </td>
                              );
                            }
                            if (col.key === "carton") {
                              return (
                                <td key={col.key} className={`py-1 px-1 text-center ${borderCls}`}>
                                  {carton || "-"}
                                </td>
                              );
                            }
                            if (col.key === "rate") {
                              return (
                                <td key={col.key} className={`py-1 px-1.5 text-right ${borderCls}`}>
                                  {unitPrice.toFixed(2)}
                                </td>
                              );
                            }
                            if (col.key === "amount") {
                              return (
                                <td key={col.key} className={`py-1 px-2 text-right font-bold ${borderCls}`}>
                                  {amount.toFixed(2)}
                                </td>
                              );
                            }
                            return null;
                          })}
                        </tr>
                      );
                    })}

                    {/* Clean filler rows to maintain exact A5 tall aspect ratio */}
                    {Array.from({
                      length: Math.max(0, 10 - (challan.items?.length || 0)),
                    }).map((_, i) => (
                      <tr key={`empty-${i}`} className="h-5">
                        {activeColumns.map((col, cIdx) => (
                          <td
                            key={`empty-${col.key}-${cIdx}`}
                            className={
                              cIdx < activeColumns.length - 1 ? "border-r border-black" : ""
                            }
                          ></td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              );
            })()}
          </div>

          {/* 7. Bank Details (Left) and Summary Box (Right) */}
          <div className="grid grid-cols-12 divide-x divide-black border-b border-black text-[9px] sm:text-[10px]">
            {/* Left: Bank Details */}
            <div className="col-span-7 p-2 space-y-1">
              {hasBankData ? (
                <>
                  <div className="font-bold underline text-[10px] sm:text-[11px]">Bank Details:</div>
                  {bankName && <div className="font-medium">Bank Name : {bankName}</div>}
                  {bankAccount && <div className="font-medium">Bank A/c : {bankAccount}</div>}
                  {bankIfsc && <div className="font-medium">Bank IFSC : {bankIfsc}</div>}
                  {bankUpi && <div className="font-medium">UPI ID : {bankUpi}</div>}
                </>
              ) : null}
            </div>

            {/* Right: Summary Box */}
            <div className="col-span-5 p-2 space-y-1 font-medium">
              <div className="flex justify-between font-bold">
                <span>Sub Total</span>
                <span>{totalAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Total Qty</span>
                <span>{totalQty.toFixed(3)}</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Total Weight</span>
                <span>{totalWeight.toFixed(2)} KG</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Total Cartons</span>
                <span>{totalCarton}</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Round Off</span>
                <span>0.00</span>
              </div>
            </div>
          </div>

          {/* 8. Total Amount in Words Band */}
          <div className="flex justify-between items-center px-3 py-1.5 border-b border-black text-[10px] sm:text-[11px]">
            <span className="font-bold italic">{amountInWords} Only</span>
            <span className="font-bold text-[11px] sm:text-xs">
              Total : Rs. {totalAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
            </span>
          </div>

          {/* 9. Terms and Conditions & Signatures */}
          <div className="grid grid-cols-12 divide-x divide-black min-h-[95px] text-[8.5px] sm:text-[9.5px]">
            {/* Left: Terms and Conditions */}
            <div className="col-span-7 p-2">
              <div className="font-bold underline mb-1">Terms and Conditions :</div>
              <ol className="list-decimal pl-3 space-y-0.5 text-gray-800">
                <li>The Goods are dispatched on your account &amp; at your risk.</li>
                <li>Any complaint must be reported in writing within 24 hours.</li>
                <li>Goods sold will not taken back.</li>
                <li>Subject to &apos;SURAT&apos; Jurisdiction. E. &amp; O.E.</li>
                <li>No Dyeing guarantee.</li>
              </ol>
            </div>

            {/* Right: Signature Box */}
            <div className="col-span-5 p-2 flex flex-col justify-between text-center">
              <div className="font-bold text-[10px] sm:text-[11px]">
                FOR {companyName.toUpperCase()}
              </div>
              <div className="font-bold text-[9px] sm:text-[10px] pt-8">
                AUTHORISED SIGNATORY
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
