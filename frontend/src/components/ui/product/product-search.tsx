import React, { useState, useEffect, useRef } from "react";
import { Search, X, Package, Loader } from "lucide-react";
import apiService from "@/utils/api";
import Image from "next/image";
import { toast } from "@/utils/toast";

interface Product {
  id: string;
  name: string;
  sku?: string;
  price: number;
  quantity: number;
  imageUrl?: string;
  category?: string;
  unitOfMeasure?: string;
}

interface ProductSearchProps {
  onSelect: (product: Product) => void;
  onClose?: () => void;
  showInModal?: boolean;
}

export const ProductSearch: React.FC<ProductSearchProps> = ({
  onSelect,
  onClose,
  showInModal = false,
}) => {
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedProductIndex, setSelectedProductIndex] = useState(-1);
  const [error, setError] = useState<string | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const resultsContainerRef = useRef<HTMLDivElement>(null);

  // Focus input when component mounts if in modal
  useEffect(() => {
    if (showInModal && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [showInModal]);

  // Search products when query changes
  useEffect(() => {
    const searchProducts = async () => {
      if (!query.trim()) {
        setProducts([]);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const response = await apiService.get("/products", {
          params: {
            search: query,
            limit: 10,
          }
        }) as any; 

        if (response.products && Array.isArray(response.products)) {
          setProducts(response.products);
        } else {
          // Handle case where response format is unexpected
          console.error("Unexpected product response format:", response);
          setProducts([]);
          setError("Received invalid product data from server");
        }
      } catch (error) {
        console.error("Error searching products:", error);
        setError("Failed to search products. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    // Debounce search
    const handler = setTimeout(searchProducts, 300);
    return () => clearTimeout(handler);
  }, [query]);

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedProductIndex((prev) =>
        prev < products.length - 1 ? prev + 1 : prev
      );
      scrollToSelectedItem();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedProductIndex((prev) => (prev > 0 ? prev - 1 : prev));
      scrollToSelectedItem();
    } else if (e.key === "Enter" && selectedProductIndex >= 0) {
      e.preventDefault();
      handleSelectProduct(products[selectedProductIndex]);
    } else if (e.key === "Escape") {
      if (onClose) onClose();
    }
  };

  // Scroll to keep selected item visible
  const scrollToSelectedItem = () => {
    if (resultsContainerRef.current && selectedProductIndex >= 0) {
      const selectedElement = resultsContainerRef.current.children[
        selectedProductIndex
      ] as HTMLElement;

      if (selectedElement) {
        selectedElement.scrollIntoView({
          block: "nearest",
          behavior: "smooth",
        });
      }
    }
  };

  const handleSelectProduct = (product: Product) => {
    onSelect(product);
    if (onClose) onClose();
  };

  // Render the search component
  return (
    <div className={`product-search ${showInModal ? "w-full" : "relative"}`}>
      <div className="relative">
        <div className="flex items-center border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 px-3 py-2">
          <Search size={18} className="text-gray-400 mr-2" />
          <input
            ref={searchInputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search products by name or SKU..."
            className="flex-1 bg-transparent border-0 focus:ring-0 outline-none text-gray-700 dark:text-gray-300"
            autoComplete="off"
          />
          {loading && (
            <Loader size={18} className="animate-spin text-gray-400 ml-2" />
          )}
          {query && !loading && (
            <button
              onClick={() => setQuery("")}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
            >
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      {/* Error state */}
      {error && !loading && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg mt-1 p-4 text-center text-red-600 dark:text-red-400">
          {error}
          <button
            onClick={() => setError(null)}
            className="ml-2 underline hover:no-underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Search results */}
      {query && products.length > 0 && (
        <div
          ref={resultsContainerRef}
          className={`bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg mt-1 shadow-lg overflow-auto ${
            showInModal ? "max-h-60" : "absolute z-10 left-0 right-0 max-h-64"
          }`}
        >
          {products.map((product, index) => (
            <div
              key={product.id}
              onClick={() => handleSelectProduct(product)}
              className={`px-4 py-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex items-center gap-3 ${
                index === selectedProductIndex
                  ? "bg-blue-50 dark:bg-blue-900/20"
                  : ""
              }`}
            >
              <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-md flex items-center justify-center flex-shrink-0">
                {product.imageUrl ? (
                  <Image
                    src={product.imageUrl}
                    alt={product.name}
                    width={36}
                    height={36}
                    className="object-cover rounded-md"
                  />
                ) : (
                  <Package size={18} className="text-gray-400" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {product.name}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400 flex justify-between">
                  <span>{product.sku || "No SKU"}</span>
                  <span>
                    Stock: {product.quantity} {product.unitOfMeasure || "units"}
                  </span>
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <div className="text-sm font-bold text-gray-900 dark:text-white">
                  ₹{product.price.toLocaleString()}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {product.category || "Uncategorized"}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {query && !loading && products.length === 0 && (
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg mt-1 p-4 text-center text-gray-500 dark:text-gray-400">
          No products found matching "{query}"
        </div>
      )}
    </div>
  );
};
