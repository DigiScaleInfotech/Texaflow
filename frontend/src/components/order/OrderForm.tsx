import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Save,
  Plus,
  Minus,
  X,
  Calendar,
  User,
  Clock,
  Phone,
  Mail,
  MapPin,
  Package,
  Search,
  DollarSign,
  Truck,
  ArrowLeft,
  FileText,
} from "lucide-react";
import { toast } from "@/utils/toast";
import apiService from "@/utils/api";
import { useAppDispatch, useAppSelector } from "@/store/store";
import { fetchInvoiceSettings } from "@/store/slices/invoiceSettingsSlice";
import Image from "next/image";
import { createOrder, updateOrder } from "@/store/slices/orderSlice";
import { fetchCustomers } from "@/store/slices/customerSlice";
import LocationDropdown from "@/components/ui/LocationDropdown";
import { ProductSearchModal } from "../ui/product/ProductSearchModal";
import { OrderSearchModal } from "../ui/order/OrderSearchModal";
import OrderItemEditModal from "./OrderItemEditModal";
import { useSearchParams } from "next/navigation";
import DateRangePicker from "@/components/ui/DateRangePicker"; // Changed import to use our custom component

interface OrderFormProps {
  initialData?: any;
  isEdit?: boolean;
  onSuccess?: () => void;
}

// Add a helper function for displaying numeric values with proper formatting
const displayValue = (value: number | string | undefined) => {
  const num = typeof value === "string" ? parseFloat(value) : value || 0;
  return num === 0 ? "" : num.toString();
};

// Add a helper function to format currency display with reasonable limits
const formatCurrency = (value: number | string | undefined) => {
  const num = typeof value === "string" ? parseFloat(value) : value || 0;

  // Limit the number to prevent UI overflow
  const limitedNum = Math.min(num, 999999999999); // Limit to 999 billion

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(limitedNum);
};

// Add input validation to prevent extremely large numbers
const validateNumericInput = (
  value: string | number,
  maxValue: number = 999999999
) => {
  const num = typeof value === "string" ? parseFloat(value) : value;
  if (isNaN(num) || num < 0) return 0;
  return Math.min(num, maxValue);
};

// Field limit constants
const FIELD_LIMITS = {
  customerName: 50,
  customerEmail: 100,
  customerPhone: 10,
  shippingAddress: 200,
  shippingCity: 50,
  shippingTown: 50,
  shippingZip: 6,
  notes: 500,
  productName: 100,
  quantity: 9999,
  price: 999999,
  carton: 9999,
};

// Counter component for character/number limits
const InputCounter = ({ current, max }: { current: number; max: number }) => {
  const isNearLimit = current > max * 0.9;

  return (
    <div
      className={`text-xs ${isNearLimit ? "text-gray-400" : "text-gray-400"
        } text-right mt-1`}
    >
      {current}/{max}
    </div>
  );
};

export default function OrderForm({
  onSuccess,
  initialData,
  isEdit = false,
}: OrderFormProps) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.user);
  const { selectedCustomer } = useAppSelector((state) => state.customer) as any;

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [showCustomerSearch, setShowCustomerSearch] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredCustomers, setFilteredCustomers] = useState<any[]>([]);
  const [applyGst, setApplyGst] = useState(true);
  const [gstRate, setGstRate] = useState(18); // Default GST rate

  // Add field-specific error state
  const [fieldErrors, setFieldErrors] = useState<{ [key: string]: string }>({});
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>(
    {}
  );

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

  const [documentType, setDocumentType] = useState<"bill" | "challan">("bill");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [transportName, setTransportName] = useState("");
  const [lrNumber, setLrNumber] = useState("");

  const { settings: invoiceSettings } = useAppSelector(
    (state) => state.invoiceSettings
  );

  useEffect(() => {
    if (invoiceSettings) {
      // Check for both possible field names and provide fallback
      setGstRate(
        Number(invoiceSettings.gstRate || invoiceSettings.taxRate) || 18
      );
      console.log(
        "Setting GST rate from invoice settings:",
        Number(invoiceSettings.gstRate || invoiceSettings.taxRate) || 18
      );
    }
  }, [invoiceSettings]);

  const isColEnabled = (key: string, defaultVal: boolean = true) => {
    const cols =
      (invoiceSettings as any)?.additionalFields?.itemColumns ||
      (invoiceSettings as any)?.additionalFields?.challanColumns;
    if (Array.isArray(cols)) {
      const match = cols.find((c: any) => c.key === key);
      if (match && typeof match.enabled === "boolean") {
        return match.enabled;
      }
    }
    return defaultVal;
  };

  const getColLabel = (key: string, defaultLabel: string) => {
    const cols =
      (invoiceSettings as any)?.additionalFields?.itemColumns ||
      (invoiceSettings as any)?.additionalFields?.challanColumns;
    if (Array.isArray(cols)) {
      const match = cols.find((c: any) => c.key === key);
      if (match && match.label && match.label.trim()) {
        return match.label;
      }
    }
    return defaultLabel;
  };

  const [orderItems, setOrderItems] = useState<any[]>([]);
  const [orderSummary, setOrderSummary] = useState({
    subtotal: 0,
    discount: 0,
    tax: 0,
    total: 0,
  });

  const [formData, setFormData] = useState({
    customerId: selectedCustomer?.id || "",
    customerName: selectedCustomer?.name || "",
    customerEmail: selectedCustomer?.email || "",
    customerPhone: selectedCustomer?.phone || "",
    shippingAddress: selectedCustomer?.address?.street || "",
    shippingCity: selectedCustomer?.address?.city || "",
    shippingDistrict: selectedCustomer?.address?.district || "",
    shippingTown: selectedCustomer?.address?.town || "",
    shippingState: selectedCustomer?.address?.state || "",
    shippingZip: selectedCustomer?.address?.postalCode || "",
    shippingCountry: "India",
    orderDate: new Date().toISOString().split("T")[0],
    deliveryDate: new Date(new Date().setDate(new Date().getDate() + 7))
      .toISOString()
      .split("T")[0],
    deliveryDays: 7,
    status: "pending",
    paymentStatus: "pending",
    paymentMethod: "Cash on Delivery",
    notes: "",
    items: [],
  });

  // Use customerSlice to get customers
  const { customers, loading: customersLoading } = useAppSelector(
    (state) => state.customer
  );

  useEffect(() => {
    if (showCustomerSearch) {
      dispatch(fetchCustomers({ limit: 50 }));
    }
  }, [showCustomerSearch, dispatch]);

  useEffect(() => {
    dispatch(fetchInvoiceSettings());
  }, [dispatch]);

  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredCustomers(customers);
      return;
    }

    const searchLower = searchTerm.toLowerCase();
    const filtered = customers.filter(
      (customer) =>
        (customer.name && customer.name.toLowerCase().includes(searchLower)) ||
        (customer.email &&
          customer.email.toLowerCase().includes(searchLower)) ||
        (customer.phone && customer.phone.toLowerCase().includes(searchLower))
    );
    setFilteredCustomers(filtered);
  }, [searchTerm, customers]);

  const getProfileImage = (gender: string) => {
    if (gender === "female") {
      const randomIndex = Math.floor(Math.random() * 2) + 1;
      return `/woman${randomIndex}.jpg`;
    } else {
      const randomIndex = Math.floor(Math.random() * 3) + 1;
      return `/boy${randomIndex}.jpg`;
    }
  };

  const getProductImageUrl = (product: any): string => {

    return (
      product.imageUrl ||
      product.productImageUrl ||
      product.image ||
      "/placeholder-product.png"
    );
  };

  const calculateOrderTotal = (items: any[]) => {
    const subtotal = items.reduce((sum, item) => sum + item.total, 0);
    // Explicitly ensure tax is 0 when GST is not applied
    const tax = applyGst ? subtotal * (gstRate / 100) : 0;
    const discount = 0;
    const total = subtotal + tax - discount;

    setOrderSummary({
      subtotal,
      tax,
      discount,
      total,
    });
  };

  const toggleGst = () => {
    const newApplyGst = !applyGst;
    setApplyGst(newApplyGst);

    // Recalculate order summary with new GST setting
    const subtotal = orderItems.reduce((sum, item) => sum + item.total, 0);
    const tax = newApplyGst ? subtotal * (gstRate / 100) : 0;
    const discount = 0;
    const total = subtotal + tax - discount;

    setOrderSummary({
      subtotal,
      tax,
      discount,
      total,
    });
  };

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    // Clear field error when user starts typing
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }

    // Apply character limits for text fields
    if (
      FIELD_LIMITS[name as keyof typeof FIELD_LIMITS] &&
      typeof value === "string"
    ) {
      const limit = FIELD_LIMITS[name as keyof typeof FIELD_LIMITS];

      // Only update if within limits
      if (value.length <= limit) {
        setFormData({
          ...formData,
          [name]: value,
        });
      }
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
  };

  const handleOrderSelect = (order: any) => {
    console.log("Selected order:", order);

    if (order.items && order.items.length > 0) {
      const orderItemsFormatted = order.items.map((item: any) => {
        return {
          productId: item.productId,
          productName: item.productName || item.name,
          hsnCode: item.hsnCode || "",
          price: Number(item.unitPrice) || Number(item.price) || 0,
          quantity: item.quantity || 1,
          carton: item.carton || 0,
          weight: item.weight || 0,
          total:
            Number(item.total) ||
            Number(item.price) * (item.quantity || 1) ||
            0,
          imageUrl: getProductImageUrl(item),
          notes: item.notes || "",
        };
      });

      setOrderItems(orderItemsFormatted);
      calculateOrderTotal(orderItemsFormatted);

      setFormData({
        ...formData,
        customerId: order.customerId || "",
        customerName: order.customerName || order.customer?.name || "",
        customerEmail: order.customerEmail || order.customer?.email || "",
        customerPhone: order.customerPhone || order.customer?.phone || "",
        paymentMethod: order.paymentMethod || formData.paymentMethod,
        notes: order.notes || formData.notes,
        shippingAddress:
          order.shippingAddress?.street ||
          order.shippingAddress ||
          formData.shippingAddress,
        shippingCity:
          order.shippingAddress?.city ||
          order.shippingCity ||
          formData.shippingCity,
        shippingState:
          order.shippingAddress?.state ||
          order.shippingState ||
          formData.shippingState,
        shippingZip:
          order.shippingAddress?.postalCode ||
          order.shippingZip ||
          formData.shippingZip,
      });
    }

    setIsOrderModalOpen(false);
  };

  const handleProductSelect = (product: any) => {
    try {
      console.log("Selected product:", product);

      if (!product || !product.id) {
        console.error("Invalid product data:", product);
        toast.error("Invalid product data");
        return;
      }

      const imageUrl = getProductImageUrl(product);
      const price = Number(product.price) || 0;

      let weightVal = 0;
      if (product.weight) {
        if (typeof product.weight === "object" && product.weight.value !== undefined) {
          weightVal = Number(product.weight.value) || 0;
        } else {
          weightVal = Number(product.weight) || 0;
        }
      }

      // Map product's unitOfMeasure or unit
      let selectedUnit = "KG";
      const rawUnit = product.unitOfMeasure || (product as any).unit;
      if (rawUnit) {
        const u = rawUnit.toLowerCase();
        if (u.includes("kg") || u.includes("kilo")) selectedUnit = "KG";
        else if (u.includes("meter") || u.includes("mtr")) selectedUnit = "MTR";
        else if (u.includes("piece") || u.includes("pcs")) selectedUnit = "PCS";
        else if (u.includes("roll")) selectedUnit = "ROLL";
        else if (u.includes("yard") || u.includes("yd")) selectedUnit = "YARD";
        else selectedUnit = rawUnit.toUpperCase();
      }

      const newItem = {
        productId: product.id,
        productName: product.name || "Unknown Product",
        hsnCode: product.hsnCode || "",
        price: price,
        quantity: 1,
        weight: weightVal,
        unit: "",
        carton: 0,
        total: price * 1,
        imageUrl: imageUrl,
      };

      console.log("Adding new item to order:", newItem);

      const updatedItems = [...orderItems, newItem];
      setOrderItems(updatedItems);
      calculateOrderTotal(updatedItems);
      setIsProductModalOpen(false);

      // Show success toast
      toast.success(`Added ${product.name} to order`);
    } catch (error) {
      console.error("Error adding product to order:", error);
      toast.error("Failed to add product to order");
    }
  };

  const handleSelectCustomer = (customer: any) => {
    if (customer) {
      const address = customer.address || {};

      // Log for debugging
      console.log("Selected customer with address:", customer, address);

      setFormData({
        ...formData,
        customerId: customer.id,
        customerName: customer.name,
        customerEmail: customer.email || "",
        customerPhone: customer.phone || "",
        shippingAddress:
          address.street || address.addressLine1 || customer.address || "",
        shippingCity: address.city || customer.city || "",
        // Fix district extraction - check both nested address object and direct property
        shippingDistrict: address.district || customer.district || "",
        shippingTown: address.town || customer.town || "",
        shippingState: address.state || customer.state || "",
        shippingZip:
          address.postalCode ||
          address.zipCode ||
          customer.postalCode ||
          customer.zipCode ||
          "",
        shippingCountry: address.country || customer.country || "India",
      });

      setShowCustomerSearch(false);
    }
  };

  const handleRemoveItem = (index: number) => {
    const updatedItems = [...orderItems];
    updatedItems.splice(index, 1);
    setOrderItems(updatedItems);
    calculateOrderTotal(updatedItems);
  };

  const handleItemChange = (index: number, field: string, value: any) => {
    const updatedItems = [...orderItems];

    if (field === "quantity") {
      const limit = FIELD_LIMITS.quantity;
      const validatedValue = Math.min(
        validateNumericInput(value, 999999),
        limit
      );
      updatedItems[index] = {
        ...updatedItems[index],
        [field]: validatedValue,
      };
    } else if (field === "price") {
      const limit = FIELD_LIMITS.price;
      const validatedValue = Math.min(
        validateNumericInput(value, 999999999),
        limit
      );
      updatedItems[index] = {
        ...updatedItems[index],
        [field]: validatedValue,
      };
    } else if (field === "carton") {
      const limit = FIELD_LIMITS.carton;
      const validatedValue = Math.min(
        validateNumericInput(value, 999999),
        limit
      );
      updatedItems[index] = {
        ...updatedItems[index],
        [field]: validatedValue,
      };
    } else if (field === "productName") {
      // Apply character limit for product name
      const limit = FIELD_LIMITS.productName;
      if (typeof value === "string" && value.length <= limit) {
        updatedItems[index] = {
          ...updatedItems[index],
          [field]: value,
        };
      }
    } else {
      updatedItems[index] = {
        ...updatedItems[index],
        [field]: value,
      };
    }

    if (field === "quantity" || field === "price" || field === "unit") {
      const unitNum =
        parseFloat(
          String(updatedItems[index].unit || "").replace(/[^0-9.]/g, "")
        ) || 0;
      const qtyNum = Number(updatedItems[index].quantity) || 0;
      const priceVal = Number(updatedItems[index].price) || 0;

      // Calculation: If unit field has numeric value (> 0) then UNIT * RATE, else QTY (PCS) * RATE
      const multiplier = unitNum > 0 ? unitNum : qtyNum;
      const total = multiplier * priceVal;
      updatedItems[index].total = validateNumericInput(total, 999999999999);
    }

    setOrderItems(updatedItems);
    calculateOrderTotal(updatedItems);
  };

  const handleItemKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    rowIndex: number,
    fieldName: string
  ) => {
    if (e.key === "Enter") {
      e.preventDefault();

      const fieldOrder = [
        "productName",
        isColEnabled("hsnCode") ? "hsnCode" : null,
        isColEnabled("qty") ? "quantity" : null,
        isColEnabled("weight") ? "weight" : null,
        isColEnabled("unit") ? "unit" : null,
        isColEnabled("carton") ? "carton" : null,
        isColEnabled("rate") ? "price" : null,
      ].filter(Boolean) as string[];

      const currentIdx = fieldOrder.indexOf(fieldName);
      if (currentIdx >= 0 && currentIdx < fieldOrder.length - 1) {
        // Move focus to next field in same row
        const nextField = fieldOrder[currentIdx + 1];
        const nextEl = document.querySelector<HTMLInputElement>(
          `input[data-row="${rowIndex}"][data-col="${nextField}"]`
        );
        if (nextEl) {
          nextEl.focus();
          nextEl.select();
        }
      } else if (currentIdx === fieldOrder.length - 1) {
        // Last field of the row
        if (rowIndex + 1 < orderItems.length) {
          // Move focus to first field of next row
          const nextRowEl = document.querySelector<HTMLInputElement>(
            `input[data-row="${rowIndex + 1}"][data-col="${fieldOrder[0]}"]`
          );
          if (nextRowEl) {
            nextRowEl.focus();
            nextRowEl.select();
          }
        } else {
          // On last row last field, open product search modal to add next item
          setIsProductModalOpen(true);
        }
      }
    }
  };

  const handleDeliveryDaysChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const days = parseInt(e.target.value) || 0;

      // Clear field error when user starts typing
      if (fieldErrors.deliveryDays) {
        setFieldErrors((prev) => ({
          ...prev,
          deliveryDays: "",
        }));
      }

      const orderDate = new Date(formData.orderDate);

      if (isNaN(orderDate.getTime())) {
        setFormData({
          ...formData,
          deliveryDays: days,
          deliveryDate: "",
        });
        return;
      }

      const calculatedDate = new Date(orderDate);
      calculatedDate.setDate(orderDate.getDate() + days);

      const formattedDate = calculatedDate.toISOString().split("T")[0];

      setFormData({
        ...formData,
        deliveryDays: days,
        deliveryDate: formattedDate,
      });
    } catch (error) {
      console.error("Error calculating delivery date:", error);
      setFormData({
        ...formData,
        deliveryDays: parseInt(e.target.value) || 0,
      });
    }
  };

  const handleOrderDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const orderDate = e.target.value;

    setFormData({
      ...formData,
      orderDate,
    });

    try {
      const date = new Date(orderDate);
      if (!isNaN(date.getTime())) {
        const calculatedDate = new Date(date);
        calculatedDate.setDate(date.getDate() + formData.deliveryDays);

        const formattedDate = calculatedDate.toISOString().split("T")[0];

        setFormData((prev) => ({
          ...prev,
          orderDate,
          deliveryDate: formattedDate,
        }));
      }
    } catch (error) {
      console.error("Error calculating delivery date:", error);
    }
  };

  const validate = () => {
    const errors: { [key: string]: string } = {};

    if (!formData.customerName) {
      errors.customerName = "Customer name is required";
    }

    if (!formData.customerEmail) {
      errors.customerEmail = "Customer email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.customerEmail)) {
      errors.customerEmail = "Email address is invalid";
    }

    if (!formData.customerPhone) {
      errors.customerPhone = "Customer phone number is required";
    } else if (formData.customerPhone.length < 10) {
      errors.customerPhone = "Phone number must be at least 10 digits";
    }

    if (!formData.paymentMethod) {
      errors.paymentMethod = "Payment method is required";
    }

    if (!formData.orderDate) {
      errors.orderDate = "Order date is required";
    }

    if (!formData.deliveryDays || formData.deliveryDays <= 0) {
      errors.deliveryDays =
        "Number of delivery days is required and must be greater than 0";
    }

    if (!formData.shippingAddress) {
      errors.shippingAddress = "Shipping address is required";
    }

    if (!formData.shippingCity) {
      errors.shippingCity = "Shipping city is required";
    }

    if (!formData.shippingState) {
      errors.shippingState = "Shipping state is required";
    }

    if (!formData.shippingZip) {
      errors.shippingZip = "Shipping ZIP code is required";
    } else if (formData.shippingZip.length < 6) {
      errors.shippingZip = "ZIP code must be at least 6 digits";
    }

    if (orderItems.length === 0) {
      errors.orderItems = "Please add at least one product to the order";
    }

    setFieldErrors(errors);

    // Return false if there are any errors
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate form
    setFormSubmitted(true);
    if (!validate()) {
      return;
    }

    // Log form data for debugging
    console.log("Submitting order form data:", formData);

    setIsSubmitting(true);

    try {
      // Show warning about auto-created customer if manually entering customer details
      if (!formData.customerId && formData.customerName) {
        // Add confirmation dialog
        const confirm = window.confirm(
          "You're entering customer details manually without selecting an existing customer. A temporary customer record will be created. Continue?"
        );

        if (!confirm) {
          setIsSubmitting(false);
          return;
        }
      }

      // Continue with submission
      const orderData = {
        ...formData,
        documentType, // "bill" or "challan"
        vehicleNumber,
        transportName,
        lrNumber,
        items: orderItems,
        total: orderSummary.total,
        subtotal: orderSummary.subtotal,
        // Force tax to be 0 when GST is not applied as an additional safeguard
        tax: applyGst ? orderSummary.tax : 0,
        discount: orderSummary.discount,
        applyGst: applyGst, // Include GST setting
        gstRate: gstRate, // Include the GST rate from settings
      };

      console.log("Submitting order:", orderData);

      let response;
      if (isEdit && initialData?.id) {
        response = await dispatch(
          updateOrder({ id: initialData.id, orderData })
        ).unwrap();
      } else {
        response = await dispatch(createOrder(orderData)).unwrap();
      }

      if (response.error) {
        toast.error(response.error.message || "Error processing order");
        return;
      }

      toast.success(
        isEdit ? "Order updated successfully" : "Order created successfully"
      );

      if (onSuccess) {
        onSuccess();
      } else {
        router.push("/orders");
      }
    } catch (error: any) {
      console.error("Error submitting order:", error);
      toast.error(error?.message || "Error submitting order");
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (isEdit && initialData) {
      console.log("Initializing form with edit data:", initialData);

      const formatDateString = (dateStr: string | null | undefined) => {
        if (!dateStr) return "";
        try {
          return new Date(dateStr).toISOString().split("T")[0];
        } catch (e) {
          console.error("Error formatting date:", e);
          return "";
        }
      };

      const shippingAddress =
        initialData.shippingAddress?.street ||
        initialData.shippingAddress?.addressLine1 ||
        (typeof initialData.shippingAddress === "string"
          ? initialData.shippingAddress
          : "") ||
        initialData.address?.street ||
        initialData.address?.addressLine1 ||
        "";

      let deliveryDays = initialData.deliveryDays || 0;
      if (!deliveryDays && initialData.orderDate && initialData.deliveryDate) {
        try {
          const orderDate = new Date(initialData.orderDate);
          const deliveryDate = new Date(initialData.deliveryDate);
          const diffTime = Math.abs(
            deliveryDate.getTime() - orderDate.getTime()
          );
          deliveryDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        } catch (e) {
          console.error("Error calculating delivery days:", e);
        }
      }

      setFormData({
        customerId: initialData.customerId || initialData.customer?.id || "",
        customerName:
          initialData.customerName || initialData.customer?.name || "",
        customerEmail:
          initialData.customerEmail || initialData.customer?.email || "",
        customerPhone:
          initialData.customerPhone || initialData.customer?.phone || "",
        shippingAddress: shippingAddress,
        shippingCity: initialData.shippingCity || "",
        shippingDistrict: initialData.shippingDistrict || "",
        shippingTown: initialData.shippingTown || "",
        shippingState:
          initialData.shippingAddress?.state || initialData.shippingState || "",
        shippingZip:
          initialData.shippingAddress?.postalCode ||
          initialData.shippingZip ||
          "",
        shippingCountry:
          initialData.shippingAddress?.country ||
          initialData.shippingCountry ||
          "India",
        orderDate: formatDateString(initialData.orderDate),
        deliveryDate: formatDateString(initialData.deliveryDate),
        deliveryDays: deliveryDays,
        status: initialData.status || "pending",
        paymentStatus: initialData.paymentStatus || "pending",
        paymentMethod: initialData.paymentMethod || "Cash on Delivery",
        notes: initialData.notes || "",
        items: [],
      });

      if (initialData.items && initialData.items.length > 0) {
        const processedItems = initialData.items.map((item: any) => ({
          id: item.id || item.productId,
          productId: item.productId || item.id,
          productName: item.productName || item.name || "",
          hsnCode: item.hsnCode || "",
          price: Number(item.unitPrice || item.price) || 0,
          quantity: Number(item.quantity) || 1,
          weight: Number(item.weight) || 0,
          carton: Number(item.carton) || 0,
          total:
            Number(item.total) ||
            Number(item.unitPrice || item.price) * Number(item.quantity),
          imageUrl:
            item.productImageUrl ||
            item.imageUrl ||
            item.image ||
            "/placeholder-product.png",
          notes: item.notes || "",
        }));

        setOrderItems(processedItems);
        calculateOrderTotal(processedItems);
      }

      // Set GST toggle based on whether tax exists in the initial data
      setApplyGst(initialData.tax > 0);
    }
  }, [isEdit, initialData]);

  const searchParams = useSearchParams();
  const customerIdFromParam = searchParams?.get("customerId");

  useEffect(() => {
    // If customerId param is present and not editing, fetch and set customer details
    if (customerIdFromParam && !isEdit) {
      const customer = customers.find((c) => c.id === customerIdFromParam);
      if (customer) {
        const address = customer.address || {};
        setFormData((prev) => ({
          ...prev,
          customerId: customer.id,
          customerName: customer.name,
          customerEmail: customer.email || "",
          customerPhone: customer.phone || "",
          shippingAddress: customer.address || "",
          shippingCity: "",
          shippingDistrict: "",
          shippingTown: "",
          shippingState: customer.state || "",
          shippingZip: "",
          shippingCountry: "India",
        }));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customerIdFromParam, customers, isEdit]);

  // State to control the visibility of the date range picker modals
  const [showOrderDatePicker, setShowOrderDatePicker] = useState(false);
  const [showDeliveryDatePicker, setShowDeliveryDatePicker] = useState(false);

  // Get today's date for min date validation
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStr = today.toISOString().split("T")[0];

  // Handle date range picker selection for order date
  const handleOrderDateSelection = ({
    startDate,
  }: {
    startDate: Date;
    endDate: Date;
  }) => {
    const orderDate = startDate.toISOString().split("T")[0];

    // Clear error for orderDate when a date is selected
    clearFieldError("orderDate");

    // Update order date
    setFormData((prev) => {
      const newFormData = {
        ...prev,
        orderDate,
      };

      // Calculate new delivery date based on delivery days
      try {
        const date = new Date(orderDate);
        if (!isNaN(date.getTime())) {
          const calculatedDate = new Date(date);
          calculatedDate.setDate(date.getDate() + prev.deliveryDays);

          const formattedDate = calculatedDate.toISOString().split("T")[0];
          newFormData.deliveryDate = formattedDate;
        }
      } catch (error) {
        console.error("Error calculating delivery date:", error);
      }

      return newFormData;
    });

    setShowOrderDatePicker(false);
  };

  // Handle date range picker selection for delivery date
  const handleDeliveryDateSelection = ({
    startDate,
  }: {
    startDate: Date;
    endDate: Date;
  }) => {
    const deliveryDate = startDate.toISOString().split("T")[0];

    setFormData((prev) => {
      // Calculate delivery days based on the selected delivery date and current order date
      try {
        const orderDateObj = new Date(prev.orderDate);
        const deliveryDateObj = new Date(deliveryDate);

        if (
          !isNaN(orderDateObj.getTime()) &&
          !isNaN(deliveryDateObj.getTime())
        ) {
          const diffTime = Math.abs(
            deliveryDateObj.getTime() - orderDateObj.getTime()
          );
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

          return {
            ...prev,
            deliveryDate,
            deliveryDays: diffDays,
          };
        }
      } catch (error) {
        console.error("Error calculating delivery days:", error);
      }

      return {
        ...prev,
        deliveryDate,
      };
    });

    setShowDeliveryDatePicker(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        {/* Document Generation Type Choice (At the Top) */}
        {!isEdit && (
          <div className="glass-card rounded-xl p-4 sm:p-5 border border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-gray-900/50">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-sm font-semibold text-gray-900 dark:text-white">
                Document Type:
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setDocumentType("bill");
                  }}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition flex items-center gap-2 border ${documentType === "bill"
                    ? "bg-blue-600 border-blue-500 text-white shadow-md shadow-blue-500/20"
                    : "bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-750"
                    }`}
                >
                  <FileText size={16} />
                  Sales Invoice
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setDocumentType("challan");
                    setApplyGst(false);
                    const subtotal = orderItems.reduce((sum, item) => sum + item.total, 0);
                    setOrderSummary({ subtotal, tax: 0, discount: 0, total: subtotal });
                  }}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition flex items-center gap-2 border ${documentType === "challan"
                    ? "bg-blue-600 border-blue-500 text-white shadow-md shadow-blue-500/20"
                    : "bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-750"
                    }`}
                >
                  <Package size={16} />
                  Delivery Challan
                </button>
              </div>
            </div>

            {documentType === "challan" && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4 pt-4 border-t border-gray-200 dark:border-gray-800">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-1.5">
                    <Truck size={15} />
                    Vehicle No
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. GJ-05-AB-1234"
                    value={vehicleNumber}
                    onChange={(e) => setVehicleNumber(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Transport Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Shree Ram Cargo"
                    value={transportName}
                    onChange={(e) => setTransportName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    LR / Bilty No
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. LR-4421"
                    value={lrNumber}
                    onChange={(e) => setLrNumber(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        <div className="glass-card rounded-xl p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 sm:gap-0 mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Customer Information
            </h2>
            <button
              type="button"
              onClick={() => setShowCustomerSearch(true)}
              className="text-sm text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
            >
              <Search size={14} />
              Search Customer
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            <div>
              <label
                htmlFor="customerName"
                className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                <User size={16} />
                Customer Name*
              </label>
              <input
                type="text"
                id="customerName"
                name="customerName"
                value={formData.customerName}
                onChange={handleInputChange}
                onBlur={() => handleFieldBlur("customerName")}
                maxLength={FIELD_LIMITS.customerName}
                className={`w-full px-3 sm:px-4 py-2 sm:py-2 bg-white dark:bg-gray-800 border ${shouldShowError("customerName")
                  ? "border-red-500"
                  : "border-gray-200 dark:border-gray-700"
                  } rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                placeholder="Enter customer name"
              />
              <InputCounter
                current={formData.customerName?.length || 0}
                max={FIELD_LIMITS.customerName}
              />
              {shouldShowError("customerName") && (
                <p className="text-sm text-red-500 mt-1">
                  {fieldErrors.customerName}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="customerEmail"
                className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                <Mail size={16} />
                Email*
              </label>
              <input
                type="email"
                id="customerEmail"
                name="customerEmail"
                value={formData.customerEmail}
                onChange={handleInputChange}
                onBlur={() => handleFieldBlur("customerEmail")}
                maxLength={FIELD_LIMITS.customerEmail}
                className={`w-full px-3 sm:px-4 py-2 sm:py-2 bg-white dark:bg-gray-800 border ${shouldShowError("customerEmail")
                  ? "border-red-500"
                  : "border-gray-200 dark:border-gray-700"
                  } rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                placeholder="Enter email address"
              />
              <InputCounter
                current={formData.customerEmail?.length || 0}
                max={FIELD_LIMITS.customerEmail}
              />
              {shouldShowError("customerEmail") && (
                <p className="text-sm text-red-500 mt-1">
                  {fieldErrors.customerEmail}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="customerPhone"
                className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                <Phone size={16} />
                Phone*
              </label>
              <input
                type="tel"
                id="customerPhone"
                name="customerPhone"
                value={formData.customerPhone}
                onChange={handleInputChange}
                onBlur={() => handleFieldBlur("customerPhone")}
                maxLength={FIELD_LIMITS.customerPhone}
                className={`w-full px-3 sm:px-4 py-2 sm:py-2 bg-white dark:bg-gray-800 border ${shouldShowError("customerPhone")
                  ? "border-red-500"
                  : "border-gray-200 dark:border-gray-700"
                  } rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                placeholder="Enter phone number"
              />
              <InputCounter
                current={formData.customerPhone?.length || 0}
                max={FIELD_LIMITS.customerPhone}
              />
              {shouldShowError("customerPhone") && (
                <p className="text-sm text-red-500 mt-1">
                  {fieldErrors.customerPhone}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="paymentMethod"
                className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                <DollarSign size={16} />
                Payment Method*
              </label>
              <select
                id="paymentMethod"
                name="paymentMethod"
                value={formData.paymentMethod}
                onChange={handleInputChange}
                onBlur={() => handleFieldBlur("paymentMethod")}
                className={`w-full px-3 sm:px-4 py-2 sm:py-2 bg-white dark:bg-gray-800 border ${shouldShowError("paymentMethod")
                  ? "border-red-500"
                  : "border-gray-200 dark:border-gray-700"
                  } rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
              >
                <option value="Cash on Delivery">Cash on Delivery</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Credit Card">Credit Card</option>
                <option value="UPI">UPI</option>
                <option value="PayPal">PayPal</option>
              </select>
              {shouldShowError("paymentMethod") && (
                <p className="text-sm text-red-500 mt-1">
                  {fieldErrors.paymentMethod}
                </p>
              )}
            </div>

            <div className="md:col-span-2">
              <h3 className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                <MapPin size={16} />
                Shipping Address
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="shippingAddress"
                    className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300"
                  >
                    Street Address
                  </label>
                  <input
                    type="text"
                    id="shippingAddress"
                    name="shippingAddress"
                    value={formData.shippingAddress}
                    onChange={handleInputChange}
                    onBlur={() => handleFieldBlur("shippingAddress")}
                    maxLength={FIELD_LIMITS.shippingAddress}
                    className={`w-full px-3 sm:px-4 py-2 bg-white dark:bg-gray-800 border ${shouldShowError("shippingAddress")
                      ? "border-red-500"
                      : "border-gray-200 dark:border-gray-700"
                      } rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                    placeholder="Enter street address"
                  />
                  <InputCounter
                    current={formData.shippingAddress?.length || 0}
                    max={FIELD_LIMITS.shippingAddress}
                  />
                  {shouldShowError("shippingAddress") && (
                    <p className="text-sm text-red-500 mt-1">
                      {fieldErrors.shippingAddress}
                    </p>
                  )}
                </div>

                <div>
                  <LocationDropdown
                    state={formData.shippingState}
                    district={
                      formData.shippingDistrict || formData.shippingCity
                    }
                    onStateChange={(state) => {
                      setFormData({ ...formData, shippingState: state });
                      clearFieldError("shippingState");
                    }}
                    onDistrictChange={(district) =>
                      setFormData({ ...formData, shippingDistrict: district })
                    }
                    isDistrictRequired={false} // Make district optional
                    disabled={false}
                  />
                  {shouldShowError("shippingState") && (
                    <p className="text-sm text-red-500 mt-1">
                      {fieldErrors.shippingState}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="city"
                    className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300"
                  >
                    City
                  </label>
                  <input
                    type="text"
                    id="city"
                    name="shippingCity"
                    value={formData.shippingCity}
                    onChange={handleInputChange}
                    onBlur={() => handleFieldBlur("shippingCity")}
                    maxLength={FIELD_LIMITS.shippingCity}
                    className={`w-full px-3 sm:px-4 py-2 bg-white dark:bg-gray-800 border ${shouldShowError("shippingCity")
                      ? "border-red-500"
                      : "border-gray-200 dark:border-gray-700"
                      } rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                    placeholder="Enter city name"
                  />
                  <InputCounter
                    current={formData.shippingCity?.length || 0}
                    max={FIELD_LIMITS.shippingCity}
                  />
                  {shouldShowError("shippingCity") && (
                    <p className="text-sm text-red-500 mt-1">
                      {fieldErrors.shippingCity}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="town"
                    className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300"
                  >
                    Town/Village
                  </label>
                  <input
                    type="text"
                    id="town"
                    name="shippingTown"
                    value={formData.shippingTown || ""}
                    onChange={handleInputChange}
                    onBlur={() => handleFieldBlur("shippingTown")}
                    maxLength={FIELD_LIMITS.shippingTown}
                    className={`w-full px-3 sm:px-4 py-2 bg-white dark:bg-gray-800 border ${shouldShowError("shippingTown")
                      ? "border-red-500"
                      : "border-gray-200 dark:border-gray-700"
                      } rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                    placeholder="Enter town or village name (if applicable)"
                  />
                  <InputCounter
                    current={formData.shippingTown?.length || 0}
                    max={FIELD_LIMITS.shippingTown}
                  />
                  {shouldShowError("shippingTown") && (
                    <p className="text-sm text-red-500 mt-1">
                      {fieldErrors.shippingTown}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="shippingZip"
                    className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300"
                  >
                    ZIP Code
                  </label>
                  <input
                    type="text"
                    id="shippingZip"
                    name="shippingZip"
                    value={formData.shippingZip}
                    onChange={handleInputChange}
                    onBlur={() => handleFieldBlur("shippingZip")}
                    maxLength={FIELD_LIMITS.shippingZip}
                    className={`w-full px-3 sm:px-4 py-2 bg-white dark:bg-gray-800 border ${shouldShowError("shippingZip")
                      ? "border-red-500"
                      : "border-gray-200 dark:border-gray-700"
                      } rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                    placeholder="Enter ZIP code"
                  />
                  <InputCounter
                    current={formData.shippingZip?.length || 0}
                    max={FIELD_LIMITS.shippingZip}
                  />
                  {shouldShowError("shippingZip") && (
                    <p className="text-sm text-red-500 mt-1">
                      {fieldErrors.shippingZip}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="shippingCountry"
                    className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300"
                  >
                    Country
                  </label>
                  <input
                    type="text"
                    id="shippingCountry"
                    name="shippingCountry"
                    value={formData.shippingCountry}
                    onChange={handleInputChange}
                    className="w-full px-3 sm:px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter country"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="glass-card rounded-xl p-4 sm:p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Order Information
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
            <div>
              <label
                htmlFor="orderDate"
                className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                <Calendar size={16} />
                Order Date*
              </label>
              <button
                type="button"
                onClick={() => setShowOrderDatePicker(true)}
                className={`w-full px-3 sm:px-4 py-2 bg-white dark:bg-gray-800 border ${shouldShowError("orderDate")
                  ? "border-red-500"
                  : "border-gray-200 dark:border-gray-700"
                  } rounded-lg text-left text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 flex justify-between items-center`}
              >
                <span>
                  {formData.orderDate
                    ? new Date(formData.orderDate).toLocaleDateString()
                    : "Select date"}
                </span>
                <Calendar size={16} className="text-gray-400" />
              </button>
              {shouldShowError("orderDate") && (
                <p className="text-sm text-red-500 mt-1">
                  {fieldErrors.orderDate}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="deliveryDays"
                className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                <Clock size={16} />
                No. of Days Required*
              </label>
              <input
                type="number"
                id="deliveryDays"
                name="deliveryDays"
                min="1"
                max="365"
                value={formData.deliveryDays == 0 ? "" : formData.deliveryDays}
                onChange={handleDeliveryDaysChange}
                onBlur={() => handleFieldBlur("deliveryDays")}
                className={`w-full px-3 sm:px-4 py-2 bg-white dark:bg-gray-800 border ${shouldShowError("deliveryDays")
                  ? "border-red-500"
                  : "border-gray-200 dark:border-gray-700"
                  } rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
              />
              <InputCounter current={formData.deliveryDays} max={365} />
              {shouldShowError("deliveryDays") && (
                <p className="text-sm text-red-500 mt-1">
                  {fieldErrors.deliveryDays}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="deliveryDate"
                className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                <Clock size={16} />
                Expected Delivery Date
              </label>
              <button
                type="button"
                onClick={() => setShowDeliveryDatePicker(true)}
                className="w-full px-3 sm:px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-left text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 flex justify-between items-center"
              >
                <span>
                  {formData.deliveryDate
                    ? new Date(formData.deliveryDate).toLocaleDateString()
                    : "Select date"}
                </span>
                <Calendar size={16} className="text-gray-400" />
              </button>
            </div>

            <div className="md:col-span-3">
              <label
                htmlFor="notes"
                className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                Order Notes
              </label>
              <textarea
                id="notes"
                name="notes"
                value={formData.notes}
                onChange={handleInputChange}
                onBlur={() => handleFieldBlur("notes")}
                maxLength={FIELD_LIMITS.notes}
                rows={3}
                className="w-full px-3 sm:px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter any specific instructions or notes for this order"
              ></textarea>
              <InputCounter
                current={formData.notes?.length || 0}
                max={FIELD_LIMITS.notes}
              />
              {shouldShowError("notes") && (
                <p className="text-sm text-red-500 mt-1">{fieldErrors.notes}</p>
              )}
            </div>
          </div>
        </div>

        <div className="glass-card rounded-xl p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-0 mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Order Items
            </h2>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setIsProductModalOpen(true)}
                className="px-3 sm:px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-1 sm:gap-2"
              >
                <Plus size={16} />
                Add Product
              </button>
            </div>
          </div>

          <div className="overflow-x-auto -mx-4 sm:-mx-6 mb-6">
            <div className="inline-block min-w-full align-middle">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="px-2 sm:px-3 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase w-12">
                      {getColLabel("sr", "SR")}
                    </th>
                    <th className="px-3 sm:px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase min-w-[200px]">
                      {getColLabel("item", "ITEM")}
                    </th>
                    {isColEnabled("hsnCode") && (
                      <th className="px-2 sm:px-3 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase w-28">
                        {getColLabel("hsnCode", "HSN CODE")}
                      </th>
                    )}
                    {isColEnabled("qty") && (
                      <th className="px-2 sm:px-3 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase w-24">
                        {getColLabel("qty", "QTY")}
                      </th>
                    )}
                    {isColEnabled("weight") && (
                      <th className="px-2 sm:px-3 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase w-28">
                        {getColLabel("weight", "WEIGHT")}
                      </th>
                    )}
                    {isColEnabled("unit") && (
                      <th className="px-2 sm:px-3 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase w-28">
                        {getColLabel("unit", "UNIT")}
                      </th>
                    )}
                    {isColEnabled("carton") && (
                      <th className="px-2 sm:px-3 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase w-24">
                        {getColLabel("carton", "CARTOON")}
                      </th>
                    )}
                    {isColEnabled("rate") && (
                      <th className="px-2 sm:px-3 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase w-28">
                        {getColLabel("rate", "RATE (₹)")}
                      </th>
                    )}
                    {isColEnabled("amount") && (
                      <th className="px-3 sm:px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase w-32">
                        {getColLabel("amount", "AMOUNT (₹)")}
                      </th>
                    )}
                    <th className="px-2 sm:px-3 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase w-14">
                      ACTION
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {orderItems.length > 0 ? (
                    orderItems.map((item, index) => (
                      <tr
                        key={index}
                        className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors"
                      >
                        <td className="px-2 sm:px-3 py-3 text-center text-sm text-gray-600 dark:text-gray-400 font-medium">
                          {index + 1}
                        </td>
                        <td className="px-3 sm:px-4 py-3 min-w-[200px]">
                          <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-md overflow-hidden flex-shrink-0 bg-gray-100 dark:bg-gray-700">
                              <img
                                src={
                                  item.imageUrl ||
                                  item.productImageUrl ||
                                  "https://icons.veryicon.com/png/o/miscellaneous/fu-jia-intranet/product-29.png"
                                }
                                alt={item.productName}
                                width={36}
                                height={36}
                                className="object-cover h-full w-full"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src =
                                    "https://icons.veryicon.com/png/o/miscellaneous/fu-jia-intranet/product-29.png";
                                }}
                              />
                            </div>
                            <div className="w-full">
                              <input
                                type="text"
                                data-row={index}
                                data-col="productName"
                                onKeyDown={(e) =>
                                  handleItemKeyDown(e, index, "productName")
                                }
                                value={item.productName}
                                onChange={(e) =>
                                  handleItemChange(
                                    index,
                                    "productName",
                                    e.target.value
                                  )
                                }
                                maxLength={FIELD_LIMITS.productName}
                                className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-medium"
                              />
                            </div>
                          </div>
                        </td>

                        {isColEnabled("hsnCode") && (
                          <td className="px-2 sm:px-3 py-3">
                            <input
                              type="text"
                              data-row={index}
                              data-col="hsnCode"
                              onKeyDown={(e) =>
                                handleItemKeyDown(e, index, "hsnCode")
                              }
                              value={item.hsnCode || ""}
                              onChange={(e) =>
                                handleItemChange(index, "hsnCode", e.target.value)
                              }
                              placeholder="HSN"
                              className="w-full px-2 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-center text-sm font-mono font-semibold"
                            />
                          </td>
                        )}

                        {isColEnabled("qty") && (
                          <td className="px-2 sm:px-3 py-3">
                            <input
                              type="number"
                              data-row={index}
                              data-col="quantity"
                              onKeyDown={(e) =>
                                handleItemKeyDown(e, index, "quantity")
                              }
                              min="1"
                              max={FIELD_LIMITS.quantity}
                              value={item.quantity == 0 ? "" : item.quantity}
                              onChange={(e) =>
                                handleItemChange(
                                  index,
                                  "quantity",
                                  parseInt(e.target.value) || 0
                                )
                              }
                              className="w-full px-2 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-center text-sm font-semibold"
                            />
                          </td>
                        )}

                        {isColEnabled("weight") && (
                          <td className="px-2 sm:px-3 py-3">
                            <input
                              type="number"
                              data-row={index}
                              data-col="weight"
                              onKeyDown={(e) =>
                                handleItemKeyDown(e, index, "weight")
                              }
                              step="0.001"
                              min="0"
                              value={item.weight == 0 ? "" : item.weight}
                              onChange={(e) =>
                                handleItemChange(
                                  index,
                                  "weight",
                                  parseFloat(e.target.value) || 0
                                )
                              }
                              placeholder="0.00"
                              className="w-full px-2 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-center text-sm font-mono font-semibold"
                            />
                          </td>
                        )}

                        {isColEnabled("unit") && (
                          <td className="px-2 sm:px-3 py-3 text-center">
                            <input
                              type="text"
                              data-row={index}
                              data-col="unit"
                              onKeyDown={(e) =>
                                handleItemKeyDown(e, index, "unit")
                              }
                              value={item.unit || ""}
                              onChange={(e) =>
                                handleItemChange(index, "unit", e.target.value.toUpperCase())
                              }
                              placeholder=""
                              className="w-full px-2 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-center text-sm font-semibold font-mono"
                            />
                          </td>
                        )}

                        {isColEnabled("carton") && (
                          <td className="px-2 sm:px-3 py-3">
                            <input
                              type="number"
                              data-row={index}
                              data-col="carton"
                              onKeyDown={(e) =>
                                handleItemKeyDown(e, index, "carton")
                              }
                              min="0"
                              max={FIELD_LIMITS.carton}
                              value={displayValue(item.carton)}
                              onChange={(e) =>
                                handleItemChange(
                                  index,
                                  "carton",
                                  parseInt(e.target.value) || 0
                                )
                              }
                              placeholder="0"
                              className="w-full px-2 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-center text-sm font-semibold"
                            />
                          </td>
                        )}

                        {isColEnabled("rate") && (
                          <td className="px-2 sm:px-3 py-3">
                            <div className="relative">
                              <span className="absolute left-2.5 top-1/2 transform -translate-y-1/2 text-gray-500 text-xs">
                                ₹
                              </span>
                              <input
                                type="number"
                                data-row={index}
                                data-col="price"
                                onKeyDown={(e) =>
                                  handleItemKeyDown(e, index, "price")
                                }
                                min="0"
                                max={FIELD_LIMITS.price}
                                step="0.01"
                                value={item.price == 0 ? "" : item.price}
                                onChange={(e) =>
                                  handleItemChange(
                                    index,
                                    "price",
                                    parseFloat(e.target.value) || 0
                                  )
                                }
                                className="w-full pl-6 pr-2.5 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-right text-sm font-semibold"
                              />
                            </div>
                          </td>
                        )}

                        {isColEnabled("amount") && (
                          <td className="px-3 sm:px-4 py-3 text-sm text-right text-gray-900 dark:text-white font-semibold">
                            {formatCurrency(item.total)}
                          </td>
                        )}

                        <td className="px-2 sm:px-3 py-3 text-center">
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(index)}
                            className="p-1.5 inline-flex items-center justify-center hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors text-gray-400 hover:text-red-600 dark:hover:text-red-400"
                            title="Remove Item"
                          >
                            <Minus size={16} />
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={10}
                        className="px-3 sm:px-6 py-8 text-center text-gray-500"
                      >
                        No products added yet. Click "Add Product" to add order
                        items.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Show error message for order items */}
          {shouldShowError("orderItems") && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 text-red-700 dark:text-red-400">
              {fieldErrors.orderItems}
            </div>
          )}

          {/* Order Summary - Outside the scrollable table and aligned to right */}
          <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg mt-6">
            <div className="flex flex-col space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Subtotal:
                </span>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {formatCurrency(orderSummary.subtotal)}
                </span>
              </div>

              {/* Show GST only when documentType is 'bill' */}
              {documentType === "bill" && (
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500">
                      GST ({gstRate}%):
                    </span>
                    <button
                      type="button"
                      onClick={toggleGst}
                      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${applyGst ? "bg-blue-600" : "bg-gray-200 dark:bg-gray-700"
                        }`}
                    >
                      <span
                        className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${applyGst ? "translate-x-5" : "translate-x-1"
                          }`}
                      />
                    </button>
                  </div>
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    {formatCurrency(orderSummary.tax)}
                  </span>
                </div>
              )}

              <div className="flex justify-between items-center border-t pt-3 border-gray-200 dark:border-gray-600">
                <span className="text-base font-semibold text-gray-900 dark:text-white">
                  Total:
                </span>
                <span className="text-base font-semibold text-gray-900 dark:text-white">
                  {formatCurrency(orderSummary.total)}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row justify-between items-center gap-3 sm:gap-0">
          <Link
            href="/orders"
            className="w-full sm:w-auto px-6 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-center text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            Cancel
          </Link>

          <button
            type="submit"
            className="w-full sm:w-auto px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <svg
                  className="animate-spin h-4 w-4 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                {isEdit ? "Updating..." : "Creating..."}
              </>
            ) : (
              <>
                <Save size={16} />
                {isEdit ? "Update Order" : "Create Order"}
              </>
            )}
          </button>
        </div>
      </form>

      {showCustomerSearch && (
        <div className="fixed inset-0 bg-black/50 -top-10 flex items-center justify-center z-50 p-4 sm:p-0">
          <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-2xl p-4 sm:p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Select Customer
              </h3>
              <button
                type="button"
                onClick={() => setShowCustomerSearch(false)}
                className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300 p-1"
              >
                <X size={20} />
              </button>
            </div>

            <div className="relative mb-4">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={18}
              />
              <input
                type="text"
                placeholder="Search customers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="max-h-80 overflow-y-auto">
              {customersLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                </div>
              ) : filteredCustomers.length > 0 ? (
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Customer
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Email
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Phone
                      </th>
                      <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCustomers.map((customer) => (
                      <tr
                        key={customer.id}
                        className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="relative w-8 h-8 rounded-full overflow-hidden border border-gray-200 dark:border-gray-700">
                              <Image
                                src={
                                  customer.avatar ||
                                  customer.image ||
                                  getProfileImage(customer.gender || "male")
                                }
                                alt={customer.name}
                                fill
                                className="object-cover"
                              />
                            </div>
                            <span className="text-sm text-gray-900 dark:text-white">
                              {customer.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">
                          {customer.email || "No email"}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">
                          {customer.phone || "No phone"}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button
                            type="button"
                            onClick={() => handleSelectCustomer(customer)}
                            className="px-3 py-1 bg-blue-500 text-white rounded-lg text-xs hover:bg-blue-600 transition-colors"
                          >
                            Select
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  No customers found matching your search.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <ProductSearchModal
        isOpen={isProductModalOpen}
        onClose={() => setIsProductModalOpen(false)}
        onSelect={handleProductSelect}
      />

      <OrderSearchModal
        isOpen={isOrderModalOpen}
        onClose={() => setIsOrderModalOpen(false)}
        onSelect={handleOrderSelect}
      />

      <OrderItemEditModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        item={editingItem}
        onSave={(item) => {
          const index = orderItems.findIndex((i) => i.id === (item as any).id);
          if (index !== -1) {
            handleItemChange(index, "item", item);
          }
          setIsEditModalOpen(false);
        }}
      />

      {/* Date Picker Modals */}
      {showOrderDatePicker && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <DateRangePicker
            initialStartDate={
              formData.orderDate ? new Date(formData.orderDate) : new Date()
            }
            initialEndDate={
              formData.orderDate ? new Date(formData.orderDate) : new Date()
            }
            onChange={handleOrderDateSelection}
            onClose={() => setShowOrderDatePicker(false)}
            minDate={today}
            singleDateMode={true}
            headerText="Select Order Date"
          />
        </div>
      )}

      {showDeliveryDatePicker && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <DateRangePicker
            initialStartDate={
              formData.deliveryDate
                ? new Date(formData.deliveryDate)
                : new Date()
            }
            initialEndDate={
              formData.deliveryDate
                ? new Date(formData.deliveryDate)
                : new Date()
            }
            onChange={handleDeliveryDateSelection}
            onClose={() => setShowDeliveryDatePicker(false)}
            minDate={formData.orderDate ? new Date(formData.orderDate) : today}
            singleDateMode={true}
            headerText="Select Delivery Date"
          />
        </div>
      )}
    </motion.div>
  );
}
