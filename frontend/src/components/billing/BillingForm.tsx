import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Save,
  Plus,
  Trash,
  User,
  X,
  Package,
  Building,
  Globe,
  FileCheck,
  Search,
  FileText,
  CreditCard,
  InfoIcon,
  CheckCircle,
  Minus,
  Calendar, // Import Calendar icon
} from "lucide-react";
import { toast } from "@/utils/toast";
import apiService from "@/utils/api";
import { ProductSearchModal } from "@/components/ui/product/ProductSearchModal";
import LocationDropdown from "@/components/ui/LocationDropdown";
import DateRangePicker from "@/components/ui/DateRangePicker"; // Add this import if not already present
import { useAppDispatch, useAppSelector } from "@/store/store";
import { fetchOrganization } from "@/store/slices/organizationSlice";
import { fetchInvoiceSettings as fetchInvoiceSettingsAction } from "@/store/slices/invoiceSettingsSlice";

interface BillItem {
  id?: string;
  productId?: string;
  description: string;
  hsnCode?: string;
  quantity: number;
  unitPrice: number;
  total: number;
  weight?: number; // Add weight field
  unit?: string; // Add unit field
  carton?: number; // Add carton field
}

interface FormData {
  customerName: string;
  customerId?: string;
  customerEmail: string;
  customerPhone: string;
  companyName: string;
  vendorGstNumber: string;
  vendorPanNumber: string;
  vendorWebsite: string;
  billingStreet: string;
  billingCity: string;
  billingDistrict: string; // Add district field
  billingTown: string; // Add town field
  billingState: string;
  billingZip: string;
  billingCountry: string;
  issueDate: string;
  dueDate: string;
  invoiceId: string;
  paymentMethod: string;
  notes: string;
  items: BillItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  amountPaid: number;
  amountRemaining: number;
  billType: "sales" | "purchase";
  billNumber?: string;
  invoiceDocument?: string;
  invoiceReference?: string;
  applyGst: boolean; // Add GST toggle flag
  gstRate: number; // Add GST rate field
}

interface BillingFormProps {
  initialData?: FormData;
  isEdit?: boolean;
  billType: "sales" | "purchase";
  onSubmit?: (data: FormData) => Promise<void>;
  isSubmitting?: boolean; // Add isSubmitting prop to interface
}

export default function BillingForm({
  initialData,
  isEdit = false,
  billType = "sales",
  onSubmit,
  isSubmitting = false,
}: BillingFormProps) {
  const router = useRouter();
  const dispatch = useAppDispatch(); // Add dispatch

  const [showCustomerSearch, setShowCustomerSearch] = useState(false);
  const [showOrderSearch, setShowOrderSearch] = useState(false);
  const [showProductSearch, setShowProductSearch] = useState(false);
  const [showPaymentSection, setShowPaymentSection] = useState(false);
  const [customers, setCustomers] = useState<any[]>([]);
  const [filteredCustomers, setFilteredCustomers] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [paymentOptions, setPaymentOptions] = useState([
    { method: "Cash", selected: true },
    { method: "Bank Transfer", selected: false },
    { method: "Credit Card", selected: false },
    { method: "UPI", selected: false },
    { method: "Check", selected: false },
  ]);
  const [useUserAddress, setUseUserAddress] = useState(false);
  const [addressBackup, setAddressBackup] = useState<any>(null); // Add backup state
  const { user } = useAppSelector((state) => state.user) as any;

  // Add organization selector
  const { organization, loading: orgLoading } = useAppSelector(
    (state) => state.organization
  );
  const { settings: invoiceSettings } = useAppSelector(
    (state) => state.invoiceSettings
  );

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

  const defaultFormData: FormData = {
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    companyName: "",
    vendorGstNumber: "",
    vendorPanNumber: "",
    vendorWebsite: "",
    billingStreet: "",
    billingCity: "",
    billingDistrict: "", // Initialize new fields
    billingTown: "",
    billingState: "",
    billingZip: "",
    billingCountry: "India",
    issueDate: new Date().toISOString().split("T")[0],
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0],
    invoiceId: `INV-${Date.now().toString().substr(-6)}`,
    paymentMethod: "cash",
    notes: "",
    items: [],
    subtotal: 0,
    tax: 0,
    discount: 0,
    total: 0,
    amountPaid: 0,
    amountRemaining: 0,
    billType,
    invoiceReference: "",
    invoiceDocument: "",
    applyGst: true, // Default to applying GST
    gstRate: 18, // Default GST rate of 18%
  };

  const defaultFormDataerror = {
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    companyName: "",
    vendorGstNumber: "",
    vendorPanNumber: "",
    vendorWebsite: "",
    billingStreet: "",
    billingCity: "",
    billingDistrict: "", // Initialize new fields
    billingTown: "",
    billingState: "",
    billingZip: "",
    billingCountry: "",
    invoiceId: ``,
    paymentMethod: "",
    notes: "",
    items: "",
    billType,
    invoiceReference: "",
    invoiceDocument: "",
  };

  const [error, setError] = useState<any | null>(defaultFormDataerror);
  const [formData, setFormData] = useState<FormData>(defaultFormData);
  const [defaultGstRate, setDefaultGstRate] = useState(18); // Initialize with fallback value

  const [currentItem, setCurrentItem] = useState<BillItem>({
    description: "",
    hsnCode: "",
    quantity: 1,
    unitPrice: 0,
    total: 0,
    weight: 0,
    unit: "",
    carton: 0,
  });

  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [addProductModalOpen, setAddProductModalOpen] = useState(false);
  const [productQuantity, setProductQuantity] = useState(1);
  const [productWeight, setProductWeight] = useState<number>(0);
  const [productCarton, setProductCarton] = useState<number>(0);

  // Add a helper function for formatting display values
  const formatDisplayValue = (value: number | string | undefined) => {
    // Convert to number if it's a string
    const numValue = typeof value === "string" ? parseFloat(value) : value;

    // If it's 0, undefined, or NaN, return empty string
    if (numValue === 0 || numValue === undefined || isNaN(numValue)) {
      return "";
    }

    // Otherwise return the formatted value
    return numValue.toLocaleString();
  };

  // Initialize form data from props if provided
  useEffect(() => {
    if (initialData) {
      // If billingAddress exists, flatten it into the form fields
      let addressFields = {};
      if ((initialData as any).billingAddress) {
        addressFields = {
          billingStreet: (initialData as any).billingAddress.street || "",
          billingCity: (initialData as any).billingAddress.city || "",
          billingDistrict: (initialData as any).billingAddress.district || "",
          billingTown: (initialData as any).billingAddress.town || "",
          billingState: (initialData as any).billingAddress.state || "",
          billingZip: (initialData as any).billingAddress.zip || "",
          billingCountry:
            (initialData as any).billingAddress.country || "India",
        };
      }
      setFormData({
        ...defaultFormData,
        ...initialData,
        ...addressFields,
        applyGst: initialData.tax == 0 ? false : true, // Set applyGst based on tax value
      });

      // Update payment method UI
      if (initialData.paymentMethod) {
        const updatedOptions = paymentOptions.map((option) => ({
          ...option,
          selected:
            option.method.toLowerCase() ===
            initialData.paymentMethod.toLowerCase(),
        }));
        setPaymentOptions(updatedOptions);
      }
    }
  }, [initialData]);

  useEffect(() => {
    fetchCustomers();
    fetchOrders();
    fetchInvoiceSettings();

    // Fetch organization data when component mounts

    dispatch(fetchOrganization());
    dispatch(fetchInvoiceSettingsAction());
  }, [dispatch]);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const response = (await apiService.get("/customers")) as any;
      setCustomers(response.data.customers);
      console.log("Fetched customers:", response.data.customers);

      setFilteredCustomers(response.data.customers);
    } catch (error) {
      console.error("Error fetching customers:", error);
      toast.error("Failed to load customers");
      setCustomers([]);
      setFilteredCustomers([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const data = (await apiService.get("/orders")) as any;
      setOrders(data.orders || []);
      setFilteredOrders(data.orders || []);
    } catch (error) {
      console.error("Error fetching orders:", error);
      toast.error("Failed to load orders");
      setOrders([]);
      setFilteredOrders([]);
    } finally {
      setLoading(false);
    }
  };

  // Add function to fetch invoice settings and get the GST rate
  const fetchInvoiceSettings = async () => {
    try {
      const response = await apiService.get("/invoice-settings");
      if (response.data) {
        // Update the default GST rate
        if (response.data.gstRate) {
          setDefaultGstRate(Number(response.data.gstRate));
          console.log("Fetched default GST rate:", response.data.gstRate);

          // Update form data with the fetched GST rate only if it hasn't been modified
          setFormData((prev) => ({
            ...prev,
            gstRate: response.data.gstRate,
          }));
        }

        // Log organization address for debugging
        if (response.data.organizationAddress) {
          console.log(
            "Organization address available in invoice settings:",
            response.data.organizationAddress
          );
        }

        console.log("Fetched invoice settings:", response.data);
      }
    } catch (error) {
      console.error("Error fetching invoice settings:", error);
      // Continue with default GST rate if settings can't be fetched
    }
  };

  useEffect(() => {
    const subtotal = formData.items.reduce((sum, item) => sum + item.total, 0);
    const totalAfterDiscount = subtotal - (formData.discount || 0);

    // Calculate tax based on GST settings - ensure tax is 0 when GST is not applied
    const tax = formData.applyGst
      ? Math.round(totalAfterDiscount * (formData.gstRate / 100))
      : 0;

    const totalWithTax = totalAfterDiscount + tax;
    const amountRemaining = totalWithTax - (formData.amountPaid || 0);

    setFormData((prev) => ({
      ...prev,
      subtotal,
      tax,
      total: totalWithTax,
      amountRemaining,
    }));
  }, [
    formData.items,
    formData.discount,
    formData.amountPaid,
    formData.applyGst,
    formData.gstRate,
  ]);

  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredCustomers(customers);
      return;
    }

    const filtered = customers.filter(
      (customer) =>
        customer.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.phone?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    setFilteredCustomers(filtered);
  }, [searchTerm, customers]);

  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredOrders(orders);
      return;
    }

    const filtered = orders.filter(
      (order) =>
        order.id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.customerName?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    setFilteredOrders(filtered);
  }, [searchTerm, orders]);

  const handleAddProduct = (product: any) => {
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

    setSelectedProduct({
      productId: product.id || product.productId,
      description: product.name || product.productName,
      hsnCode: product.hsnCode || "",
      unitPrice: Number(product.price) || 0,
      imageUrl: product.imageUrl || product.productImageUrl,
      weight: product.weight || 0,
      unit: selectedUnit,
      carton: product.carton || 0,
    });

    setProductQuantity(1);
    // Initialize weight and carton from the selected product
    setProductWeight(product.weight || 0);
    setProductCarton(product.carton || 0);
    setShowProductSearch(false);
    setAddProductModalOpen(true);
  };

  const handleAddItemWithQuantity = () => {
    if (!selectedProduct) return;

    const qtyVal = Number(productQuantity) || 1;

    const newItem = {
      id: `temp-${Date.now()}`,
      productId: selectedProduct.productId,
      description: selectedProduct.description,
      hsnCode: selectedProduct.hsnCode || "",
      quantity: productQuantity,
      // Use the user-edited values instead of the product defaults
      weight: productWeight,
      unit: "",
      carton: productCarton,
      unitPrice: selectedProduct.unitPrice,
      total: selectedProduct.unitPrice * qtyVal,
    };

    setFormData((prev) => ({
      ...prev,
      items: [...prev.items, newItem],
    }));

    setSelectedProduct(null);
    setAddProductModalOpen(false);

    toast.success(`${selectedProduct.description} added to bill`);
  };

  const updateItemQuantity = (index: number, newQuantity: number) => {
    if (newQuantity < 1) newQuantity = 1;

    setFormData((prev) => {
      const updatedItems = [...prev.items];
      const item = { ...updatedItems[index] };

      item.quantity = newQuantity;
      const unitNum =
        parseFloat(String(item.unit || "").replace(/[^0-9.]/g, "")) || 0;
      const multiplier = unitNum > 0 ? unitNum : newQuantity;
      item.total = item.unitPrice * multiplier;
      updatedItems[index] = item;

      return {
        ...prev,
        items: updatedItems,
      };
    });
  };

  const handleItemChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setCurrentItem((prev) => {
      const updated = {
        ...prev,
        [name]:
          name === "description" || name === "unit" || name === "hsnCode"
            ? value
            : parseFloat(value) || 0,
      };

      if (name === "quantity" || name === "unitPrice" || name === "unit") {
        const unitNum =
          parseFloat(String(updated.unit || "").replace(/[^0-9.]/g, "")) || 0;
        const q = Number(updated.quantity) || 0;
        const p = Number(updated.unitPrice) || 0;
        const multiplier = unitNum > 0 ? unitNum : q;
        updated.total = multiplier * p;
      }

      return updated;
    });
  };

  const handleManualItemKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    fieldName: string
  ) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const fields = [
        "description",
        "hsnCode",
        "quantity",
        "carton",
        "weight",
        "unit",
        "unitPrice",
      ];
      const idx = fields.indexOf(fieldName);
      if (idx >= 0 && idx < fields.length - 1) {
        const nextInput = document.querySelector<HTMLInputElement>(
          `input[name="${fields[idx + 1]}"]`
        );
        if (nextInput) {
          nextInput.focus();
          nextInput.select();
        }
      } else if (idx === fields.length - 1) {
        addItemToBill();
        setTimeout(() => {
          const firstInput = document.querySelector<HTMLInputElement>(
            `input[name="description"]`
          );
          if (firstInput) firstInput.focus();
        }, 50);
      }
    }
  };

  const addItemToBill = () => {
    if (!currentItem.description) {
      toast.error("Please enter item description");
      return;
    }

    if (!currentItem.quantity || currentItem.quantity <= 0) {
      toast.error("Quantity must be greater than zero");
      return;
    }

    if (!currentItem.unitPrice || currentItem.unitPrice <= 0) {
      toast.error("Price must be greater than zero");
      return;
    }

    setFormData((prev) => ({
      ...prev,
      items: [...prev.items, { ...currentItem, id: `temp-${Date.now()}` }],
    }));

    setCurrentItem({
      description: "",
      hsnCode: "",
      quantity: 1,
      unitPrice: 0,
      total: 0,
      weight: 0,
      carton: 0,
    });
  };

  // Add state to track which item is being deleted
  const [itemToDelete, setItemToDelete] = useState<number | null>(null);

  const removeItem = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
    setItemToDelete(null);
    toast.success("Item removed from bill");
  };

  // Update removeItem to show confirmation first
  const confirmDeleteItem = (index: number) => {
    setItemToDelete(index);
  };

  // Cancel the deletion
  const cancelDeleteItem = () => {
    setItemToDelete(null);
  };

  // Add validation patterns for GST, PAN and phone
  const GST_PATTERN =
    /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
  const PAN_PATTERN = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
  const PHONE_PATTERN = /^[6-9]\d{9}$/;

  // Add a function to extract PAN from GST number
  const extractPANFromGST = (gstNumber: string): string => {
    // GST format: 12ABCDE1234F1Z5
    // PAN is the 10 characters starting from the 3rd position: ABCDE1234F
    if (gstNumber && gstNumber.length >= 12) {
      return gstNumber.substring(2, 12);
    }
    return "";
  };

  // Add validation state
  const [validationErrors, setValidationErrors] = useState({
    customerPhone: false,
    vendorGstNumber: false,
    vendorPanNumber: false,
  });

  // Add form submission tracking
  const [formSubmitted, setFormSubmitted] = useState(false);
  // Add field touched tracking
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>(
    {}
  );

  // Add field-specific error messages
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Mark a field as touched when user interacts with it
  const handleFieldBlur = (fieldName: string) => {
    setTouchedFields((prev) => ({ ...prev, [fieldName]: true }));
  };

  // Enhanced input change handler
  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    // Clear field-specific errors when user starts typing
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }

    // Reset validation error for this field
    if (name in validationErrors) {
      setValidationErrors((prev) => ({
        ...prev,
        [name]: false,
      }));
    }

    // Apply character limits for text fields
    const limit = FIELD_LIMITS[name as keyof typeof FIELD_LIMITS];
    if (limit) {
      if (
        ["quantity", "unitPrice", "total", "amountPaid", "gstRate"].includes(
          name
        )
      ) {
        // For numeric fields, limit the size of the number
        const numValue = parseFloat(value);
        if (!isNaN(numValue) && numValue <= limit) {
          setFormData((prev) => ({
            ...prev,
            [name]: numValue,
          }));
        }
      } else if (typeof value === "string" && value.length <= limit) {
        // For text fields, limit the length of the string
        setFormData((prev) => ({
          ...prev,
          [name]: value,
        }));
      }
    } else {
      // No limit defined for this field, proceed normally
      setFormData((prev) => ({
        ...prev,
        [name]: ["discount", "tax", "amountPaid", "total"].includes(name)
          ? parseFloat(value) || 0
          : value,
      }));
    }
  };

  // Field validation function
  const validateField = (name: string, value: string): boolean => {
    if (!value) return true; // Empty fields pass validation (we'll check required separately)

    switch (name) {
      case "customerPhone":
        if (!PHONE_PATTERN.test(value)) {
          setFieldErrors((prev) => ({
            ...prev,
            customerPhone:
              "Please enter a valid 10-digit phone number starting with 6-9",
          }));
          return false;
        }
        return true;

      case "customerEmail":
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(value)) {
          setFieldErrors((prev) => ({
            ...prev,
            customerEmail: "Please enter a valid email address",
          }));
          return false;
        }
        return true;

      case "billingZip":
        const zipPattern = /^[1-9][0-9]{5}$/;
        if (!zipPattern.test(value)) {
          setFieldErrors((prev) => ({
            ...prev,
            billingZip: "Please enter a valid 6-digit postal code",
          }));
          return false;
        }
        return true;

      case "vendorGstNumber":
        const gstPattern =
          /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
        if (!gstPattern.test(value)) {
          setFieldErrors((prev) => ({
            ...prev,
            vendorGstNumber: "Please enter a valid GST number (15 characters)",
          }));
          return false;
        }
        return true;

      case "vendorPanNumber":
        const panPattern = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
        if (!panPattern.test(value)) {
          setFieldErrors((prev) => ({
            ...prev,
            vendorPanNumber: "Please enter a valid PAN number (10 characters)",
          }));
          return false;
        }
        return true;

      default:
        return true;
    }
  };

  // Helper function to determine if error should be shown for any field
  const shouldShowError = (fieldName: string): boolean => {
    return (
      (formSubmitted || touchedFields[fieldName]) &&
      (!formData[fieldName as keyof FormData] || !!fieldErrors[fieldName])
    );
  };

  // Helper function to get error message for a field
  const getFieldError = (fieldName: string): string => {
    if (fieldErrors[fieldName]) {
      return fieldErrors[fieldName];
    }

    if (
      (formSubmitted || touchedFields[fieldName]) &&
      !formData[fieldName as keyof FormData]
    ) {
      // Define required field messages
      const requiredMessages: Record<string, string> = {
        customerName: `${
          formData.billType === "sales" ? "Customer" : "Vendor"
        } name is required`,
        billingStreet: "Street address is required",
        billingCity: "City is required",
        billingState: "State is required",
        billingDistrict: "District is required",
        billingZip: "ZIP/Postal code is required",
        billingCountry: "Country is required",
        invoiceReference: "Invoice reference is required",
        total: "Invoice total amount is required",
      };

      return requiredMessages[fieldName] || `${fieldName} is required`;
    }

    return "";
  };

  // Form validation before submission
  const validateForm = (): boolean => {
    setFormSubmitted(true);

    // Clear previous field errors
    setFieldErrors({});

    // Mark all fields as touched when submitting
    const allFields = [
      "customerName",
      "billingStreet",
      "billingState",
      "billingDistrict",
      "billingZip",
      "billingCountry",
      // Add other required fields here depending on bill type
      ...(formData.billType === "purchase"
        ? ["invoiceReference", "total"]
        : []),
    ];

    const newTouchedFields = { ...touchedFields };
    allFields.forEach((field) => {
      newTouchedFields[field] = true;
    });
    setTouchedFields(newTouchedFields);

    let isValid = true;
    const newFieldErrors: Record<string, string> = {};

    // Check for basic required fields
    if (!formData.customerName) {
      newFieldErrors.customerName = `${
        formData.billType === "sales" ? "Customer" : "Vendor"
      } name is required`;
      isValid = false;
    }

    if (!formData.billingStreet) {
      newFieldErrors.billingStreet = "Street address is required";
      isValid = false;
    }

    if (!formData.billingState) {
      newFieldErrors.billingState = "State is required";
      isValid = false;
    }

    if (!formData.billingDistrict) {
      newFieldErrors.billingDistrict = "District is required";
      isValid = false;
    }

    if (!formData.billingZip) {
      newFieldErrors.billingZip = "ZIP/Postal code is required";
      isValid = false;
    }

    if (!formData.billingCountry) {
      newFieldErrors.billingCountry = "Country is required";
      isValid = false;
    }

    // Purchase invoice specific validations
    if (formData.billType === "purchase") {
      if (!formData.invoiceReference) {
        newFieldErrors.invoiceReference = "Invoice reference is required";
        isValid = false;
      }
      if (!formData.total) {
        newFieldErrors.total = "Invoice total amount is required";
        isValid = false;
      }
    }

    // Sales invoice specific validations
    if (formData.billType === "sales" && formData.items.length === 0) {
      newFieldErrors.items = "Please add at least one item to the bill";
      isValid = false;
    }

    // Validate format-specific fields
    if (
      formData.customerPhone &&
      !validateField("customerPhone", formData.customerPhone)
    ) {
      isValid = false;
    }

    if (
      formData.customerEmail &&
      !validateField("customerEmail", formData.customerEmail)
    ) {
      isValid = false;
    }

    if (
      formData.billingZip &&
      !validateField("billingZip", formData.billingZip)
    ) {
      isValid = false;
    }

    if (
      formData.vendorGstNumber &&
      !validateField("vendorGstNumber", formData.vendorGstNumber)
    ) {
      isValid = false;
    }

    if (
      formData.vendorPanNumber &&
      !validateField("vendorPanNumber", formData.vendorPanNumber)
    ) {
      isValid = false;
    }

    // Set field errors
    setFieldErrors(newFieldErrors);

    if (!isValid) {
      toast.error("Please fix the errors below and try again");
    }

    return isValid;
  };

  const handlePaymentMethodSelect = (method: string): void => {
    // Update the selected payment method in the formData
    setFormData((prev) => ({
      ...prev,
      paymentMethod: method.toLowerCase(),
    }));

    // Update the payment options to reflect the selection in the UI
    const updatedOptions = paymentOptions.map((option) => ({
      ...option,
      selected: option.method.toLowerCase() === method.toLowerCase(),
    }));

    setPaymentOptions(updatedOptions);

    // Provide user feedback
    toast.success(`Payment method set to ${method}`);
  };

  const handleSelectCustomer = (customer: any): void => {
    // Update form data with selected customer information
    setFormData((prev) => ({
      ...prev,
      customerId: customer.id,
      customerName: customer.name,
      customerEmail: customer.email || "",
      customerPhone: customer.phone || "",
      billingStreet: customer.address?.street || customer.street || "",
      billingCity: customer.address?.city || customer.city || "",
      billingDistrict: customer.address?.district || customer.district || "",
      billingTown: customer.address?.town || customer.town || "",
      billingState: customer.address?.state || customer.state || "",
      billingZip: customer.address?.zip || customer.postalCode || "",
      billingCountry: customer.address?.country || customer.country || "India",
    }));

    // Close the customer search modal
    setShowCustomerSearch(false);

    // Provide feedback to the user
    toast.success(
      `${customer.name} selected as ${
        formData.billType === "sales" ? "customer" : "vendor"
      }`
    );
  };

  const handleSelectOrder = (order: any): void => {
    // Update form data with selected order information
    setFormData((prev) => ({
      ...prev,
      customerId: order.customerId,
      customerName: order.customerName || "",
      customerEmail: order.customerEmail || "",
      customerPhone: order.customerPhone || "",
      billingStreet:
        order.billingAddress?.street || order.shippingAddress?.street || "",
      billingCity:
        order.billingAddress?.city || order.shippingAddress?.city || "",
      billingDistrict:
        order.billingAddress?.district || order.shippingAddress?.district || "",
      billingTown:
        order.billingAddress?.town || order.shippingAddress?.town || "",
      billingState:
        order.billingAddress?.state || order.shippingAddress?.state || "",
      billingZip: order.billingAddress?.zip || order.shippingAddress?.zip || "",
      billingCountry:
        order.billingAddress?.country ||
        order.shippingAddress?.country ||
        "India",
      items:
        order.items?.map((item: any) => ({
          id: `order-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          productId: item.productId,
          description: item.name || item.productName || item.description,
          hsnCode: item.hsnCode || "",
          quantity: item.quantity || 1,
          carton: item.carton || 0,
          weight: item.weight || 0,
          unit: item.unit || "MTR",
          unitPrice: item.price || item.unitPrice || 0,
          total: (item.quantity || 1) * (item.price || item.unitPrice || 0),
        })) || [],
      notes: `Generated from Order #${order.or_id || order.id?.substring(0, 8) || "N/A"}`,
    }));

    // Close the order search modal
    setShowOrderSearch(false);

    // Provide feedback to the user
    toast.success(`Order imported successfully`);
  };

  // required fields

  const FIELD_REQUIRED: Record<string, boolean | Record<string, boolean>> = {
    customerName: true,
    customerId: false,
    customerEmail: false,
    customerPhone: false,
    companyName: false,
    vendorGstNumber: false,
    vendorPanNumber: false,
    vendorWebsite: false,
    billingStreet: true,
    billingCity: true,
    billingDistrict: true,
    billingTown: false,
    billingState: true,
    billingZip: true,
    billingCountry: true,
    issueDate: true,
    dueDate: false,
    invoiceId: true,
    paymentMethod: false,
    notes: false,
    subtotal: false,
    tax: false,
    discount: false,
    total: true,
    amountPaid: false,
    amountRemaining: false,
    billType: true,
    billNumber: false,
    invoiceDocument: false,
    invoiceReference: true,
    applyGst: false,
    gstRate: true,
    items: {
      description: true,
      quantity: true,
      unitPrice: true,
      total: false, // Total is calculated, not required
      weight: false, // Weight is optional
      carton: false, // Carton is optional
    },
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitted(true); // Mark form as submitted

    if (!validateForm()) {
      return;
    }

    // Check required fields based on FIELD_REQUIRED configuration
    for (const [fieldName, isRequired] of Object.entries(FIELD_REQUIRED)) {
      if (typeof isRequired === "boolean" && isRequired) {
        const fieldValue = formData[fieldName as keyof FormData];
        if (!fieldValue) {
          setError((prevError: any) => ({
            ...prevError,
            [fieldName]: `Please fill in the required field: ${fieldName}`,
          }));
          return false;
        }
      } else if (typeof isRequired === "object" && isRequired !== null) {
        // Handle nested field requirements (like items array)
        if (fieldName === "items" && Array.isArray(formData.items)) {
          for (const item of formData.items) {
            for (const [subField, subRequired] of Object.entries(isRequired)) {
              if (subRequired && !item[subField as keyof BillItem]) {
                setError((prevError: any) => ({
                  ...prevError,
                  [subField]: `Please fill in the required field: ${fieldName} - ${subField}`,
                }));
                return false;
              }
            }
          }
        }
      }
    }

    try {
      const submitData = { ...formData };

      // If we have customerName but no customerId, this is manually entered
      if (submitData.customerName && !submitData.customerId) {
        submitData.customerId = undefined;
      }

      // --- FIX: Clean up items array before sending to API ---
      if (submitData.items && Array.isArray(submitData.items)) {
        submitData.items = submitData.items.map((item: any) => {
          // Remove billId if present, ensure productId is present
          // Only send productId, description, quantity, unitPrice, total, notes, id (if editing)
          const {
            billId, // remove billId
            ...rest
          } = item;
          return rest;
        });
      }

      if (onSubmit) {
        await onSubmit(submitData);
      } else {
        const billData = {
          ...submitData,
          items:
            submitData.billType === "sales"
              ? submitData.items.map(({ billId, ...item }: any) => item)
              : [],
          type: submitData.billType,
        };

        let response;
        if (isEdit) {
          response = await apiService.put(
            `/bills/${(initialData as any)?.id}`,
            billData
          );
          toast.success(
            `${
              submitData.billType === "sales" ? "Sales" : "Purchase"
            } invoice updated successfully`
          );
        } else {
          response = await apiService.post("/bills", billData);
          toast.success(
            `${
              submitData.billType === "sales" ? "Sales" : "Purchase"
            } invoice created successfully`
          );
        }

        router.push(`/billing/${response.data.id}`);
      }
    } catch (error) {
      console.error("Error saving invoice:", error);
      toast.error(
        `Failed to ${isEdit ? "update" : "create"} invoice. Please try again.`
      );
    }
  };

  // Handle location selection using LocationDropdown
  const handleStateSelect = (state: string) => {
    setFormData({
      ...formData,
      billingState: state,
    });
  };

  const handleDistrictSelect = (district: string) => {
    setFormData({
      ...formData,
      billingDistrict: district,
    });
  };

  const handleCitySelect = (city: string) => {
    setFormData({
      ...formData,
      billingCity: city,
    });
  };

  // Function to use the current user's organization address from invoice settings
  const handleUseUserAddress = async () => {
    try {
      console.log("Fetching organization address from invoice settings...");

      // Backup current address before applying organization address
      const currentAddress = {
        billingStreet: formData.billingStreet,
        billingCity: formData.billingCity,
        billingDistrict: formData.billingDistrict,
        billingTown: formData.billingTown,
        billingState: formData.billingState,
        billingZip: formData.billingZip,
        billingCountry: formData.billingCountry,
      };
      setAddressBackup(currentAddress);

      // Fetch invoice settings to get organization address
      const response = await apiService.get("/invoice-settings");
      console.log("Fetched invoice settings:", response.data);

      if (!response.data || !response.data.organizationAddress) {
        toast.error(
          "Organization address not available in invoice settings. Please update your invoice settings."
        );
        return;
      }

      const orgAddress = response.data.organizationAddress;

      // Check if organizationAddress is an object with address fields
      if (typeof orgAddress === "object" && orgAddress !== null) {
        populateAddressFromInvoiceSettings(orgAddress, response.data);
      } else {
        toast.error(
          "Invalid organization address format in invoice settings. Please update your invoice settings."
        );
        return;
      }
    } catch (error) {
      console.error("Error fetching invoice settings address:", error);
      toast.error(
        "Failed to load organization address from invoice settings. Please try again."
      );
    }
  };

  // Add undo function to restore previous address
  const handleUndoAddress = () => {
    if (addressBackup) {
      setFormData((prev) => ({
        ...prev,
        ...addressBackup,
      }));
      setUseUserAddress(false);
      setAddressBackup(null);
      toast.success("Address restored to previous values");
    }
  };

  // Helper function to populate address fields
  const populateAddressFields = (address: any, orgData: any) => {
    setFormData((prev) => ({
      ...prev,
      billingStreet: address.addressLine1 || address.street || "",
      billingCity: address.city || "",
      billingDistrict: address.district || "",
      billingTown: address.town || "",
      billingState: address.state || "",
      billingZip: address.postalCode || address.zipCode || "",
      billingCountry: address.country || "India",
    }));

    setUseUserAddress(true);
    toast.success("Organization address applied successfully");
  };

  // Helper function to populate address fields from invoice settings
  const populateAddressFromInvoiceSettings = (
    address: any,
    invoiceSettings: any
  ) => {
    setFormData((prev) => ({
      ...prev,
      billingStreet: address.street || "",
      billingCity: address.city || "",
      billingDistrict: address.district || "",
      billingTown: address.town || "",
      billingState: address.state || "",
      billingZip: address.postalCode || "",
      billingCountry: address.country || "India",
    }));

    setUseUserAddress(true);
    toast.success(
      "Organization address from invoice settings applied successfully"
    );
  };

  // Add this new function to handle the GST toggle
  const handleGstToggle = () => {
    setFormData((prev) => ({
      ...prev,
      applyGst: !prev.applyGst,
      // If turning GST off, explicitly set tax to 0
      tax: !prev.applyGst ? 0 : prev.tax,
    }));
  };

  // Modify handleGstRateChange to add validation
  const handleGstRateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newRate = parseFloat(e.target.value);
    if (!isNaN(newRate) && newRate >= 0 && newRate <= FIELD_LIMITS.gstRate) {
      setFormData((prev) => ({
        ...prev,
        gstRate: newRate,
      }));
    }
  };

  // Add reset to default function
  const resetToDefaultGstRate = () => {
    setFormData((prev) => ({
      ...prev,
      gstRate: defaultGstRate,
    }));
    toast.success(`GST rate reset to default (${defaultGstRate}%)`);
  };

  // Add the missing handleNumericInputChange function
  const handleNumericInputChange =
    (setter: (value: number) => void) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      if (value === "") {
        setter(0);
        return;
      }

      const numValue = parseFloat(value);
      if (!isNaN(numValue) && numValue >= 0) {
        setter(numValue);
      }
    };

  // Add state to control date pickers
  const [showIssueDatePicker, setShowIssueDatePicker] = useState(false);
  const [showDueDatePicker, setShowDueDatePicker] = useState(false);

  // Add handlers for date selection
  const handleIssueDateChange = ({
    startDate,
  }: {
    startDate: Date;
    endDate: Date;
  }) => {
    const formattedDate = startDate.toISOString().split("T")[0];
    setFormData((prev) => ({
      ...prev,
      issueDate: formattedDate,
    }));
    setShowIssueDatePicker(false);
  };

  const handleDueDateChange = ({
    startDate,
  }: {
    startDate: Date;
    endDate: Date;
  }) => {
    const formattedDate = startDate.toISOString().split("T")[0];
    setFormData((prev) => ({
      ...prev,
      dueDate: formattedDate,
    }));
    setShowDueDatePicker(false);
  };

  // Format date for display
  const formatDateForDisplay = (dateString: string) => {
    if (!dateString) return "Select date";
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {/* Customer Information */}
      <div className="glass-card rounded-xl p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <User size={20} className="text-blue-500" />
          {formData.billType === "sales" ? "Customer" : "Vendor"} Information
        </h2>

        {formData.billType === "sales" && (
          <div className="mb-4 flex gap-2">
            <button
              type="button"
              onClick={() => setShowCustomerSearch(true)}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2"
            >
              <Search size={16} />
              Find Customer
            </button>
          </div>
        )}

        <div className="mb-4">
          {formData.customerName ? (
            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
              <div className="flex justify-between items-start">
                <div className="flex items-start gap-3">
                  <div className="mt-1 h-10 w-10 flex-shrink-0 rounded-full bg-blue-100 dark:bg-blue-800 flex items-center justify-center text-blue-600 dark:text-blue-300">
                    {formData.billType === "sales" ? (
                      <User size={20} />
                    ) : (
                      <Building size={20} />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-gray-900 dark:text-white">
                        {formData.customerName}
                      </p>
                      {formData.customerId && (
                        <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded-full">
                          ID: {formData.customerId.substring(0, 8)}
                        </span>
                      )}
                    </div>
                    {(formData.customerEmail || formData.customerPhone) && (
                      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-500 dark:text-gray-400">
                        {formData.customerEmail && (
                          <span className="flex items-center gap-1">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="14"
                              height="14"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                              <polyline points="22,6 12,13 2,6"></polyline>
                            </svg>
                            {formData.customerEmail}
                          </span>
                        )}
                        {formData.customerPhone && (
                          <span className="flex items-center gap-1">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="14"
                              height="14"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                            </svg>
                            {formData.customerPhone}
                          </span>
                        )}
                      </div>
                    )}
                    {(formData.billingStreet || formData.billingCity) && (
                      <div className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        {formData.billingStreet &&
                          `${formData.billingStreet}, `}
                        {formData.billingCity && formData.billingCity}
                        {formData.billingState && `, ${formData.billingState}`}
                      </div>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setFormData((prev) => ({
                      ...prev,
                      customerId: "",
                      customerName: "",
                      customerEmail: "",
                      customerPhone: "",
                      billingStreet: "",
                      billingCity: "",
                      billingDistrict: "",
                      billingTown: "",
                      billingState: "",
                      billingZip: "",
                      billingCountry: "India",
                    }));
                  }}
                  className="p-1 text-gray-500 hover:text-red-500 dark:text-gray-400 dark:hover:text-red-400"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
          ) : null}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label
              htmlFor="customerName"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              {formData.billType === "sales" ? "Customer" : "Vendor"} Name*
            </label>
            <input
              type="text"
              id="customerName"
              name="customerName"
              value={formData.customerName}
              onChange={handleInputChange}
              onBlur={() => handleFieldBlur("customerName")}
              maxLength={FIELD_LIMITS.customerName}
              className={`w-full px-4 py-2 bg-white dark:bg-gray-800 border ${
                shouldShowError("customerName")
                  ? "border-red-300 dark:border-red-700"
                  : "border-gray-200 dark:border-gray-700"
              } rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
            />
            {shouldShowError("customerName") ? (
              <p className="mt-1 text-sm text-red-500">
                {getFieldError("customerName")}
              </p>
            ) : (
              <InputCounter
                current={formData.customerName.length}
                max={FIELD_LIMITS.customerName}
              />
            )}
          </div>

          <div>
            <label
              htmlFor="customerPhone"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              {formData.billType === "sales" ? "Customer" : "Vendor"} Phone
            </label>
            <input
              type="text"
              id="customerPhone"
              name="customerPhone"
              value={formData.customerPhone}
              onChange={handleInputChange}
              className={`w-full px-4 py-2 bg-white dark:bg-gray-800 border ${
                shouldShowError("customerPhone") ||
                validationErrors.customerPhone
                  ? "border-red-300 dark:border-red-700"
                  : "border-gray-200 dark:border-gray-700"
              } rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
              onBlur={(e) => {
                handleFieldBlur("customerPhone");
                if (e.target.value) {
                  const isValid = validateField(
                    "customerPhone",
                    e.target.value
                  );
                  setValidationErrors((prev) => ({
                    ...prev,
                    customerPhone: !isValid,
                  }));
                }
              }}
            />
            {(shouldShowError("customerPhone") ||
              validationErrors.customerPhone ||
              getFieldError("customerPhone")) && (
              <p className="mt-1 text-sm text-red-500">
                {getFieldError("customerPhone") ||
                  "Please enter a valid 10-digit phone number"}
              </p>
            )}
            {!shouldShowError("customerPhone") &&
              !validationErrors.customerPhone &&
              !getFieldError("customerPhone") && (
                <InputCounter
                  current={formData.customerPhone.length}
                  max={FIELD_LIMITS.customerPhone}
                />
              )}
          </div>

          <div>
            <label
              htmlFor="customerEmail"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              {formData.billType === "sales" ? "Customer" : "Vendor"} Email
            </label>
            <input
              type="email"
              id="customerEmail"
              name="customerEmail"
              value={formData.customerEmail}
              onChange={handleInputChange}
              onBlur={() => handleFieldBlur("customerEmail")}
              maxLength={FIELD_LIMITS.customerEmail}
              className={`w-full px-4 py-2 bg-white dark:bg-gray-800 border ${
                shouldShowError("customerEmail") ||
                getFieldError("customerEmail")
                  ? "border-red-300 dark:border-red-700"
                  : "border-gray-200 dark:border-gray-700"
              } rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
            />
            {getFieldError("customerEmail") && (
              <p className="mt-1 text-sm text-red-500">
                {getFieldError("customerEmail")}
              </p>
            )}
            {!getFieldError("customerEmail") && (
              <InputCounter
                current={formData.customerEmail.length}
                max={FIELD_LIMITS.customerEmail}
              />
            )}
          </div>

          <div>
            <label
              htmlFor="companyName"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              Company Name
            </label>
            <input
              type="text"
              id="companyName"
              name="companyName"
              value={formData.companyName}
              onChange={handleInputChange}
              maxLength={FIELD_LIMITS.companyName}
              className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <InputCounter
              current={formData.companyName.length}
              max={FIELD_LIMITS.companyName}
            />
          </div>

          {formData.billType === "purchase" && (
            <>
              <div>
                <label
                  htmlFor="vendorGstNumber"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  GST Number
                </label>
                <input
                  type="text"
                  id="vendorGstNumber"
                  name="vendorGstNumber"
                  value={formData.vendorGstNumber}
                  onChange={handleInputChange}
                  onBlur={() => handleFieldBlur("vendorGstNumber")}
                  className={`w-full px-4 py-2 bg-white dark:bg-gray-800 border ${
                    shouldShowError("vendorGstNumber") ||
                    validationErrors.vendorGstNumber ||
                    getFieldError("vendorGstNumber")
                      ? "border-red-300 dark:border-red-700"
                      : "border-gray-200 dark:border-gray-700"
                  } rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  placeholder="Enter GST Number (PAN will be auto-filled)"
                />
                {(shouldShowError("vendorGstNumber") ||
                  validationErrors.vendorGstNumber ||
                  getFieldError("vendorGstNumber")) && (
                  <p className="mt-1 text-sm text-red-500">
                    {getFieldError("vendorGstNumber") ||
                      "Please enter a valid GST number"}
                  </p>
                )}
                {!shouldShowError("vendorGstNumber") &&
                  !validationErrors.vendorGstNumber &&
                  !getFieldError("vendorGstNumber") && (
                    <InputCounter
                      current={formData.vendorGstNumber.length}
                      max={FIELD_LIMITS.vendorGstNumber}
                    />
                  )}
              </div>

              <div>
                <label
                  htmlFor="vendorPanNumber"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  PAN Number
                </label>
                <input
                  type="text"
                  id="vendorPanNumber"
                  name="vendorPanNumber"
                  value={formData.vendorPanNumber}
                  onChange={handleInputChange}
                  onBlur={() => handleFieldBlur("vendorPanNumber")}
                  className={`w-full px-4 py-2 ${
                    formData.vendorGstNumber &&
                    GST_PATTERN.test(formData.vendorGstNumber)
                      ? "bg-gray-100 dark:bg-gray-700"
                      : "bg-white dark:bg-gray-800"
                  } border ${
                    shouldShowError("vendorPanNumber") ||
                    validationErrors.vendorPanNumber ||
                    getFieldError("vendorPanNumber")
                      ? "border-red-300 dark:border-red-700"
                      : "border-gray-200 dark:border-gray-700"
                  } rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  placeholder="Enter PAN Number"
                  readOnly={
                    !!(
                      formData.vendorGstNumber &&
                      GST_PATTERN.test(formData.vendorGstNumber)
                    )
                  }
                />
                {(shouldShowError("vendorPanNumber") ||
                  validationErrors.vendorPanNumber ||
                  getFieldError("vendorPanNumber")) && (
                  <p className="mt-1 text-sm text-red-500">
                    {getFieldError("vendorPanNumber") ||
                      "Please enter a valid PAN number"}
                  </p>
                )}
                {formData.vendorGstNumber &&
                  GST_PATTERN.test(formData.vendorGstNumber) && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      Auto-filled from GST Number
                    </p>
                  )}
                {!shouldShowError("vendorPanNumber") &&
                  !validationErrors.vendorPanNumber &&
                  !getFieldError("vendorPanNumber") && (
                    <InputCounter
                      current={formData.vendorPanNumber.length}
                      max={FIELD_LIMITS.vendorPanNumber}
                    />
                  )}
              </div>

              <div>
                <label
                  htmlFor="vendorWebsite"
                  className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  <Globe size={16} className="text-blue-500" />
                  Website (Optional)
                </label>
                <input
                  type="text"
                  id="vendorWebsite"
                  name="vendorWebsite"
                  value={formData.vendorWebsite}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., https://example.com"
                />
              </div>
            </>
          )}
        </div>

        {/* Address section with enhanced fields */}
        <div className="mt-6 pt-6 border-t dark:border-gray-700">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-md font-medium text-gray-800 dark:text-gray-200 flex items-center gap-2">
              <Building size={18} className="text-blue-500" />
              {formData.billType === "sales" ? "Billing" : "Vendor"} Address
            </h3>

            {/* Add button to use user organization address */}
            <button
              type="button"
              onClick={handleUseUserAddress}
              disabled={orgLoading}
              className={`text-sm px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors ${
                useUserAddress
                  ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800/50"
                  : "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border border-blue-100 dark:border-blue-800/50 hover:bg-blue-100 dark:hover:bg-blue-800/30"
              } ${orgLoading ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              {orgLoading ? (
                <>
                  <div className="animate-spin rounded-full h-3 w-3 border border-current border-t-transparent"></div>
                  Loading...
                </>
              ) : useUserAddress ? (
                <>
                  <CheckCircle size={14} />
                  Using Your Address
                </>
              ) : (
                <>
                  <Building size={14} />
                  Use My Organization Address
                </>
              )}
            </button>

            {/* Add Undo button when organization address is applied */}
            {useUserAddress && addressBackup && (
              <button
                type="button"
                onClick={handleUndoAddress}
                className="text-sm px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400 border border-orange-200 dark:border-orange-800/50 hover:bg-orange-100 dark:hover:bg-orange-800/30"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 7v6h6" />
                  <path d="m21 17-3-3-3 3" />
                  <path d="M21 10V4h-6" />
                  <path d="m3 7 3 3 3-3" />
                </svg>
                Undo Address Change
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label
                htmlFor="billingStreet"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                Street Address*
              </label>
              <input
                type="text"
                id="billingStreet"
                name="billingStreet"
                value={formData.billingStreet}
                onChange={handleInputChange}
                onBlur={() => handleFieldBlur("billingStreet")}
                maxLength={FIELD_LIMITS.billingStreet}
                className={`w-full px-4 py-2 bg-white dark:bg-gray-800 border ${
                  shouldShowError("billingStreet")
                    ? "border-red-300 dark:border-red-700"
                    : "border-gray-200 dark:border-gray-700"
                } rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                placeholder="Enter street address"
              />
              {shouldShowError("billingStreet") && (
                <p className="mt-1 text-sm text-red-500">
                  {getFieldError("billingStreet")}
                </p>
              )}
              {!shouldShowError("billingStreet") && (
                <InputCounter
                  current={formData.billingStreet.length}
                  max={FIELD_LIMITS.billingStreet}
                />
              )}
            </div>

            {/* Replace state and city inputs with LocationDropdown */}
            <div className="md:col-span-2">
              <LocationDropdown
                state={formData.billingState}
                district={formData.billingDistrict}
                onStateChange={handleStateSelect}
                onDistrictChange={handleDistrictSelect}
                requiredLevels="district"
                className="mb-4"
              />
              {(shouldShowError("billingState") ||
                shouldShowError("billingDistrict")) && (
                <p className="mt-1 text-sm text-red-500">
                  {getFieldError("billingState") ||
                    getFieldError("billingDistrict") ||
                    "State and district are required"}
                </p>
              )}
            </div>

            {/* Add city/town field */}
            <div>
              <label
                htmlFor="billingCity"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                City/Town
              </label>
              <input
                type="text"
                id="billingCity"
                name="billingCity"
                value={formData.billingCity}
                onChange={handleInputChange}
                onBlur={() => handleFieldBlur("billingCity")}
                maxLength={FIELD_LIMITS.billingCity}
                className={`w-full px-4 py-2 bg-white dark:bg-gray-800 border ${
                  shouldShowError("billingCity") || getFieldError("billingCity")
                    ? "border-red-300 dark:border-red-700"
                    : "border-gray-200 dark:border-gray-700"
                } rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                placeholder="Enter city or town name"
              />
              {getFieldError("billingCity") && (
                <p className="mt-1 text-sm text-red-500">
                  {getFieldError("billingCity")}
                </p>
              )}
              {!getFieldError("billingCity") && (
                <InputCounter
                  current={formData.billingCity.length}
                  max={FIELD_LIMITS.billingCity}
                />
              )}
            </div>

            {/* Add town/village field for more specific locations */}
            <div>
              <label
                htmlFor="billingTown"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                Town/Village (Optional)
              </label>
              <input
                type="text"
                id="billingTown"
                name="billingTown"
                value={formData.billingTown || ""}
                onChange={handleInputChange}
                onBlur={() => handleFieldBlur("billingTown")}
                maxLength={FIELD_LIMITS.billingTown}
                className={`w-full px-4 py-2 bg-white dark:bg-gray-800 border ${
                  shouldShowError("billingTown") || getFieldError("billingTown")
                    ? "border-red-300 dark:border-red-700"
                    : "border-gray-200 dark:border-gray-700"
                } rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                placeholder="Enter town or village (if applicable)"
              />
              {getFieldError("billingTown") && (
                <p className="mt-1 text-sm text-red-500">
                  {getFieldError("billingTown")}
                </p>
              )}
              {!getFieldError("billingTown") && (
                <InputCounter
                  current={formData.billingTown?.length || 0}
                  max={FIELD_LIMITS.billingTown}
                />
              )}
            </div>

            <div>
              <label
                htmlFor="billingZip"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                ZIP / Postal Code*
              </label>
              <input
                type="text"
                id="billingZip"
                name="billingZip"
                value={formData.billingZip}
                onChange={handleInputChange}
                onBlur={() => handleFieldBlur("billingZip")}
                maxLength={FIELD_LIMITS.billingZip}
                className={`w-full px-4 py-2 bg-white dark:bg-gray-800 border ${
                  shouldShowError("billingZip")
                    ? "border-red-300 dark:border-red-700"
                    : "border-gray-200 dark:border-gray-700"
                } rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                placeholder="Enter postal code"
              />
              {shouldShowError("billingZip") && (
                <p className="mt-1 text-sm text-red-500">
                  {getFieldError("billingZip")}
                </p>
              )}
              {!shouldShowError("billingZip") && (
                <InputCounter
                  current={formData.billingZip.length}
                  max={FIELD_LIMITS.billingZip}
                />
              )}
            </div>

            <div>
              <label
                htmlFor="billingCountry"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                Country*
              </label>
              <input
                type="text"
                id="billingCountry"
                name="billingCountry"
                value={formData.billingCountry}
                onChange={handleInputChange}
                onBlur={() => handleFieldBlur("billingCountry")}
                maxLength={FIELD_LIMITS.billingCountry}
                className={`w-full px-4 py-2 bg-white dark:bg-gray-800 border ${
                  shouldShowError("billingCountry")
                    ? "border-red-300 dark:border-red-700"
                    : "border-gray-200 dark:border-gray-700"
                } rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                placeholder="Enter country"
              />
              {shouldShowError("billingCountry") && (
                <p className="mt-1 text-sm text-red-500">
                  {getFieldError("billingCountry")}
                </p>
              )}
              {!shouldShowError("billingCountry") && (
                <InputCounter
                  current={formData.billingCountry.length}
                  max={FIELD_LIMITS.billingCountry}
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Invoice Details section with required fields marked */}
      <div className="glass-card rounded-xl p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <Package size={20} className="text-blue-500" />
            {formData.billType === "sales"
              ? "Items & Services"
              : "Invoice Details"}
          </h2>
          {formData.billType === "sales" && (
            <button
              type="button"
              onClick={() => setShowProductSearch(true)}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2"
            >
              <Plus size={16} /> Add Product
            </button>
          )}
        </div>

        {formData.billType === "sales" ? (
          <>
            {formData.items && formData.items.length > 0 ? (
              <div className="space-y-4 mb-6">
                {formData.items.map((item, index) => (
                  <div
                    key={item.id || index}
                    className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700"
                  >
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {item.description}
                      </p>
                      <div className="text-sm text-gray-500 dark:text-gray-400 flex flex-wrap items-center mt-1">
                        <span>₹{formatDisplayValue(item.unitPrice)} × </span>

                        <div className="flex items-center ml-1">
                          <button
                            type="button"
                            onClick={() =>
                              updateItemQuantity(index, item.quantity - 1)
                            }
                            className="p-1 bg-gray-200 dark:bg-gray-700 rounded hover:bg-gray-300 dark:hover:bg-gray-600"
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
                              <line x1="5" y1="12" x2="19" y2="12"></line>
                            </svg>
                          </button>

                          <input
                            type="number"
                            value={item.quantity || ""}
                            onChange={(e) =>
                              updateItemQuantity(
                                index,
                                parseInt(e.target.value) || 1
                              )
                            }
                            className="w-12 mx-1 p-0.5 text-center bg-transparent border-none focus:outline-none"
                            min="1"
                          />

                          <button
                            type="button"
                            onClick={() =>
                              updateItemQuantity(index, item.quantity + 1)
                            }
                            className="p-1 bg-gray-200 dark:bg-gray-700 rounded hover:bg-gray-300 dark:hover:bg-gray-600"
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
                          </button>
                        </div>
                        {item.hsnCode && (
                          <span className="ml-2 text-xs font-mono bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 px-1.5 py-0.5 rounded border border-blue-200 dark:border-blue-800">
                            HSN: {item.hsnCode}
                          </span>
                        )}
                        {item.carton && item.carton > 0 && (
                          <span className="ml-2 text-xs bg-gray-100 dark:bg-gray-700 px-1.5 py-0.5 rounded">
                            carton: {item.carton}
                          </span>
                        )}
                        {item.weight && item.weight > 0 && (
                          <span className="ml-2 text-xs bg-gray-100 dark:bg-gray-700 px-1.5 py-0.5 rounded">
                            Weight: {item.weight} {item.unit || "KG"}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-gray-900 dark:text-white">
                        ₹{formatDisplayValue(item.total)}
                      </p>
                      <button
                        type="button"
                        onClick={() => confirmDeleteItem(index)}
                        className="p-1 text-gray-500 hover:text-red-500 dark:text-gray-400 dark:hover:text-red-400"
                      >
                        <Trash size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 border border-dashed border-gray-300 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800/50 mb-6">
                <Package
                  size={32}
                  className="mx-auto text-gray-400 dark:text-gray-600 mb-2"
                />
                <p className="text-gray-500 dark:text-gray-400">
                  No items added yet
                </p>
                <button
                  type="button"
                  onClick={() => setShowProductSearch(true)}
                  className="mt-2 px-4 py-2 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors inline-flex items-center gap-2"
                >
                  <Plus size={14} /> Add First Item
                </button>
              </div>
            )}

            {/* Manual item entry form */}
            <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-dashed border-gray-300 dark:border-gray-700">
              <h3 className="text-sm font-medium text-gray-800 dark:text-gray-200 mb-3">
                Add Item Manually
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-9 gap-3 mb-3">
                {/* Description */}
                <div className="col-span-1 sm:col-span-2 lg:col-span-2">
                  <input
                    type="text"
                    name="description"
                    value={currentItem.description}
                    onChange={handleItemChange}
                    onKeyDown={(e) => handleManualItemKeyDown(e, "description")}
                    maxLength={FIELD_LIMITS.description}
                    className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg dark:text-white"
                    placeholder="Item description"
                  />
                  <InputCounter
                    current={currentItem.description.length}
                    max={FIELD_LIMITS.description}
                  />
                </div>

                {/* HSN Code */}
                <div>
                  <input
                    type="text"
                    name="hsnCode"
                    value={currentItem.hsnCode || ""}
                    onChange={handleItemChange}
                    onKeyDown={(e) => handleManualItemKeyDown(e, "hsnCode")}
                    className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg dark:text-white font-mono text-center"
                    placeholder={getColLabel("hsnCode", "HSN Code")}
                  />
                </div>

                {/* Quantity */}
                <div>
                  <input
                    type="number"
                    name="quantity"
                    min="1"
                    value={
                      currentItem.quantity == 0 ? "" : currentItem.quantity
                    }
                    onChange={handleItemChange}
                    onKeyDown={(e) => handleManualItemKeyDown(e, "quantity")}
                    className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg dark:text-white "
                    placeholder={getColLabel("qty", "Qty")}
                  />
                  <InputCounter
                    current={String(currentItem.quantity).length}
                    max={String(FIELD_LIMITS.quantity).length}
                  />
                </div>

                {/* carton */}
                <div>
                  <input
                    type="number"
                    name="carton"
                    min="0"
                    value={currentItem.carton == 0 ? "" : currentItem.carton}
                    onChange={handleItemChange}
                    onKeyDown={(e) => handleManualItemKeyDown(e, "carton")}
                    className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg dark:text-white"
                    placeholder={getColLabel("carton", "Carton")}
                  />
                  <InputCounter
                    current={String(currentItem.carton || 0).length}
                    max={String(FIELD_LIMITS.carton).length}
                  />
                </div>

                {/* Weight */}
                <div>
                  <input
                    type="number"
                    name="weight"
                    min="0"
                    step="0.01"
                    value={currentItem.weight == 0 ? "" : currentItem.weight}
                    onChange={handleItemChange}
                    onKeyDown={(e) => handleManualItemKeyDown(e, "weight")}
                    className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg dark:text-white"
                    placeholder={getColLabel("weight", "Weight")}
                  />
                  <InputCounter
                    current={String(currentItem.weight || 0).length}
                    max={String(FIELD_LIMITS.weight).length}
                  />
                </div>

                {/* Unit */}
                <div>
                  <input
                    type="text"
                    name="unit"
                    value={currentItem.unit || ""}
                    onChange={handleItemChange}
                    onKeyDown={(e) => handleManualItemKeyDown(e, "unit")}
                    className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg dark:text-white text-center uppercase"
                    placeholder={getColLabel("unit", "Unit")}
                  />
                </div>

                {/* Unit Price */}
                <div>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                      ₹
                    </span>
                    <input
                      type="number"
                      name="unitPrice"
                      min="0"
                      step="0.01"
                      value={
                        currentItem.unitPrice == 0 ? "" : currentItem.unitPrice
                      }
                      onChange={handleItemChange}
                      onKeyDown={(e) => handleManualItemKeyDown(e, "unitPrice")}
                      className="w-full pl-8 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg dark:text-white"
                      placeholder={getColLabel("rate", "Price")}
                    />
                  </div>
                </div>

                {/* Total */}
                <div>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                      ₹
                    </span>
                    <input
                      type="number"
                      name="total"
                      value={currentItem.total == 0 ? "" : currentItem.total}
                      readOnly
                      className="w-full pl-8 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white"
                      placeholder={getColLabel("amount", "Total")}
                    />
                  </div>
                </div>

                {/* Add Button */}
                <div>
                  <button
                    type="button"
                    onClick={addItemToBill}
                    className="w-full h-full bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center justify-center"
                  >
                    <Plus size={18} />
                  </button>
                </div>
              </div>
            </div>
            {getFieldError("items") && (
              <p className="mt-1 text-sm text-red-500">
                {getFieldError("items")}
              </p>
            )}
            {!getFieldError("items") && (
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Add items or services to the invoice. You can also add them
                later.
              </p>
            )}
          </>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label
                  htmlFor="invoiceReference"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Invoice Reference/Number*
                </label>
                <input
                  type="text"
                  id="invoiceReference"
                  name="invoiceReference"
                  value={formData.invoiceReference}
                  onChange={handleInputChange}
                  onBlur={() => handleFieldBlur("invoiceReference")}
                  className={`w-full px-4 py-2 bg-white dark:bg-gray-800 border ${
                    shouldShowError("invoiceReference")
                      ? "border-red-300 dark:border-red-700"
                      : "border-gray-200 dark:border-gray-700"
                  } rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  placeholder="Vendor's invoice number"
                />
                {shouldShowError("invoiceReference") && (
                  <p className="mt-1 text-sm text-red-500">
                    {getFieldError("invoiceReference")}
                  </p>
                )}
                {!shouldShowError("invoiceReference") && (
                  <InputCounter
                    current={formData.invoiceReference?.length || 0}
                    max={FIELD_LIMITS.invoiceReference}
                  />
                )}
              </div>

              <div>
                <label
                  htmlFor="total"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Invoice Total Amount*
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                    ₹
                  </span>
                  <input
                    type="number"
                    id="total"
                    name="total"
                    value={formData.total == 0 ? "" : formData.total}
                    onChange={handleInputChange}
                    onBlur={() => handleFieldBlur("total")}
                    className={`w-full pl-8 px-4 py-2 bg-white dark:bg-gray-800 border ${
                      shouldShowError("total")
                        ? "border-red-300 dark:border-red-700"
                        : "border-gray-200 dark:border-gray-700"
                    } rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                  />
                  {shouldShowError("total") && (
                    <p className="mt-1 text-sm text-red-500">
                      {getFieldError("total")}
                    </p>
                  )}
                  {!shouldShowError("total") && (
                    <InputCounter
                      current={String(formData.total).length}
                      max={String(FIELD_LIMITS.total).length}
                    />
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label
                  htmlFor="issueDate"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Invoice Date*
                </label>
                <button
                  type="button"
                  onClick={() => setShowIssueDatePicker(true)}
                  className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-left text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 flex justify-between items-center"
                >
                  <span>{formatDateForDisplay(formData.issueDate)}</span>
                  <Calendar
                    size={16}
                    className="text-gray-400 dark:text-gray-400"
                  />
                </button>
              </div>

              <div>
                <label
                  htmlFor="dueDate"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Due Date
                </label>
                <button
                  type="button"
                  onClick={() => setShowDueDatePicker(true)}
                  className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-left text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 flex justify-between items-center"
                >
                  <span>{formatDateForDisplay(formData.dueDate)}</span>
                  <Calendar
                    size={16}
                    className="text-gray-400 dark:text-gray-400"
                  />
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="notes"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                Invoice Description/Details
              </label>
              <textarea
                id="notes"
                name="notes"
                value={formData.notes}
                onChange={handleInputChange}
                rows={3}
                maxLength={FIELD_LIMITS.notes}
                className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter invoice details, items purchased, or any other relevant information"
              />
              <InputCounter
                current={formData.notes.length}
                max={FIELD_LIMITS.notes}
              />
            </div>
          </div>
        )}
      </div>

      <div className="glass-card rounded-xl p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <CreditCard size={20} className="text-green-500" />
            Payment Details
          </h2>
          <button
            type="button"
            onClick={() => setShowPaymentSection(!showPaymentSection)}
            className="text-sm text-blue-600 dark:text-blue-400"
          >
            {showPaymentSection ? "Hide Details" : "Show Details"}
          </button>
        </div>

        {/* Add GST controls */}
        <div className="mb-4 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="flex flex-wrap md:flex-nowrap justify-between items-center">
            <div className="flex items-center gap-2 mb-2 md:mb-0">
              <label className="flex items-center cursor-pointer">
                <div className="relative">
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={formData.applyGst}
                    onChange={handleGstToggle}
                  />
                  <div
                    className={`block w-10 h-6 rounded-full ${
                      formData.applyGst ? "bg-blue-500" : "bg-gray-400"
                    }`}
                  ></div>
                  <div
                    className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition ${
                      formData.applyGst ? "transform translate-x-4" : ""
                    }`}
                  ></div>
                </div>
                <span className="ml-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Apply GST
                </span>
              </label>
            </div>

            {formData.applyGst && (
              <div className="flex items-center gap-2 w-full md:w-auto">
                <label
                  htmlFor="gstRate"
                  className="text-sm text-gray-700 dark:text-gray-300"
                >
                  GST Rate (%):
                </label>
                <div className="relative">
                  <input
                    type="number"
                    id="gstRate"
                    name="gstRate"
                    value={formData.gstRate}
                    onChange={handleGstRateChange}
                    className="w-16 px-2 py-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg"
                    min="0"
                    max="100"
                    step="0.01"
                  />
                  {formData.gstRate !== defaultGstRate && (
                    <button
                      type="button"
                      onClick={resetToDefaultGstRate}
                      className="absolute -right-6 top-1/2 transform -translate-y-1/2 text-xs text-blue-500 hover:text-blue-600"
                      title={`Reset to default rate (${defaultGstRate}%)`}
                    >
                      ↺
                    </button>
                  )}
                </div>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  (Default: {defaultGstRate}%)
                </span>
              </div>
            )}
          </div>

          <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="p-2 bg-white dark:bg-gray-800/50 rounded border border-gray-200 dark:border-gray-700">
              <div className="text-xs text-gray-500 dark:text-gray-400">
                Subtotal
              </div>
              <div className="text-sm font-medium">
                ₹{formatDisplayValue(formData.subtotal)}
              </div>
            </div>
            <div
              className={`p-2 rounded border ${
                !formData.applyGst
                  ? "bg-gray-100 dark:bg-gray-700/50 border-gray-300 dark:border-gray-600"
                  : "bg-white dark:bg-gray-800/50 border-gray-200 dark:border-gray-700"
              }`}
            >
              <div className="text-xs text-gray-500 dark:text-gray-400">
                Tax{" "}
                {formData.applyGst ? `(${formData.gstRate}% GST)` : "(No GST)"}
              </div>
              <div className="text-sm font-medium">
                ₹{formatDisplayValue(formData.tax)}
              </div>
            </div>
            <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800">
              <div className="text-xs text-blue-600 dark:text-blue-400">
                Total
              </div>
              <div className="text-sm font-bold text-blue-700 dark:text-blue-300">
                ₹{formatDisplayValue(formData.total)}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-4 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-700">
          <div>
            <div className="flex items-center gap-1">
              <span className="text-gray-500 dark:text-gray-400">
                Total Amount:
              </span>
              <span className="font-bold text-gray-900 dark:text-white">
                ₹{formatDisplayValue(formData.total)}
              </span>
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {formData.billType === "sales"
                ? "Amount to receive"
                : "Amount to pay"}
            </div>
          </div>

          <div className="md:text-right">
            <div className="flex items-center gap-1 md:justify-end">
              <span className="text-gray-500 dark:text-gray-400">
                {formData.billType === "sales" ? "Received:" : "Paid:"}
              </span>
              {formData.billType === "sales"
                ? "Amount to receive"
                : "Amount to pay"}
            </div>
          </div>

          <div className="md:text-right">
            <div className="flex items-center gap-1 md:justify-end">
              <span className="text-gray-500 dark:text-gray-400">
                {formData.billType === "sales" ? "Received:" : "Paid:"}
              </span>
              <div className="relative w-36">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/3 text-gray-500 dark:text-gray-400">
                  ₹
                </span>
                <input
                  type="number"
                  name="amountPaid"
                  value={formData.amountPaid == 0 ? "" : formData.amountPaid}
                  onChange={handleInputChange}
                  className="w-full px-8 py-1 mt-5 text-right bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg"
                  min="0"
                  max={Math.min(formData.total, FIELD_LIMITS.amountPaid)}
                />
                <InputCounter
                  current={String(formData.amountPaid || 0).length}
                  max={String(FIELD_LIMITS.amountPaid).length}
                />
              </div>
            </div>
            <div className="text-sm mt-1">
              <span
                className={`font-medium ${
                  formData.amountRemaining > 0
                    ? "text-orange-500 dark:text-orange-400"
                    : "text-green-500 dark:text-green-400"
                }`}
              >
                {formData.total > 0 &&
                  (formData.amountRemaining > 0
                    ? `₹${formatDisplayValue(formData.amountRemaining)} ${
                        formData.billType === "sales"
                          ? "remaining to receive"
                          : "remaining to pay"
                      }`
                    : "Fully paid")}
              </span>
            </div>
          </div>
        </div>

        {showPaymentSection && (
          <div className="mt-4 animation-fade-in">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Payment Method
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {paymentOptions.map((option) => (
                <button
                  key={option.method}
                  type="button"
                  onClick={() => handlePaymentMethodSelect(option.method)}
                  className={`px-3 py-2 rounded-lg text-center text-sm transition-colors ${
                    option.selected
                      ? "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border-2 border-blue-500 dark:border-blue-500"
                      : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50"
                  }`}
                >
                  {option.method}
                </button>
              ))}
            </div>

            <div className="mt-4">
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                <InfoIcon size={16} className="text-blue-500" />
                Payment Notes (Optional)
              </label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleInputChange}
                className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Add any payment details, reference numbers, etc."
                rows={3}
              />
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-between items-center">
        <Link
          href="/billing"
          className="px-6 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
        >
          Cancel
        </Link>

        <button
          type="submit"
          className="px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
          disabled={
            isSubmitting
            // (formData.billType === "sales" && formData.items.length === 0)
          }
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
              {isEdit ? "Update" : "Create"}{" "}
              {formData.billType === "sales" ? "Sale" : "Purchase"} Invoice
            </>
          )}
        </button>
      </div>

      {/* Customer search modal */}
      {showCustomerSearch && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          onClick={() => setShowCustomerSearch(false)}
        >
          <div
            className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Select a {formData.billType === "sales" ? "Customer" : "Vendor"}
              </h3>
              <button
                onClick={() => setShowCustomerSearch(false)}
                className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
              >
                <X size={20} className="text-gray-500 dark:text-gray-400" />
              </button>
            </div>

            <div className="relative mb-4">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={20}
              />
              <input
                type="text"
                placeholder={`Search ${
                  formData.billType === "sales" ? "customers" : "vendors"
                } by name, email, or phone...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="space-y-2 mb-4 max-h-[50vh] overflow-y-auto">
              {loading ? (
                <div className="flex justify-center items-center p-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
                </div>
              ) : filteredCustomers.length > 0 ? (
                filteredCustomers.map((customer) => (
                  <div
                    key={customer.id}
                    className="p-3 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg cursor-pointer"
                    onClick={() => handleSelectCustomer(customer)}
                  >
                    <p className="font-medium text-gray-900 dark:text-white">
                      {customer.name}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {customer.email} • {customer.phone}
                    </p>
                  </div>
                ))
              ) : (
                <div className="p-4 text-center text-gray-500">
                  No {formData.billType === "sales" ? "customers" : "vendors"}{" "}
                  found matching your search.
                </div>
              )}
            </div>

            <div className="border-t border-gray-200 dark:border-gray-700 pt-4 flex justify-between">
              <Link
                href={
                  formData.billType === "sales"
                    ? "/customers/add"
                    : "/vendors/add"
                }
                className="text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300 text-sm flex items-center gap-1"
              >
                <Plus size={16} />
                Add New {formData.billType === "sales" ? "Customer" : "Vendor"}
              </Link>
              <button
                onClick={() => setShowCustomerSearch(false)}
                className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm hover:bg-gray-200 dark:hover:bg-gray-600"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Order search modal */}
      {showOrderSearch && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          onClick={() => setShowOrderSearch(false)}
        >
          <div
            className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-3xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Select an Order to Generate Invoice
              </h3>
              <button
                onClick={() => setShowOrderSearch(false)}
                className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
              >
                <X size={20} className="text-gray-500 dark:text-gray-400" />
              </button>
            </div>

            <div className="relative mb-4">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={20}
              />
              <input
                type="text"
                placeholder="Search orders by ID or customer..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="overflow-x-auto mb-4">
              <table className="min-w-full bg-white dark:bg-gray-800 rounded-lg overflow-hidden">
                <thead className="bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                  <tr>
                    <th className="py-2 px-4 text-left text-xs font-medium uppercase tracking-wider">
                      Order ID
                    </th>
                    <th className="py-2 px-4 text-left text-xs font-medium uppercase tracking-wider">
                      Customer
                    </th>
                    <th className="py-2 px-4 text-left text-xs font-medium uppercase tracking-wider">
                      Date
                    </th>
                    <th className="py-2 px-4 text-right text-xs font-medium uppercase tracking-wider">
                      Total
                    </th>
                    <th className="py-2 px-4 text-center text-xs font-medium uppercase tracking-wider">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="py-4 text-center">
                        <div className="flex justify-center">
                          <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-blue-500"></div>
                        </div>
                      </td>
                    </tr>
                  ) : filteredOrders.length > 0 ? (
                    filteredOrders.map((order) => (
                      <tr
                        key={order.id}
                        className="hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer"
                      >
                        <td className="py-2 px-4 font-mono font-medium text-blue-600 dark:text-blue-400">
                          {order.or_id || order.id?.substring(0, 8) || "N/A"}
                        </td>
                        <td className="py-2 px-4">
                          {order.customerName || "Unknown"}
                        </td>
                        <td className="py-2 px-4">
                          {new Date(order.orderDate).toLocaleDateString()}
                        </td>
                        <td className="py-2 px-4 text-right">
                          ₹{formatDisplayValue(order.total)}
                        </td>
                        <td className="py-2 px-4 text-center">
                          <button
                            onClick={() => handleSelectOrder(order)}
                            className="px-3 py-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600"
                          >
                            Select
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-4 text-center text-gray-500"
                      >
                        No orders found matching your search.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setShowOrderSearch(false)}
                className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm hover:bg-gray-200 dark:hover:bg-gray-600"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Product search modal */}
      <ProductSearchModal
        isOpen={showProductSearch}
        onClose={() => setShowProductSearch(false)}
        onSelect={handleAddProduct}
      />

      {/* Add product modal */}
      {addProductModalOpen && selectedProduct && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          onClick={() => setAddProductModalOpen(false)}
        >
          <div
            className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
              Add Item to Bill
            </h3>

            <div className="flex items-start gap-3 mb-4">
              <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded flex items-center justify-center flex-shrink-0">
                {selectedProduct.imageUrl ? (
                  <img
                    src={selectedProduct.imageUrl}
                    alt={selectedProduct.description}
                    className="w-full h-full object-cover rounded"
                  />
                ) : (
                  <Package size={24} className="text-gray-400" />
                )}
              </div>
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white">
                  {selectedProduct.description}
                </h4>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  ₹{selectedProduct.unitPrice}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Quantity
                </label>
                <div className="flex items-center">
                  <button
                    type="button"
                    onClick={() =>
                      setProductQuantity(Math.max(1, productQuantity - 1))
                    }
                    className="p-2 bg-gray-100 dark:bg-gray-700 rounded-l-lg"
                  >
                    <Minus size={16} />
                  </button>
                  <input
                    type="number"
                    min="1"
                    value={productQuantity}
                    onChange={(e) =>
                      setProductQuantity(parseInt(e.target.value) || 1)
                    }
                    className="w-16 border-y border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-center focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setProductQuantity(productQuantity + 1)}
                    className="p-2 bg-gray-100 dark:bg-gray-700 rounded-r-lg"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Total
                </label>
                <div className="text-lg font-semibold text-gray-900 dark:text-white p-2 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  ₹
                  {(
                    selectedProduct.unitPrice * productQuantity
                  ).toLocaleString()}
                </div>
              </div>

              {/* Add Carton and Weight fields */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Carton
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={productCarton || ""}
                  onChange={handleNumericInputChange(setProductCarton)}
                  className="w-full p-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter carton amount"
                />
                <InputCounter
                  current={String(productCarton || 0).length}
                  max={String(FIELD_LIMITS.carton).length}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Weight
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={productWeight || ""}
                  onChange={handleNumericInputChange(setProductWeight)}
                  className="w-full p-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter weight"
                />
                <InputCounter
                  current={String(productWeight || 0).length}
                  max={String(FIELD_LIMITS.weight).length}
                />
              </div>
            </div>

            <div className="mt-4">
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAddProductModalOpen(false)}
                  className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAddItemWithQuantity}
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                >
                  Add to Bill
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Item Confirmation Modal */}
      {itemToDelete !== null && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              Confirm Deletion
            </h3>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              Are you sure you want to remove this item from the bill?
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={cancelDeleteItem}
                className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => removeItem(itemToDelete)}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
              >
                Remove Item
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Date picker modals */}
      {showIssueDatePicker && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <DateRangePicker
            initialStartDate={
              formData.issueDate ? new Date(formData.issueDate) : new Date()
            }
            initialEndDate={
              formData.issueDate ? new Date(formData.issueDate) : new Date()
            }
            onChange={handleIssueDateChange}
            onClose={() => setShowIssueDatePicker(false)}
            singleDateMode={true}
            headerText="Select Invoice Date"
          />
        </div>
      )}

      {showDueDatePicker && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <DateRangePicker
            initialStartDate={
              formData.dueDate ? new Date(formData.dueDate) : new Date()
            }
            initialEndDate={
              formData.dueDate ? new Date(formData.dueDate) : new Date()
            }
            onChange={handleDueDateChange}
            onClose={() => setShowDueDatePicker(false)}
            singleDateMode={true}
            headerText="Select Due Date"
            minDate={
              formData.issueDate ? new Date(formData.issueDate) : undefined
            }
          />
        </div>
      )}
    </form>
  );
}

// Add these constants at the top of the file, after the interfaces
const FIELD_LIMITS = {
  // Text field limits
  customerName: 50,
  customerEmail: 150,
  customerPhone: 10,
  companyName: 100,
  description: 200,
  notes: 500,
  billingStreet: 200,
  billingCity: 50,
  billingDistrict: 50,
  billingTown: 50,
  billingZip: 10,
  billingCountry: 50,
  invoiceReference: 50,
  vendorGstNumber: 15,
  vendorPanNumber: 10,

  // Numeric field limits
  quantity: 9999,
  unitPrice: 9999999,
  total: 99999999,
  amountPaid: 99999999,
  gstRate: 100,
  weight: 99999,
  carton: 9999,
};

// Add this component for field counters
const InputCounter = ({ current, max }: { current: number; max: number }) => {
  const isNearLimit = current > max * 0.8;
  const isAtLimit = current >= max;

  return (
    <div
      className={`text-xs text-right mt-1 ${
        isAtLimit
          ? "text-red-500 dark:text-red-400"
          : isNearLimit
          ? "text-amber-500 dark:text-amber-400"
          : "text-gray-400 dark:text-gray-500"
      }`}
    >
      {current}/{max}
    </div>
  );
};
function setFormSubmitted(arg0: boolean) {
  throw new Error("Function not implemented.");
}
