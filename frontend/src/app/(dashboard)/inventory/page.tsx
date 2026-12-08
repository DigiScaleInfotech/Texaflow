"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  Search,
  Filter,
  Plus,
  Package,
  Eye,
  Edit,
  Trash,
  AlertTriangle,
  ArrowUpDown,
  ChevronDown,
  CheckCircle,
  XCircle,
  Loader,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { toast } from "@/utils/toast";
import apiService from "@/utils/api";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import {
  fetchProducts,
  deleteProduct,
  setPage,
  fetchInventoryStats,
} from "@/store/slices/productSlice";
import { fetchCategories } from "@/store/slices/categorySlice";
import ActionMenu from "@/components/ui/ActionMenu";

export default function InventoryPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { products, loading, pagination, inventoryStats } = useAppSelector(
    (state) => state.product
  );
  const { categories, loading: categoriesLoading } = useAppSelector(
    (state) => state.category
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    category: [] as string[],
    inStock: "",
    priceRange: { min: "", max: "" },
  });

  const [deleteConfirmation, setDeleteConfirmation] = useState<string | null>(
    null
  );
  const [sortOrder, setSortOrder] = useState<{
    field: string;
    direction: "asc" | "desc";
  }>({ field: "updatedAt", direction: "desc" });

  // Add state for inventory stats
  const [stats, setStats] = useState({
    totalProducts: 0,
    lowStockProducts: 0,
    outOfStockProducts: 0,
    inventoryValue: 0,
    trends: {
      totalProducts: { value: 0, isPositive: true },
      lowStock: { value: 0, isPositive: false },
      outOfStock: { value: 0, isPositive: false },
      inventoryValue: { value: 0, isPositive: true },
      activity: { value: 0, isPositive: true },
    },
  });

  // Add debounce utility function
  const debounce = (func: Function, delay: number) => {
    let timeoutId: NodeJS.Timeout;
    return function (...args: any[]) {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      timeoutId = setTimeout(() => {
        func(...args);
      }, delay);
    };
  };

  // Add a debug console log to see what's happening with the stats
  useEffect(() => {
    if (inventoryStats) {
      console.log("Debug - Inventory Stats:", inventoryStats);
    }
  }, [inventoryStats]);

  // Fetch products and inventory stats on component mount
  useEffect(() => {
    console.log("Initial fetch for inventory data and stats...");
    // Fetch inventory stats separately to ensure it's always called
    dispatch(fetchInventoryStats())
      .unwrap()
      .then((data) => {
        console.log("Inventory stats fetch success:", data);
      })
      .catch((err) => {
        console.error("Error fetching inventory stats:", err);
      });

    dispatch(fetchCategories({}));
    fetchData();
  }, [dispatch]); // Only run this on mount

  // Fetch products when filters or pagination changes
  useEffect(() => {
    fetchData();
  }, [pagination.page, searchQuery, filters, sortOrder]);

  // Update stats when inventory stats are fetched - add debugging
  useEffect(() => {
    console.log("inventoryStats updated:", inventoryStats);

    if (inventoryStats) {
      // Calculate real values for stats based on products array if backend isn't providing them
      const inStockCount = products.filter(
        (p) =>
          p.quantity > 0 && (!p.lowStockAlert || p.quantity > p.lowStockAlert)
      ).length;
      const lowStockCount = products.filter(
        (p) =>
          p.quantity > 0 && p.lowStockAlert && p.quantity <= p.lowStockAlert
      ).length;
      const outOfStockCount = products.filter(
        (p) => !p.quantity || p.quantity === 0
      ).length;
      const totalValue = products.reduce(
        (sum, p) => sum + p.price * p.quantity,
        0
      );

      setStats({
        // Prefer backend values, fall back to calculated values
        totalProducts: inventoryStats.totalProducts || products.length,
        lowStockProducts: inventoryStats.lowStockProducts || lowStockCount,
        outOfStockProducts:
          inventoryStats.outOfStockProducts || outOfStockCount,
        inventoryValue: inventoryStats.inventoryValue || totalValue,
        trends: inventoryStats.trends || {
          totalProducts: { value: 0, isPositive: true },
          lowStock: { value: 0, isPositive: false },
          outOfStock: { value: 0, isPositive: false },
          inventoryValue: { value: 0, isPositive: true },
          activity: { value: 0, isPositive: true },
        },
      });

      console.log("Stats updated:", {
        backend: inventoryStats,
        calculated: {
          totalProducts: products.length,
          lowStockProducts: lowStockCount,
          outOfStockProducts: outOfStockCount,
          inventoryValue: totalValue,
        },
        final: {
          totalProducts: inventoryStats.totalProducts || products.length,
          lowStockProducts: inventoryStats.lowStockProducts || lowStockCount,
          outOfStockProducts:
            inventoryStats.outOfStockProducts || outOfStockCount,
          inventoryValue: inventoryStats.inventoryValue || totalValue,
        },
      });
    }
  }, [inventoryStats, products]);

  const fetchData = () => {
    const params: any = {
      page: pagination.page,
      limit: pagination.limit,
      search: searchQuery,
      sortBy: sortOrder.field,
      sortOrder: sortOrder.direction,
    };

    // Add filter
    if (filters.category.length > 0) {
      params.category = filters.category.join(",");
    }

    // Add stock filter
    if (filters.inStock === "true" || filters.inStock === "false") {
      params.inStock = filters.inStock;
    }

    // Add price range filter
    if (filters.priceRange.min) {
      params.minPrice = filters.priceRange.min;
    }
    if (filters.priceRange.max) {
      params.maxPrice = filters.priceRange.max;
    }

    dispatch(fetchProducts(params));
  };

  const handleSortChange = (field: string) => {
    setSortOrder((prev) => ({
      field,
      direction:
        prev.field === field && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
    dispatch(setPage(1)); // Reset to first page when filters change
  };

  // Update handleCategoryToggle to fetch data immediately
  const handleCategoryToggle = (category: string) => {
    setFilters((prev) => {
      const categories = [...prev.category];
      const index = categories.indexOf(category);

      if (index >= 0) {
        categories.splice(index, 1);
      } else {
        categories.push(category);
      }

      return {
        ...prev,
        category: categories,
      };
    });
    dispatch(setPage(1)); // Reset to first page when filters change
    // No need to manually call fetchData() as the filters state change will trigger useEffect
  };

  // Add handlers for price range with debounce
  const handlePriceMinChange = useCallback(
    debounce((value: string) => {
      setFilters((prev) => ({
        ...prev,
        priceRange: {
          ...prev.priceRange,
          min: value,
        },
      }));
      dispatch(setPage(1));
    }, 500),
    []
  );

  const handlePriceMaxChange = useCallback(
    debounce((value: string) => {
      setFilters((prev) => ({
        ...prev,
        priceRange: {
          ...prev.priceRange,
          max: value,
        },
      }));
      dispatch(setPage(1));
    }, 500),
    []
  );

  const handleDeleteConfirm = (id: string) => {
    setDeleteConfirmation(id);
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      await dispatch(deleteProduct(id)).unwrap();
      setDeleteConfirmation(null);
    } catch (error) {
      toast.error("Failed to delete product. Please try again.");
    }
  };

  // Calculate stock status display
  const getStockStatus = (product: any) => {
    if (!product.quantity) return { status: "Out of Stock", color: "red" };
    if (product.lowStockAlert && product.quantity <= product.lowStockAlert) {
      return { status: "Low Stock", color: "amber" };
    }
    return { status: "In Stock", color: "green" };
  };

  // Function to render stock badge
  const renderStockBadge = (product: any) => {
    const { status, color } = getStockStatus(product);

    if (color === "red") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300">
          <XCircle size={12} />
          {status}
        </span>
      );
    } else if (color === "amber") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300">
          <AlertTriangle size={12} />
          {status}
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300">
          <CheckCircle size={12} />
          {status}
        </span>
      );
    }
  };

  // Handle page change
  const handlePageChange = (newPage: number) => {
    dispatch(setPage(newPage));
  };

  // Helper function to render trend indicator
  const renderTrend = (trend: { value: number; isPositive: boolean }) => {
    if (!trend || typeof trend.value !== "number") return null;

    return (
      <span
        className={`inline-flex items-center text-xs ${
          trend.isPositive ? "text-green-500" : "text-red-500"
        }`}
      >
        {trend.isPositive ? (
          <>
            <TrendingUp size={12} className="mr-1" />+{trend.value.toFixed(1)}%
          </>
        ) : (
          <>
            <TrendingDown size={12} className="mr-1" />
            {trend.value.toFixed(1)}%
          </>
        )}
      </span>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div className="flex flex-wrap gap-2 justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Inventory Management
        </h1>
        <Link
          href="/inventory/add"
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2"
        >
          <Plus size={20} />
          Add Product
        </Link>
      </div>

      {/* Inventory Statistics Cards - Add console.log to debug values */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="stats-glass-effect p-4 rounded-lg shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <div className="text-gray-500 dark:text-gray-400 text-sm font-medium">
              Total Products
            </div>
            <div className="p-2 rounded-full text-blue-600 dark:text-blue-400">
              <Package size={25} />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <div className="font-bold text-2xl text-gray-900 dark:text-white">
              {stats.totalProducts }
            </div>
            {stats.totalProducts > 0 && renderTrend(stats.trends.totalProducts)}
          </div>
        </div>

        <div className="stats-glass-effect p-4 rounded-lg shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <div className="text-gray-500 dark:text-gray-400 text-sm font-medium">
              Low Stock Items
            </div>
            <div className="p-2 rounded-full text-amber-600 dark:text-amber-400">
              <AlertTriangle size={25} />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <div className="font-bold text-2xl text-gray-900 dark:text-white">
              {stats.lowStockProducts}
            </div>
            {stats.lowStockProducts > 0 && renderTrend(stats.trends.lowStock)}
          </div>
        </div>

        <div className="stats-glass-effect p-4 rounded-lg shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <div className="text-gray-500 dark:text-gray-400 text-sm font-medium">
              Out of Stock
            </div>
            <div className="p-2 rounded-full text-red-600 dark:text-red-400">
              <XCircle size={25} />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <div className="font-bold text-2xl text-gray-900 dark:text-white">
              {stats.outOfStockProducts}
            </div>
            {stats.outOfStockProducts > 0 && renderTrend(stats.trends.outOfStock)}
          </div>
        </div>

        <div className="stats-glass-effect p-4 rounded-lg shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <div className="text-gray-500 dark:text-gray-400 text-sm font-medium">
              Inventory Value
            </div>
            <div className="p-2 rounded-full text-green-600 dark:text-green-400">
              <DollarSign size={25} />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <div className="font-bold text-2xl text-gray-900 dark:text-white">
              ₹{stats.inventoryValue.toLocaleString()}
            </div>
            {stats.inventoryValue > 0 && renderTrend(stats.trends.inventoryValue)}
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <Search
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
            size={20}
          />
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              dispatch(setPage(1)); // Reset to first page when search changes
            }}
            className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex gap-2">
          <select
            name="inStock"
            value={filters.inStock}
            onChange={handleFilterChange}
            className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:border-blue-500"
          >
            <option value="">All Stock</option>
            <option value="true">In Stock</option>
            <option value="false">Out of Stock</option>
          </select>

          <div className="relative">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex items-center gap-2"
            >
              <Filter size={20} />
              Categories
              {filters.category.length > 0 && (
                <span className="w-5 h-5 rounded-full bg-blue-500 text-white text-xs flex items-center justify-center">
                  {filters.category.length}
                </span>
              )}
            </button>

            {showFilters && (
              <div className="absolute right-0 top-full mt-2 z-10 w-56 bg-white dark:bg-gray-800 shadow-lg rounded-lg border border-gray-200 dark:border-gray-700 p-3">
                <h3 className="text-sm font-semibold mb-2 text-gray-900 dark:text-white">
                  Categories
                </h3>
                <div className="space-y-2">
                  {categoriesLoading ? (
                    <div className="flex items-center justify-center py-2">
                      <Loader
                        size={16}
                        className="animate-spin text-blue-500 mr-2"
                      />
                      <span className="text-sm text-gray-500">
                        Loading categories...
                      </span>
                    </div>
                  ) : categories.length > 0 ? (
                    categories.map((category) => (
                      <div key={category.id} className="flex items-center">
                        <input
                          type="checkbox"
                          id={`category-${category.id}`}
                          checked={filters.category.includes(category.name)}
                          onChange={() => handleCategoryToggle(category.name)}
                          className="h-4 w-4 text-blue-600 dark:text-blue-500 focus:ring-blue-500 dark:focus:ring-blue-400 border-gray-300 dark:border-gray-600 rounded"
                        />
                        <label
                          htmlFor={`category-${category.id}`}
                          className="ml-2 text-sm text-gray-700 dark:text-gray-300"
                        >
                          {category.name}
                        </label>
                      </div>
                    ))
                  ) : (
                    <div className="text-sm text-gray-500 py-1">
                      No categories found
                    </div>
                  )}
                </div>

                <h3 className="text-sm font-semibold mb-2 mt-4 text-gray-900 dark:text-white">
                  Price Range
                </h3>
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={filters.priceRange.min}
                    onChange={(e) => {
                      // Update local UI immediately
                      setFilters((prev) => ({
                        ...prev,
                        priceRange: {
                          ...prev.priceRange,
                          min: e.target.value,
                        },
                      }));
                      // Debounce the actual filter application
                      handlePriceMinChange(e.target.value);
                    }}
                    className="w-full px-3 py-1 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={filters.priceRange.max}
                    onChange={(e) => {
                      // Update local UI immediately
                      setFilters((prev) => ({
                        ...prev,
                        priceRange: {
                          ...prev.priceRange,
                          max: e.target.value,
                        },
                      }));
                      // Debounce the actual filter application
                      handlePriceMaxChange(e.target.value);
                    }}
                    className="w-full px-3 py-1 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded text-sm"
                  />
                </div>

                <div className="flex justify-end mt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setFilters({
                        category: [],
                        inStock: "",
                        priceRange: { min: "", max: "" },
                      });
                      dispatch(setPage(1));
                    }}
                    className="px-3 py-1 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowFilters(false)}
                    className="px-3 py-1 text-sm bg-blue-500 text-white rounded ml-2 hover:bg-blue-600"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="glass-card p-4 rounded-xl">
        {/* Delete confirmation modal */}
        {deleteConfirmation && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                Confirm Deletion
              </h3>
              <p className="text-gray-600 dark:text-gray-300 mb-6">
                Are you sure you want to delete this product? This action cannot
                be undone.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setDeleteConfirmation(null)}
                  className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDeleteProduct(deleteConfirmation)}
                  className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                >
                  Delete Product
                </button>
              </div>
            </div>
          </div>
        )}{" "}
        {/* Products Table */}
        {loading && products.length === 0 ? (
          <div className="flex justify-center items-center py-20">
            <Loader className="animate-spin mr-2 h-6 w-6 text-blue-500" />
            <span className="text-gray-600 dark:text-gray-400">
              Loading products...
            </span>
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Package
              size={64}
              className="text-gray-300 dark:text-gray-600 mb-4"
            />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No products found
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-md">
              {filters.category.length > 0 ||
              filters.inStock ||
              filters.priceRange.min ||
              filters.priceRange.max ||
              searchQuery
                ? "No products match your current filters. Try adjusting your search criteria."
                : "Get started by adding your first product to inventory."}
            </p>
            <div className="flex gap-3">
              <Link
                href="/inventory/add"
                className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                <Plus size={18} />
                Add Product
              </Link>
              {(filters.category.length > 0 ||
                filters.inStock ||
                filters.priceRange.min ||
                filters.priceRange.max ||
                searchQuery) && (
                <button
                  onClick={() => {
                    setFilters({
                      category: [],
                      inStock: "",
                      priceRange: { min: "", max: "" },
                    });
                    setSearchQuery("");
                    dispatch(setPage(1));
                  }}
                  className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Clear All Filters
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-800">
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                    <button
                      className="flex items-center gap-1"
                      onClick={() => handleSortChange("name")}
                    >
                      Product
                      {sortOrder.field === "name" && (
                        <ChevronDown
                          size={14}
                          className={`transform transition-transform ${
                            sortOrder.direction === "asc" ? "rotate-180" : ""
                          }`}
                        />
                      )}
                    </button>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                    Category
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                    <button
                      className="flex items-center justify-end gap-1 ml-auto"
                      onClick={() => handleSortChange("quantity")}
                    >
                      Stock
                      {sortOrder.field === "quantity" && (
                        <ChevronDown
                          size={14}
                          className={`transform transition-transform ${
                            sortOrder.direction === "asc" ? "rotate-180" : ""
                          }`}
                        />
                      )}
                    </button>
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                    Status
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                    <button
                      className="flex items-center justify-end gap-1 ml-auto"
                      onClick={() => handleSortChange("price")}
                    >
                      Price
                      {sortOrder.field === "price" && (
                        <ChevronDown
                          size={14}
                          className={`transform transition-transform ${
                            sortOrder.direction === "asc" ? "rotate-180" : ""
                          }`}
                        />
                      )}
                    </button>
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                {products.map((product: any) => (
                  <motion.tr
                    key={product.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="hover:bg-gray-50 dark:hover:bg-gray-900/50  transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 flex-shrink-0 bg-gray-100 dark:bg-gray-700  rounded flex items-center justify-center">
                          {product.imageUrl &&
                          typeof product.imageUrl === "string" ? (
                            <img
                              src={product.imageUrl}
                              alt={product.name}
                              width={50}
                              height={50}
                              onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.onerror = null;
                                target.src = "/placeholder-product.png";
                              }}
                              className="object-cover rounded max-h-[50px] "
                            />
                          ) : (
                            <Package size={20} className="text-gray-400" />
                          )}
                        </div>
                        <div>
                          <Link
                            href={`/inventory/${product.id}`}
                            className="text-gray-900 dark:text-white font-medium hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                          >
                            {product.name}
                          </Link>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                            SKU: {product.sku || "N/A"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-700 dark:text-gray-300">
                      {/* Fix category display - handle both string and object formats */}
                      {typeof product.category === "object" &&
                      product.category !== null
                        ? product.category.name || "Uncategorized"
                        : product.category || "Uncategorized"}
                    </td>
                    <td className="px-6 py-4 text-right text-gray-700 dark:text-gray-300">
                      {product.quantity} {product.unitOfMeasure || "units"}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {renderStockBadge(product)}
                    </td>
                    <td className="px-6 py-4 text-right text-gray-700 dark:text-gray-300 font-medium">
                      ₹{Number(product.price).toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-center">
                        {/* Replace ActionMenuPresets.CRUD with direct items */}
                        <ActionMenu
                          items={[
                            {
                              label: "View Details",
                              icon: <Eye size={16} className="text-blue-500" />,
                              onClick: () =>
                                router.push(`/inventory/${product.id}`),
                            },
                            {
                              label: "Edit Product",
                              icon: (
                                <Edit size={16} className="text-amber-500" />
                              ),
                              onClick: () =>
                                router.push(`/inventory/edit/${product.id}`),
                            },
                            {
                              label: "Delete Product",
                              icon: (
                                <Trash size={16} className="text-red-500" />
                              ),
                              onClick: () => handleDeleteConfirm(product.id),
                              variant: "danger",
                            },
                          ]}
                          align="end"
                        />
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex justify-center py-4">
            <div className="flex gap-2">
              <button
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page === 1}
                className={`px-3 py-1 rounded-md ${
                  pagination.page === 1
                    ? "bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-600 cursor-not-allowed"
                    : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
                }`}
              >
                Previous
              </button>

              {Array.from(
                { length: Math.min(5, pagination.totalPages) },
                (_, i) => {
                  // Calculate which page numbers to show
                  let pageNum;
                  if (pagination.totalPages <= 5) {
                    // Show all pages if 5 or fewer
                    pageNum = i + 1;
                  } else {
                    // Show pages around the current page
                    if (pagination.page <= 3) {
                      pageNum = i + 1;
                    } else if (pagination.page >= pagination.totalPages - 2) {
                      pageNum = pagination.totalPages - 4 + i;
                    } else {
                      pageNum = pagination.page - 2 + i;
                    }
                  }

                  return (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={`px-3 py-1 rounded-md ${
                        pagination.page === pageNum
                          ? "bg-blue-500 text-white"
                          : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                }
              )}

              <button
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page === pagination.totalPages}
                className={`px-3 py-1 rounded-md ${
                  pagination.page === pagination.totalPages
                    ? "bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-600 cursor-not-allowed"
                    : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
                }`}
              >
                Next
              </button>
            </div>
          </div>
        )}
        <div className="flex justify-between items-center text-gray-600 dark:text-gray-400 mt-4">
          <div>
            Showing {products.length} of {pagination.total} products
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// Dollar sign icon for inventory value card
const DollarSign = ({ size = 24, ...props }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <line x1="12" y1="1" x2="12" y2="23"></line>
    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
  </svg>
);
