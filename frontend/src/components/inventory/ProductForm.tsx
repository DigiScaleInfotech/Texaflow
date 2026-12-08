import { useState, useEffect, useRef } from "react";
import {
  Package,
  Tag,
  DollarSign,
  Calculator,
  Truck,
  Layers,
  Ruler,
  Clock,
  Scale,
  AlertTriangle,
  Info,
  Upload,
  X,
  Save,
  Loader,
  Image as ImageIcon,
  Scan,
} from "lucide-react";
import Image from "next/image";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { fetchCategories } from "@/store/slices/categorySlice";
import { toast } from "@/utils/toast";
import apiService from "@/utils/api";
import { MediaManagerModal } from "@/components/media/MediaManagerModal"; // Import the MediaManagerModal
import { useRouter } from "next/navigation";
import CategoryTreeSelect from "@/components/inventory/CategoryTreeSelect"; // Add this new import for the tree structure component
import { CategoryForm } from "@/components/inventory/CategoryForm"; // Import the CategoryForm component

interface ProductFormProps {
  initialData?: any;
  onSave: (productData: any) => Promise<void>;
  isSubmitting: boolean;
}

export default function ProductForm({
  initialData,
  onSave,
  isSubmitting,
}: ProductFormProps) {
  const dispatch = useAppDispatch();
  const [categories, setCategories] = useState<any[]>([]);
  const router = useRouter();

  // Field-level error validation state
  const [fieldErrors, setFieldErrors] = useState<{ [key: string]: string }>({});
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [touchedFields, setTouchedFields] = useState<{
    [key: string]: boolean;
  }>({});

  // State for form data - updated to use empty strings instead of 0
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    sku: "",
    barcode: "",
    category: "",
    categoryId: "",
    price: "", // Changed from 0 to empty string
    costPrice: "", // Changed from 0 to empty string
    quantity: "", // Changed from 0 to empty string
    lowStockAlert: "", // Changed from 0 to empty string
    reorderPoint: "", // Changed from 0 to empty string
    unitOfMeasure: "", // Changed from "unit" to empty string
    location: "",
    dimensions: {
      width: "",
      height: "",
      depth: "",
      length: "",
      unit: "cm",
    },
    weight: {
      value: "",
      unit: "kg",
    },
    color: "",
    material: "",
    tags: [] as string[],
    image: "",
    imageUrl: "",
    supplier: "",
    supplierId: "",
  });

  // State for custom category input
  const [customCategory, setCustomCategory] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // State for media selector
  const [isMediaSelectorOpen, setIsMediaSelectorOpen] = useState(false);

  // Mark a field as touched when user interacts with it
  const handleFieldBlur = (fieldName: string) => {
    setTouchedFields((prev) => ({ ...prev, [fieldName]: true }));
  };

  // Helper function to determine if error should be shown for any field
  const shouldShowError = (fieldName: string): boolean => {
    return (
      (formSubmitted || touchedFields[fieldName]) && !!fieldErrors[fieldName]
    );
  };

  // Helper function to clear error for a specific field
  const clearFieldError = (fieldName: string) => {
    setFieldErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors[fieldName];
      return newErrors;
    });
  };

  // Fetch categories on component mount (run only once)
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await apiService.get("/categories");
        console.log("Categories API response:", response);
        if (!Array.isArray(response.data.categories)) {
          console.error("API did not return categories array:", response.data);
          return;
        }
        console.log("Returning categories array:", response.data.categories);
        setCategories(response.data.categories);
      } catch (error: any) {
        console.error("Error fetching categories:", error);
        console.error(
          error.response?.data?.message || "Failed to fetch categories"
        );
      }
    };

    fetchCategories();
  }, []);

  // Populate form data when initialData changes
  useEffect(() => {
    if (initialData) {
      setFormData((prev) => ({
        ...prev,
        ...initialData,
        // Explicitly set imageUrl to ensure it's properly handled
        imageUrl: initialData.imageUrl || "",
        // Convert numeric zeros to empty strings for edit mode
        price:
          initialData.price === 0 || initialData.price === null
            ? ""
            : initialData.price.toString(),
        costPrice:
          initialData.costPrice === 0 || initialData.costPrice === null
            ? ""
            : initialData.costPrice.toString(),
        quantity:
          initialData.quantity === 0 || initialData.quantity === null
            ? ""
            : initialData.quantity.toString(),
        lowStockAlert:
          initialData.lowStockAlert === 0 || initialData.lowStockAlert === null
            ? ""
            : initialData.lowStockAlert.toString(),
        reorderPoint:
          initialData.reorderPoint === 0 || initialData.reorderPoint === null
            ? ""
            : initialData.reorderPoint.toString(),
        tags:
          typeof initialData.tags === "string"
            ? initialData.tags
                .split(",")
                .map((t: string) => t.trim())
                .filter(Boolean)
            : Array.isArray(initialData.tags)
            ? initialData.tags
            : [],
        dimensions: {
          width: initialData.dimensions?.width || "",
          height: initialData.dimensions?.height || "",
          depth: initialData.dimensions?.depth || "",
          length: initialData.dimensions?.length || "",
          unit: initialData.dimensions?.unit || "cm",
        },
        weight: {
          value: initialData.weight?.value || "",
          unit: initialData.weight?.unit || "kg",
        },
      }));
      setImagePreview(initialData.imageUrl || null);
    }
  }, [initialData]);

  // Handle input change
  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    // Clear error for this field when user starts typing
    clearFieldError(name);

    if (name.includes(".")) {
      const [parent, child] = name.split(".");
      setFormData((prev) => ({
        ...prev,
        [parent]: {
          ...(typeof prev[parent as keyof typeof prev] === "object" &&
          prev[parent as keyof typeof prev] !== null
            ? (prev[parent as keyof typeof prev] as Record<string, any>)
            : {}),
          [child]: value,
        },
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  // Handle numeric input change with validation
  const handleNumericChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    // Clear error for this field when user starts typing
    clearFieldError(name);

    // Allow empty values, numbers, and values with a single decimal point
    // This regex checks if the value is either empty or a valid number format with optional decimal
    if (value === "" || /^-?\d*\.?\d*$/.test(value)) {
      if (name.includes(".")) {
        const [parent, child] = name.split(".");
        setFormData((prev) => ({
          ...prev,
          [parent]: {
            ...(typeof prev[parent as keyof typeof prev] === "object" &&
            prev[parent as keyof typeof prev] !== null
              ? (prev[parent as keyof typeof prev] as Record<string, any>)
              : {}),
            [child]: value,
          },
        }));
      } else {
        setFormData((prev) => ({
          ...prev,
          [name]: value, // Store as string during input (don't convert to 0)
        }));
      }
    }
  };

  // Handle nested object property changes
  const handleNestedChange = (parent: string, child: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [parent]: {
        ...(typeof prev[parent as keyof typeof prev] === "object" &&
        prev[parent as keyof typeof prev] !== null
          ? (prev[parent as keyof typeof prev] as Record<string, any>)
          : {}),
        [child]: value,
      },
    }));
  };

  // Function to ensure numeric values are properly formatted for submission
  const formatNumericValues = (data: any) => {
    const formatted = { ...data };

    // Convert price and costPrice from string to number
    if (typeof formatted.price === "string") {
      formatted.price = parseFloat(formatted.price) || 0;
    }
    if (typeof formatted.costPrice === "string") {
      formatted.costPrice = parseFloat(formatted.costPrice) || 0;
    }

    // Convert other numeric fields - use null for empty strings instead of 0
    const numericFields = ["quantity", "lowStockAlert", "reorderPoint"];
    numericFields.forEach((field) => {
      if (
        formatted[field] === "" ||
        formatted[field] === null ||
        formatted[field] === undefined
      ) {
        formatted[field] = null;
      } else if (typeof formatted[field] === "string") {
        const numValue = parseFloat(formatted[field]);
        formatted[field] = isNaN(numValue) ? null : numValue;
      }
    });

    // Handle image field properly
    if (formatted.imageUrl === "") {
      // Empty string means user removed the image
      formatted.imageUrl = null;
    }
    // Remove the unused 'image' field if it exists
    delete formatted.image;

    return formatted;
  };

  // Comprehensive validation function
  const validate = () => {
    const errors: { [key: string]: string } = {};

    // Product name is required
    if (!formData.name.trim()) {
      errors.name = "Product name is required";
    }

    // Category is required
    if (!formData.categoryId) {
      errors.categoryId = "Category is required";
    }

    // If custom category is selected, new category name is required
    if (formData.categoryId === "custom" && !customCategory.trim()) {
      errors.customCategory = "New category name is required";
    }

    // Selling price is required and must be valid
    if (
      !formData.price ||
      formData.price === "" ||
      formData.price.toString() === "0"
    ) {
      errors.price = "Selling price is required";
    } else if (parseFloat(formData.price.toString()) <= 0) {
      errors.price = "Selling price must be greater than 0";
    }

    // Cost price is required and must be valid
    if (
      !formData.costPrice ||
      formData.costPrice === "" ||
      formData.costPrice.toString() === "0"
    ) {
      errors.costPrice = "Cost price is required";
    } else if (parseFloat(formData.costPrice.toString()) <= 0) {
      errors.costPrice = "Cost price must be greater than 0";
    }

    // Quantity is required for new products (not for edit mode)
    if (
      !initialData &&
      (!formData.quantity ||
        formData.quantity === "" ||
        formData.quantity.toString() === "0")
    ) {
      errors.quantity = "Quantity is required for new products";
    } else if (!initialData && parseFloat(formData.quantity.toString()) < 0) {
      errors.quantity = "Quantity cannot be negative";
    }

    setFieldErrors(errors);

    // Show toast for first error found
    const errorKeys = Object.keys(errors);
    if (errorKeys.length > 0) {
      toast.error(errors[errorKeys[0]]);
    }

    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate form
    setFormSubmitted(true);
    if (!validate()) {
      return;
    }

    // Format numeric values before submission
    const processedData = formatNumericValues({ ...formData });

    if (processedData.dimensions) {
      const dimensionFields = ["width", "height", "depth", "length"];
      dimensionFields.forEach((field) => {
        const value = (processedData as any).dimensions[field];
        if (value === "") {
          delete (processedData as any).dimensions[field];
        } else if (typeof value === "string") {
          const numValue = parseFloat(value);
          if (!isNaN(numValue)) {
            (processedData as any).dimensions[field] = numValue;
          }
        }
      });

      const hasDimensions = dimensionFields.some(
        (field) => (processedData as any).dimensions[field] !== undefined
      );

      if (!hasDimensions) {
        delete (processedData as any).dimensions;
      }
    }

    if ((processedData as any).weight) {
      if ((processedData as any).weight.value === "") {
        delete (processedData as any).weight;
      } else if (typeof (processedData as any).weight.value === "string") {
        const numValue = parseFloat((processedData as any).weight.value);
        if (!isNaN(numValue)) {
          (processedData as any).weight.value = numValue;
        }
      }
    }

    try {
      console.log("Submitting product data:", processedData);
      await onSave(processedData);
      toast.success("Product saved successfully");
      router.push("/inventory");
    } catch (error) {
      console.error("Failed to save product:", error);
    }
  };

  const handleMediaSelect = (media: any) => {
    if (media && media.url) {
      setImagePreview(media.url);
      setFormData((prev) => ({
        ...prev,
        imageUrl: media.url,
      }));
    }
    setIsMediaSelectorOpen(false);
  };

  const [isCreateCategoryModalOpen, setIsCreateCategoryModalOpen] =
    useState(false);

  const [scannerActive, setScannerActive] = useState(false);
  const [scannerBuffer, setScannerBuffer] = useState("");
  const scannerTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const barcodeInputRef = useRef<HTMLInputElement>(null);

  const handleScannerInput = (e: KeyboardEvent) => {
    if (
      !(
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      )
    ) {
      e.preventDefault();
    }

    if (e.key === "Enter") {
      if (scannerActive && scannerBuffer) {
        setFormData((prev) => ({
          ...prev,
          barcode: scannerBuffer,
        }));

        toast.success("Barcode scanned successfully");

        setScannerActive(false);
        setScannerBuffer("");

        e.preventDefault();
      }
      return;
    }

    const validScannerChar = /^[a-zA-Z0-9\-_.\/+=%]$/.test(e.key);

    if (validScannerChar) {
      if (!scannerActive) {
        setScannerActive(true);
        setScannerBuffer(e.key);
      } else {
        setScannerBuffer((prev) => prev + e.key);
      }

      if (scannerTimeoutRef.current) {
        clearTimeout(scannerTimeoutRef.current);
      }

      scannerTimeoutRef.current = setTimeout(() => {
        if (scannerActive && scannerBuffer) {
          if (scannerBuffer.length > 3) {
            setFormData((prev) => ({
              ...prev,
              barcode: scannerBuffer,
            }));
            toast.success("Barcode scanned successfully");

            if (barcodeInputRef.current) {
              barcodeInputRef.current.focus();
            }
          }

          setScannerActive(false);
          setScannerBuffer("");
        }
      }, 100);
    }
  };

  useEffect(() => {
    window.addEventListener("keydown", handleScannerInput);

    return () => {
      window.removeEventListener("keydown", handleScannerInput);
      if (scannerTimeoutRef.current) {
        clearTimeout(scannerTimeoutRef.current);
      }
    };
  }, [scannerActive, scannerBuffer]);

  const handleCategoryChange = (categoryId: string, categoryName: string) => {
    // Clear errors when category is selected
    clearFieldError("categoryId");

    setFormData((prev) => ({
      ...prev,
      categoryId: categoryId,
      category: categoryName,
    }));
  };

  const handleCustomCategoryChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setCustomCategory(e.target.value);
    // Clear errors when user types in custom category
    clearFieldError("customCategory");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <div className="glass-card p-6 rounded-xl">
        <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white flex items-center gap-2">
          <Package size={18} />
          Basic Information
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <label
              htmlFor="name"
              className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300"
            >
              Product Name*
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              onBlur={() => handleFieldBlur("name")}
              className={`w-full px-4 py-2 bg-white dark:bg-gray-800 border ${
                shouldShowError("name")
                  ? "border-red-500"
                  : "border-gray-200 dark:border-gray-700"
              } rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
              placeholder="Enter product name"
            />
            {shouldShowError("name") && (
              <p className="text-sm text-red-500 mt-1">{fieldErrors.name}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="barcode"
              className="flex items-center justify-between text-sm font-medium mb-1 text-gray-700 dark:text-gray-300"
            >
              <span className="flex items-center gap-1">
                <Scan size={14} />
                Barcode
              </span>
              {scannerActive && (
                <span className="animate-pulse text-xs text-blue-500 font-medium">
                  Scanner active...
                </span>
              )}
            </label>
            <div className="relative">
              <input
                type="text"
                id="barcode"
                name="barcode"
                ref={barcodeInputRef}
                value={formData.barcode}
                onChange={handleInputChange}
                className={`w-full px-4 py-2 bg-white dark:bg-gray-800 border ${
                  scannerActive
                    ? "border-blue-500 ring-2 ring-blue-200 dark:ring-blue-800"
                    : "border-gray-200 dark:border-gray-700"
                } rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                placeholder="Enter or scan barcode"
              />
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                <Scan
                  size={16}
                  className={scannerActive ? "text-blue-500" : "text-gray-400"}
                />
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Use a barcode scanner or type manually
            </p>
          </div>

          <div>
            <label
              htmlFor="categoryId"
              className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300"
            >
              Category*
            </label>
            <div
              className={
                shouldShowError("categoryId")
                  ? "border border-red-500 rounded-lg"
                  : ""
              }
            >
              <CategoryTreeSelect
                selectedCategoryId={formData.categoryId}
                onCategorySelect={handleCategoryChange}
                onCreateCategory={() => setIsCreateCategoryModalOpen(true)}
              />
            </div>
            {shouldShowError("categoryId") && (
              <p className="text-sm text-red-500 mt-1">
                {fieldErrors.categoryId}
              </p>
            )}
          </div>

          {formData.categoryId === "custom" && (
            <div>
              <label
                htmlFor="customCategory"
                className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300"
              >
                New Category Name*
              </label>
              <input
                type="text"
                id="customCategory"
                value={customCategory}
                onChange={handleCustomCategoryChange}
                onBlur={() => handleFieldBlur("customCategory")}
                className={`w-full px-4 py-2 bg-white dark:bg-gray-800 border ${
                  shouldShowError("customCategory")
                    ? "border-red-500"
                    : "border-gray-200 dark:border-gray-700"
                } rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                placeholder="Enter new category name"
              />
              {shouldShowError("customCategory") && (
                <p className="text-sm text-red-500 mt-1">
                  {fieldErrors.customCategory}
                </p>
              )}
            </div>
          )}

          <div className="md:col-span-2">
            <label
              htmlFor="description"
              className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300"
            >
              Description
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={3}
              className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter product description"
            ></textarea>
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="image"
              className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300"
            >
              Product Image
            </label>
            <div className="flex items-center gap-4">
              <div className="w-24 h-24 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden flex items-center justify-center relative">
                {imagePreview ? (
                  <>
                    <Image
                      src={imagePreview}
                      alt="Product preview"
                      fill
                      className="object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setImagePreview(null);
                        setFormData((prev) => ({ ...prev, imageUrl: "" }));
                      }}
                      className="absolute top-1 right-1 p-1 bg-white dark:bg-gray-800 rounded-full text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                    >
                      <X size={14} />
                    </button>
                  </>
                ) : (
                  <Package size={30} className="text-gray-400" />
                )}
              </div>
              <div className="flex-1">
                <div className="flex gap- flex-col">
                  <button
                    type="button"
                    onClick={() => setIsMediaSelectorOpen(true)}
                    className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-800/30 transition-colors"
                  >
                    <ImageIcon size={16} />
                    Select from Media
                  </button>
                  <span className="text-zinc-600 text-sm">
                    (for select a media you have to upload on media manager
                    first){" "}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Recommended: 500x500px, Max 5MB
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="glass-card p-6 rounded-xl">
        <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white flex items-center gap-2">
          <Tag size={18} />
          Pricing & Inventory
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label
              htmlFor="price"
              className="flex items-center gap-1 text-sm font-medium mb-1 text-gray-700 dark:text-gray-300"
            >
              <DollarSign size={14} />
              Selling Price*
            </label>
            <input
              type="text"
              id="price"
              name="price"
              value={formData.price}
              onChange={handleNumericChange}
              onBlur={() => handleFieldBlur("price")}
              className={`w-full px-4 py-2 bg-white dark:bg-gray-800 border ${
                shouldShowError("price")
                  ? "border-red-500"
                  : "border-gray-200 dark:border-gray-700"
              } rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
              placeholder="0.00"
              step="any" // Allow any decimal value
            />
            {shouldShowError("price") && (
              <p className="text-sm text-red-500 mt-1">{fieldErrors.price}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="costPrice"
              className="flex items-center gap-1 text-sm font-medium mb-1 text-gray-700 dark:text-gray-300"
            >
              <Calculator size={14} />
              Cost Price*
            </label>
            <input
              type="text"
              id="costPrice"
              name="costPrice"
              value={formData.costPrice}
              onChange={handleNumericChange}
              onBlur={() => handleFieldBlur("costPrice")}
              className={`w-full px-4 py-2 bg-white dark:bg-gray-800 border ${
                shouldShowError("costPrice")
                  ? "border-red-500"
                  : "border-gray-200 dark:border-gray-700"
              } rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
              placeholder="0.00"
              step="any" // Allow any decimal value
            />
            {shouldShowError("costPrice") && (
              <p className="text-sm text-red-500 mt-1">
                {fieldErrors.costPrice}
              </p>
            )}
          </div>

          {!initialData && (
            <div>
              <label
                htmlFor="quantity"
                className="flex items-center gap-1 text-sm font-medium mb-1 text-gray-700 dark:text-gray-300"
              >
                <Layers size={14} />
                Quantity*
              </label>
              <input
                type="text"
                id="quantity"
                name="quantity"
                value={formData.quantity}
                onChange={handleNumericChange}
                onBlur={() => handleFieldBlur("quantity")}
                className={`w-full px-4 py-2 bg-white dark:bg-gray-800 border ${
                  shouldShowError("quantity")
                    ? "border-red-500"
                    : "border-gray-200 dark:border-gray-700"
                } rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                placeholder="0"
              />
              {shouldShowError("quantity") && (
                <p className="text-sm text-red-500 mt-1">
                  {fieldErrors.quantity}
                </p>
              )}
            </div>
          )}

          <div>
            <label
              htmlFor="lowStockAlert"
              className="flex items-center gap-1 text-sm font-medium mb-1 text-gray-700 dark:text-gray-300"
            >
              <AlertTriangle size={14} />
              Low Stock Alert
            </label>
            <input
              type="text"
              id="lowStockAlert"
              name="lowStockAlert"
              value={formData.lowStockAlert}
              onChange={handleNumericChange}
              className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="10"
            />
          </div>

          <div>
            <label
              htmlFor="reorderPoint"
              className="flex items-center gap-1 text-sm font-medium mb-1 text-gray-700 dark:text-gray-300"
            >
              <Truck size={14} />
              Reorder Point
            </label>
            <input
              type="text"
              id="reorderPoint"
              name="reorderPoint"
              value={formData.reorderPoint}
              onChange={handleNumericChange}
              className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="20"
            />
          </div>

          <div>
            <label
              htmlFor="unitOfMeasure"
              className="flex items-center gap-1 text-sm font-medium mb-1 text-gray-700 dark:text-gray-300"
            >
              <Ruler size={14} />
              Unit of Measure
            </label>
            <select
              id="unitOfMeasure"
              name="unitOfMeasure"
              value={formData.unitOfMeasure}
              onChange={handleInputChange}
              className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="" disabled>
                Select Unit
              </option>
              <option value="unit">Unit</option>
              <option value="meter">Meter</option>
              <option value="kg">Kilogram</option>
              <option value="piece">Piece</option>
              <option value="roll">Roll</option>
              <option value="yard">Yard</option>
              <option value="inch">Inch</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="location"
              className="flex items-center gap-1 text-sm font-medium mb-1 text-gray-700 dark:text-gray-300"
            >
              <Clock size={14} />
              Location
            </label>
            <input
              type="text"
              id="location"
              name="location"
              value={formData.location}
              onChange={handleInputChange}
              className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter location"
            />
          </div>
        </div>
      </div>

      <div className="glass-card rounded-xl p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Dimensions & Weight
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Product Dimensions
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="dimensionsWidth"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Width
                </label>
                <div className="flex">
                  <input
                    type="number"
                    id="dimensionsWidth"
                    value={formData.dimensions?.width || ""}
                    onChange={(e) =>
                      handleNestedChange("dimensions", "width", e.target.value)
                    }
                    className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-l-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    min="0"
                    step="0.01"
                  />
                  <select
                    value={formData.dimensions?.unit || "cm"}
                    onChange={(e) =>
                      handleNestedChange("dimensions", "unit", e.target.value)
                    }
                    className="px-2 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-200 min-w-[60px] dark:border-gray-700 rounded-r-lg text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="cm">cm</option>
                    <option value="in">in</option>
                    <option value="m">m</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="dimensionsHeight"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Height
                </label>
                <input
                  type="number"
                  id="dimensionsHeight"
                  value={formData.dimensions?.height || ""}
                  onChange={(e) =>
                    handleNestedChange("dimensions", "height", e.target.value)
                  }
                  className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="0"
                  step="0.01"
                />
              </div>

              <div>
                <label
                  htmlFor="dimensionsLength"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Length
                </label>
                <input
                  type="number"
                  id="dimensionsLength"
                  value={formData.dimensions?.length || ""}
                  onChange={(e) =>
                    handleNestedChange("dimensions", "length", e.target.value)
                  }
                  className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="0"
                  step="0.01"
                />
              </div>

              <div>
                <label
                  htmlFor="dimensionsDepth"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Depth
                </label>
                <input
                  type="number"
                  id="dimensionsDepth"
                  value={formData.dimensions?.depth || ""}
                  onChange={(e) =>
                    handleNestedChange("dimensions", "depth", e.target.value)
                  }
                  className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="0"
                  step="0.01"
                />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Product Weight
            </h3>

            <div>
              <label
                htmlFor="weightValue"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                Weight
              </label>
              <div className="flex">
                <input
                  type="number"
                  id="weightValue"
                  value={formData.weight?.value || ""}
                  onChange={(e) =>
                    handleNestedChange("weight", "value", e.target.value)
                  }
                  className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-l-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="0"
                  step="0.01"
                />
                <select
                  value={formData.weight?.unit || "kg"}
                  onChange={(e) =>
                    handleNestedChange("weight", "unit", e.target.value)
                  }
                  className="px-2 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-200 min-w-[60px] dark:border-gray-700 rounded-r-lg text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="kg">kg</option>
                  <option value="g">g</option>
                  <option value="lb">lb</option>
                  <option value="oz">oz</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="glass-card p-6 rounded-xl">
        <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white flex items-center gap-2">
          <Info size={18} />
          Additional Information
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label
              htmlFor="color"
              className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300"
            >
              Color
            </label>
            <input
              type="text"
              id="color"
              name="color"
              value={formData.color}
              onChange={handleInputChange}
              className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter color"
            />
          </div>

          <div>
            <label
              htmlFor="material"
              className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300"
            >
              Material
            </label>
            <input
              type="text"
              id="material"
              name="material"
              value={formData.material}
              onChange={handleInputChange}
              className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter material"
            />
          </div>

          {/* <div className="md:col-span-2">
            <label
              htmlFor="tags"
              className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300"
            >
              Tags
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                id="tags"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter tag and press Add"
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {Array.isArray(formData.tags) &&
                formData.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-full text-sm flex items-center gap-1"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="p-1 hover:bg-blue-200 dark:hover:bg-blue-800 rounded-full"
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
            </div>
          </div> */}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Loader className="animate-spin h-4 w-4 text-white" />
              Saving...
            </>
          ) : (
            <>
              <Save size={16} />
              Save Product
            </>
          )}
        </button>
      </div>

      <MediaManagerModal
        isOpen={isMediaSelectorOpen}
        onClose={() => setIsMediaSelectorOpen(false)}
        onSelect={handleMediaSelect}
        allowMultiple={false}
        allowedTypes={["image"]}
        title="Select Product Image"
      />

      {isCreateCategoryModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-lg w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                Add New Category
              </h3>
              <button
                onClick={() => setIsCreateCategoryModalOpen(false)}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
              >
                <X size={20} />
              </button>
            </div>

            <CategoryForm
              parentCategories={
                categories.filter((c: any) => !c.parentCategoryId) || []
              }
              onSave={async (categoryData: any) => {
                try {
                  const response = await apiService.post(
                    "/categories",
                    categoryData
                  );
                  if (response.data && response.data.category) {
                    toast.success("Category created successfully");
                    console.log(
                      "Category created sdvdsv:",
                      response.data.category
                    );
                    const newCategory = response.data.category;
                    setCategories([...categories, newCategory]);
                    handleCategoryChange(newCategory.id, newCategory.name);
                    setIsCreateCategoryModalOpen(false);
                  }
                } catch (error) {
                  console.error("Failed to create category:", error);
                  toast.error("Failed to create category");
                }
              }}
              onCancel={() => setIsCreateCategoryModalOpen(false)}
              isSubmitting={false}
            />
          </div>
        </div>
      )}
    </form>
  );
}
