import React, { useState, useEffect } from "react";
import { Search, X, ArrowUp, ArrowDown } from "lucide-react";
import Image from "next/image";
import { useAppDispatch, useAppSelector } from "@/hooks/redux"; // Import Redux hooks
import { fetchProducts } from "@/store/slices/productSlice"; // Import product slice action

// Helper function to safely handle potentially complex values
const safeString = (value: any): string => {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean")
    return String(value);
  if (typeof value === "object") {
    // If it's an object with a name property, use that
    if (value.name && typeof value.name === "string") return value.name;
    // Otherwise try to serialize it, but catch any circular reference errors
    try {
      return JSON.stringify(value);
    } catch (e) {
      return "[Complex Object]";
    }
  }
  return "";
};

// Simple DialogModal implementation to avoid dependency issues
interface DialogModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: string;
}

const DialogModal: React.FC<DialogModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  maxWidth = "max-w-2xl",
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center">
        <div
          className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm transition-opacity"
          onClick={onClose}
        />
        <div
          className={`w-full ${maxWidth} transform overflow-hidden rounded-2xl bg-white dark:bg-gray-800 p-6 text-left align-middle shadow-xl transition-all`}
        >
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium leading-6 text-gray-900 dark:text-white">
              {title}
            </h3>
            <button
              type="button"
              className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
              onClick={onClose}
            >
              <X size={20} />
            </button>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
};

interface ProductSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (product: any) => void;
}

export const ProductSearchModal: React.FC<ProductSearchModalProps> = ({
  isOpen,
  onClose,
  onSelect,
}) => {
  const dispatch = useAppDispatch(); // Get dispatch function
  const { products, loading: isLoading } = useAppSelector(
    (state) => state.product
  ); // Get products from Redux store

  const [searchTerm, setSearchTerm] = useState("");
  const [filteredProducts, setFilteredProducts] = useState<any[]>([]);
  const [sortField, setSortField] = useState<string>("name");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  // Process products to ensure they have valid string properties
  const processProducts = (products: any[]): any[] => {
    return (products || []).map((product) => ({
      ...product,
      // Ensure these fields are always strings
      name: safeString(product.name),
      sku: safeString(product.sku),
      category: safeString(product.category),
      unitOfMeasure: product.unitOfMeasure || (product as any).unit || "",
      hsnCode: safeString(product.hsnCode),
      weight: product.weight || 0,
      price:
        typeof product.price === "number"
          ? product.price
          : parseFloat(safeString(product.price)) || 0,
      imageUrl: product.imageUrl || "/placeholder-product.png",
    }));
  };

  // Fetch products when component mounts or when isOpen changes
  useEffect(() => {
    if (isOpen) {
      dispatch(fetchProducts({ limit: 100 }));
    }
  }, [isOpen, dispatch]);

  // Update filtered products when products from Redux change
  useEffect(() => {
    const processedProducts = processProducts(products || []);
    setFilteredProducts(processedProducts);
  }, [products]);

  // Filter products when search term changes
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredProducts(processProducts(products || []));
      return;
    }

    const lowercaseSearch = searchTerm.toLowerCase();
    const filtered = processProducts(products || []).filter(
      (product) =>
        (product.name &&
          product.name.toLowerCase().includes(lowercaseSearch)) ||
        (product.sku && product.sku.toLowerCase().includes(lowercaseSearch)) ||
        (product.category &&
          product.category.toLowerCase().includes(lowercaseSearch))
    );
    setFilteredProducts(filtered);
  }, [searchTerm, products]);

  // Handle sort click
  const handleSortClick = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }

    // Sort the products
    const sorted = [...filteredProducts].sort((a, b) => {
      let valueA, valueB;

      if (field === "price") {
        valueA = parseFloat(a.price || 0);
        valueB = parseFloat(b.price || 0);
      } else {
        valueA = safeString(a[field]).toLowerCase();
        valueB = safeString(b[field]).toLowerCase();
      }

      if (sortDirection === "asc") {
        return valueA > valueB ? 1 : -1;
      } else {
        return valueA < valueB ? 1 : -1;
      }
    });

    setFilteredProducts(sorted);
  };

  // Handle product selection with safe data transformation
  const handleSelectProduct = (product: any) => {
    // Create a clean product object with primitive values
    const cleanProduct = {
      ...product,
      id: product.id,
      name: safeString(product.name),
      description: safeString(product.description),
      price:
        typeof product.price === "number"
          ? product.price
          : parseFloat(safeString(product.price)) || 0,
      imageUrl: product.imageUrl || "/placeholder-product.png",
      category: safeString(product.category),
      sku: safeString(product.sku),
      unitOfMeasure: product.unitOfMeasure || (product as any).unit || "",
      hsnCode: safeString(product.hsnCode),
      weight: product.weight || 0,
    };

    onSelect(cleanProduct);
  };

  return (
    <DialogModal
      isOpen={isOpen}
      onClose={onClose}
      title="Select Product"
      maxWidth="max-w-3xl"
    >
      <div className="mb-4">
        <div className="relative">
          <input
            type="text"
            placeholder="Search by product name, SKU, or category..."
            className="w-full px-4 py-2 pl-10 rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
        </div>
      </div>

      <div className="overflow-x-auto max-h-[60vh] overflow-y-auto">
        {isLoading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            No products found
          </div>
        ) : (
          <table className="min-w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Product
                </th>
                <th
                  className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer"
                  onClick={() => handleSortClick("category")}
                >
                  <div className="flex items-center">
                    Category
                    {sortField === "category" &&
                      (sortDirection === "asc" ? (
                        <ArrowUp size={14} className="ml-1" />
                      ) : (
                        <ArrowDown size={14} className="ml-1" />
                      ))}
                  </div>
                </th>
                <th
                  className="px-4 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer"
                  onClick={() => handleSortClick("price")}
                >
                  <div className="flex items-center justify-end">
                    Price
                    {sortField === "price" &&
                      (sortDirection === "asc" ? (
                        <ArrowUp size={14} className="ml-1" />
                      ) : (
                        <ArrowDown size={14} className="ml-1" />
                      ))}
                  </div>
                </th>
                <th className="px-4 py-2 text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"></th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {filteredProducts.map((product) => (
                <tr
                  key={product.id || Math.random().toString()}
                  className="hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
                  onClick={() => handleSelectProduct(product)}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 relative">
                        <img
                          src={product.imageUrl || "/placeholder-product.png"}
                          alt={safeString(product.name)}
                          
                          className="object-cover rounded"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src =
                              "/placeholder-product.png";
                          }}
                        />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                          {safeString(product.name)}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          {safeString(product.sku) || "No SKU"}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-sm text-gray-900 dark:text-gray-100">
                      {safeString(product.category) || "Uncategorized"}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      ₹
                      {parseFloat(safeString(product.price)).toLocaleString() ||
                        "0"}
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      className="px-3 py-1 bg-blue-500 text-white rounded-lg text-xs hover:bg-blue-600 transition-colors flex items-center gap-1 mx-auto"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectProduct(product);
                      }}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="12"
                        height="12"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <line x1="12" y1="5" x2="12" y2="19"></line>
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                      </svg>
                      Add
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </DialogModal>
  );
};
