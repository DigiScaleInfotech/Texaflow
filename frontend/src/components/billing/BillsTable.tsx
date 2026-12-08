import React, { useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  ChevronUp,
  MoreHorizontal,
  Download,
  Edit,
  Trash,
  Eye,
  FileText,
  AlertCircle,
  CheckCircle,
  Clock,
  Printer,
  CreditCard,
} from "lucide-react";
import { formatIndianCurrency } from "@/utils/formatters";
import { useAppDispatch } from "@/hooks/redux";
import apiService from "@/utils/api";

// Helper function to format dates
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString();
};
import {
  deleteBill,
  updateBillStatus,
  fetchBillById,
} from "@/store/slices/billSlice";
import { toast } from "@/utils/toast";
import ActionMenu from "@/components/ui/ActionMenu";
import { jsPDF } from "jspdf";
// Fix the jspdf-autotable import to properly register the plugin
import "jspdf-autotable";

// Add type declaration for jspdf-autotable
declare module "jspdf" {
  interface jsPDF {
    autoTable: (options: any) => any;
    lastAutoTable?: {
      finalY: number;
    };
  }
}

type BillStatus = "paid" | "pending" | "overdue" | "cancelled" | "active";
type BillType = "sales" | "purchase";

interface Bill {
  id: string;
  invoiceId: string;
  billNumber?: string;
  customerName: string;
  issueDate: string;
  dueDate: string;
  total: number;
  amountPaid?: number;
  status: BillStatus;
  paymentStatus: string;
  billType: BillType;
  [key: string]: any;
}

interface BillsTableProps {
  bills: Bill[];
  onRefresh?: () => void;
  onDownloadPDF?: (id: string) => void;
  onMarkFullPayment?: (id: string) => void; // Add this prop
}

const BillsTable: React.FC<BillsTableProps> = ({
  bills,
  onRefresh,
  onDownloadPDF,
  onMarkFullPayment,
}) => {
  const dispatch = useAppDispatch();
  const [sortField, setSortField] = useState<string>("issueDate");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  // Add state for delete confirmation modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [billToDelete, setBillToDelete] = useState<string | null>(null);

  // Toggle dropdown menu
  const toggleDropdown = (id: string) => {
    setActiveDropdown(activeDropdown === id ? null : id);
  };

  // Handle sort change
  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  // Sort bills
  const sortedBills = [...bills].sort((a, b) => {
    if (sortField === "issueDate" || sortField === "dueDate") {
      const dateA = new Date(a[sortField]).getTime();
      const dateB = new Date(b[sortField]).getTime();
      return sortDirection === "asc" ? dateA - dateB : dateB - dateA;
    } else if (sortField === "total" || sortField === "amountPaid") {
      const numA = parseFloat(String(a[sortField] ?? 0));
      const numB = parseFloat(String(b[sortField] ?? 0));
      return sortDirection === "asc" ? numA - numB : numB - numA;
    } else {
      const valA = a[sortField] || "";
      const valB = b[sortField] || "";
      return sortDirection === "asc"
        ? valA.localeCompare(valA)
        : valB.localeCompare(valB);
    }
  });

  // Get status badge style
  const getStatusBadge = (status: BillStatus, paymentStatus: string) => {
    let bg, text, icon;

    // Status priority: paymentStatus > status (except for cancelled)
    if (status === "cancelled") {
      bg = "bg-gray-100 dark:bg-gray-800";
      text = "text-gray-800 dark:text-gray-200";
      icon = <AlertCircle size={14} className="mr-1" />;
    } else if (paymentStatus === "paid") {
      bg = "bg-green-100 dark:bg-green-900/20";
      text = "text-green-800 dark:text-green-400";
      icon = <CheckCircle size={14} className="mr-1" />;
    } else if (
      paymentStatus === "partially_paid" ||
      paymentStatus === "partial"
    ) {
      bg = "bg-blue-100 dark:bg-blue-900/20";
      text = "text-blue-800 dark:text-blue-400";
      icon = <Clock size={14} className="mr-1" />;
    } else if (status === "overdue") {
      bg = "bg-red-100 dark:bg-red-900/20";
      text = "text-red-800 dark:text-red-400";
      icon = <AlertCircle size={14} className="mr-1" />;
    } else {
      bg = "bg-yellow-100 dark:bg-yellow-900/20";
      text = "text-yellow-800 dark:text-yellow-400";
      icon = <Clock size={14} className="mr-1" />;
    }

    return { bg, text, icon };
  };

  // Get type badge style
  const getTypeBadge = (type: BillType) => {
    if (type === "sales") {
      return "bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-400";
    } else {
      return "bg-purple-100 dark:bg-purple-900/20 text-purple-800 dark:text-purple-400";
    }
  };

  const getPaymentStatusDisplay = (status: string): string => {
    if (status === "partially_paid" || status === "partial") return "Partial";
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  // Handle bill deletion
  const handleDelete = async (id: string) => {
    setBillToDelete(id);
    setShowDeleteModal(true);
  };

  // Confirm bill deletion
  const confirmDelete = async () => {
    if (!billToDelete) return;

    try {
      await dispatch(deleteBill(billToDelete)).unwrap();
      toast.success("Bill deleted successfully");
      if (onRefresh) onRefresh();
    } catch (error) {
      console.error("Error deleting bill:", error);
      toast.error("Failed to delete bill");
    } finally {
      setShowDeleteModal(false);
      setBillToDelete(null);
    }
  };

  // Cancel bill deletion
  const cancelDelete = () => {
    setShowDeleteModal(false);
    setBillToDelete(null);
  };

  // Enhanced print/download function that handles printing inline
  const handlePrintInvoice = async (id: string) => {
    try {
      try {
        // Create a PDF blob using the same endpoint as the download function
        const response = await apiService.get(`/bills/${id}/pdf`, {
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
    <div className="relative overflow-hidden rounded-xl">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300">
            <tr>
              <th
                className="px-4 py-3 cursor-pointer"
                onClick={() => handleSort("billNumber")}
              >
                <div className="flex items-center">
                  Bill #
                  {sortField === "billNumber" &&
                    (sortDirection === "asc" ? (
                      <ChevronUp size={16} />
                    ) : (
                      <ChevronDown size={16} />
                    ))}
                </div>
              </th>
              <th
                className="px-4 py-3 cursor-pointer"
                onClick={() => handleSort("customerName")}
              >
                <div className="flex items-center">
                  Customer/Vendor
                  {sortField === "customerName" &&
                    (sortDirection === "asc" ? (
                      <ChevronUp size={16} />
                    ) : (
                      <ChevronDown size={16} />
                    ))}
                </div>
              </th>
              <th
                className="px-4 py-3 cursor-pointer"
                onClick={() => handleSort("issueDate")}
              >
                <div className="flex items-center">
                  Issue Date
                  {sortField === "issueDate" &&
                    (sortDirection === "asc" ? (
                      <ChevronUp size={16} />
                    ) : (
                      <ChevronDown size={16} />
                    ))}
                </div>
              </th>
              <th
                className="px-4 py-3 cursor-pointer"
                onClick={() => handleSort("dueDate")}
              >
                <div className="flex items-center">
                  Due Date
                  {sortField === "dueDate" &&
                    (sortDirection === "asc" ? (
                      <ChevronUp size={16} />
                    ) : (
                      <ChevronDown size={16} />
                    ))}
                </div>
              </th>
              <th
                className="px-4 py-3 cursor-pointer"
                onClick={() => handleSort("total")}
              >
                <div className="flex items-center">
                  Amount
                  {sortField === "total" &&
                    (sortDirection === "asc" ? (
                      <ChevronUp size={16} />
                    ) : (
                      <ChevronDown size={16} />
                    ))}
                </div>
              </th>
              <th
                className="px-4 py-3 cursor-pointer"
                onClick={() => handleSort("paymentStatus")}
              >
                <div className="flex items-center">
                  Status
                  {sortField === "paymentStatus" &&
                    (sortDirection === "asc" ? (
                      <ChevronUp size={16} />
                    ) : (
                      <ChevronDown size={16} />
                    ))}
                </div>
              </th>
              <th
                className="px-4 py-3 cursor-pointer"
                onClick={() => handleSort("billType")}
              >
                <div className="flex items-center">
                  Type
                  {sortField === "billType" &&
                    (sortDirection === "asc" ? (
                      <ChevronUp size={16} />
                    ) : (
                      <ChevronDown size={16} />
                    ))}
                </div>
              </th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {sortedBills.map((bill) => {
              const statusBadge = getStatusBadge(
                bill.status,
                bill.paymentStatus
              );
              const typeBadge = getTypeBadge(bill.billType);

              return (
                <tr
                  key={bill.id}
                  className="bg-white dark:bg-gray-800/50 hover:bg-gray-50 dark:hover:bg-gray-900/80"
                >
                  <td className="px-4 py-3 font-medium">
                    {bill.billNumber || bill.invoiceId || "N/A"}
                  </td>
                  <td className="px-4 py-3">
                    {bill.customerName || "Unknown"}
                  </td>
                  <td className="px-4 py-3">{formatDate(bill.issueDate)}</td>
                  <td className="px-4 py-3">{formatDate(bill.dueDate)}</td>
                  <td className="px-4 py-3 font-medium">
                    {formatIndianCurrency(bill.total)}
                    {bill.amountPaid &&
                      bill.amountPaid > 0 &&
                      bill.amountPaid < bill.total && (
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          Paid: {formatIndianCurrency(bill.amountPaid)}
                        </div>
                      )}
                  </td>
                  <td className="px-4 py-3">
                    <div
                      className={`px-2 py-1 rounded text-xs inline-flex items-center ${statusBadge.bg} ${statusBadge.text}`}
                    >
                      {statusBadge.icon}
                      {getPaymentStatusDisplay(bill.paymentStatus)}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className={`px-2 py-1 rounded text-xs ${typeBadge}`}>
                      {bill.billType === "sales" ? "Sales" : "Purchase"}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <ActionMenu
                      items={[
                        {
                          label: "View Details",
                          icon: <Eye size={16} className="text-blue-500" />,
                          onClick: () =>
                            (window.location.href = `/billing/${bill.id}`),
                        },
                        {
                          label: "Edit Bill",
                          icon: <Edit size={16} className="text-amber-500" />,
                          onClick: () =>
                            (window.location.href = `/billing/${bill.id}/edit`),
                        },
                        // Add the Mark Full Payment option only for bills that aren't fully paid
                        ...(bill.paymentStatus !== "paid" && onMarkFullPayment
                          ? [
                              {
                                label: "Mark Full Payment",
                                icon: (
                                  <CreditCard
                                    size={16}
                                    className="text-green-500"
                                  />
                                ),
                                onClick: () => onMarkFullPayment(bill.id),
                              },
                            ]
                          : []),
                        {
                          label: "Print Invoice",
                          icon: (
                            <Printer size={16} className="text-purple-500" />
                          ),
                          onClick: () => handlePrintInvoice(bill.id),
                        },
                        {
                          label: "Download PDF",
                          icon: (
                            <FileText size={16} className="text-green-500" />
                          ),
                          onClick: () =>
                            onDownloadPDF && onDownloadPDF(bill.id),
                        },
                        {
                          label: "Delete Bill",
                          icon: <Trash size={16} className="text-red-500" />,
                          onClick: () => handleDelete(bill.id),
                          variant: "danger",
                        },
                      ]}
                      align="end"
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {bills.length === 0 && (
        <div className="py-12 text-center">
          <FileText size={40} className="mx-auto text-gray-400 mb-2" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">
            No bills found
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-4">
            There are no bills matching your criteria.
          </p>
        </div>
      )}

      {/* Delete confirmation modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg max-w-md w-full p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-3 mb-4 text-red-600 dark:text-red-400">
              <AlertCircle size={24} />
              <h3 className="text-lg font-semibold">Confirm Deletion</h3>
            </div>

            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Are you sure you want to delete this bill? This action cannot be
              undone.
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={cancelDelete}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-lg text-gray-800 dark:text-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BillsTable;
