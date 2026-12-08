"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Save,
  FileText,
  Shield,
  Trash2,
  Plus,
  AlertTriangle,
  CheckCircle,
  HelpCircle,
  Clock,
  Pencil,
  Star,
  Tag,
  Calendar,
  Check,
  Loader,
} from "lucide-react";
import Link from "next/link";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { updateGSTRate, fetchGSTRate } from "@/store/slices/subscriptionSlice";
import { toast } from "@/utils/toast";
import apiService from "@/utils/api";
import { InputDialog } from "@/components/ui/input-dialog";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

interface VendorPolicy {
  id: string;
  title: string;
  description: string;
  status: "active" | "draft";
  updatedAt: string;
}

interface GSTSetting {
  rate: number;
  isCompulsory: boolean;
  exemptionCategories: string[];
  verificationRequired: boolean;
}

interface SubscriptionPlan {
  id: string;
  name: string;
  description?: string;
  price: number;
  billingCycle:
    | "free"
    | "monthly"
    | "quarterly"
    | "yearly"
    | "3 months"
    | "6 months"
    | "1 year";
  features: string[];
  isActive: boolean;
}

// Dialog states interface
interface DialogStates {
  addFeature: {
    isOpen: boolean;
    planId: string | null;
  };
  addDocument: boolean;
  addCategory: boolean;
  deleteConfirm: {
    isOpen: boolean;
    type: "policy" | "plan" | "document" | "category";
    id: string | null;
    index: number | null;
  };
}

export default function VendorSettingsPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  // Get current GST rate from Redux store
  const { gstRate } = useAppSelector((state : any) => state.subscription);

  // Tabs state
  const [activeTab, setActiveTab] = useState<
    "gst" | "policies" | "subscription" | "documents"
  >("gst");

  // Loading states
  const [isLoading, setIsLoading] = useState({
    gst: false,
    policies: false,
    plans: false,
    documents: false,
    save: false,
  });

  // Dialog states
  const [dialogs, setDialogs] = useState<DialogStates>({
    addFeature: {
      isOpen: false,
      planId: null,
    },
    addDocument: false,
    addCategory: false,
    deleteConfirm: {
      isOpen: false,
      type: "policy",
      id: null,
      index: null,
    },
  });

  // Settings state
  const [gstSettings, setGstSettings] = useState<GSTSetting>({
    rate: gstRate || 18,
    isCompulsory: true,
    exemptionCategories: [],
    verificationRequired: true,
  });

  const [policies, setPolicies] = useState<VendorPolicy[]>([]);
  const [subscriptionPlans, setSubscriptionPlans] = useState<
    SubscriptionPlan[]
  >([]);
  const [deletedPlanIds, setDeletedPlanIds] = useState<string[]>([]);
  const [requiredDocuments, setRequiredDocuments] = useState<string[]>([]);
  const [newFeatureInputs, setNewFeatureInputs] = useState<{ [planId: string]: string }>({});

  // Fetch all data on component mount
  useEffect(() => {
    fetchVendorSettings();
  }, []);

  // Update local GST rate when Redux state changes
  useEffect(() => {
    if (gstRate) {
      setGstSettings((prev) => ({
        ...prev,
        rate: gstRate,
      }));
    }
  }, [gstRate]);

  // Fetch all vendor settings
  const fetchVendorSettings = async () => {
    // Fetch GST settings
    dispatch(fetchGSTRate());
    fetchGSTSettings();
    fetchPolicies();
    fetchSubscriptionPlans();
    fetchRequiredDocuments();
  };

  // Fetch GST settings
  const fetchGSTSettings = async () => {
    setIsLoading((prev) => ({ ...prev, gst: true }));
    try {
      const response = await apiService.get("/vendors/settings/gst");
      setGstSettings({
        rate: response.data.rate || 18,
        isCompulsory:
          response.data.isCompulsory !== undefined
            ? response.data.isCompulsory
            : true,
        exemptionCategories: response.data.exemptionCategories || [],
        verificationRequired:
          response.data.verificationRequired !== undefined
            ? response.data.verificationRequired
            : true,
      });
    } catch (error) {
      console.error("Failed to fetch GST settings:", error);
      toast.error("Failed to load GST settings");
    } finally {
      setIsLoading((prev) => ({ ...prev, gst: false }));
    }
  };

  // Fetch vendor policies
  const fetchPolicies = async () => {
    setIsLoading((prev) => ({ ...prev, policies: true }));
    try {
      const response = await apiService.get("/vendors/settings/policies");
      setPolicies(response.data.policies || []);
    } catch (error) {
      console.error("Failed to fetch vendor policies:", error);
      toast.error("Failed to load vendor policies");
      setPolicies([]);
    } finally {
      setIsLoading((prev) => ({ ...prev, policies: false }));
    }
  };

  // Fetch subscription plans
  const fetchSubscriptionPlans = async () => {
    setIsLoading((prev) => ({ ...prev, plans: true }));
    try {
      const response = await apiService.get("/subscription/plans?includeInactive=true");
      setSubscriptionPlans(response.data.plans || []);
      setDeletedPlanIds([]);
    } catch (error) {
      console.error("Failed to fetch subscription plans:", error);
      toast.error("Failed to load subscription plans");
      setSubscriptionPlans([]);
    } finally {
      setIsLoading((prev) => ({ ...prev, plans: false }));
    }
  };

  // Fetch required documents
  const fetchRequiredDocuments = async () => {
    setIsLoading((prev) => ({ ...prev, documents: true }));
    try {
      const response = await apiService.get("/vendors/settings/documents");
      setRequiredDocuments(response.data.documents || []);
    } catch (error) {
      console.error("Failed to fetch required documents:", error);
      toast.error("Failed to load required documents");
      setRequiredDocuments([]);
    } finally {
      setIsLoading((prev) => ({ ...prev, documents: false }));
    }
  };

  // Handler for saving changes
  const handleSave = async () => {
    setIsLoading((prev) => ({ ...prev, save: true }));

    try {
      // Save GST rate to Redux and API
      await dispatch(updateGSTRate(gstSettings.rate)).unwrap();

      // Save GST settings
      await apiService.post("/vendors/settings/gst", gstSettings);

      // Save policies
      await apiService.post("/vendors/settings/policies", { policies });

      // Save required documents
      await apiService.post("/vendors/settings/documents", {
        documents: requiredDocuments,
      });

      // Save subscription plans to API
      await apiService.put("/subscription/plans", {
        plans: subscriptionPlans,
        deletedPlanIds,
      });
      setDeletedPlanIds([]);

      toast.success("Settings saved successfully");
      router.push("/vendors");
    } catch (error) {
      console.error("Failed to save settings:", error);
      toast.error("Failed to save settings");
    } finally {
      setIsLoading((prev) => ({ ...prev, save: false }));
    }
  };

  // Handler for updating GST settings
  const handleGSTChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target as HTMLInputElement;

    setGstSettings((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? (e.target as HTMLInputElement).checked
          : type === "number"
          ? parseFloat(value)
          : value,
    }));
  };

  // Handler for adding a new policy
  const handleAddPolicy = () => {
    const newPolicy: VendorPolicy = {
      id: `policy-${Date.now()}`,
      title: "New Policy",
      description: "Enter policy description here",
      status: "draft",
      updatedAt: new Date().toISOString().split("T")[0],
    };

    setPolicies([...policies, newPolicy]);
  };

  // Handler for deleting a policy
  const handleDeletePolicy = (id: string) => {
    setPolicies(policies.filter((policy) => policy.id !== id));
  };

  // Show delete confirmation dialog
  const showDeleteConfirmation = (
    type: "policy" | "plan" | "document" | "category",
    id?: string,
    index?: number
  ) => {
    setDialogs((prev) => ({
      ...prev,
      deleteConfirm: {
        isOpen: true,
        type,
        id: id || null,
        index: index !== undefined ? index : null,
      },
    }));
  };

  // Handle delete confirmation
  const handleDeleteConfirmed = () => {
    const { type, id, index } = dialogs.deleteConfirm;

    if (type === "policy" && id) {
      handleDeletePolicy(id);
    } else if (type === "plan" && id) {
      handleDeletePlan(id);
    } else if (type === "document" && index !== null) {
      handleRemoveDocument(index);
    } else if (type === "category" && index !== null) {
      setGstSettings((prev) => ({
        ...prev,
        exemptionCategories: prev.exemptionCategories.filter(
          (_, i) => i !== index
        ),
      }));
    }
  };

  // Handler for adding a new subscription plan
  const handleAddPlan = () => {
    const newPlan: SubscriptionPlan = {
      id: `plan-${Date.now()}`,
      name: "New Plan",
      description: "",
      price: 0,
      billingCycle: "free",
      features: ["Full feature access"],
      isActive: true,
    };

    setSubscriptionPlans([...subscriptionPlans, newPlan]);
  };

  // Handler for making all plans free
  const handleMakeAllFree = () => {
    setSubscriptionPlans(
      subscriptionPlans.map((plan) => ({
        ...plan,
        price: 0,
        billingCycle: "free",
      }))
    );
    toast.info("All plans set to ₹0 Free — click Save Settings to apply");
  };

  // Handler for toggling plan active status
  const handleTogglePlanStatus = (id: string) => {
    setSubscriptionPlans(
      subscriptionPlans.map((plan) =>
        plan.id === id ? { ...plan, isActive: !plan.isActive } : plan
      )
    );
  };

  // Handler for deleting a subscription plan
  const handleDeletePlan = (id: string) => {
    if (
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
    ) {
      setDeletedPlanIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    }
    setSubscriptionPlans(subscriptionPlans.filter((plan) => plan.id !== id));
  };

  // Handler for updating a feature text
  const handleUpdateFeature = (
    planId: string,
    featureIndex: number,
    newText: string
  ) => {
    setSubscriptionPlans(
      subscriptionPlans.map((plan) =>
        plan.id === planId
          ? {
              ...plan,
              features: plan.features.map((f, index) =>
                index === featureIndex ? newText : f
              ),
            }
          : plan
      )
    );
  };

  // Handler for adding a new feature to a plan
  const handleAddFeature = (planId: string) => {
    const text = (newFeatureInputs[planId] || "").trim();
    if (!text) return;
    setSubscriptionPlans(
      subscriptionPlans.map((plan) =>
        plan.id === planId
          ? {
              ...plan,
              features: [...(plan.features || []), text],
            }
          : plan
      )
    );
    setNewFeatureInputs((prev) => ({ ...prev, [planId]: "" }));
  };

  // Handler for removing a feature from a plan
  const handleRemoveFeature = (planId: string, featureIndex: number) => {
    setSubscriptionPlans(
      subscriptionPlans.map((plan) =>
        plan.id === planId
          ? {
              ...plan,
              features: plan.features.filter(
                (_, index) => index !== featureIndex
              ),
            }
          : plan
      )
    );
  };

  // Handler for feature added from dialog
  const handleFeatureAdded = (featureText: string) => {
    const text = featureText.trim();
    const planId = dialogs.addFeature.planId;
    if (!text || !planId) return;
    setSubscriptionPlans(
      subscriptionPlans.map((plan) =>
        plan.id === planId
          ? { ...plan, features: [...(plan.features || []), text] }
          : plan
      )
    );
  };

  // Handler for adding a new document requirement
  const handleAddDocument = () => {
    setDialogs((prev) => ({
      ...prev,
      addDocument: true,
    }));
  };

  // Handler for document added from dialog
  const handleDocumentAdded = (documentName: string) => {
    setRequiredDocuments([...requiredDocuments, documentName]);
  };

  // Handler for removing a document requirement
  const handleRemoveDocument = (index: number) => {
    setRequiredDocuments(requiredDocuments.filter((_, i) => i !== index));
  };

  // Handler for adding exemption category
  const handleAddCategory = () => {
    setDialogs((prev) => ({
      ...prev,
      addCategory: true,
    }));
  };

  // Handler for category added from dialog
  const handleCategoryAdded = (category: string) => {
    setGstSettings((prev) => ({
      ...prev,
      exemptionCategories: [...prev.exemptionCategories, category],
    }));
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Dialogs */}
      <InputDialog
        isOpen={dialogs.addFeature.isOpen}
        onClose={() =>
          setDialogs((prev) => ({
            ...prev,
            addFeature: { isOpen: false, planId: null },
          }))
        }
        onConfirm={handleFeatureAdded}
        title="Add Feature"
        description="Enter the name of the feature to add to this plan"
        placeholder="Enter feature name"
        confirmLabel="Add Feature"
      />

      <InputDialog
        isOpen={dialogs.addDocument}
        onClose={() => setDialogs((prev) => ({ ...prev, addDocument: false }))}
        onConfirm={handleDocumentAdded}
        title="Add Required Document"
        description="Enter the name of the document to require from vendors"
        placeholder="Enter document name"
        confirmLabel="Add Document"
      />

      <InputDialog
        isOpen={dialogs.addCategory}
        onClose={() => setDialogs((prev) => ({ ...prev, addCategory: false }))}
        onConfirm={handleCategoryAdded}
        title="Add Exemption Category"
        description="Enter the name of the GST exemption category"
        placeholder="Enter category name"
        confirmLabel="Add Category"
      />

      <ConfirmDialog
        isOpen={dialogs.deleteConfirm.isOpen}
        onClose={() =>
          setDialogs((prev) => ({
            ...prev,
            deleteConfirm: { ...prev.deleteConfirm, isOpen: false },
          }))
        }
        onConfirm={handleDeleteConfirmed}
        title="Confirm Deletion"
        description={`Are you sure you want to delete this ${dialogs.deleteConfirm.type}? This action cannot be undone.`}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="danger"
      />

      {/* Header with back button */}
      <div className="flex flex-wrap gap-2 items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/vendors"
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 transition-colors"
          >
            <ArrowLeft size={18} />
          </Link>
          <h1 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
            Vendor Management Settings
          </h1>
        </div>
      </div>

      {/* Tabs */}
      <div className="glass-card rounded-xl overflow-hidden">
        <div className="flex border-b border-gray-200 dark:border-gray-800 overflow-x-auto">
          <button
            onClick={() => setActiveTab("gst")}
            className={`px-4 py-3 text-sm font-medium flex-shrink-0 ${
              activeTab === "gst"
                ? "text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400"
                : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
            }`}
          >
            GST Settings
          </button>
          {/* <button
            onClick={() => setActiveTab("policies")}
            className={`px-4 py-3 text-sm font-medium flex-shrink-0 ${
              activeTab === "policies"
                ? "text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400"
                : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
            }`}
          >
            Vendor Policies
          </button> */}
          <button
            onClick={() => setActiveTab("subscription")}
            className={`px-4 py-3 text-sm font-medium flex-shrink-0 ${
              activeTab === "subscription"
                ? "text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400"
                : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
            }`}
          >
            Subscription Plans
          </button>
          <button
            onClick={() => setActiveTab("documents")}
            className={`px-4 py-3 text-sm font-medium flex-shrink-0 ${
              activeTab === "documents"
                ? "text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400"
                : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
            }`}
          >
            Required Documents
          </button>
        </div>
        <div className="p-6">
          {/* GST Settings Tab */}
          {activeTab === "gst" && (
            <div className="space-y-6">
              {isLoading.gst ? (
                <div className="flex justify-center items-center py-12">
                  <Loader className="animate-spin h-8 w-8 text-blue-500" />
                </div>
              ) : (
                <>
                  <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800/50 rounded-lg p-4 text-sm text-blue-800 dark:text-blue-300 flex items-start gap-3">
                    <HelpCircle size={18} className="mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium mb-1">GST Configuration</p>
                      <p>
                        Configure GST settings for vendor registration and
                        invoices. These settings determine how GST is handled
                        for all vendors.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <label
                          htmlFor="gst-rate"
                          className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                        >
                          Default GST Rate (%)
                        </label>
                        <input
                          type="number"
                          id="gst-rate"
                          name="rate"
                          value={gstSettings.rate || ""}
                          onChange={handleGSTChange}
                          min="0"
                          max="100"
                          step="0.5"
                          className="w-full p-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        />
                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                          Standard GST rate applied to vendor invoices.
                        </p>
                      </div>

                      {/* <div className="space-y-2">
                        <div className="flex items-center">
                          <input
                            type="checkbox"
                            id="gst-required"
                            name="isCompulsory"
                            checked={gstSettings.isCompulsory}
                            onChange={handleGSTChange}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                          <label
                            htmlFor="gst-required"
                            className="ml-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                          >
                            GST Registration Mandatory
                          </label>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 ml-6">
                          If enabled, vendors must provide a valid GST number
                          during registration.
                        </p>
                      </div> */}

                      {/* <div className="space-y-2">
                        <div className="flex items-center">
                          <input
                            type="checkbox"
                            id="gst-verification"
                            name="verificationRequired"
                            checked={gstSettings.verificationRequired}
                            onChange={handleGSTChange}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                          <label
                            htmlFor="gst-verification"
                            className="ml-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                          >
                            Verify GST Numbers
                          </label>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 ml-6">
                          Automatically validate GST numbers with the government
                          database.
                        </p>
                      </div> */}
                    </div>

                    {/* <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        GST Exemption Categories
                      </label>
                      <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 h-[150px] overflow-y-auto">
                        {gstSettings.exemptionCategories.map(
                          (category, index) => (
                            <div
                              key={index}
                              className="flex items-center justify-between py-1"
                            >
                              <span className="text-sm text-gray-800 dark:text-gray-200">
                                {category}
                              </span>
                              <button
                                onClick={() =>
                                  showDeleteConfirmation(
                                    "category",
                                    undefined,
                                    index
                                  )
                                }
                                className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          )
                        )}

                        {gstSettings.exemptionCategories.length === 0 && (
                          <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-2">
                            No exemption categories defined
                          </p>
                        )}

                        <button
                          onClick={handleAddCategory}
                          className="mt-3 text-sm flex items-center text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
                        >
                          <Plus size={14} className="mr-1" />
                          Add Category
                        </button>
                      </div>
                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        Vendor categories that are exempt from GST requirements.
                      </p>
                    </div> */}
                  </div>
                </>
              )}
            </div>
          )}

          {/* Vendor Policies Tab */}
          {/* {activeTab === "policies" && (
            <div className="space-y-6">
              <div className="flex flex-wrap gap-2 justify-between items-center">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                  Vendor Policies
                </h3>
                <button
                  onClick={handleAddPolicy}
                  disabled={isLoading.policies}
                  className="px-3 py-1.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg text-sm flex items-center hover:bg-blue-200 dark:hover:bg-blue-800/40 transition-colors"
                >
                  <Plus size={16} className="mr-1" />
                  New Policy
                </button>
              </div>

              <div className="space-y-4">
                {isLoading.policies ? (
                  <div className="flex justify-center items-center py-12">
                    <Loader className="animate-spin h-8 w-8 text-blue-500" />
                  </div>
                ) : (
                  <>
                    {policies.map((policy) => (
                      <div
                        key={policy.id}
                        className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden"
                      >
                        <div className="flex justify-between items-center p-4 bg-gray-50 dark:bg-gray-800">
                          <div className="flex items-center">
                            <Shield
                              size={18}
                              className="text-gray-500 dark:text-gray-400 mr-2"
                            />
                            <span className="font-medium text-gray-900 dark:text-white">
                              {policy.title}
                            </span>
                          </div>
                          <div className="flex items-center space-x-3">
                            <span
                              className={`px-2 py-1 rounded-full text-xs ${
                                policy.status === "active"
                                  ? "bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300"
                                  : "bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-300"
                              }`}
                            >
                              {policy.status.charAt(0).toUpperCase() +
                                policy.status.slice(1)}
                            </span>
                            <div className="flex">
                              <button className="p-1 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300">
                                <Pencil size={16} />
                              </button>
                              <button
                                onClick={() =>
                                  showDeleteConfirmation("policy", policy.id)
                                }
                                className="p-1 text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </div>
                        </div>
                        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                          <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
                            {policy.description}
                          </p>
                          <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                            <Clock size={14} className="mr-1" />
                            Last updated: {policy.updatedAt}
                          </div>
                        </div>
                      </div>
                    ))}

                    {policies.length === 0 && (
                      <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 text-center">
                        <p className="text-gray-500 dark:text-gray-400">
                          No vendor policies defined yet
                        </p>
                        <button
                          onClick={handleAddPolicy}
                          className="mt-3 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors"
                        >
                          Create First Policy
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )} */}

          {/* Subscription Plans Tab */}
          {activeTab === "subscription" && (
            <div className="space-y-6">
              <div className="flex flex-wrap gap-3 justify-between items-center">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                  Vendor Subscription Plans
                </h3>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleMakeAllFree}
                    disabled={isLoading.plans || subscriptionPlans.length === 0}
                    className="px-3 py-1.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-lg text-sm font-medium hover:bg-green-200 dark:hover:bg-green-800/40 transition-colors"
                  >
                    Make All Free (₹0)
                  </button>
                  <button
                    type="button"
                    onClick={handleAddPlan}
                    disabled={isLoading.plans}
                    className="px-3 py-1.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg text-sm font-medium flex items-center hover:bg-blue-200 dark:hover:bg-blue-800/40 transition-colors"
                  >
                    <Plus size={16} className="mr-1" />
                    Add Plan
                  </button>
                </div>
              </div>

              <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-100 dark:border-purple-800/50 rounded-lg p-4 text-sm text-purple-800 dark:text-purple-300 flex items-start gap-3">
                <HelpCircle size={18} className="mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium mb-1">Connected Across TexaFlow</p>
                  <p>
                    Any active plan, price (₹0 Free or paid), billing cycle, and
                    features saved here automatically update the public Landing
                    Pricing page, Vendor Registration, and Vendor Portal.
                  </p>
                </div>
              </div>

              {isLoading.plans ? (
                <div className="flex justify-center items-center py-12">
                  <Loader className="animate-spin h-8 w-8 text-blue-500" />
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {subscriptionPlans.map((plan) => (
                    <div
                      key={plan.id}
                      className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden bg-white dark:bg-gray-800"
                    >
                      <div className="bg-gray-50 dark:bg-gray-700 p-4 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                          <Star
                            size={20}
                            className={`flex-shrink-0 ${
                              plan.isActive
                                ? "text-yellow-500"
                                : "text-gray-400"
                            }`}
                          />
                          <input
                            type="text"
                            value={plan.name}
                            onChange={(e) =>
                              setSubscriptionPlans(
                                subscriptionPlans.map((p) =>
                                  p.id === plan.id
                                    ? { ...p, name: e.target.value }
                                    : p
                                )
                              )
                            }
                            className="font-medium text-gray-900 dark:text-white bg-transparent border border-transparent hover:border-gray-300 dark:hover:border-gray-600 focus:border-blue-500 focus:bg-white dark:focus:bg-gray-800 rounded px-2 py-0.5 text-base w-full focus:outline-none"
                            placeholder="Plan Name"
                          />
                        </div>
                        <div className="flex items-center space-x-2 flex-shrink-0">
                          <button
                            type="button"
                            onClick={() => showDeleteConfirmation("plan", plan.id)}
                            className="p-1.5 text-gray-400 hover:text-red-500 dark:hover:text-red-400 rounded-md hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                            title="Delete plan"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>

                      <div className="p-4 space-y-4">
                        {/* Plan Subtitle / Description */}
                        <div>
                          <label className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1 block">
                            Tagline / Description (shown on Pricing page)
                          </label>
                          <input
                            type="text"
                            value={plan.description || ""}
                            onChange={(e) =>
                              setSubscriptionPlans(
                                subscriptionPlans.map((p) =>
                                  p.id === plan.id
                                    ? { ...p, description: e.target.value }
                                    : p
                                )
                              )
                            }
                            className="w-full px-3 py-1.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs sm:text-sm"
                            placeholder="e.g., Best for growing textile units & traders"
                          />
                        </div>
                        {/* Price Input & Free Badge */}
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                              <Tag size={15} className="text-blue-500" />
                              Price (₹)
                            </label>
                            {Number(plan.price) === 0 ? (
                              <span className="px-2 py-0.5 rounded text-xs font-bold bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300">
                                FREE PLAN
                              </span>
                            ) : null}
                          </div>
                          <div className="relative rounded-lg">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                              <span className="text-gray-500 text-sm font-bold">₹</span>
                            </div>
                            <input
                              type="number"
                              min="0"
                              step="1"
                              placeholder="0 for Free"
                              className="w-full pl-8 pr-24 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-semibold"
                              value={plan.price}
                              onChange={(e) => {
                                const val = parseFloat(e.target.value);
                                setSubscriptionPlans(
                                  subscriptionPlans.map((p) =>
                                    p.id === plan.id
                                      ? { ...p, price: isNaN(val) ? 0 : val }
                                      : p
                                  )
                                );
                              }}
                            />
                            <button
                              type="button"
                              onClick={() => {
                                setSubscriptionPlans(
                                  subscriptionPlans.map((p) =>
                                    p.id === plan.id
                                      ? { ...p, price: 0, billingCycle: "free" }
                                      : p
                                  )
                                );
                              }}
                              className="absolute inset-y-1 right-1 px-2.5 flex items-center rounded-md text-xs font-semibold bg-gray-100 hover:bg-green-100 dark:bg-gray-700 dark:hover:bg-green-900/30 text-gray-700 dark:text-gray-200 hover:text-green-700 transition-colors"
                            >
                              Make Free
                            </button>
                          </div>
                        </div>

                        {/* Billing Cycle Dropdown */}
                        <div>
                          <h5 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 flex items-center">
                            <Calendar size={15} className="mr-1.5 text-blue-500" />
                            Billing Cycle
                          </h5>
                          <select
                            className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                            value={plan.billingCycle}
                            onChange={(e) => {
                              const cycle = e.target.value as any;
                              setSubscriptionPlans(
                                subscriptionPlans.map((p) =>
                                  p.id === plan.id
                                    ? {
                                        ...p,
                                        billingCycle: cycle,
                                        price: cycle === "free" ? 0 : p.price,
                                      }
                                    : p
                                )
                              );
                            }}
                          >
                            <option value="free">Free / Trial (₹0)</option>
                            <option value="monthly">Monthly</option>
                            <option value="3 months">3 Months</option>
                            <option value="6 months">6 Months</option>
                            <option value="1 year">1 Year</option>
                          </select>
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <h5 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                              Features (Click to edit)
                            </h5>
                            <span className="text-xs text-gray-400">
                              {plan.features?.length || 0} features
                            </span>
                          </div>

                          <ul className="space-y-2 mb-3">
                            {plan.features &&
                              plan.features.map((feature, index) => (
                                <li
                                  key={index}
                                  className="flex items-center gap-2 group bg-gray-50 dark:bg-gray-700/40 px-2.5 py-1.5 rounded-lg border border-transparent hover:border-gray-200 dark:hover:border-gray-600 transition-all"
                                >
                                  <Check
                                    size={16}
                                    className="text-green-500 flex-shrink-0"
                                  />
                                  <input
                                    type="text"
                                    value={feature}
                                    onChange={(e) =>
                                      handleUpdateFeature(
                                        plan.id,
                                        index,
                                        e.target.value
                                      )
                                    }
                                    className="flex-1 bg-transparent text-sm text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-blue-500 rounded px-1.5 py-0.5"
                                    placeholder="Feature description"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleRemoveFeature(plan.id, index)
                                    }
                                    className="text-gray-400 hover:text-red-500 dark:hover:text-red-400 p-1 flex-shrink-0 transition-colors"
                                    title="Delete feature"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </li>
                              ))}

                            {(!plan.features || plan.features.length === 0) && (
                              <li className="text-sm text-gray-400 dark:text-gray-500 text-center py-2 italic">
                                No features defined yet
                              </li>
                            )}
                          </ul>

                          {/* Add New Feature Input */}
                          <div className="flex items-center gap-2 pt-2 border-t border-gray-100 dark:border-gray-700/60">
                            <input
                              type="text"
                              placeholder="Type new feature & press Enter..."
                              value={newFeatureInputs[plan.id] || ""}
                              onChange={(e) =>
                                setNewFeatureInputs({
                                  ...newFeatureInputs,
                                  [plan.id]: e.target.value,
                                })
                              }
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  handleAddFeature(plan.id);
                                }
                              }}
                              className="flex-1 px-3 py-1.5 text-xs sm:text-sm bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <button
                              type="button"
                              onClick={() => handleAddFeature(plan.id)}
                              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors shrink-0 shadow-xs"
                            >
                              <Plus size={14} />
                              Add
                            </button>
                          </div>
                        </div>

                        
                      </div>

                      <div className="px-4 py-3 bg-gray-50 dark:bg-gray-700 border-t border-gray-200 dark:border-gray-600 flex items-center justify-between">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                            plan.isActive
                              ? "bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300"
                              : "bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300"
                          }`}
                        >
                          {plan.isActive ? "Active (Visible on Pricing)" : "Hidden / Inactive"}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleTogglePlanStatus(plan.id)}
                          className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                            plan.isActive
                              ? "bg-gray-200 hover:bg-gray-300 dark:bg-gray-600 dark:hover:bg-gray-500 text-gray-800 dark:text-gray-100"
                              : "bg-green-600 hover:bg-green-700 text-white"
                          }`}
                        >
                          {plan.isActive ? "Hide Plan" : "Activate Plan"}
                        </button>
                      </div>
                    </div>
                  ))}

                  {subscriptionPlans.length === 0 && (
                    <div className="col-span-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 text-center">
                      <p className="text-gray-500 dark:text-gray-400">
                        No subscription plans defined yet
                      </p>
                      <button
                        onClick={handleAddPlan}
                        className="mt-3 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors"
                      >
                        Create First Plan
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Required Documents Tab */}
          {activeTab === "documents" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                  Required Vendor Documents
                </h3>
                <button
                  onClick={handleAddDocument}
                  disabled={isLoading.documents}
                  className="px-3 py-1.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg text-sm flex items-center hover:bg-blue-200 dark:hover:bg-blue-800/40 transition-colors"
                >
                  <Plus size={16} className="mr-1" />
                  Add Document
                </button>
              </div>

              <div className="bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-800/50 rounded-lg p-4 text-sm text-green-800 dark:text-green-300 flex items-start gap-3">
                <CheckCircle size={18} className="mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium mb-1">Required Documents</p>
                  <p>
                    These documents will be requested from vendors during the
                    registration process. Documents marked as required must be
                    uploaded before a vendor application can be submitted.
                  </p>
                </div>
              </div>

              {isLoading.documents ? (
                <div className="flex justify-center items-center py-12">
                  <Loader className="animate-spin h-8 w-8 text-blue-500" />
                </div>
              ) : (
                <div className="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
                  <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-800">
                      <tr>
                        <th
                          scope="col"
                          className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                        >
                          Document Name
                        </th>
                        <th
                          scope="col"
                          className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                        >
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-800">
                      {requiredDocuments.map((document, index) => (
                        <tr key={index}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200 flex items-center">
                            <FileText
                              size={16}
                              className="mr-2 text-gray-500 dark:text-gray-400"
                            />
                            {document}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <button
                              onClick={() =>
                                showDeleteConfirmation(
                                  "document",
                                  undefined,
                                  index
                                )
                              }
                              className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}

                      {requiredDocuments.length === 0 && (
                        <tr>
                          <td
                            colSpan={2}
                            className="px-6 py-4 text-center text-sm text-gray-500 dark:text-gray-400"
                          >
                            No required documents defined
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="flex justify-end items-center gap-3">
        <Link
          href="/vendors"
          className="px-6 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
        >
          Cancel
        </Link>
        <button
          onClick={handleSave}
          disabled={isLoading.save}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
        >
          {isLoading.save ? (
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
              Saving...
            </>
          ) : (
            <>
              <Save size={16} />
              Save Settings
            </>
          )}
        </button>
      </div>
    </motion.div>
  );
}
