"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Package,
  Edit,
  Trash,
  AlertTriangle,
  Clock,
  Truck,
  DollarSign,
  Layers,
  Tag,
  Calendar,
  Box,
  BarChart3,
  PlusCircle,
  MinusCircle,
  Info,
  Loader,
  ShoppingCart,
} from "lucide-react";
// Add Chart.js imports
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions,
} from "chart.js";
import { Line } from "react-chartjs-2";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import {
  fetchProductById,
  updateProductStock,
  fetchProductTransactions,
} from "@/store/slices/productSlice";
import { toast } from "@/utils/toast";

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export default function ProductDetailsPage({
  params,
}: {
  params: { id: string };
}) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { currentProduct, loading, transactions, transactionsLoading } =
    useAppSelector((state) => state.product);

  const [stockUpdateOpen, setStockUpdateOpen] = useState(false);
  const [stockQuantity, setStockQuantity] = useState<number>(0);
  const [stockOperation, setStockOperation] = useState<"add" | "subtract">(
    "add"
  );
  const [stockUpdateLoading, setStockUpdateLoading] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState(false);

  // Fetch product data
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        await dispatch(fetchProductById(params.id)).unwrap();
        dispatch(fetchProductTransactions(params.id));
      } catch (error) {
        toast.error("Failed to load product details");
        console.error("Error fetching product:", error);
      }
    };

    fetchProduct();
  }, [dispatch, params.id]);

  // Reset stock quantity when modal opens
  useEffect(() => {
    if (stockUpdateOpen) {
      setStockQuantity(1);
    }
  }, [stockUpdateOpen]);

  // Handle stock update
  const handleStockUpdate = async () => {
    if (stockQuantity <= 0) {
      toast.error("Quantity must be greater than zero");
      return;
    }

    setStockUpdateLoading(true);
    try {
      // Get notes from the input field
      const notes =
        (document.getElementById("stockNotes") as HTMLTextAreaElement)?.value ||
        undefined;

      // Call the API to update stock
      const result = await dispatch(
        updateProductStock({
          id: params.id,
          quantity: stockQuantity,
          operation: stockOperation,
          notes,
        })
      ).unwrap();

      // Only close modal and show success if we have a valid result
      if (result) {
        // Close the modal first
        setStockUpdateOpen(false);

        console.log(result);

        // Show success message
        toast.success(
          `Stock ${stockOperation === "add" ? "added" : "removed"} successfully`
        );

        // Add slight delay before refetching to ensure backend has processed the update
        setTimeout(() => {
          // Refetch product data and transactions to show updated information
          dispatch(fetchProductById(params.id));
          dispatch(fetchProductTransactions(params.id));
        }, 100);
      }
    } catch (error) {
      toast.error("Failed to update stock");
      console.error("Error updating stock:", error);
    } finally {
      setStockUpdateLoading(false);
    }
  };

  // Calculate stock status
  const getStockStatus = () => {
    if (!currentProduct) return { label: "Loading...", color: "gray" };

    if (!currentProduct.quantity || currentProduct.quantity <= 0) {
      return { label: "Out of Stock", color: "red" };
    }

    if (
      currentProduct.lowStockAlert &&
      currentProduct.quantity <= currentProduct.lowStockAlert
    ) {
      return { label: "Low Stock", color: "amber" };
    }

    return { label: "In Stock", color: "green" };
  };

  // Format transaction date
  const formatTransactionDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Format transaction date with time
  const formatTransactionDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Function to get referenceType display text
  const getTransactionReference = (transaction: any) => {
    if (!transaction.referenceType || transaction.referenceType === "manual")
      return "Manual update";

    if (transaction.referenceNumber) {
      if (transaction.referenceType === "order")
        return `Order #${transaction.referenceNumber}`;
      if (transaction.referenceType === "purchase")
        return `Purchase #${transaction.referenceNumber}`;
    }

    return (
      transaction.referenceType.charAt(0).toUpperCase() +
      transaction.referenceType.slice(1)
    );
  };

  // Calculate profit margin
  const calculateProfitMargin = () => {
    if (!currentProduct) return "";
    const costPrice = Number(currentProduct.costPrice || 0);
    const sellingPrice = Number(currentProduct.price || 0);
    if (costPrice === 0 || sellingPrice === 0) return "N/A";

    const margin = ((sellingPrice - costPrice) / sellingPrice) * 100;
    return `${Math.round(margin)}%`;
  };

  // Calculate inventory value
  const calculateInventoryValue = () => {
    if (!currentProduct) return "";
    const price = Number(currentProduct.price || 0);
    const quantity = Number(currentProduct.quantity || 0);
    // Don't show if value is 0
    return price * quantity === 0
      ? ""
      : `₹${(price * quantity).toLocaleString()}`;
  };

  // Calculate potential revenue
  const calculatePotentialRevenue = () => {
    if (!currentProduct) return "";
    const price = Number(currentProduct.price || 0);
    const quantity = Number(currentProduct.quantity || 0);
    // Don't show if value is 0
    return price * quantity === 0
      ? ""
      : `₹${(price * quantity).toLocaleString()}`;
  };

  // Prepare chart data from transactions
  const chartData = useMemo(() => {
    if (!transactions || transactions.length === 0) {
      return {
        labels: [],
        datasets: [
          {
            label: "Stock Level",
            data: [],
            borderColor: "rgba(59, 130, 246, 0.8)",
            backgroundColor: "rgba(59, 130, 246, 0.2)",
            fill: true,
            tension: 0.4,
          },
        ],
      };
    }

    // Sort transactions by date (oldest first)
    const sortedTransactions = [...transactions].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    // Calculate running balance starting with current quantity and working backwards
    let runningBalance = currentProduct?.quantity || 0;
    const stockHistory = sortedTransactions
      .reverse()
      .map((transaction) => {
        // If it was stock added, we need to subtract it to go back in time
        // If it was stock removed, we need to add it to go back in time
        if (transaction.type === "incoming") {
          runningBalance -= transaction.quantity;
        } else {
          runningBalance += transaction.quantity;
        }

        return {
          date: new Date(transaction.date),
          balance: runningBalance,
        };
      })
      .reverse(); // Reverse back to chronological order

    // Add the current stock level
    stockHistory.push({
      date: new Date(),
      balance: currentProduct?.quantity || 0,
    });

    // Get unique dates and format them
    const labels = stockHistory.map((entry) =>
      entry.date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
    );

    const data = stockHistory.map((entry) => entry.balance);

    return {
      labels,
      datasets: [
        {
          label: "Stock Level",
          data,
          borderColor: "rgba(59, 130, 246, 0.8)",
          backgroundColor: "rgba(59, 130, 246, 0.2)",
          fill: true,
          tension: 0.4,
        },
      ],
    };
  }, [transactions, currentProduct?.quantity]);

  // Configure chart options
  const chartOptions = useMemo(() => {
    // Determine if dark mode is active based on some class in the document
    const isDarkMode = document.documentElement.classList.contains("dark");

    const options: ChartOptions<"line"> = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: {
            color: isDarkMode ? "#D1D5DB" : "#4B5563",
          },
        },
        tooltip: {
          mode: "index",
          intersect: false,
          backgroundColor: isDarkMode ? "#374151" : "rgba(255, 255, 255, 0.9)",
          borderColor: isDarkMode ? "#4B5563" : "#E5E7EB",
          borderWidth: 1,
          titleColor: isDarkMode ? "#F9FAFB" : "#111827",
          bodyColor: isDarkMode ? "#F3F4F6" : "#374151",
          titleFont: {
            size: 14,
            weight: "bold",
          },
          callbacks: {
            title: (items) => `Stock on ${items[0].label}`,
            label: (context) => `${context.parsed.y} units`,
          },
        },
      },
      scales: {
        x: {
          grid: {
            color: isDarkMode
              ? "rgba(107, 114, 128, 0.2)"
              : "rgba(209, 213, 219, 0.2)",
          },
          ticks: {
            color: isDarkMode ? "#9CA3AF" : "#4B5563",
          },
        },
        y: {
          beginAtZero: true,
          grid: {
            color: isDarkMode
              ? "rgba(107, 114, 128, 0.2)"
              : "rgba(209, 213, 219, 0.2)",
          },
          ticks: {
            color: isDarkMode ? "#9CA3AF" : "#4B5563",
            precision: 0,
          },
        },
      },
    };

    return options;
  }, []);

  // Handle delete confirmation
  const handleDelete = () => {
    toast.info("Delete functionality would be implemented here");
    setDeleteConfirmation(false);
    router.push("/inventory");
  };

  if (loading && !currentProduct) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="flex flex-col items-center">
          <Loader className="h-8 w-8 text-blue-500 animate-spin" />
          <p className="mt-4 text-gray-600 dark:text-gray-400">
            Loading product details...
          </p>
        </div>
      </div>
    );
  }

  if (!currentProduct) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <Info className="h-12 w-12 text-gray-400 dark:text-gray-500 mb-4" />
        <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">
          Product Not Found
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mb-4">
          The product you're looking for doesn't exist or has been removed.
        </p>
        <Link
          href="/inventory"
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          Back to Inventory
        </Link>
      </div>
    );
  }

  const { label: stockStatusLabel, color: stockStatusColor } = getStockStatus();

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
            href="/inventory"
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
          >
            <ArrowLeft size={18} />
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Product Information
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setStockUpdateOpen(true)}
            className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            Update Stock
          </button>
          <Link
            href={`/inventory/edit/${params.id}`}
            className="px-4 py-2 border border-blue-300 dark:border-blue-700 rounded-lg text-sm font-medium text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors flex items-center gap-2"
          >
            <Edit size={16} />
            Edit
          </Link>
        </div>
      </div>

      {/* Main Content - New Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column - Product Details */}
        <div className="lg:col-span-7 space-y-6">
          {/* Product Card */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Product Image */}
              <div className="flex flex-col items-center justify-center  h-fit w-fit rounded-lg bg-gray-100 dark:bg-gray-700">
                {(currentProduct as any).imageUrl ? (
                  <div className="relative size-[100px] lg:size-[130px] md:size-[80px] max-sm:size-[60px]  rounded-xl">
                    <Image
                      src={(currentProduct as any).imageUrl}
                      alt={currentProduct.name}
                      fill
                      className="object-conver rounded-lg w-full h-full"
                    />
                  </div>
                ) : (
                  <div className="size-[100px] lg:size-[130px] md:size-[80px] max-sm:size-[60px]  rounded-xl flex items-center justify-center bg-gray-100 dark:bg-gray-700 ">
                    <Package
                      size={64}
                      className="text-gray-400 dark:text-gray-600"
                    />
                  </div>
                )}
              </div>

              {/* Product Information */}
              <div className="md:col-span-2">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  {currentProduct.name}
                </h2>
                <div className="text-gray-600 dark:text-gray-400 text-sm mb-4">
                  SKU:{" "}
                  <span className="text-gray-700 dark:text-gray-300">
                    {currentProduct.sku || "CTN-001"}
                  </span>
                  <span className="mx-2">•</span>
                  Category:{" "}
                  <span className="text-gray-700 dark:text-gray-300">
                    {currentProduct.category || "Raw Material"}
                  </span>
                </div>

                <p className="text-gray-700 dark:text-gray-300 mb-6">
                  {currentProduct.description ||
                    "High-quality cotton fabric suitable for various textile applications."}
                </p>

                {/* Technical Details */}
                <h3 className="text-md font-medium text-gray-900 dark:text-white mb-3">
                  Technical Details
                </h3>
                <div className="grid grid-cols-3 gap-y-2 text-sm">
                  <div className="text-gray-600 dark:text-gray-400">
                    SKU/ID:
                  </div>
                  <div className="col-span-2 text-gray-700 dark:text-gray-300">
                    {currentProduct.sku || "CTN-001"}
                  </div>

                  <div className="text-gray-600 dark:text-gray-400">
                    Category:
                  </div>
                  <div className="col-span-2 text-gray-700 dark:text-gray-300">
                    {currentProduct.category}
                  </div>

                  <div className="text-gray-600 dark:text-gray-400">
                    Material:
                  </div>
                  <div className="col-span-2 text-gray-700 dark:text-gray-300">
                    {currentProduct.material || "100% Cotton"}
                  </div>

                  <div className="text-gray-600 dark:text-gray-400">Color:</div>
                  <div className="col-span-2 text-gray-700 dark:text-gray-300">
                    {currentProduct.color || "White"}
                  </div>

                  {currentProduct.dimensions && (
                    <>
                      <div className="text-gray-600 dark:text-gray-400">
                        Dimensions:
                      </div>
                      <div className="col-span-2 text-gray-700 dark:text-gray-300">
                        {currentProduct.dimensions.width}{" "}
                        {currentProduct.dimensions.unit}
                      </div>
                    </>
                  )}

                  {currentProduct.weight && (
                    <>
                      <div className="text-gray-600 dark:text-gray-400">
                        Weight:
                      </div>
                      <div className="col-span-2 text-gray-700 dark:text-gray-300">
                        {currentProduct.weight.value}{" "}
                        {currentProduct.weight.unit}
                      </div>
                    </>
                  )}

                  <div className="text-gray-600 dark:text-gray-400">Unit:</div>
                  <div className="col-span-2 text-gray-700 dark:text-gray-300">
                    {currentProduct.unitOfMeasure || "150 gsm"}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Stock Levels Chart with actual Chart.js implementation */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Stock History
            </h3>

            <div className="h-48">
              {transactionsLoading ? (
                <div className="w-full h-full flex items-center justify-center">
                  <Loader size={24} className="animate-spin text-blue-500" />
                </div>
              ) : transactions && transactions.length > 0 ? (
                <Line data={chartData} options={chartOptions} />
              ) : (
                <div className="w-full h-full bg-gray-100 dark:bg-gray-700/50 rounded-lg flex flex-col items-center justify-center">
                  <BarChart3 className="h-12 w-12 text-gray-400 dark:text-gray-600" />
                  <p className="mt-2 text-gray-500 dark:text-gray-400">
                    No stock history available
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Stock Transactions */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Transaction History
            </h3>

            <div className="space-y-3">
              {transactionsLoading ? (
                <div className="flex justify-center items-center py-6">
                  <Loader size={24} className="animate-spin text-blue-500" />
                </div>
              ) : !transactions || transactions.length === 0 ? (
                <p className="text-gray-500 dark:text-gray-400 text-center py-4">
                  No transaction history available
                </p>
              ) : (
                transactions.map((transaction: any) => (
                  <div
                    key={transaction.id}
                    className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900/40"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`p-2 rounded-full ${
                          transaction.type === "incoming"
                            ? "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400"
                            : "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400"
                        }`}
                      >
                        {transaction.type === "incoming" ? (
                          <PlusCircle size={16} />
                        ) : (
                          <MinusCircle size={16} />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {transaction.type === "incoming"
                            ? "Stock Added"
                            : "Stock Removed"}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {formatTransactionDateTime(transaction.date)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {transaction.type === "incoming" ? "+" : "-"}
                        {transaction.quantity}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {getTransactionReference(transaction)}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column - Financial Summary */}
        <div className="lg:col-span-5 space-y-6">
          {/* Financial Summary Card */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Financial Summary
            </h3>

            <div className="space-y-4">
              <div className="flex justify-between items-center py-2">
                <span className="text-gray-600 dark:text-gray-400">Price</span>
                <span className="text-xl font-bold text-gray-900 dark:text-white">
                  ₹{Number(currentProduct.price).toLocaleString()}
                </span>
              </div>

              <div className="flex justify-between items-center py-2 border-t border-gray-200 dark:border-gray-700">
                <span className="text-gray-600 dark:text-gray-400">
                  Profit Margin
                </span>
                <span className="text-xl font-bold text-gray-900 dark:text-white">
                  {calculateProfitMargin()}
                </span>
              </div>

              <div className="flex justify-between items-center py-2 border-t border-gray-200 dark:border-gray-700">
                <span className="text-gray-600 dark:text-gray-400">
                  Total Inventory Value
                </span>
                <span className="text-xl font-bold text-gray-900 dark:text-white">
                  {calculateInventoryValue()}
                </span>
              </div>

              <div className="flex justify-between items-center py-2 border-t border-gray-200 dark:border-gray-700">
                <span className="text-gray-600 dark:text-gray-400">
                  Potential Revenue
                </span>
                <span className="text-xl font-bold text-gray-900 dark:text-white">
                  {calculatePotentialRevenue()}
                </span>
              </div>
            </div>
          </div>

          {/* Stock Levels Card */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Stock Levels
            </h3>

            <div className="space-y-6">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-gray-600 dark:text-gray-400">
                    Current Stock
                  </span>
                  <div className="flex items-center">
                    <span className="text-lg font-bold text-gray-900 dark:text-white mr-2">
                      {currentProduct.quantity}{" "}
                      {currentProduct.unitOfMeasure || "units"}
                    </span>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        stockStatusColor === "green"
                          ? "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400"
                          : stockStatusColor === "amber"
                          ? "bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400"
                          : "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400"
                      }`}
                    >
                      {stockStatusLabel}
                    </span>
                  </div>
                </div>

                {/* Stock Level Progress Bar */}
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 mt-2">
                  <div
                    className={`h-2.5 rounded-full ${
                      stockStatusColor === "green"
                        ? "bg-green-500"
                        : stockStatusColor === "amber"
                        ? "bg-amber-500"
                        : "bg-red-500"
                    }`}
                    style={{
                      width: `${Math.min(
                        100,
                        currentProduct.lowStockAlert
                          ? Math.round(
                              (currentProduct.quantity /
                                (currentProduct.lowStockAlert * 2)) *
                                100
                            )
                          : currentProduct.quantity > 0
                          ? 50
                          : 0
                      )}%`,
                    }}
                  ></div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                    Low Stock Alert
                  </p>
                  <p className="text-gray-700 dark:text-gray-300">
                    {currentProduct.lowStockAlert || "Not set"}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                    Reorder Point
                  </p>
                  <p className="text-gray-700 dark:text-gray-300">
                    {currentProduct.reorderPoint || "Not set"}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                    Last Received
                  </p>
                  <p className="text-gray-700 dark:text-gray-300">
                    {currentProduct.lastRestocked
                      ? new Date(
                          currentProduct.lastRestocked
                        ).toLocaleDateString()
                      : "10-Jan-2024"}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                    Location
                  </p>
                  <p className="text-gray-700 dark:text-gray-300">
                    {currentProduct.location || "Warehouse A, Shelf 10, BD-1"}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setStockUpdateOpen(true)}
                className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <PlusCircle size={16} />
                Update Stock
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Stock Update Modal */}
      {stockUpdateOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full shadow-xl">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Update Stock Level
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Stock Operation
                </label>
                <div className="flex gap-3">
                  <button
                    className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium ${
                      stockOperation === "add"
                        ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border border-blue-300 dark:border-blue-800"
                        : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600"
                    }`}
                    onClick={() => setStockOperation("add")}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <PlusCircle size={16} />
                      Add Stock
                    </div>
                  </button>
                  <button
                    className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium ${
                      stockOperation === "subtract"
                        ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border border-blue-300 dark:border-blue-800"
                        : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600"
                    }`}
                    onClick={() => setStockOperation("subtract")}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <MinusCircle size={16} />
                      Remove Stock
                    </div>
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="stockQuantity"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Quantity
                </label>
                <input
                  type="number"
                  id="stockQuantity"
                  min="1"
                  value={stockQuantity == 0 ? "" : stockQuantity}
                  onChange={(e) =>
                    setStockQuantity(parseInt(e.target.value) || 0)
                  }
                  className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="pt-2">
                <label
                  htmlFor="stockNotes"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Notes (Optional)
                </label>
                <textarea
                  id="stockNotes"
                  rows={3}
                  placeholder="Enter reason for stock update"
                  className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                ></textarea>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setStockUpdateOpen(false)}
                className="px-4 py-2 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={handleStockUpdate}
                disabled={stockUpdateLoading || stockQuantity <= 0}
                className={`px-4 py-2 rounded-lg text-white ${
                  stockUpdateLoading || stockQuantity <= 0
                    ? "bg-blue-400 cursor-not-allowed"
                    : "bg-blue-500 hover:bg-blue-600"
                }`}
              >
                {stockUpdateLoading ? (
                  <span className="flex items-center gap-2">
                    <Loader size={16} className="animate-spin" />
                    Updating...
                  </span>
                ) : (
                  "Update Stock"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmation && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full shadow-xl">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Confirm Deletion
            </h3>
            <p className="text-gray-700 dark:text-gray-300 mb-6">
              Are you sure you want to delete{" "}
              <strong>{currentProduct.name}</strong>? This action cannot be
              undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeleteConfirmation(false)}
                className="px-4 py-2 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
              >
                Delete Product
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
