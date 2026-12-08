"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Edit,
  Trash2,
  Mail,
  Phone,
  MapPin,
  FileText,
  ChevronDown,
  CheckCircle,
  XCircle,
  Clock,
  Building,
  Package,
  Loader,
  AlertTriangle,
} from "lucide-react";
import Image from "next/image";
import { vendorAPI } from "@/utils/api";
import { toast } from "@/utils/toast";

type VendorStatus = "approved" | "pending" | "rejected";

interface VendorProduct {
  id: string;
  name: string;
  sku: string;
  price: number;
  category: string;
}

interface VendorOrder {
  id: string;
  date: string;
  amount: number;
  status: string;
  items: number;
}

interface VendorContact {
  name: string;
  position: string;
  email: string;
  phone: string;
  primary: boolean;
  gender: "male" | "female";
}

interface VendorDocument {
  id: string;
  name: string;
  url: string;
  type: string;
  status: string;
}

interface Vendor {
  id: string;
  name: string;
  businessName?: string;
  email: string;
  phone: string;
  logo?: string;
  gstNumber?: string;
  panNumber?: string;
  status: VendorStatus;
  addresses?: any[];
  documents?: VendorDocument[];
  contacts?: VendorContact[];
  applicationDate?: string;
  isActive?: boolean;
  website?: string;
  businessType?: string;
  yearEstablished?: number;
  adminNotes?: string;
}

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
  ].filter(Boolean);

  return parts.join(", ");
};

const VendorStatusBadge = ({ status }: { status: VendorStatus }) => {
  const getStatusDetails = (status: VendorStatus) => {
    switch (status) {
      case "approved":
        return {
          bgColor: "bg-green-100 dark:bg-green-500/10",
          textColor: "text-green-600 dark:text-green-400",
          icon: <CheckCircle size={14} />,
        };
      case "pending":
        return {
          bgColor: "bg-yellow-100 dark:bg-yellow-500/10",
          textColor: "text-yellow-600 dark:text-yellow-400",
          icon: <Clock size={14} />,
        };
      case "rejected":
        return {
          bgColor: "bg-red-100 dark:bg-red-500/10",
          textColor: "text-red-600 dark:text-red-400",
          icon: <XCircle size={14} />,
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

export default function VendorDetailPage() {
  const params = useParams() as { id: string };
  const router = useRouter();
  const vendorId = params.id;

  const [vendor, setVendor] = useState<Vendor | null>(null);
  const [vendorProducts, setVendorProducts] = useState<VendorProduct[]>([]);
  const [recentOrders, setRecentOrders] = useState<VendorOrder[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchVendorData = async () => {
      setLoading(true);
      setError(null);

      try {
        const vendorData = await vendorAPI.getVendorById(vendorId);
        setVendor(vendorData.vendor || vendorData);
        console.log("Vendor data:", vendorData);

        const [productsData, ordersData] = await Promise.all([
          vendorAPI.getVendorProducts(vendorId).catch(() => ({ products: [] })),
          vendorAPI.getVendorOrders(vendorId).catch(() => ({ orders: [] })),
        ]);

        setVendorProducts(productsData.products || []);
        setRecentOrders(ordersData.orders || []);
      } catch (err: any) {
        console.error("Error fetching vendor data:", err);
        setError(err.message || "Failed to load vendor details");
        toast.error("Failed to load vendor details");
      } finally {
        setLoading(false);
      }
    };

    if (vendorId) {
      fetchVendorData();
    }
  }, [vendorId]);

  const getRandomContactImage = (gender: string) => {
    if (gender === "female") {
      const randomIndex = Math.floor(Math.random() * 2) + 1;
      return `/woman${randomIndex}.jpg`;
    } else {
      const randomIndex = Math.floor(Math.random() * 3) + 1;
      return `/boy${randomIndex}.jpg`;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader className="h-8 w-8 animate-spin text-blue-500" />
        <span className="ml-2 text-gray-600 dark:text-gray-400">
          Loading vendor details...
        </span>
      </div>
    );
  }

  if (error || !vendor) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <AlertTriangle className="h-12 w-12 text-amber-500 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
          {error || "Vendor not found"}
        </h3>
        <p className="text-gray-500 dark:text-gray-400 mb-4 max-w-md">
          We couldn't load the vendor information. Please try again or contact
          support.
        </p>
        <div className="flex gap-4">
          <button
            onClick={() => router.refresh()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Try Again
          </button>
          <Link
            href="/vendors"
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            Back to Vendors
          </Link>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/vendors"
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 transition-colors"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              {vendor.name || vendor.businessName}
            </h1>
            <p className="text-sm text-gray-500">
              ID: {vendor.id} • Joined:{" "}
              {new Date(
                vendor.applicationDate || Date.now()
              ).toLocaleDateString()}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative group">
            <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
              <ChevronDown size={16} />
              Actions
            </button>
            <div className="absolute right-0 z-10 mt-2 w-48 origin-top-right rounded-md bg-white dark:bg-gray-800 shadow-lg border border-gray-200 dark:border-gray-700 hidden group-hover:block">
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
                >
                  <Edit size={14} className="mr-3" />
                  Edit Vendor
                </button>
                <button
                  className="flex w-full items-center px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                  role="menuitem"
                >
                  <Trash2 size={14} className="mr-3" />
                  Delete Vendor
                </button>
              </div>
            </div>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
            <Mail size={16} />
            Contact
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-colors">
            <FileText size={16} />
            Create Order
          </button>
        </div>
      </div>

      <div className="glass-card rounded-xl p-6 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <div className="flex flex-col items-center sm:items-start gap-4">
              <div className="w-24 h-24 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="relative h-full w-full">
                  <Image
                    src={vendor.logo || "/company-logo-placeholder.png"}
                    alt={vendor.name || "Vendor logo"}
                    fill
                    className="object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = "/boy1.jpg";
                    }}
                  />
                </div>
              </div>

              <div className="space-y-4 w-full">
                <div className="flex justify-between">
                  <div>
                    <div className="text-sm font-medium text-gray-500 mb-1">
                      Status
                    </div>
                    <VendorStatusBadge status={vendor.status} />
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-gray-500 mb-1">
                      Business Type
                    </div>
                    <div className="text-sm text-gray-700 dark:text-gray-300">
                      {vendor.businessType || "Not specified"}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t dark:border-gray-700">
                  <div className="text-sm font-medium text-gray-500 mb-2">
                    Document Verification
                  </div>
                  {vendor.documents && vendor.documents.length > 0 ? (
                    <div className="space-y-2">
                      {vendor.documents.map((doc, index) => (
                        <div
                          key={doc.id || index}
                          className="flex justify-between items-center"
                        >
                          <div className="flex items-center gap-2">
                            <FileText size={14} className="text-gray-500" />
                            <span className="text-sm text-gray-700 dark:text-gray-300">
                              {doc.name}
                            </span>
                          </div>
                          <a
                            href={doc.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                          >
                            View
                          </a>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      No documents available
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="space-y-4">
              <div>
                <div className="text-sm font-medium text-gray-500 mb-2">
                  Contact Information
                </div>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Mail size={16} className="text-gray-500" />
                    <a
                      href={`mailto:${vendor.email}`}
                      className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      {vendor.email}
                    </a>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone size={16} className="text-gray-500" />
                    <a
                      href={`tel:${vendor.phone}`}
                      className="text-sm text-gray-700 dark:text-gray-300"
                    >
                      {vendor.phone}
                    </a>
                  </div>

                  {vendor.addresses && vendor.addresses.length > 0 && (
                    <div className="flex items-start gap-3">
                      <MapPin size={16} className="text-gray-500 mt-1" />
                      <span className="text-sm text-gray-700 dark:text-gray-300">
                        {formatAddress(vendor.addresses[0])}
                      </span>
                    </div>
                  )}

                  {vendor.website && (
                    <div className="flex items-center gap-3">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="text-gray-500"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <line x1="2" y1="12" x2="22" y2="12" />
                        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                      </svg>
                      <a
                        href={
                          vendor.website.startsWith("http")
                            ? vendor.website
                            : `http://${vendor.website}`
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        {vendor.website.replace(/(^\w+:|^)\/\//, "")}
                      </a>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t dark:border-gray-700">
                <div className="text-sm font-medium text-gray-500 mb-2">
                  Business Information
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {vendor.gstNumber && (
                    <div>
                      <div className="text-xs text-gray-500 mb-1">
                        GST Number
                      </div>
                      <div className="text-sm text-gray-700 dark:text-gray-300">
                        {vendor.gstNumber}
                      </div>
                    </div>
                  )}
                  {vendor.panNumber && (
                    <div>
                      <div className="text-xs text-gray-500 mb-1">
                        PAN Number
                      </div>
                      <div className="text-sm text-gray-700 dark:text-gray-300">
                        {vendor.panNumber}
                      </div>
                    </div>
                  )}
                  {vendor.yearEstablished && (
                    <div>
                      <div className="text-xs text-gray-500 mb-1">
                        Year Established
                      </div>
                      <div className="text-sm text-gray-700 dark:text-gray-300">
                        {vendor.yearEstablished}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="space-y-4">
              {vendor.adminNotes && (
                <div>
                  <div className="text-sm font-medium text-gray-500 mb-2">
                    Admin Notes
                  </div>
                  <p className="text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
                    {vendor.adminNotes}
                  </p>
                </div>
              )}

              {vendor.contacts && vendor.contacts.length > 0 && (
                <div className="pt-4 border-t dark:border-gray-700">
                  <div className="text-sm font-medium text-gray-500 mb-2">
                    Key Contacts
                  </div>
                  <div className="space-y-3">
                    {vendor.contacts.map((contact, idx) => {
                      const contactImage = getRandomContactImage(
                        contact.gender || "male"
                      );
                      return (
                        <div
                          key={idx}
                          className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg"
                        >
                          <div className="flex justify-between items-start">
                            <div className="flex items-center gap-3">
                              <div className="relative w-8 h-8 rounded-full overflow-hidden border border-gray-200 dark:border-gray-700">
                                <Image
                                  src={contactImage}
                                  alt={contact.name}
                                  fill
                                  className="object-cover"
                                />
                              </div>
                              <div>
                                <div className="text-sm font-medium text-gray-900 dark:text-white">
                                  {contact.name}
                                </div>
                                <div className="text-xs text-gray-500">
                                  {contact.position}
                                </div>
                              </div>
                            </div>
                            {contact.primary && (
                              <span className="text-xs bg-blue-100 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-full">
                                Primary
                              </span>
                            )}
                          </div>
                          <div className="mt-2 space-y-1 ml-11">
                            <div className="flex items-center gap-2">
                              <Mail size={12} className="text-gray-500" />
                              <a
                                href={`mailto:${contact.email}`}
                                className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                              >
                                {contact.email}
                              </a>
                            </div>
                            <div className="flex items-center gap-2">
                              <Phone size={12} className="text-gray-500" />
                              <a
                                href={`tel:${contact.phone}`}
                                className="text-xs text-gray-700 dark:text-gray-300"
                              >
                                {contact.phone}
                              </a>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="glass-card rounded-xl p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">
            Products
          </h2>
          <button className="text-sm text-blue-600 dark:text-blue-400 hover:underline">
            View All
          </button>
        </div>

        {vendorProducts.length > 0 ? (
          <div className="overflow-x-auto -mx-6">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Product ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    SKU
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Category
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Price
                  </th>
                </tr>
              </thead>
              <tbody>
                {vendorProducts.map((product) => (
                  <tr
                    key={product.id}
                    className="border-b border-gray-200 dark:border-gray-700"
                  >
                    <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300">
                      {product.id}
                    </td>
                    <td className="px-6 py-4">
                      <Link
                        href={`/inventory/${product.id}`}
                        className="text-sm text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-2"
                      >
                        <Package size={14} />
                        {product.name}
                      </Link>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300">
                      {product.sku}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300">
                      {product.category}
                    </td>
                    <td className="px-6 py-4 text-sm text-right text-gray-700 dark:text-gray-300">
                      ₹{product.price.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-10 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-lg">
            <Package
              size={48}
              className="mx-auto text-gray-300 dark:text-gray-600 mb-3"
            />
            <p className="text-gray-500 dark:text-gray-400">
              No products found for this vendor
            </p>
          </div>
        )}
      </div>

      <div className="glass-card rounded-xl p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">
            Recent Purchase Orders
          </h2>
          <button className="text-sm text-blue-600 dark:text-blue-400 hover:underline">
            View All
          </button>
        </div>

        {recentOrders.length > 0 ? (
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
                {recentOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="border-b border-gray-200 dark:border-gray-700"
                  >
                    <td className="px-6 py-4 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline">
                      <Link href={`/orders/${order.id}`}>{order.id}</Link>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300">
                      {order.date}
                    </td>
                    <td className="px-6 py-4 text-sm text-center text-gray-700 dark:text-gray-300">
                      {order.items}
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-0.5 rounded-full text-xs bg-green-100 dark:bg-green-500/10 text-green-600 dark:text-green-400">
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-right font-medium text-gray-900 dark:text-white">
                      ₹{order.amount.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-10 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-lg">
            <FileText
              size={48}
              className="mx-auto text-gray-300 dark:text-gray-600 mb-3"
            />
            <p className="text-gray-500 dark:text-gray-400">
              No orders found for this vendor
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
