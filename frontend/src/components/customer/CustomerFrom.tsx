"use client";

import { useState, useEffect } from "react";
import {
  Save,
  Upload,
  X,
  Building2,
  Mail,
  Phone,
  Copy,
  Eye,
  EyeOff,
  Plus,
  Trash2,
  Info,
  User,
  MapPin,
  Users,
  Landmark,
  FileText,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { createCustomer, updateCustomer } from "@/store/slices/customerSlice";
import { CustomerStatus, ContactPerson } from "@/types/customer";
import { useRouter } from "next/navigation";
import { toast } from "@/utils/toast";

interface CustomerFormProps {
  initialData?: any;
  isEdit?: boolean;
  onSuccess?: () => void;
  isLoading?: boolean;
}

const ACCOUNT_TYPES = [
  "Supplier",
  "Customer",
  "Dyeing & Printing Mill",
  "Job Work",
  "Broker",
  "Trading Partner",
  "Internal Firm",
];

const CURRENCIES = [
  "INR - INDIAN RUPEE",
  "USD - US DOLLAR",
  "EUR - EURO",
  "GBP - BRITISH POUND",
  "AED - UAE DIRHAM",
];

const PAYMENT_TERMS_LIST = [
  "Due on Receipt",
  "Net 15",
  "Net 30",
  "Net 45",
  "Net 60",
  "Due end of the month",
  "Custom",
];

const ACCOUNTS_PAYABLE_RECEIVABLE_LIST = [
  "Accounts Receivable",
  "Accounts Payable",
  "Trade Debtors",
  "Trade Creditors",
  "Sundry Debtors",
  "Sundry Creditors",
];

const TDS_LIST = [
  "No TDS",
  "TDS 0.1% (194Q - Goods Purchase)",
  "TDS 1% (194C - Contractor Individual/HUF)",
  "TDS 2% (194C - Contractor Company)",
  "TDS 5% (194H - Brokerage/Commission)",
  "TDS 10% (194J - Professional/Technical)",
];

const COUNTRIES = [
  "India",
  "United States",
  "United Kingdom",
  "United Arab Emirates",
  "Australia",
  "Canada",
  "Singapore",
  "Other",
];

export default function CustomerForm({
  initialData,
  isEdit = false,
  onSuccess,
  isLoading = false,
}: CustomerFormProps) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { user } = useAppSelector((state) => state.user);

  const [activeTab, setActiveTab] = useState<
    "other" | "address" | "brokerage" | "contacts" | "bank" | "remarks"
  >("other");

  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [profilePreview, setProfilePreview] = useState<string | null>(null);
  const [profileFile, setProfileFile] = useState<File | null>(null);

  // Bank passwords toggle
  const [showAccountNumber, setShowAccountNumber] = useState(false);
  const [showReAccountNumber, setShowReAccountNumber] = useState(false);

  // Contact Persons state for adding a new contact
  const [newContact, setNewContact] = useState<ContactPerson>({
    name: "",
    designation: "",
    phone: "",
  });

  const [formData, setFormData] = useState({
    // Primary Information
    accountType: initialData?.accountType || "Customer",
    salutation: initialData?.salutation || "Mr.",
    firstName: initialData?.firstName || "",
    lastName: initialData?.lastName || "",
    companyName: initialData?.companyName || "",
    displayName: initialData?.displayName || initialData?.name || "",
    email: initialData?.email || "",
    gstNumber: initialData?.gstNumber || "",
    workPhone: initialData?.workPhone || "",
    mobile: initialData?.mobile || initialData?.phone || "",
    partyLanguage: initialData?.partyLanguage || "ENGLISH",
    image: initialData?.image || "",
    gender: initialData?.gender || "male",
    status: initialData?.status || CustomerStatus.NEW,

    // Tab 1: Other Details
    pan: initialData?.pan || "",
    accountsPayableReceivable: initialData?.accountsPayableReceivable || "",
    currency: initialData?.currency || "INR - INDIAN RUPEE",
    paymentTerms: initialData?.paymentTerms || "Due on Receipt",
    openingBalance: initialData?.openingBalance ?? 0,
    creditLimit: initialData?.creditLimit ?? 0,
    isMsmeRegistered: initialData?.isMsmeRegistered ?? false,
    msmeType: initialData?.msmeType || "",
    msmeRegNumber: initialData?.msmeRegNumber || "",
    allowPortalAccess: initialData?.allowPortalAccess ?? false,
    tds: initialData?.tds || "",

    // Tab 2: Address
    billingAttention: initialData?.billingAttention || "",
    billingCountry: initialData?.billingCountry || "India",
    billingAddress1: initialData?.billingAddress1 || initialData?.address || "",
    billingAddress2: initialData?.billingAddress2 || "",
    billingCity: initialData?.billingCity || initialData?.city || "",
    billingState: initialData?.billingState || initialData?.state || "",
    billingPinCode: initialData?.billingPinCode || initialData?.postalCode || "",
    billingPhone: initialData?.billingPhone || "",

    shippingAttention: initialData?.shippingAttention || "",
    shippingCountry: initialData?.shippingCountry || "India",
    shippingAddress1: initialData?.shippingAddress1 || "",
    shippingAddress2: initialData?.shippingAddress2 || "",
    shippingCity: initialData?.shippingCity || "",
    shippingState: initialData?.shippingState || "",
    shippingPinCode: initialData?.shippingPinCode || "",
    shippingPhone: initialData?.shippingPhone || "",

    // Tab 3: Brokerage
    brokerName: initialData?.brokerName || "",
    brokerWorkPhone: initialData?.brokerWorkPhone || "",
    brokerMobile: initialData?.brokerMobile || "",
    brokeragePercentage: initialData?.brokeragePercentage ?? "",
    brokerEmail: initialData?.brokerEmail || "",

    // Tab 4: Contact Persons
    contactPersons: (initialData?.contactPersons as ContactPerson[]) || [],

    // Tab 5: Bank Details
    bankAccountHolderName: initialData?.bankAccountHolderName || "",
    bankName: initialData?.bankName || "",
    bankAccountNumber: initialData?.bankAccountNumber || "",
    bankReAccountNumber: initialData?.bankAccountNumber || "",
    bankIfsc: initialData?.bankIfsc || "",
    bankUpiId: initialData?.bankUpiId || "",
    bankQrCodeSetup: initialData?.bankQrCodeSetup || "auto_upi",
    bankQrCodeImage: initialData?.bankQrCodeImage || "",

    // Tab 6: Remarks
    remarks: initialData?.remarks || initialData?.notes || "",
  });

  const [fieldErrors, setFieldErrors] = useState<{ [key: string]: string }>({});
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (isEdit && initialData) {
      setFormData({
        accountType: initialData.accountType || "Customer",
        salutation: initialData.salutation || "Mr.",
        firstName: initialData.firstName || "",
        lastName: initialData.lastName || "",
        companyName: initialData.companyName || "",
        displayName: initialData.displayName || initialData.name || "",
        email: initialData.email || "",
        gstNumber: initialData.gstNumber || "",
        workPhone: initialData.workPhone || "",
        mobile: initialData.mobile || initialData.phone || "",
        partyLanguage: initialData.partyLanguage || "ENGLISH",
        image: initialData.image || "",
        gender: initialData.gender || "male",
        status: initialData.status || CustomerStatus.NEW,

        pan: initialData.pan || "",
        accountsPayableReceivable: initialData.accountsPayableReceivable || "",
        currency: initialData.currency || "INR - INDIAN RUPEE",
        paymentTerms: initialData.paymentTerms || "Due on Receipt",
        openingBalance: initialData.openingBalance ?? 0,
        creditLimit: initialData.creditLimit ?? 0,
        isMsmeRegistered: initialData.isMsmeRegistered ?? false,
        msmeType: initialData.msmeType || "",
        msmeRegNumber: initialData.msmeRegNumber || "",
        allowPortalAccess: initialData.allowPortalAccess ?? false,
        tds: initialData.tds || "",

        billingAttention: initialData.billingAttention || "",
        billingCountry: initialData.billingCountry || "India",
        billingAddress1: initialData.billingAddress1 || initialData.address || "",
        billingAddress2: initialData.billingAddress2 || "",
        billingCity: initialData.billingCity || initialData.city || "",
        billingState: initialData.billingState || initialData.state || "",
        billingPinCode: initialData.billingPinCode || initialData.postalCode || "",
        billingPhone: initialData.billingPhone || "",

        shippingAttention: initialData.shippingAttention || "",
        shippingCountry: initialData.shippingCountry || "India",
        shippingAddress1: initialData.shippingAddress1 || "",
        shippingAddress2: initialData.shippingAddress2 || "",
        shippingCity: initialData.shippingCity || "",
        shippingState: initialData.shippingState || "",
        shippingPinCode: initialData.shippingPinCode || "",
        shippingPhone: initialData.shippingPhone || "",

        brokerName: initialData.brokerName || "",
        brokerWorkPhone: initialData.brokerWorkPhone || "",
        brokerMobile: initialData.brokerMobile || "",
        brokeragePercentage: initialData.brokeragePercentage ?? "",
        brokerEmail: initialData.brokerEmail || "",

        contactPersons: (initialData.contactPersons as ContactPerson[]) || [],

        bankAccountHolderName: initialData.bankAccountHolderName || "",
        bankName: initialData.bankName || "",
        bankAccountNumber: initialData.bankAccountNumber || "",
        bankReAccountNumber: initialData.bankAccountNumber || "",
        bankIfsc: initialData.bankIfsc || "",
        bankUpiId: initialData.bankUpiId || "",
        bankQrCodeSetup: initialData.bankQrCodeSetup || "auto_upi",
        bankQrCodeImage: initialData.bankQrCodeImage || "",

        remarks: initialData.remarks || initialData.notes || "",
      });
      if (initialData.image) {
        setProfilePreview(initialData.image);
      }
    }
  }, [isEdit, initialData]);

  const handleFieldBlur = (fieldName: string) => {
    setTouchedFields((prev) => ({ ...prev, [fieldName]: true }));
  };

  const shouldShowError = (fieldName: string): boolean => {
    return (formSubmitted || touchedFields[fieldName]) && !!fieldErrors[fieldName];
  };

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    }

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Enter key press advances to the NEXT input field instead of saving directly
  const handleKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
    if (e.key === "Enter") {
      const target = e.target as HTMLElement;

      // Allow Enter to work normally inside textareas for new lines
      if (target.tagName === "TEXTAREA") {
        return;
      }

      // If user is directly on submit button, allow submission
      if (target.getAttribute("type") === "submit") {
        return;
      }

      e.preventDefault();

      const form = e.currentTarget;
      // Find all visible, focusable input controls
      const focusable = Array.from(
        form.querySelectorAll<HTMLElement>(
          'input:not([type="hidden"]):not([type="radio"]):not([type="file"]):not([disabled]), select:not([disabled]), textarea:not([disabled])'
        )
      ).filter((el) => el.offsetParent !== null);

      const index = focusable.indexOf(target);
      if (index > -1 && index < focusable.length - 1) {
        const next = focusable[index + 1];
        next.focus();
        if ((next as HTMLInputElement).select) {
          (next as HTMLInputElement).select();
        }
      }
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      const validTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
      if (!validTypes.includes(file.type)) {
        toast.error("Please select a valid image file (JPG, PNG, WEBP)");
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        toast.error("Image file is too large. Maximum size is 2MB.");
        return;
      }
      setProfileFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearProfilePreview = () => {
    setProfilePreview(null);
    setProfileFile(null);
    setFormData((prev) => ({ ...prev, image: "" }));
  };

  // Copy billing address to shipping address
  const handleCopyBillingAddress = () => {
    setFormData((prev) => ({
      ...prev,
      shippingAttention: prev.billingAttention,
      shippingCountry: prev.billingCountry,
      shippingAddress1: prev.billingAddress1,
      shippingAddress2: prev.billingAddress2,
      shippingCity: prev.billingCity,
      shippingState: prev.billingState,
      shippingPinCode: prev.billingPinCode,
      shippingPhone: prev.billingPhone,
    }));
    toast.success("Billing address copied to shipping address!");
  };

  // Contact Persons handlers
  const handleAddContact = () => {
    if (!newContact.name.trim()) {
      toast.error("Please enter contact person name");
      return;
    }
    setFormData((prev) => ({
      ...prev,
      contactPersons: [...prev.contactPersons, { ...newContact }],
    }));
    setNewContact({ name: "", designation: "", phone: "" });
    toast.success("Contact person added!");
  };

  const handleRemoveContact = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      contactPersons: prev.contactPersons.filter((_, i) => i !== index),
    }));
  };

  const validateForm = () => {
    setFormSubmitted(true);
    const errors: { [key: string]: string } = {};

    const effectiveName =
      formData.displayName.trim() ||
      formData.companyName.trim() ||
      `${formData.firstName} ${formData.lastName}`.trim();

    if (!effectiveName) {
      errors.displayName = "Display Name or Company Name is required";
    }

    const effectivePhone = formData.mobile.trim();
    if (!effectivePhone) {
      errors.mobile = "Mobile number is required";
    }

    if (formData.email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email.trim())) {
        errors.email = "Enter a valid email address.";
      }
    }

    if (
      formData.bankAccountNumber &&
      formData.bankReAccountNumber &&
      formData.bankAccountNumber !== formData.bankReAccountNumber
    ) {
      errors.bankReAccountNumber = "Bank account numbers do not match.";
    }

    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      setFormError("Please correct the errors in the form.");
      return false;
    }

    setFormError(null);
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setFormError(null);

    try {
      const data = new FormData();

      // Normalize primary fields
      const finalName =
        formData.displayName.trim() ||
        formData.companyName.trim() ||
        `${formData.firstName} ${formData.lastName}`.trim();

      const finalPhone = formData.mobile.trim() || formData.workPhone.trim();
      const finalAddress =
        formData.billingAddress1.trim() ||
        (formData.billingAddress2 ? formData.billingAddress2.trim() : "");
      const finalCity = formData.billingCity.trim();
      const finalState = formData.billingState.trim();
      const finalPostalCode = formData.billingPinCode.trim();

      // Append all fields to FormData
      Object.entries(formData).forEach(([key, value]) => {
        if (
          key === "image" ||
          key === "contactPersons" ||
          key === "bankReAccountNumber"
        )
          return;
        if (key === "brokeragePercentage" && (value === "" || value === null || value === undefined)) {
          return;
        }
        if (value !== undefined && value !== null) {
          data.append(key, value.toString());
        }
      });

      // Append synthesized standard customer fields
      data.append("name", finalName);
      data.append("phone", finalPhone);
      data.append("address", finalAddress);
      data.append("city", finalCity);
      data.append("state", finalState);
      data.append("postalCode", finalPostalCode);
      data.append("notes", formData.remarks || "");

      // Append contact persons as JSON string
      data.append("contactPersons", JSON.stringify(formData.contactPersons));

      // Append profile picture
      if (profileFile) {
        data.append("image", profileFile);
      } else if (formData.image && typeof formData.image === "string") {
        data.append("imageUrl", formData.image);
      }

      if (user?.organization?.id) {
        data.append("organizationId", user.organization.id);
      }

      if (isEdit && initialData?.id) {
        await dispatch(
          updateCustomer({ id: initialData.id, customerData: data })
        ).unwrap();
        toast.success("Customer updated successfully!");
        router.push("/customers");
      } else {
        await dispatch(createCustomer(data)).unwrap();
        toast.success("Customer created successfully!");
        if (onSuccess) onSuccess();
        router.push("/customers");
      }
    } catch (error: any) {
      console.error("Error saving customer:", error);
      const msg =
        typeof error === "string"
          ? error
          : error?.message || "An error occurred while saving customer data";
      setFormError(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      onKeyDown={handleKeyDown}
      className="space-y-6"
      encType="multipart/form-data"
      autoComplete="off"
      noValidate
    >
      {formError && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-red-500 dark:text-red-400 text-sm">
          {formError}
        </div>
      )}

      {/* Primary Information Card */}
      <div className="glass-card rounded-xl p-6 border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm">
        <div className="flex items-center gap-2 mb-6 pb-3 border-b border-gray-200 dark:border-gray-800">
          <div className="p-2 bg-blue-500/10 rounded-lg text-blue-600 dark:text-blue-400">
            <Building2 size={20} />
          </div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Primary Information
          </h2>
        </div>

        {/* Top Section: Photo on Left + Account Type right beside it on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center mb-6 pb-6 border-b border-gray-100 dark:border-gray-800">
          {/* Customer Photo / Logo */}
          <div className="lg:col-span-4 flex items-center gap-4">
            <div className="relative w-20 h-20 rounded-full bg-gray-100 dark:bg-gray-800 border-2 border-dashed border-gray-300 dark:border-gray-700 overflow-hidden flex items-center justify-center shrink-0">
              {profilePreview ? (
                <div className="relative h-full w-full">
                  <Image
                    src={profilePreview}
                    alt="Profile"
                    fill
                    className="object-cover"
                  />
                  <button
                    type="button"
                    onClick={clearProfilePreview}
                    className="absolute top-1 right-1 bg-red-600 hover:bg-red-700 text-white rounded-full p-1 shadow-md transition-transform hover:scale-110"
                    aria-label="Remove photo"
                  >
                    <X size={12} />
                  </button>
                </div>
              ) : (
                <User size={32} className="text-gray-400 dark:text-gray-600" />
              )}
            </div>
            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-400 mb-1.5">
                Customer Photo / Logo
              </span>
              <label className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-medium cursor-pointer transition-colors shadow-sm">
                <Upload size={14} />
                Upload Photo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageUpload}
                />
              </label>
              <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1">
                JPG, PNG or WEBP up to 2MB
              </p>
            </div>
          </div>

          {/* Account Type - Positioned right beside the image */}
          <div className="lg:col-span-8 lg:pl-6 lg:border-l lg:border-gray-200 lg:dark:border-gray-800">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Account Type <span className="text-red-500">*</span>
            </label>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
              {ACCOUNT_TYPES.map((type) => (
                <label
                  key={type}
                  className="inline-flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer select-none"
                >
                  <input
                    type="radio"
                    name="accountType"
                    value={type}
                    checked={formData.accountType === type}
                    onChange={handleInputChange}
                    className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 dark:bg-gray-700 dark:border-gray-600"
                  />
                  <span>{type}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Primary Contact: Salutation + First Name + Last Name */}
        <div className="mb-5">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Primary Contact
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-3">
              <select
                name="salutation"
                value={formData.salutation}
                onChange={handleInputChange}
                className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Mr.">Mr.</option>
                <option value="Mrs.">Mrs.</option>
                <option value="Ms.">Ms.</option>
                <option value="Miss">Miss</option>
                <option value="Dr.">Dr.</option>
                <option value="Prof.">Prof.</option>
              </select>
            </div>
            <div className="sm:col-span-4">
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleInputChange}
                placeholder="First Name"
                className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="sm:col-span-5">
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleInputChange}
                placeholder="Last Name"
                className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Company Name */}
        <div className="mb-5">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Company Name
          </label>
          <input
            type="text"
            name="companyName"
            value={formData.companyName}
            onChange={handleInputChange}
            placeholder="e.g. Vardhman Thread Mills"
            className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Display Name */}
        <div className="mb-5">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Display Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="displayName"
            value={formData.displayName}
            onChange={handleInputChange}
            onBlur={() => handleFieldBlur("displayName")}
            placeholder="Select or type to add"
            className={`w-full px-4 py-2 bg-white dark:bg-gray-800 border ${
              shouldShowError("displayName")
                ? "border-red-500"
                : "border-gray-200 dark:border-gray-700"
            } rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
          />
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            If left blank, Company Name will be used.
          </p>
          {shouldShowError("displayName") && (
            <p className="text-xs text-red-500 mt-1">{fieldErrors.displayName}</p>
          )}
        </div>

        {/* Email Address */}
        <div className="mb-5">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Email Address
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
              <Mail size={16} />
            </span>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              onBlur={() => handleFieldBlur("email")}
              placeholder="vendor@example.com"
              className={`w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border ${
                shouldShowError("email")
                  ? "border-red-500"
                  : "border-gray-200 dark:border-gray-700"
              } rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
            />
          </div>
          {shouldShowError("email") && (
            <p className="text-xs text-red-500 mt-1">{fieldErrors.email}</p>
          )}
        </div>

        {/* GST */}
        <div className="mb-5">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            GST
          </label>
          <input
            type="text"
            name="gstNumber"
            value={formData.gstNumber}
            onChange={handleInputChange}
            placeholder="E.G. 24AABCU9603R1ZM"
            className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white uppercase focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
          />
        </div>

        {/* Phone: Mobile (First, Required) + Work Phone (Second, Optional) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Mobile <span className="text-red-500">*</span>
            </label>
            <div className="flex">
              <span className="inline-flex items-center px-4 py-2 text-sm bg-gray-100 dark:bg-gray-800 border border-r-0 border-gray-200 dark:border-gray-700 rounded-l-lg text-gray-500 select-none">
                +91
              </span>
              <div className="relative flex-1">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Phone size={15} />
                </span>
                <input
                  type="text"
                  name="mobile"
                  value={formData.mobile}
                  onChange={handleInputChange}
                  onBlur={() => handleFieldBlur("mobile")}
                  placeholder="Mobile"
                  className={`w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border ${
                    shouldShowError("mobile")
                      ? "border-red-500"
                      : "border-gray-200 dark:border-gray-700"
                  } rounded-r-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                />
              </div>
            </div>
            {shouldShowError("mobile") && (
              <p className="text-xs text-red-500 mt-1">{fieldErrors.mobile}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Work Phone
            </label>
            <div className="flex">
              <span className="inline-flex items-center px-4 py-2 text-sm bg-gray-100 dark:bg-gray-800 border border-r-0 border-gray-200 dark:border-gray-700 rounded-l-lg text-gray-500 select-none">
                +91
              </span>
              <div className="relative flex-1">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Phone size={15} />
                </span>
                <input
                  type="text"
                  name="workPhone"
                  value={formData.workPhone}
                  onChange={handleInputChange}
                  placeholder="Work Phone"
                  className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-r-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Party Language */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Party Language
          </label>
          <select
            name="partyLanguage"
            value={formData.partyLanguage}
            onChange={handleInputChange}
            className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="ENGLISH">ENGLISH</option>
            <option value="HINDI">HINDI</option>
            <option value="GUJARATI">GUJARATI</option>
          </select>
        </div>
      </div>

      {/* Tabs Card */}
      <div className="glass-card rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden">
        {/* Tab Headers */}
        <div className="flex border-b border-gray-200 dark:border-gray-800 overflow-x-auto scrollbar-none bg-gray-50/60 dark:bg-gray-800/40 px-3">
          {[
            { id: "other", label: "Other Details", icon: FileText },
            { id: "address", label: "Address", icon: MapPin },
            { id: "brokerage", label: "Brokerage", icon: User },
            { id: "contacts", label: "Contact Persons", icon: Users },
            { id: "bank", label: "Bank Details", icon: Landmark },
            { id: "remarks", label: "Remarks", icon: Info },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors border-b-2 -mb-[2px] ${
                  isActive
                    ? "border-blue-500 text-blue-600 dark:text-blue-400 font-semibold"
                    : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                }`}
              >
                <Icon size={16} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Contents */}
        <div className="p-6">
          {/* TAB 1: OTHER DETAILS */}
          {activeTab === "other" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Left Column */}
                <div className="space-y-5">
                  {/* PAN */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      PAN
                    </label>
                    <input
                      type="text"
                      name="pan"
                      value={formData.pan}
                      onChange={handleInputChange}
                      placeholder="E.G. AAACV1234F"
                      className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white uppercase font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* Currency */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Currency
                    </label>
                    <select
                      name="currency"
                      value={formData.currency}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {CURRENCIES.map((curr) => (
                        <option key={curr} value={curr}>
                          {curr}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Opening Balance */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Opening Balance
                    </label>
                    <div className="flex">
                      <span className="inline-flex items-center px-4 py-2 text-sm font-medium bg-gray-100 dark:bg-gray-800 border border-r-0 border-gray-200 dark:border-gray-700 rounded-l-lg text-gray-600 dark:text-gray-300 select-none">
                        INR
                      </span>
                      <input
                        type="number"
                        step="any"
                        name="openingBalance"
                        value={formData.openingBalance}
                        onChange={handleInputChange}
                        placeholder="0"
                        className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-r-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  {/* Credit Limit */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Credit Limit
                    </label>
                    <div className="flex">
                      <span className="inline-flex items-center px-4 py-2 text-sm font-medium bg-gray-100 dark:bg-gray-800 border border-r-0 border-gray-200 dark:border-gray-700 rounded-l-lg text-gray-600 dark:text-gray-300 select-none">
                        INR
                      </span>
                      <input
                        type="number"
                        step="any"
                        name="creditLimit"
                        value={formData.creditLimit}
                        onChange={handleInputChange}
                        placeholder="0"
                        className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-r-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  {/* TDS */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      TDS
                    </label>
                    <select
                      name="tds"
                      value={formData.tds}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">SELECT TAX</option>
                      {TDS_LIST.map((tax) => (
                        <option key={tax} value={tax}>
                          {tax}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Right Column */}
                <div className="space-y-5">
                  {/* Accounts Payable / Receivable */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Accounts Payable / Receivable
                    </label>
                    <select
                      name="accountsPayableReceivable"
                      value={formData.accountsPayableReceivable}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">SELECT AN ACCOUNT</option>
                      {ACCOUNTS_PAYABLE_RECEIVABLE_LIST.map((acc) => (
                        <option key={acc} value={acc}>
                          {acc}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Payment Terms */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Payment Terms
                    </label>
                    <select
                      name="paymentTerms"
                      value={formData.paymentTerms}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {PAYMENT_TERMS_LIST.map((term) => (
                        <option key={term} value={term}>
                          {term}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* The Two Selection Checkboxes Together (Upper & Niche) */}
                  <div className="pt-2 space-y-4">
                    {/* Checkbox 1 (Upper): MSME Registered */}
                    <div>
                      <label className="flex items-center gap-2.5 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          name="isMsmeRegistered"
                          checked={formData.isMsmeRegistered}
                          onChange={handleInputChange}
                          className="w-4 h-4 text-blue-600 rounded bg-gray-100 border-gray-300 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600"
                        />
                        <span className="text-sm font-medium text-gray-800 dark:text-gray-200">
                          This party is MSME registered
                        </span>
                      </label>

                      {formData.isMsmeRegistered && (
                        <div className="pl-4 border-l-2 border-blue-500 space-y-3.5 mt-3 ml-1 animate-fadeIn">
                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                            <label className="sm:col-span-5 text-sm font-medium text-gray-700 dark:text-gray-300">
                              MSME/Udyam Type
                            </label>
                            <div className="sm:col-span-7">
                              <select
                                name="msmeType"
                                value={formData.msmeType}
                                onChange={handleInputChange}
                                className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                              >
                                <option value="">SELECT THE REGISTRATION TYPE</option>
                                <option value="Micro">Micro</option>
                                <option value="Small">Small</option>
                                <option value="Medium">Medium</option>
                              </select>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                            <label className="sm:col-span-5 text-sm font-medium text-gray-700 dark:text-gray-300">
                              MSME Reg Number
                            </label>
                            <div className="sm:col-span-7">
                              <input
                                type="text"
                                name="msmeRegNumber"
                                value={formData.msmeRegNumber}
                                onChange={handleInputChange}
                                placeholder="Enter the Registration Number"
                                className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Checkbox 2 (Niche / Below): Allow portal access */}
                    <div className="pt-1">
                      <label className="flex items-center gap-2.5 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          name="allowPortalAccess"
                          checked={formData.allowPortalAccess}
                          onChange={handleInputChange}
                          className="w-4 h-4 text-blue-600 rounded bg-gray-100 border-gray-300 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600"
                        />
                        <span className="text-sm font-medium text-gray-800 dark:text-gray-200">
                          Allow portal access for this party
                        </span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ADDRESS */}
          {activeTab === "address" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Billing Address Column */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 pb-2 border-b border-gray-200 dark:border-gray-800">
                  Billing Address
                </h3>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Attention
                  </label>
                  <input
                    type="text"
                    name="billingAttention"
                    value={formData.billingAttention}
                    onChange={handleInputChange}
                    placeholder="Attention"
                    className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Country/Region
                  </label>
                  <select
                    name="billingCountry"
                    value={formData.billingCountry}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">SELECT COUNTRY</option>
                    {COUNTRIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Address
                  </label>
                  <input
                    type="text"
                    name="billingAddress1"
                    value={formData.billingAddress1}
                    onChange={handleInputChange}
                    placeholder="Street 1"
                    className="w-full px-4 py-2 mb-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="text"
                    name="billingAddress2"
                    value={formData.billingAddress2}
                    onChange={handleInputChange}
                    placeholder="Street 2"
                    className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      City
                    </label>
                    <input
                      type="text"
                      name="billingCity"
                      value={formData.billingCity}
                      onChange={handleInputChange}
                      placeholder="City"
                      className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      State
                    </label>
                    <input
                      type="text"
                      name="billingState"
                      value={formData.billingState}
                      onChange={handleInputChange}
                      placeholder="State"
                      className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Pin Code
                    </label>
                    <input
                      type="text"
                      name="billingPinCode"
                      value={formData.billingPinCode}
                      onChange={handleInputChange}
                      placeholder="Pin Code"
                      className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Phone
                    </label>
                    <input
                      type="text"
                      name="billingPhone"
                      value={formData.billingPhone}
                      onChange={handleInputChange}
                      placeholder="Phone"
                      className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Shipping Address Column */}
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-gray-200 dark:border-gray-800">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                    Shipping Address
                  </h3>
                  <button
                    type="button"
                    onClick={handleCopyBillingAddress}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 hover:underline"
                  >
                    <Copy size={13} />
                    Copy billing address
                  </button>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Attention
                  </label>
                  <input
                    type="text"
                    name="shippingAttention"
                    value={formData.shippingAttention}
                    onChange={handleInputChange}
                    placeholder="Attention"
                    className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Country/Region
                  </label>
                  <select
                    name="shippingCountry"
                    value={formData.shippingCountry}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">SELECT COUNTRY</option>
                    {COUNTRIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Address
                  </label>
                  <input
                    type="text"
                    name="shippingAddress1"
                    value={formData.shippingAddress1}
                    onChange={handleInputChange}
                    placeholder="Street 1"
                    className="w-full px-4 py-2 mb-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="text"
                    name="shippingAddress2"
                    value={formData.shippingAddress2}
                    onChange={handleInputChange}
                    placeholder="Street 2"
                    className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      City
                    </label>
                    <input
                      type="text"
                      name="shippingCity"
                      value={formData.shippingCity}
                      onChange={handleInputChange}
                      placeholder="City"
                      className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      State
                    </label>
                    <input
                      type="text"
                      name="shippingState"
                      value={formData.shippingState}
                      onChange={handleInputChange}
                      placeholder="State"
                      className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Pin Code
                    </label>
                    <input
                      type="text"
                      name="shippingPinCode"
                      value={formData.shippingPinCode}
                      onChange={handleInputChange}
                      placeholder="Pin Code"
                      className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Phone
                    </label>
                    <input
                      type="text"
                      name="shippingPhone"
                      value={formData.shippingPhone}
                      onChange={handleInputChange}
                      placeholder="Phone"
                      className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: BROKERAGE */}
          {activeTab === "brokerage" && (
            <div className="space-y-6">
              <div className="flex items-start gap-3 p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl text-sm text-blue-700 dark:text-blue-300">
                <Info size={18} className="shrink-0 mt-0.5" />
                <p>
                  Provide details of the broker or agent mediating this relationship. This information applies to Supplier (Purchases), Customer (Sales), or Both.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Broker Name
                  </label>
                  <input
                    type="text"
                    name="brokerName"
                    value={formData.brokerName}
                    onChange={handleInputChange}
                    placeholder="Enter broker name"
                    className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Work Phone
                  </label>
                  <div className="flex">
                    <span className="inline-flex items-center px-4 py-2 text-sm bg-gray-100 dark:bg-gray-800 border border-r-0 border-gray-200 dark:border-gray-700 rounded-l-lg text-gray-500 select-none">
                      +91
                    </span>
                    <input
                      type="text"
                      name="brokerWorkPhone"
                      value={formData.brokerWorkPhone}
                      onChange={handleInputChange}
                      placeholder="Enter phone number"
                      className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-r-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Mobile
                  </label>
                  <div className="flex">
                    <span className="inline-flex items-center px-4 py-2 text-sm bg-gray-100 dark:bg-gray-800 border border-r-0 border-gray-200 dark:border-gray-700 rounded-l-lg text-gray-500 select-none">
                      +91
                    </span>
                    <input
                      type="text"
                      name="brokerMobile"
                      value={formData.brokerMobile}
                      onChange={handleInputChange}
                      placeholder="Enter mobile number"
                      className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-r-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Percentage Brokerage (%)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    name="brokeragePercentage"
                    value={formData.brokeragePercentage}
                    onChange={handleInputChange}
                    placeholder="e.g. 2.5"
                    className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Broker Email
                  </label>
                  <input
                    type="email"
                    name="brokerEmail"
                    value={formData.brokerEmail}
                    onChange={handleInputChange}
                    placeholder="broker@example.com"
                    className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: CONTACT PERSONS */}
          {activeTab === "contacts" && (
            <div className="space-y-6">
              {/* Form to add a new contact */}
              <div className="p-5 border border-gray-200 dark:border-gray-800 rounded-xl bg-gray-50/50 dark:bg-gray-800/40">
                <span className="block text-sm font-bold text-gray-800 dark:text-gray-200 mb-3">
                  ADD NEW CONTACT PERSON
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                  <div className="sm:col-span-4">
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                      Name
                    </label>
                    <input
                      type="text"
                      value={newContact.name}
                      onChange={(e) =>
                        setNewContact((prev) => ({ ...prev, name: e.target.value }))
                      }
                      placeholder="Name"
                      className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                      Designation
                    </label>
                    <input
                      type="text"
                      value={newContact.designation}
                      onChange={(e) =>
                        setNewContact((prev) => ({
                          ...prev,
                          designation: e.target.value,
                        }))
                      }
                      placeholder="Designation"
                      className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                      Phone
                    </label>
                    <input
                      type="text"
                      value={newContact.phone}
                      onChange={(e) =>
                        setNewContact((prev) => ({
                          ...prev,
                          phone: e.target.value,
                        }))
                      }
                      placeholder="Phone"
                      className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <button
                      type="button"
                      onClick={handleAddContact}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors shadow-sm"
                    >
                      <Plus size={16} />
                      Add Contact
                    </button>
                  </div>
                </div>
              </div>

              {/* List of contact persons */}
              {formData.contactPersons && formData.contactPersons.length > 0 ? (
                <div className="border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-gray-100 dark:bg-gray-800/80 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                      <tr>
                        <th className="px-4 py-3">Name</th>
                        <th className="px-4 py-3">Designation</th>
                        <th className="px-4 py-3">Phone</th>
                        <th className="px-4 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                      {formData.contactPersons.map((contact, idx) => (
                        <tr
                          key={idx}
                          className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30"
                        >
                          <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                            {contact.name}
                          </td>
                          <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                            {contact.designation || "—"}
                          </td>
                          <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                            {contact.phone || "—"}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => handleRemoveContact(idx)}
                              className="p-1.5 text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                              title="Delete Contact"
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-xs text-gray-400 dark:text-gray-500 italic py-2">
                  No contact persons added yet. Use the form above to add key contacts.
                </p>
              )}
            </div>
          )}

          {/* TAB 5: BANK DETAILS */}
          {activeTab === "bank" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Account Holder Name
                  </label>
                  <input
                    type="text"
                    name="bankAccountHolderName"
                    value={formData.bankAccountHolderName}
                    onChange={handleInputChange}
                    placeholder="e.g. Vardhman Thread Mills"
                    className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Bank Name
                  </label>
                  <input
                    type="text"
                    name="bankName"
                    value={formData.bankName}
                    onChange={handleInputChange}
                    placeholder="e.g. HDFC Bank"
                    className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Account Number <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showAccountNumber ? "text" : "password"}
                      name="bankAccountNumber"
                      value={formData.bankAccountNumber}
                      onChange={handleInputChange}
                      placeholder="Bank Account Number"
                      className="w-full pl-4 pr-10 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowAccountNumber(!showAccountNumber)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                    >
                      {showAccountNumber ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Re-enter Account Number <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showReAccountNumber ? "text" : "password"}
                      name="bankReAccountNumber"
                      value={formData.bankReAccountNumber}
                      onChange={handleInputChange}
                      placeholder="Re-enter Account Number"
                      className={`w-full pl-4 pr-10 py-2 bg-white dark:bg-gray-800 border ${
                        fieldErrors.bankReAccountNumber
                          ? "border-red-500"
                          : "border-gray-200 dark:border-gray-700"
                      } rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowReAccountNumber(!showReAccountNumber)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                    >
                      {showReAccountNumber ? (
                        <EyeOff size={16} />
                      ) : (
                        <Eye size={16} />
                      )}
                    </button>
                  </div>
                  {fieldErrors.bankReAccountNumber && (
                    <p className="text-xs text-red-500 mt-1">
                      {fieldErrors.bankReAccountNumber}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    IFSC <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="bankIfsc"
                    value={formData.bankIfsc}
                    onChange={handleInputChange}
                    placeholder="E.G. HDFC0000102"
                    className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white uppercase font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    UPI ID
                  </label>
                  <input
                    type="text"
                    name="bankUpiId"
                    value={formData.bankUpiId}
                    onChange={handleInputChange}
                    placeholder="e.g. 1234567890@ybl"
                    className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* QR Code Setup */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  QR Code Setup
                </label>
                <div className="flex items-center gap-6">
                  <label className="inline-flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
                    <input
                      type="radio"
                      name="bankQrCodeSetup"
                      value="auto_upi"
                      checked={formData.bankQrCodeSetup === "auto_upi"}
                      onChange={handleInputChange}
                      className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600"
                    />
                    <span>Auto Generate from UPI</span>
                  </label>
                  <label className="inline-flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
                    <input
                      type="radio"
                      name="bankQrCodeSetup"
                      value="custom_qr"
                      checked={formData.bankQrCodeSetup === "custom_qr"}
                      onChange={handleInputChange}
                      className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600"
                    />
                    <span>Upload Custom QR</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: REMARKS */}
          {activeTab === "remarks" && (
            <div className="space-y-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Internal Remarks & Customer Notes
              </label>
              <textarea
                name="remarks"
                value={formData.remarks}
                onChange={handleInputChange}
                rows={5}
                maxLength={1000}
                placeholder="Enter any specific notes regarding lead time, yarn quality standards, or payment agreements..."
                className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <div className="text-right text-xs text-gray-400">
                {formData.remarks.length}/1000
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Action Footer */}
      <div className="flex items-center justify-between pt-2">
        <Link
          href="/customers"
          className="px-6 py-2.5 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors shadow-sm"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={isSubmitting || isLoading}
          className={`px-7 py-2.5 rounded-lg flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-all shadow-md shadow-blue-500/20 ${
            isSubmitting || isLoading ? "opacity-70 cursor-not-allowed" : ""
          }`}
        >
          {isSubmitting || isLoading ? (
            <>
              <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
              <span>{isEdit ? "Updating..." : "Saving..."}</span>
            </>
          ) : (
            <>
              <Save size={16} />
              <span>{isEdit ? "Update Customer" : "Save Customer"}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
