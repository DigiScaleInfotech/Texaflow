"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ChevronDown,
  CheckCircle,
  XCircle,
  Clock,
  Mail,
  Phone,
  MapPin,
  FileText,
  Edit,
  Trash2,
  Building,
  Package,
  CreditCard,
  Landmark,
  Users,
  MessageSquare,
  ShieldCheck,
  Globe,
  Percent,
  UserCheck,
  Briefcase,
  Copy,
  Check,
  ExternalLink,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { getCustomerById, deleteCustomer } from "@/store/slices/customerSlice";
import { setFilters } from "@/store/slices/orderSlice"; // Add this import
import { toast } from "@/utils/toast";
import type { Customer } from "@/types";

// Component for customer status badge
const CustomerStatusBadge = ({ status }: { status: string }) => {
  const getStatusDetails = (status: string) => {
    switch (status) {
      case "active":
        return {
          bgColor: "bg-green-100 dark:bg-green-500/10",
          textColor: "text-green-600 dark:text-green-400",
          icon: <CheckCircle size={14} />,
        };
      case "inactive":
        return {
          bgColor: "bg-red-100 dark:bg-red-500/10",
          textColor: "text-red-600 dark:text-red-400",
          icon: <XCircle size={14} />,
        };
      case "new":
        return {
          bgColor: "bg-blue-100 dark:bg-blue-500/10",
          textColor: "text-blue-600 dark:text-blue-400",
          icon: <Clock size={14} />,
        };
      default:
        return {
          bgColor: "bg-gray-100 dark:bg-gray-700/50",
          textColor: "text-gray-600 dark:text-gray-400",
          icon: null,
        };
    }
  };

  const { bgColor, textColor, icon } = getStatusDetails(status);

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${bgColor} ${textColor}`}
    >
      {icon}
      <span className="capitalize">{status}</span>
    </span>
  );
};

// Add a helper function to format address objects
const formatAddress = (address: any): string => {
  if (!address) return "No address provided";

  if (typeof address === "string") return address;

  const parts = [
    address.street,
    address.addressLine1,
    address.addressLine2,
    address.city,
    address.state,
    address.postalCode || address.zip,
    address.country,
  ].filter(Boolean); // Remove empty values

  return parts.join(", ");
};

export default function CustomerDetailsPage({
  params,
}: {
  params: { id: string };
}) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { loading } = useAppSelector((state) => state.customer);
  const [customer, setCustomer] = useState<any | null>(null);
  const [activeActionMenu, setActiveActionMenu] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState(false);
  const [activeDetailTab, setActiveDetailTab] = useState<
    "address" | "financial" | "brokerage" | "bank" | "contacts" | "remarks"
  >("address");

  // Add state for email modal
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [emailSubject, setEmailSubject] = useState("");
  const [emailMessage, setEmailMessage] = useState("");
  const [sendingEmail, setSendingEmail] = useState(false);

  // Function to get profile image based on gender
  const getProfileImage = (gender: string) => {
    if (gender === "female") {
      const randomIndex = Math.floor(Math.random() * 2) + 1;
      return `/woman${randomIndex}.jpg`;
    } else {
      const randomIndex = Math.floor(Math.random() * 3) + 1;
      return `/boy${randomIndex}.jpg`;
    }
  };

  // Add click outside handler to close the menu
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (activeActionMenu && !target.closest(".action-menu-container")) {
        setActiveActionMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [activeActionMenu]);

  useEffect(() => {
    // Fetch customer data using Redux
    const fetchCustomerData = async () => {
      try {
        const data = await dispatch(getCustomerById(params.id)).unwrap();
        setCustomer(data);
      } catch (error) {
        console.error("Error fetching customer:", error);
        toast.error("Failed to load customer details");
      }
    };

    fetchCustomerData();
  }, [params.id, dispatch]);

  const handleDeleteCustomer = async () => {
    try {
      await dispatch(deleteCustomer(params.id)).unwrap();
      toast.success("Customer deleted successfully");
      router.push("/customers");
    } catch (error) {
      console.error("Error deleting customer:", error);
      toast.error("Failed to delete customer");
    } finally {
      setDeleteConfirmation(false);
    }
  };

  // Add the renderActionMenu function
  const renderActionMenu = () => (
    <div className="relative group action-menu-container">
      <button
        onClick={() => setActiveActionMenu(!activeActionMenu)}
        className="flex items-center gap-2 px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
      >
        <ChevronDown size={16} />
        Actions
      </button>
      {activeActionMenu && (
        <div className="absolute right-0 z-10 mt-2 w-48 origin-top-right rounded-md bg-white dark:bg-gray-800 shadow-lg border border-gray-200 dark:border-gray-700">
          <div className="py-1" role="menu" aria-orientation="vertical">
            <button
              className="flex w-full items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
              role="menuitem"
            >
              <FileText size={14} className="mr-3" />
              Create Order
            </button>
            <button
              className="flex w-full items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
              role="menuitem"
              onClick={() => router.push(`/customers/edit/${customer.id}`)}
            >
              <Edit size={14} className="mr-3" />
              Edit Customer
            </button>
            <button
              className="flex w-full items-center px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700"
              role="menuitem"
              onClick={() => setDeleteConfirmation(true)}
            >
              <Trash2 size={14} className="mr-3" />
              Delete Customer
            </button>
          </div>
        </div>
      )}
    </div>
  );

  // Add the renderDeleteConfirmationModal function
  const renderDeleteConfirmationModal = () =>
    deleteConfirmation && (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
            Confirm Deletion
          </h3>
          <p className="text-gray-600 dark:text-gray-300 mb-6">
            Are you sure you want to delete {customer.name}? This action cannot
            be undone.
          </p>
          <div className="flex justify-end gap-3">
            <button
              onClick={() => setDeleteConfirmation(false)}
              className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300"
            >
              Cancel
            </button>
            <button
              onClick={handleDeleteCustomer}
              className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
            >
              Delete Customer
            </button>
          </div>
        </div>
      </div>
    );

  // Function to handle viewing customer orders and set filter
  const handleViewCustomerOrders = () => {
    // Dispatch to set the customer filter in the order slice
    dispatch(setFilters({ customerId: params.id }));
    // Navigate to orders page
    router.push(`/orders?customerId=${params.id}`);
  };

  // Add function to handle sending email
  const handleSendEmail = async () => {
    if (!emailSubject || !emailMessage) {
      toast.error("Please provide both subject and message");
      return;
    }

    setSendingEmail(true);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/vendor-messages/send-customer-email`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify({
            customerId: params.id,
            subject: emailSubject,
            message: emailMessage,
          }),
        }
      );

      const data = await response.json();

      if (response.ok && data.success) {
        toast.success("Email sent successfully");
        setEmailModalOpen(false);
        setEmailSubject("");
        setEmailMessage("");
      } else {
        throw new Error(data.message || "Failed to send email");
      }
    } catch (error) {
      console.error("Error sending email:", error);
      toast.error("Failed to send email");
    } finally {
      setSendingEmail(false);
    }
  };

  if (loading && !customer) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-blue-500"></div>
      </div>
    );
  }

  if (!customer) return null;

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
            href="/customers"
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 transition-colors"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                {customer.displayName || customer.companyName || customer.name}
              </h1>
              {customer.accountType && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                  {customer.accountType}
                </span>
              )}
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              Customer ID:{" "}
              <span className="font-semibold text-blue-600 dark:text-blue-400 font-mono">
                {customer.cus_id || customer.id.substring(0, 8)}
              </span>{" "}
              • Joined: {new Date(customer.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => router.push(`/customers/edit/${customer.id}`)}
            className="flex items-center gap-2 px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <Edit size={16} />
            Edit
          </button>
          <button
            onClick={() => setDeleteConfirmation(true)}
            className="flex items-center gap-2 px-4 py-2 border border-red-200 dark:border-red-800/60 rounded-lg text-sm font-medium text-red-600 dark:text-red-400 bg-white dark:bg-gray-800 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
          >
            <Trash2 size={16} />
            Delete
          </button>
          <button
            onClick={handleViewCustomerOrders}
            className="flex items-center gap-2 px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg text-sm font-medium transition-colors"
          >
            <Package size={16} />
            View Orders
          </button>
          <button
            className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-colors"
            onClick={() => router.push(`/orders/add?customerId=${customer.id}`)}
          >
            <FileText size={16} />
            Create Order
          </button>
        </div>
      </div>

      {/* Customer Info Overview Card */}
      <div className="glass-card rounded-xl p-6 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Side - Basic Info */}
          <div className="lg:col-span-1">
            <div className="flex flex-col items-center sm:items-start gap-4">
              <div className="w-24 h-24 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="relative h-full w-full">
                  <Image
                    src={
                      customer.image
                        ? customer.image
                        : getProfileImage(customer.gender)
                    }
                    alt={customer.displayName || customer.name}
                    fill
                    className="object-cover"
                  />
                </div>
              </div>

              <div className="space-y-4 w-full">
                <div className="flex justify-between items-center">
                  <div>
                    <CustomerStatusBadge status={customer.status || "active"} />
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Customer ID
                    </p>
                    <p className="text-sm font-bold text-blue-600 dark:text-blue-400 font-mono">
                      {customer.cus_id || customer.id.substring(0, 8)}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t dark:border-gray-700 grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Total Orders
                    </p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {customer.totalOrders || 0}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Total Spent
                    </p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      ₹{customer.totalSpent?.toLocaleString() || 0}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Middle - Contact Info */}
          <div className="lg:col-span-1">
            <div className="space-y-4">
              <div>
                <div className="text-sm font-medium text-gray-500 mb-2">
                  Contact Information
                </div>
                <div className="space-y-3">
                  {customer.email ? (
                    <div className="flex items-center gap-3">
                      <Mail size={16} className="text-gray-500 shrink-0" />
                      <p className="text-sm text-gray-900 dark:text-white truncate">
                        {customer.email}
                      </p>
                    </div>
                  ) : null}
                  {(customer.mobile || customer.phone) && (
                    <div className="flex items-center gap-3">
                      <Phone size={16} className="text-gray-500 shrink-0" />
                      <p className="text-sm text-gray-900 dark:text-white">
                        {customer.mobile || customer.phone}{" "}
                        <span className="text-xs text-gray-400">(Mobile)</span>
                      </p>
                    </div>
                  )}
                  {customer.workPhone && (
                    <div className="flex items-center gap-3">
                      <Phone size={16} className="text-gray-500 shrink-0" />
                      <p className="text-sm text-gray-900 dark:text-white">
                        {customer.workPhone}{" "}
                        <span className="text-xs text-gray-400">(Work Phone)</span>
                      </p>
                    </div>
                  )}
                  {customer.alternatePhone && (
                    <div className="flex items-center gap-3">
                      <Phone size={16} className="text-gray-500 shrink-0" />
                      <p className="text-sm text-gray-900 dark:text-white">
                        {customer.alternatePhone}{" "}
                        <span className="text-xs text-gray-400">(Alternate)</span>
                      </p>
                    </div>
                  )}
                  {(customer.billingAddress1 || customer.address) && (
                    <div className="flex items-start gap-3">
                      <MapPin
                        size={16}
                        className="text-gray-500 shrink-0 mt-0.5"
                      />
                      <p className="text-sm text-gray-800 dark:text-gray-200">
                        {[
                          customer.billingAttention,
                          customer.billingAddress1 || customer.address,
                          customer.billingAddress2,
                          customer.billingCity,
                          customer.billingState,
                          customer.billingPinCode,
                          customer.billingCountry,
                        ]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t dark:border-gray-700">
                <div className="text-sm font-medium text-gray-500 mb-2">
                  Personal Information
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {(customer.firstName || customer.lastName) && (
                    <div className="col-span-2">
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Primary Contact
                      </p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {customer.salutation || ""}{" "}
                        {customer.firstName || ""}{" "}
                        {customer.lastName || ""}
                      </p>
                    </div>
                  )}
                  {customer.partyLanguage && (
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Language
                      </p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {customer.partyLanguage}
                      </p>
                    </div>
                  )}
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Joined Date
                    </p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {new Date(customer.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side - Payment & Tax Information */}
          <div className="lg:col-span-1">
            <div className="space-y-4">
              <div>
                <div className="text-sm font-medium text-gray-500 mb-2">
                  Company & Tax Information
                </div>
                <div className="space-y-2">
                  {customer.companyName && (
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Company Name
                      </p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {customer.companyName}
                      </p>
                    </div>
                  )}
                  {customer.displayName &&
                    customer.displayName !== customer.companyName && (
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Display Name
                        </p>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {customer.displayName}
                        </p>
                      </div>
                    )}
                  {customer.gstNumber && (
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        GST Number
                      </p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white font-mono">
                        {customer.gstNumber}
                      </p>
                    </div>
                  )}
                  {customer.pan && (
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        PAN Number
                      </p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white font-mono">
                        {customer.pan}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t dark:border-gray-700">
                <div className="text-sm font-medium text-gray-500 mb-2">
                  Payment Information
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Payment Terms
                    </p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {customer.paymentTerms || "Due on Receipt"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Credit Limit
                    </p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      ₹{parseFloat(customer.creditLimit || 0).toLocaleString()}
                    </p>
                  </div>
                  {customer.openingBalance !== undefined &&
                    customer.openingBalance !== null && (
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Opening Balance
                        </p>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          ₹
                          {parseFloat(
                            customer.openingBalance || 0
                          ).toLocaleString()}
                        </p>
                      </div>
                    )}
                  {customer.currency && (
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Currency
                      </p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {customer.currency}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Comprehensive Details Section (All Form Fields Preview) */}
      <div className="glass-card rounded-xl p-6 space-y-6">
        {/* Detail Tabs */}
        <div className="flex items-center gap-2 border-b border-gray-200 dark:border-gray-700 pb-3 overflow-x-auto">
          {[
            { id: "address", label: "Addresses", icon: MapPin },
            { id: "financial", label: "Other & MSME Details", icon: FileText },
            { id: "brokerage", label: "Brokerage", icon: UserCheck },
            { id: "bank", label: "Bank Details", icon: Landmark },
            {
              id: "contacts",
              label: `Contact Persons (${customer.contactPersons?.length || 0})`,
              icon: Users,
            },
            { id: "remarks", label: "Remarks / Notes", icon: MessageSquare },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeDetailTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveDetailTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors shrink-0 ${
                  isActive
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <Icon size={16} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab 1: Addresses (Billing & Shipping) */}
        {activeDetailTab === "address" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Billing Address Card */}
            <div className="bg-gray-50 dark:bg-gray-800/60 rounded-xl p-5 border border-gray-200 dark:border-gray-700 space-y-3">
              <div className="flex items-center gap-2 pb-2 border-b border-gray-200 dark:border-gray-700 text-blue-600 dark:text-blue-400 font-semibold text-sm uppercase tracking-wide">
                <MapPin size={16} />
                Billing Address
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-xs text-gray-500 dark:text-gray-400 block">
                    Attention
                  </span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {customer.billingAttention || "—"}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-gray-500 dark:text-gray-400 block">
                    Country
                  </span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {customer.billingCountry || "India"}
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="text-xs text-gray-500 dark:text-gray-400 block">
                    Address
                  </span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {[customer.billingAddress1, customer.billingAddress2]
                      .filter(Boolean)
                      .join(", ") ||
                      customer.address ||
                      "—"}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-gray-500 dark:text-gray-400 block">
                    City
                  </span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {customer.billingCity || customer.city || "—"}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-gray-500 dark:text-gray-400 block">
                    State
                  </span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {customer.billingState || customer.state || "—"}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-gray-500 dark:text-gray-400 block">
                    Pin Code
                  </span>
                  <span className="font-medium text-gray-900 dark:text-white font-mono">
                    {customer.billingPinCode || customer.postalCode || "—"}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-gray-500 dark:text-gray-400 block">
                    Phone
                  </span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {customer.billingPhone || "—"}
                  </span>
                </div>
              </div>
            </div>

            {/* Shipping Address Card */}
            <div className="bg-gray-50 dark:bg-gray-800/60 rounded-xl p-5 border border-gray-200 dark:border-gray-700 space-y-3">
              <div className="flex items-center gap-2 pb-2 border-b border-gray-200 dark:border-gray-700 text-purple-600 dark:text-purple-400 font-semibold text-sm uppercase tracking-wide">
                <MapPin size={16} />
                Shipping Address
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-xs text-gray-500 dark:text-gray-400 block">
                    Attention
                  </span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {customer.shippingAttention || "—"}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-gray-500 dark:text-gray-400 block">
                    Country
                  </span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {customer.shippingCountry || "India"}
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="text-xs text-gray-500 dark:text-gray-400 block">
                    Address
                  </span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {[customer.shippingAddress1, customer.shippingAddress2]
                      .filter(Boolean)
                      .join(", ") || "—"}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-gray-500 dark:text-gray-400 block">
                    City
                  </span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {customer.shippingCity || "—"}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-gray-500 dark:text-gray-400 block">
                    State
                  </span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {customer.shippingState || "—"}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-gray-500 dark:text-gray-400 block">
                    Pin Code
                  </span>
                  <span className="font-medium text-gray-900 dark:text-white font-mono">
                    {customer.shippingPinCode || "—"}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-gray-500 dark:text-gray-400 block">
                    Phone
                  </span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {customer.shippingPhone || "—"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Other Details & MSME */}
        {activeDetailTab === "financial" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-gray-50 dark:bg-gray-800/60 rounded-xl p-5 border border-gray-200 dark:border-gray-700 space-y-4">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-2">
                Financial Accounts & Currency
              </h3>
              <div className="space-y-3 text-sm">
                <div>
                  <span className="text-xs text-gray-500 dark:text-gray-400 block">
                    Accounts Payable / Receivable
                  </span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {customer.accountsPayableReceivable || "—"}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-gray-500 dark:text-gray-400 block">
                    Currency
                  </span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {customer.currency || "INR - INDIAN RUPEE"}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-gray-500 dark:text-gray-400 block">
                    Payment Terms
                  </span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {customer.paymentTerms || "Due on Receipt"}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-gray-500 dark:text-gray-400 block">
                    Opening Balance
                  </span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    ₹{parseFloat(customer.openingBalance || 0).toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-gray-500 dark:text-gray-400 block">
                    Credit Limit
                  </span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    ₹{parseFloat(customer.creditLimit || 0).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 dark:bg-gray-800/60 rounded-xl p-5 border border-gray-200 dark:border-gray-700 space-y-4">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-2">
                MSME Details
              </h3>
              <div className="space-y-3 text-sm">
                <div>
                  <span className="text-xs text-gray-500 dark:text-gray-400 block">
                    MSME Registered
                  </span>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mt-1 ${
                      customer.isMsmeRegistered
                        ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                        : "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400"
                    }`}
                  >
                    {customer.isMsmeRegistered ? "Yes, Registered" : "No"}
                  </span>
                </div>
                {customer.isMsmeRegistered && (
                  <>
                    <div>
                      <span className="text-xs text-gray-500 dark:text-gray-400 block">
                        MSME Type
                      </span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {customer.msmeType || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="text-xs text-gray-500 dark:text-gray-400 block">
                        MSME Registration Number
                      </span>
                      <span className="font-medium text-gray-900 dark:text-white font-mono">
                        {customer.msmeRegNumber || "—"}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="bg-gray-50 dark:bg-gray-800/60 rounded-xl p-5 border border-gray-200 dark:border-gray-700 space-y-4">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-2">
                TDS & Portal Access
              </h3>
              <div className="space-y-3 text-sm">
                <div>
                  <span className="text-xs text-gray-500 dark:text-gray-400 block">
                    TDS Rate / Section
                  </span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {customer.tds || "—"}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-gray-500 dark:text-gray-400 block">
                    Party Portal Access
                  </span>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mt-1 ${
                      customer.allowPortalAccess
                        ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                        : "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400"
                    }`}
                  >
                    {customer.allowPortalAccess ? "Portal Access Allowed" : "Not Allowed"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Brokerage */}
        {activeDetailTab === "brokerage" && (
          <div className="bg-gray-50 dark:bg-gray-800/60 rounded-xl p-5 border border-gray-200 dark:border-gray-700">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-3 mb-4">
              Mediating Broker / Agent Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 text-sm">
              <div>
                <span className="text-xs text-gray-500 dark:text-gray-400 block">
                  Broker Name
                </span>
                <span className="font-medium text-gray-900 dark:text-white">
                  {customer.brokerName || "—"}
                </span>
              </div>
              <div>
                <span className="text-xs text-gray-500 dark:text-gray-400 block">
                  Broker Mobile
                </span>
                <span className="font-medium text-gray-900 dark:text-white">
                  {customer.brokerMobile || "—"}
                </span>
              </div>
              <div>
                <span className="text-xs text-gray-500 dark:text-gray-400 block">
                  Broker Work Phone
                </span>
                <span className="font-medium text-gray-900 dark:text-white">
                  {customer.brokerWorkPhone || "—"}
                </span>
              </div>
              <div>
                <span className="text-xs text-gray-500 dark:text-gray-400 block">
                  Percentage Brokerage (%)
                </span>
                <span className="font-semibold text-blue-600 dark:text-blue-400">
                  {customer.brokeragePercentage !== null &&
                  customer.brokeragePercentage !== undefined
                    ? `${customer.brokeragePercentage}%`
                    : "—"}
                </span>
              </div>
              <div>
                <span className="text-xs text-gray-500 dark:text-gray-400 block">
                  Broker Email
                </span>
                <span className="font-medium text-gray-900 dark:text-white">
                  {customer.brokerEmail || "—"}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Bank Details */}
        {activeDetailTab === "bank" && (
          <div className="bg-gray-50 dark:bg-gray-800/60 rounded-xl p-5 border border-gray-200 dark:border-gray-700 space-y-5">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-3">
              Banking & Payment Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 text-sm">
              <div>
                <span className="text-xs text-gray-500 dark:text-gray-400 block">
                  Account Holder Name
                </span>
                <span className="font-medium text-gray-900 dark:text-white">
                  {customer.bankAccountHolderName || "—"}
                </span>
              </div>
              <div>
                <span className="text-xs text-gray-500 dark:text-gray-400 block">
                  Bank Name
                </span>
                <span className="font-medium text-gray-900 dark:text-white">
                  {customer.bankName || "—"}
                </span>
              </div>
              <div>
                <span className="text-xs text-gray-500 dark:text-gray-400 block">
                  Bank Account Number
                </span>
                <span className="font-medium text-gray-900 dark:text-white font-mono">
                  {customer.bankAccountNumber || "—"}
                </span>
              </div>
              <div>
                <span className="text-xs text-gray-500 dark:text-gray-400 block">
                  IFSC Code
                </span>
                <span className="font-medium text-gray-900 dark:text-white font-mono">
                  {customer.bankIfsc || "—"}
                </span>
              </div>
              <div>
                <span className="text-xs text-gray-500 dark:text-gray-400 block">
                  UPI ID
                </span>
                <span className="font-medium text-gray-900 dark:text-white font-mono">
                  {customer.bankUpiId || "—"}
                </span>
              </div>
              <div>
                <span className="text-xs text-gray-500 dark:text-gray-400 block">
                  QR Code Setup
                </span>
                <span className="font-medium text-gray-900 dark:text-white capitalize">
                  {customer.bankQrCodeSetup || "auto_upi"}
                </span>
              </div>
            </div>
            {customer.bankQrCodeImage && (
              <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
                <span className="text-xs text-gray-500 dark:text-gray-400 block mb-2">
                  QR Code
                </span>
                <div className="w-32 h-32 relative rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
                  <Image
                    src={customer.bankQrCodeImage}
                    alt="QR Code"
                    fill
                    className="object-contain"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 5: Contact Persons */}
        {activeDetailTab === "contacts" && (
          <div className="space-y-4">
            {customer.contactPersons && customer.contactPersons.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-100 dark:bg-gray-800 text-xs text-gray-500 uppercase">
                    <tr>
                      <th className="px-4 py-3 rounded-l-lg">Name</th>
                      <th className="px-4 py-3">Designation</th>
                      <th className="px-4 py-3 rounded-r-lg">Phone Number</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {customer.contactPersons.map(
                      (c: any, index: number) => (
                        <tr key={index}>
                          <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                            {c.name}
                          </td>
                          <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                            {c.designation || "—"}
                          </td>
                          <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                            {c.phone || "—"}
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800/40 rounded-xl">
                No contact persons added for this customer.
              </div>
            )}
          </div>
        )}

        {/* Tab 6: Remarks / Notes */}
        {activeDetailTab === "remarks" && (
          <div className="bg-gray-50 dark:bg-gray-800/60 rounded-xl p-5 border border-gray-200 dark:border-gray-700 space-y-2">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-2">
              Remarks & Internal Notes
            </h3>
            <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-line">
              {customer.remarks || customer.notes || "No remarks or notes recorded for this customer."}
            </p>
          </div>
        )}
      </div>

      {/* Products Section */}
      {customer.recentProducts && customer.recentProducts.length > 0 && (
        <div className="glass-card rounded-xl p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">
              Recently Purchased Products
            </h2>
          </div>
          <div className="overflow-x-auto -mx-6">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Product Name
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Quantity
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Total Amount
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Last Purchased
                  </th>
                </tr>
              </thead>
              <tbody>
                {customer.recentProducts.map((product: any) => (
                  <tr
                    key={product.productId}
                    className="border-b border-gray-200 dark:border-gray-700"
                  >
                    <td className="px-6 py-4 text-sm">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 flex-shrink-0 overflow-hidden rounded-md relative bg-gray-100 dark:bg-gray-700">
                          {product.image ? (
                            <Image
                              src={product.image}
                              alt={product.productName}
                              fill
                              className="object-cover"
                            />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center">
                              <Package size={14} className="text-gray-400" />
                            </div>
                          )}
                        </div>
                        <span className="font-medium text-gray-900 dark:text-white">
                          {product.productName}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-center text-gray-700 dark:text-gray-300">
                      {product.count}
                    </td>
                    <td className="px-6 py-4 text-sm text-right font-medium text-gray-900 dark:text-white">
                      ₹{product.totalSpent?.toLocaleString() || "0"}
                    </td>
                    <td className="px-6 py-4 text-sm text-right text-gray-600 dark:text-gray-400">
                      {new Date(product.lastPurchased).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Recent Orders Section - Fix the condition */}
      <div className="glass-card rounded-xl p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">
            Recent Orders
          </h2>
        </div>
        {customer.recentOrders && customer.recentOrders.length > 0 ? (
          <div className="overflow-x-auto -mx-6">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Order ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Date
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Items
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Status
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody>
                {customer.recentOrders.map((order: any) => (
                  <tr
                    key={order.id}
                    className="border-b border-gray-200 dark:border-gray-700"
                  >
                    <td className="px-6 py-4 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline">
                      <Link href={`/orders/${order.id}`}>
                        {order.or_id || order.id.substring(0, 8)}
                      </Link>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300">
                      {new Date(order.orderDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-center text-gray-700 dark:text-gray-300">
                      {order.items?.length || order.itemCount || 0} items
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-1 rounded-full text-xs capitalize ${
                          order.status === "delivered"
                            ? "bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400"
                            : order.status === "pending"
                            ? "bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-400"
                            : order.status === "processing"
                            ? "bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-400"
                            : order.status === "shipped"
                            ? "bg-purple-100 dark:bg-purple-900/20 text-purple-800 dark:text-purple-400"
                            : order.status === "cancelled"
                            ? "bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-400"
                            : "bg-gray-100 dark:bg-gray-900/20 text-gray-800 dark:text-gray-400"
                        }`}
                      >
                        {order.status || "pending"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-right font-medium text-gray-900 dark:text-white">
                      ₹{parseFloat(order.total || "0").toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center text-gray-500 dark:text-gray-400 py-8">
            No recent orders found for this customer.
          </div>
        )}
      </div>

      {renderDeleteConfirmationModal()}

      {/* Email Modal */}
      {emailModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Send Email to {customer?.name}
            </h3>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="emailSubject"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Subject
                </label>
                <input
                  id="emailSubject"
                  type="text"
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  placeholder="Enter email subject"
                  className="w-full px-4 py-2 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label
                  htmlFor="emailMessage"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Message
                </label>
                <textarea
                  id="emailMessage"
                  value={emailMessage}
                  onChange={(e) => setEmailMessage(e.target.value)}
                  placeholder="Enter your message here"
                  rows={6}
                  className="w-full px-4 py-2 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setEmailModalOpen(false)}
                className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={handleSendEmail}
                disabled={sendingEmail || !emailSubject || !emailMessage}
                className={`px-4 py-2 rounded-lg text-white ${
                  sendingEmail || !emailSubject || !emailMessage
                    ? "bg-blue-400 cursor-not-allowed"
                    : "bg-blue-500 hover:bg-blue-600"
                }`}
              >
                {sendingEmail ? (
                  <span className="flex items-center gap-2">
                    <Clock size={16} className="animate-spin" />
                    Sending...
                  </span>
                ) : (
                  "Send Email"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
