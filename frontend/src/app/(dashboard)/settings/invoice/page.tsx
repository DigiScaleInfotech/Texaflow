"use client";

import { useState, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/store";
import {
  fetchInvoiceSettings,
  updateInvoiceSettings,
} from "@/store/slices/invoiceSettingsSlice";
import { toast } from "@/utils/toast";
import {
  Save,
  Plus,
  Minus,
  Receipt,
  ChevronRight,
  Building,
  MapPin,
  SlidersHorizontal,
  RotateCcw,
} from "lucide-react";

interface DocumentColumnConfig {
  key: string;
  label: string;
  hint: string;
  enabled: boolean;
}

const DEFAULT_DOCUMENT_COLUMNS: DocumentColumnConfig[] = [
  { key: "sr", label: "SR", hint: "Serial No", enabled: true },
  { key: "item", label: "ITEM", hint: "Item Name", enabled: true },
  { key: "hsnCode", label: "HSN CODE", hint: "HSN Code", enabled: true },
  { key: "qty", label: "QTY", hint: "Quantity", enabled: true },
  { key: "weight", label: "WEIGHT", hint: "Weight", enabled: true },
  { key: "unit", label: "UNIT", hint: "Unit", enabled: true },
  { key: "carton", label: "CARTOON", hint: "Carton / Taka", enabled: true },
  { key: "rate", label: "RATE (RS.)", hint: "Rate", enabled: true },
  { key: "amount", label: "AMOUNT (RS.)", hint: "Amount", enabled: true },
];

export default function InvoiceSettingsPage() {
  const dispatch = useAppDispatch();
  const { settings, loading } = useAppSelector(
    (state) => state.invoiceSettings
  );

  const [itemColumns, setItemColumns] = useState<DocumentColumnConfig[]>(
    DEFAULT_DOCUMENT_COLUMNS
  );

  const [formData, setFormData] = useState({
    invoicePrefix: "",
    footerText: "",
    termsAndConditions: [""],
    organizationName: "",
    organizationAddress: {
      street: "",
      city: "",
      state: "",
      postalCode: "",
      country: "India",
    },
    gstNumber: "",
    panNumber: "",
    taxRate: 18,
    invoiceNotes: "",
    nextInvoiceNumber: 1001,
    bankDetails: {
      bankName: "",
      accountNumber: "",
      ifscCode: "",
      branchName: "",
    },
  });

  // Load settings when component mounts
  useEffect(() => {
    dispatch(fetchInvoiceSettings());
  }, [dispatch]);

  // Update form data when settings change
  useEffect(() => {
    if (settings) {
      const savedCols =
        (settings as any)?.additionalFields?.itemColumns ||
        (settings as any)?.additionalFields?.challanColumns;
      if (Array.isArray(savedCols) && savedCols.length > 0) {
        const savedMap = new Map(savedCols.map((c: any) => [c.key, c]));
        setItemColumns(
          DEFAULT_DOCUMENT_COLUMNS.map((def) => {
            const custom: any = savedMap.get(def.key);
            if (custom) {
              return {
                ...def,
                label:
                  custom.label !== undefined && custom.label !== ""
                    ? custom.label
                    : def.label,
                enabled:
                  custom.enabled !== undefined ? custom.enabled : def.enabled,
              };
            }
            return def;
          })
        );
      } else {
        setItemColumns(DEFAULT_DOCUMENT_COLUMNS);
      }

      setFormData({
        invoicePrefix: settings.invoicePrefix || "",
        footerText: settings.footerText || "",
        termsAndConditions: Array.isArray(settings.termsAndConditions)
          ? settings.termsAndConditions.length
            ? settings.termsAndConditions
            : [""]
          : typeof settings.termsAndConditions === "string"
          ? [settings.termsAndConditions]
          : [""],
        organizationName: settings.organizationName || "",
        organizationAddress:
          typeof settings.organizationAddress === "object" &&
          settings.organizationAddress !== null
            ? settings.organizationAddress
            : {
                street: "",
                city: "",
                state: "",
                postalCode: "",
                country: "India",
              },
        gstNumber: (settings as any).gstNumber || "",
        panNumber: (settings as any).panNumber || "",
        taxRate: (settings as any).taxRate || 18,
        invoiceNotes: settings.invoiceNotes || "",
        nextInvoiceNumber: settings.nextInvoiceNumber || 1001,
        bankDetails: settings.bankDetails || {
          bankName: "",
          accountNumber: "",
          ifscCode: "",
          branchName: "",
        },
      });
    }
  }, [settings]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;

    if (name.startsWith("organizationAddress.")) {
      const field = name.split(".")[1];
      setFormData((prev) => ({
        ...prev,
        organizationAddress: {
          ...prev.organizationAddress,
          [field]: value,
        },
      }));
    } else if (type === "checkbox") {
      const target = e.target as HTMLInputElement;
      setFormData((prev) => ({
        ...prev,
        [name]: target.checked,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleBankDetailsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      bankDetails: {
        ...prev.bankDetails,
        [name]: value,
      },
    }));
  };

  const handleTermChange = (index: number, value: string) => {
    const updatedTerms = [...formData.termsAndConditions];
    updatedTerms[index] = value;
    setFormData((prev) => ({
      ...prev,
      termsAndConditions: updatedTerms,
    }));
  };

  const addTerm = () => {
    setFormData((prev) => ({
      ...prev,
      termsAndConditions: [...prev.termsAndConditions, ""],
    }));
  };

  const removeTerm = (index: number) => {
    const updatedTerms = [...formData.termsAndConditions];
    updatedTerms.splice(index, 1);
    setFormData((prev) => ({
      ...prev,
      termsAndConditions: updatedTerms,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const payload = {
        ...formData,
        organizationAddress: {
          street: formData.organizationAddress?.street || "",
          city: "",
          state: "",
          postalCode: "",
          country: "",
        },
        taxRate:
          formData.taxRate !== undefined &&
          formData.taxRate !== null &&
          String(formData.taxRate) !== "" &&
          !isNaN(Number(formData.taxRate))
            ? Number(formData.taxRate)
            : 18,
        nextInvoiceNumber:
          formData.nextInvoiceNumber !== undefined &&
          formData.nextInvoiceNumber !== null &&
          String(formData.nextInvoiceNumber) !== "" &&
          !isNaN(Number(formData.nextInvoiceNumber))
            ? Number(formData.nextInvoiceNumber)
            : 1001,
        additionalFields: {
          ...((settings as any)?.additionalFields || {}),
          itemColumns: itemColumns.map((c) => ({
            key: c.key,
            label: c.label.trim() || c.key.toUpperCase(),
            enabled: c.enabled,
          })),
          challanColumns: itemColumns.map((c) => ({
            key: c.key,
            label: c.label.trim() || c.key.toUpperCase(),
            enabled: c.enabled,
          })),
        },
      };

      await dispatch(updateInvoiceSettings(payload)).unwrap();
      toast.success("Invoice settings saved successfully!");
      // Refetch the data after update
      dispatch(fetchInvoiceSettings());
    } catch (error) {
      console.error("Error saving invoice settings:", error);
      toast.error("Failed to save invoice settings");
    }
  };

  return (
    <div className="container max-w-4xl mx-auto p-4">
      <div className="flex items-center mb-6">
        <Receipt className="h-6 w-6 text-blue-500 mr-2" />
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
          Invoice Settings
        </h1>
      </div>

      {/* Breadcrumb */}
      <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-6">
        <span>Settings</span>
        <ChevronRight className="h-4 w-4 mx-1" />
        <span className="text-blue-600 dark:text-blue-400">
          Invoice Settings
        </span>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-8">
          <div>
            {/* Organization Information */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
              <div className="flex items-center mb-4">
                <Building className="h-5 w-5 text-blue-500 mr-2" />
                <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
                  Organization Information
                </h2>
              </div>
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="organizationName"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                  >
                    Organization Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="organizationName"
                    name="organizationName"
                    value={formData.organizationName}
                    onChange={handleInputChange}
                    className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                    placeholder="Enter your organization name"
                  />
                </div>
                <div className="pt-2">
                  <div className="flex items-center mb-3">
                    <MapPin className="h-4 w-4 text-blue-500 mr-2" />
                    <h3 className="text-md font-medium text-gray-800 dark:text-gray-200">
                      Organization Address
                    </h3>
                  </div>
                  <div>
                    <label
                      htmlFor="organizationAddress.street"
                      className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                    >
                      Street Address
                    </label>
                    <input
                      type="text"
                      id="organizationAddress.street"
                      name="organizationAddress.street"
                      value={formData.organizationAddress.street || ""}
                      onChange={handleInputChange}
                      placeholder="Enter street address (optional)"
                      className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                    />
                  </div>
                </div>
                <div className="border-t pt-4 mt-4 border-gray-200 dark:border-gray-700">
                  <h3 className="text-md font-medium text-gray-800 dark:text-gray-200 mb-3">
                    Tax Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="gstNumber"
                        className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                      >
                        GST Number
                      </label>
                      <input
                        type="text"
                        id="gstNumber"
                        name="gstNumber"
                        value={formData.gstNumber}
                        onChange={handleInputChange}
                        className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                        placeholder="Enter GST number"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="panNumber"
                        className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                      >
                        PAN Number
                      </label>
                      <input
                        type="text"
                        id="panNumber"
                        name="panNumber"
                        value={formData.panNumber}
                        onChange={handleInputChange}
                        className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                        placeholder="Enter PAN number"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="taxRate"
                        className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                      >
                        Default Tax Rate (%)
                      </label>
                      <input
                        type="number"
                        id="taxRate"
                        name="taxRate"
                        min="0"
                        max="100"
                        step="0.01"
                        value={formData.taxRate || ""}
                        onChange={handleInputChange}
                        className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                        placeholder="18"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          {/* Terms & Conditions */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">
              Terms & Conditions
            </h2>
            <div className="space-y-4">
              {formData.termsAndConditions.map((term, index) => (
                <div key={index} className="flex items-start">
                  <div className="flex-grow">
                    <div className="flex items-center mb-1">
                      <label
                        htmlFor={`term-${index}`}
                        className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                      >
                        Term {index + 1}
                      </label>
                    </div>
                    <input
                      type="text"
                      id={`term-${index}`}
                      value={term}
                      onChange={(e) => handleTermChange(index, e.target.value)}
                      className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeTerm(index)}
                    disabled={formData.termsAndConditions.length <= 1}
                    className="mt-6 ml-2 p-2 text-red-500 hover:text-red-700 disabled:text-gray-400"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={addTerm}
                className="mt-2 flex items-center text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
              >
                <Plus className="h-4 w-4 mr-1" />
                Add Another Term
              </button>
            </div>
          </div>
          {/* Bank Details */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">
              Bank Details
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="bankName"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Bank Name
                </label>
                <input
                  type="text"
                  id="bankName"
                  name="bankName"
                  value={formData.bankDetails.bankName}
                  onChange={handleBankDetailsChange}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  placeholder="Enter bank name"
                />
              </div>
              <div>
                <label
                  htmlFor="accountNumber"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Account Number
                </label>
                <input
                  type="text"
                  id="accountNumber"
                  name="accountNumber"
                  value={formData.bankDetails.accountNumber}
                  onChange={handleBankDetailsChange}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  placeholder="Enter account number"
                />
              </div>
              <div>
                <label
                  htmlFor="ifscCode"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  IFSC Code
                </label>
                <input
                  type="text"
                  id="ifscCode"
                  name="ifscCode"
                  value={formData.bankDetails.ifscCode}
                  onChange={handleBankDetailsChange}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  placeholder="Enter IFSC code"
                />
              </div>
              <div>
                <label
                  htmlFor="branchName"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Branch Name
                </label>
                <input
                  type="text"
                  id="branchName"
                  name="branchName"
                  value={formData.bankDetails.branchName}
                  onChange={handleBankDetailsChange}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  placeholder="Enter branch name"
                />
              </div>
            </div>
          </div>
          {/* Table Columns */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center">
                <SlidersHorizontal className="h-5 w-5 text-blue-500 mr-2" />
                <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
                  Table Columns
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setItemColumns(DEFAULT_DOCUMENT_COLUMNS)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
              >
                <RotateCcw size={13} /> Reset Defaults
              </button>
            </div>

            <div className="divide-y divide-gray-100 dark:divide-gray-700/60">
              {itemColumns.map((col) => (
                <div
                  key={col.key}
                  className="flex items-center justify-between py-2.5 gap-4"
                >
                  {/* Left: ON/OFF Toggle Switch + Column Name */}
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={col.enabled}
                      onClick={() => {
                        const currentlyEnabled = itemColumns.filter((c) => c.enabled).length;
                        if (col.enabled && currentlyEnabled <= 1) {
                          toast.error("At least one column must be enabled");
                          return;
                        }
                        setItemColumns((prev) =>
                          prev.map((c) =>
                            c.key === col.key ? { ...c, enabled: !c.enabled } : c
                          )
                        );
                      }}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        col.enabled ? "bg-blue-600" : "bg-gray-300 dark:bg-gray-600"
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          col.enabled ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                    <span
                      className={`text-sm font-medium ${
                        col.enabled
                          ? "text-gray-900 dark:text-gray-100"
                          : "text-gray-400 dark:text-gray-500"
                      }`}
                    >
                      {col.hint}
                    </span>
                  </div>

                  {/* Right: Custom Heading Input */}
                  <div className="w-40 sm:w-56">
                    <input
                      type="text"
                      disabled={!col.enabled}
                      value={col.label}
                      onChange={(e) => {
                        const val = e.target.value;
                        setItemColumns((prev) =>
                          prev.map((c) =>
                            c.key === col.key ? { ...c, label: val } : c
                          )
                        );
                      }}
                      placeholder={col.label}
                      className="w-full px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 font-mono text-xs uppercase font-bold tracking-wide disabled:opacity-40 disabled:cursor-not-allowed focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="flex items-center px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-md shadow-sm disabled:bg-blue-400"
            >
              {loading ? (
                <div className="mr-2 animate-spin rounded-full h-4 w-4 border-2 border-t-transparent border-white"></div>
              ) : (
                <Save className="h-5 w-5 mr-2" />
              )}
              Save Settings
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
