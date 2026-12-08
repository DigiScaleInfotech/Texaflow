"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  ShieldAlert,
  ExternalLink,
  Eye,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Building,
  FileText,
  Globe,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import {
  fetchApplicationById,
  updateApplicationStatus,
} from "@/store/slices/vendorApplicationSlice";
import { OrganizationStatus } from "@/types/orgazation";
import { toast } from "@/utils/toast";

// Default avatar images to choose from
const defaultAvatars = ["/vendor1.jpg", "/vendor2.jpg"];

// Add a fallback component for documents
function ApplicationDocuments({ documents }: { documents: any[] }) {
  if (!documents || documents.length === 0) {
    return <div className="text-gray-500">No documents uploaded.</div>;
  }
  return (
    <div className="space-y-3">
      {documents.map((doc) => (
        <div
          key={doc.id}
          className="flex items-center gap-3 bg-gray-50 dark:bg-gray-800 rounded-lg p-3"
        >
          <span className="font-medium text-gray-800 dark:text-gray-100">
            {doc.name || doc.type || "Document"}
          </span>
          {doc.url && (
            <a
              href={doc.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 dark:text-blue-400 underline text-xs"
            >
              View
            </a>
          )}
          {/* <span className="text-xs text-gray-500">{doc.status}</span> */}
        </div>
      ))}
    </div>
  );
}

export default function VendorApplicationDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { currentApplication, loading, error } = useAppSelector(
    (state) => state.vendorApplication
  ) as any;

  const [adminNotes, setAdminNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showRejectionFeedback, setShowRejectionFeedback] = useState(false);

  // Get an avatar based on the application ID
  const getAvatarForApplication = (id: string) => {
    // Use the application ID to deterministically select an avatar
    const index = id.charCodeAt(0) % defaultAvatars.length;
    return defaultAvatars[index];
  };

  // Fetch application data
  useEffect(() => {
    if (id) {
      dispatch(fetchApplicationById(id));
    }
  }, [dispatch, id]);

  useEffect(() => {
    if (currentApplication?.adminNotes) {
      setAdminNotes(currentApplication.adminNotes);
    }
  }, [currentApplication]);

  const handleUpdateStatus = async (newStatus: OrganizationStatus) => {
    if (!currentApplication) return;

    setIsSubmitting(true);

    try {
      await dispatch(
        updateApplicationStatus({
          id: currentApplication.id,
          status: newStatus,
          notes: adminNotes,
        })
      ).unwrap();

      toast.success(`Application ${newStatus.toLowerCase()} successfully`);

      // Redirect after a short delay
      setTimeout(() => {
        router.push("/vendors/applications");
      }, 1000);
    } catch (error) {
      toast.error("Failed to update application status");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Helper function to get status badge style
  const getStatusBadgeStyle = (status: OrganizationStatus) => {
    switch (status) {
      case OrganizationStatus.APPROVED:
        return {
          bg: "bg-green-100 dark:bg-green-500/10",
          text: "text-green-600 dark:text-green-400",
          icon: <CheckCircle size={16} />,
        };
      case OrganizationStatus.PENDING:
        return {
          bg: "bg-yellow-100 dark:bg-yellow-500/10",
          text: "text-yellow-600 dark:text-yellow-400",
          icon: (
            <div className="w-4 h-4 relative">
              <div className="absolute inset-0 border-2 border-yellow-600 dark:border-yellow-400 rounded-full"></div>
              <div className="absolute top-1/2 left-1/2 w-1 h-1 -translate-x-1/2 -translate-y-1/2 bg-yellow-600 dark:bg-yellow-400 rounded-full"></div>
            </div>
          ),
        };
      case OrganizationStatus.REJECTED:
        return {
          bg: "bg-red-100 dark:bg-red-500/10",
          text: "text-red-600 dark:text-red-400",
          icon: <XCircle size={16} />,
        };
      case OrganizationStatus.BLOCKED:
        return {
          bg: "bg-gray-100 dark:bg-gray-500/10",
          text: "text-gray-600 dark:text-gray-400",
          icon: <ShieldAlert size={16} />,
        };
      default:
        return {
          bg: "bg-gray-100 dark:bg-gray-500/10",
          text: "text-gray-600 dark:text-gray-400",
          icon: null,
        };
    }
  };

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
            href="/vendors/applications"
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 transition-colors"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Vendor Application
            </h1>
            <p className="text-sm text-gray-500">
              ID: {id} • Submitted:{" "}
              {currentApplication?.applicationDate || "Loading..."}
            </p>
          </div>
        </div>
        {currentApplication?.status === OrganizationStatus.PENDING && (
          <div className="flex gap-2">
            <button
              onClick={() => handleUpdateStatus(OrganizationStatus.APPROVED)}
              disabled={isSubmitting}
              className="px-4 py-2 bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300 border border-green-200 dark:border-green-800/50 rounded-lg hover:bg-green-200 dark:hover:bg-green-800/30 transition-colors flex items-center gap-2"
            >
              <CheckCircle size={16} />
              Approve
            </button>
            <button
              onClick={() => handleUpdateStatus(OrganizationStatus.REJECTED)}
              disabled={isSubmitting}
              className="px-4 py-2 bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-300 border border-red-200 dark:border-red-800/50 rounded-lg hover:bg-red-200 dark:hover:bg-red-800/30 transition-colors flex items-center gap-2"
            >
              <XCircle size={16} />
              Reject
            </button>
            <button
              onClick={() => handleUpdateStatus(OrganizationStatus.BLOCKED)}
              disabled={isSubmitting}
              className="px-4 py-2 bg-gray-100 dark:bg-gray-700/30 text-gray-800 dark:text-gray-300 border border-gray-200 dark:border-gray-700/50 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700/50 transition-colors flex items-center gap-2"
            >
              <ShieldAlert size={16} />
              Block
            </button>
          </div>
        )}
      </div>

      {/* Show loading, error, or content */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="flex flex-col items-center">
            <svg
              className="animate-spin h-8 w-8 text-blue-500"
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
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Loading application data...
            </p>
          </div>
        </div>
      ) : error || !currentApplication ? (
        <div className="glass-card rounded-xl p-6 text-center">
          <div className="text-gray-500 dark:text-gray-400">
            {error || "Application not found or has been removed."}
          </div>
          <Link
            href="/vendors/applications"
            className="mt-4 inline-block px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            Back to Applications
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Status Card */}
          <div className="glass-card rounded-xl p-6">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-4">
                <div className="relative w-16 h-16 rounded-full overflow-hidden border border-gray-200 dark:border-gray-700">
                  <Image
                    src={getAvatarForApplication(currentApplication.id)}
                    alt={currentApplication.organizationName}
                    fill
                    className="object-cover"
                  />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    {currentApplication.organizationName}
                  </h2>
                  <p className="text-sm text-gray-500">
                    {currentApplication.businessType} • Est.{" "}
                    {currentApplication.yearEstablished}
                  </p>
                </div>
              </div>
              <div>
                {(() => {
                  const { bg, text, icon } = getStatusBadgeStyle(
                    currentApplication.status
                  );
                  return (
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium ${bg} ${text}`}
                    >
                      {icon}
                      <span className="capitalize">
                        {currentApplication.status}
                      </span>
                    </span>
                  );
                })()}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Business Information */}
            <div className="glass-card rounded-xl p-6 lg:col-span-1">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Business Information
              </h3>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Contact Person</p>
                  <p className="text-base text-gray-900 dark:text-white">
                    {currentApplication.contactPerson}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Mail size={16} className="text-gray-500" />
                  <a
                    href={`mailto:${currentApplication.email}`}
                    className="text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    {currentApplication.email}
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <Phone size={16} className="text-gray-500" />
                  <a
                    href={`tel:${currentApplication.phone}`}
                    className="text-gray-700 dark:text-gray-300"
                  >
                    {currentApplication.phone}
                  </a>
                </div>
                {currentApplication.address && (
                  <div className="flex items-start gap-2">
                    <MapPin size={16} className="text-gray-500 mt-1" />
                    <address className="not-italic text-gray-700 dark:text-gray-300">
                      {currentApplication.address.street}
                      <br />
                      {currentApplication.address.city},{" "}
                      {currentApplication.address.state}{" "}
                      {currentApplication.address.zip}
                      <br />
                      {currentApplication.address.country}
                    </address>
                  </div>
                )}
                {currentApplication.website && (
                  <div className="flex items-center gap-2">
                    <Globe size={16} className="text-gray-500" />
                    <a
                      href={currentApplication.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      {currentApplication.website
                        .replace(/(^\w+:|^)\/\//, "")
                        .replace(/\/$/, "")}
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Legal Information */}
            <div className="glass-card rounded-xl p-6 lg:col-span-1">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Legal Information
              </h3>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500 mb-1">GST Number</p>
                  <p className="text-base text-gray-900 dark:text-white font-mono">
                    {currentApplication.gstNumber}
                  </p>
                </div>
                {currentApplication.panNumber && (
                  <div>
                    <p className="text-sm text-gray-500 mb-1">PAN Number</p>
                    <p className="text-base text-gray-900 dark:text-white font-mono">
                      {currentApplication.panNumber}
                    </p>
                  </div>
                )}
                <div>
                  <p className="text-sm text-gray-500 mb-1">Business Type</p>
                  <p className="text-base text-gray-900 dark:text-white">
                    {currentApplication.businessType}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Year Established</p>
                  <p className="text-base text-gray-900 dark:text-white">
                    {currentApplication.yearEstablished}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Application Date</p>
                  <p className="text-base text-gray-900 dark:text-white">
                    {currentApplication.applicationDate}
                  </p>
                </div>
              </div>
            </div>

            {/* Admin Review Section */}
            <div className="glass-card rounded-xl p-6 lg:col-span-1">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Review Application
              </h3>

              {currentApplication.status === OrganizationStatus.PENDING ? (
                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="admin-notes"
                      className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                    >
                      Admin Notes
                    </label>
                    <textarea
                      id="admin-notes"
                      rows={5}
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                      placeholder="Add notes about this application..."
                      className="w-full p-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>

                  <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                    <p className="text-sm text-gray-500 mb-3">
                      Application Decision
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        onClick={() =>
                          handleUpdateStatus(OrganizationStatus.APPROVED)
                        }
                        disabled={isSubmitting}
                        className="w-full py-2 px-3 flex flex-col items-center justify-center gap-1 bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300 border border-green-200 dark:border-green-800/50 rounded-lg hover:bg-green-200 dark:hover:bg-green-800/30 transition-colors"
                      >
                        <CheckCircle size={20} />
                        <span className="text-xs">Approve</span>
                      </button>

                      <button
                        onClick={() =>
                          handleUpdateStatus(OrganizationStatus.REJECTED)
                        }
                        disabled={isSubmitting}
                        className="w-full py-2 px-3 flex flex-col items-center justify-center gap-1 bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-300 border border-red-200 dark:border-red-800/50 rounded-lg hover:bg-red-200 dark:hover:bg-red-800/30 transition-colors"
                      >
                        <XCircle size={20} />
                        <span className="text-xs">Reject</span>
                      </button>

                      <button
                        onClick={() =>
                          handleUpdateStatus(OrganizationStatus.BLOCKED)
                        }
                        disabled={isSubmitting}
                        className="w-full py-2 px-3 flex flex-col items-center justify-center gap-1 bg-gray-100 dark:bg-gray-700/30 text-gray-800 dark:text-gray-300 border border-gray-200 dark:border-gray-700/50 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700/50 transition-colors"
                      >
                        <ShieldAlert size={20} />
                        <span className="text-xs">Block</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">
                      Application Status
                    </p>
                    <div>
                      {(() => {
                        const { bg, text, icon } = getStatusBadgeStyle(
                          currentApplication.status
                        );
                        return (
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium ${bg} ${text}`}
                          >
                            {icon}
                            <span className="capitalize">
                              {currentApplication.status}
                            </span>
                          </span>
                        );
                      })()}
                    </div>
                  </div>

                  {currentApplication.adminNotes && (
                    <div>
                      <p className="text-sm text-gray-500 mb-1">Admin Notes</p>
                      <p className="text-sm text-gray-700 dark:text-gray-300 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                        {currentApplication.adminNotes}
                      </p>
                    </div>
                  )}

                  <button
                    onClick={() => router.push("/vendors/applications")}
                    className="w-full mt-4 py-2 px-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                  >
                    Back to Applications
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Documents Section */}
          <div className="mt-6">
            <h3 className="text-lg font-medium mb-4">Documents</h3>
            <ApplicationDocuments
              documents={currentApplication?.documents || []}
            />
          </div>
        </div>
      )}
    </motion.div>
  );
}
