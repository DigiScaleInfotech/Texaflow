import React, { useState, useRef } from "react";
import {
  Upload,
  FileText,
  AlertCircle,
  CheckCircle,
  Download,
  X,
} from "lucide-react";
import {
  parseCSV,
  validateBillData,
  generateBillCSVTemplate,
} from "@/utils/csvHelper";
import { toast } from "@/utils/toast";
import apiService from "@/utils/api";

interface BillCSVImportProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const BillCSVImport: React.FC<BillCSVImportProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{
    total: number;
    processed: number;
    failed: number;
    success: number;
  } | null>(null);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false); // Add state for drag feedback

  if (!isOpen) return null;

  // Process file upload - reusable function for both file select and drop
  const processFile = (selectedFile: File) => {
    // Clear previous errors and results
    setValidationErrors([]);
    setUploadStatus(null);

    // Log file details for debugging
    console.log(
      `Selected file: ${selectedFile.name}, size: ${selectedFile.size} bytes, type: ${selectedFile.type}`
    );

    // Check file type and extension (be more flexible with MIME types)
    const isCSV =
      selectedFile.name.toLowerCase().endsWith(".csv") ||
      selectedFile.type === "text/csv" ||
      selectedFile.type === "application/csv" ||
      selectedFile.type === "application/vnd.ms-excel" ||
      selectedFile.type === "application/x-csv" ||
      selectedFile.type === "text/comma-separated-values" ||
      selectedFile.type === "text/x-csv";

    if (!isCSV) {
      toast.error("Please upload a CSV file (.csv extension)");
      return;
    }

    // Check file size (limit to 5MB)
    if (selectedFile.size > 5 * 1024 * 1024) {
      toast.error("File size exceeds 5MB limit");
      return;
    }

    // Check if file is empty
    if (selectedFile.size === 0) {
      toast.error("File is empty");
      return;
    }

    setFile(selectedFile);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      processFile(selectedFile);
    }
  };

  // Drag event handlers
  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const droppedFiles = Array.from(e.dataTransfer.files);
    if (droppedFiles.length > 0) {
      processFile(droppedFiles[0]); // Process only the first file
    }
  };

  const handleDownloadTemplate = () => {
    try {
      const template = generateBillCSVTemplate();
      const blob = new Blob([template], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "bill_import_template.csv";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url); // Clean up to avoid memory leaks
    } catch (error) {
      console.error("Error generating template:", error);
      toast.error("Failed to generate template");
    }
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error("Please select a file to upload");
      return;
    }

    setIsUploading(true);
    setValidationErrors([]);
    setUploadStatus(null);

    try {
      // Create a file slice for preliminary checking
      const fileSlice = file.slice(0, 1024); // Read first 1KB to check if file is valid
      try {
        // Try to read the slice to verify file is accessible
        const reader = new FileReader();
        await new Promise<void>((resolve, reject) => {
          reader.onload = () => resolve();
          reader.onerror = () =>
            reject(
              new Error(
                "Cannot access file. Please try downloading the template, adding your data, and uploading again."
              )
            );
          reader.readAsText(fileSlice);
        });
      } catch (error) {
        throw new Error(
          "File cannot be read. Please ensure the file is not corrupted or open in another program."
        );
      }

      console.log("Starting CSV parsing...");
      const csvData = await parseCSV(file);
      console.log(`CSV parsed successfully: ${csvData.length} rows`);

      // Validate data
      const { valid, errors, validData } = validateBillData(csvData);

      if (!valid) {
        setValidationErrors(errors);
        toast.error(`CSV validation failed with ${errors.length} errors`);
        return;
      }

      // Initialize upload status
      setUploadStatus({
        total: validData.length,
        processed: 0,
        failed: 0,
        success: 0,
      });

      // Upload bills via bulk import endpoint
      const response = await apiService.post("/bills/bulk-import", {
        bills: validData,
      });

      if (response.data && response.data.results) {
        setUploadStatus({
          total: response.data.results.total,
          processed: response.data.results.total,
          success: response.data.results.success,
          failed: response.data.results.failed,
        });

        if (response.data.results.success > 0) {
          toast.success(
            `Successfully imported ${response.data.results.success} bills`
          );
          onSuccess();
        }

        if (response.data.results.failed > 0) {
          toast.error(`Failed to import ${response.data.results.failed} bills`);
        }
      } else {
        toast.warning("Import completed, but no result details were returned");
      }
    } catch (error: any) {
      console.error("Error processing CSV:", error);
      toast.error(
        `Error processing CSV file: ${error.message || "Unknown error"}`
      );
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Import Bills from CSV
            </h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
            >
              <X size={20} />
            </button>
          </div>

          <div className="mb-6">
            <p className="text-gray-600 dark:text-gray-300 mb-2">
              Upload a CSV file to bulk import bills. Make sure your CSV file
              follows the required format.
            </p>
            <button
              onClick={handleDownloadTemplate}
              className="text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 flex items-center gap-1 text-sm"
            >
              <Download size={16} />
              Download CSV Template
            </button>
          </div>

          <div className="mb-6">
            <div
              className={`border-2 border-dashed ${
                isDragging
                  ? "border-blue-500 dark:border-blue-400 bg-blue-50 dark:bg-blue-900/20"
                  : "border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700/30"
              } rounded-lg p-8 text-center cursor-pointer transition-colors`}
              onClick={() => fileInputRef.current?.click()}
              onDragEnter={handleDragEnter}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept=".csv,text/csv,application/vnd.ms-excel"
              />
              <FileText
                size={40}
                className={`mx-auto mb-4 ${
                  isDragging
                    ? "text-blue-500 dark:text-blue-400"
                    : "text-gray-400 dark:text-gray-500"
                }`}
              />
              {file ? (
                <div>
                  <p className="text-gray-800 dark:text-gray-200 font-medium">
                    {file.name}
                  </p>
                  <p className="text-gray-500 dark:text-gray-400 text-sm">
                    {(file.size / 1024).toFixed(2)} KB
                  </p>
                </div>
              ) : (
                <div>
                  <p className="text-gray-800 dark:text-gray-200 font-medium">
                    {isDragging
                      ? "Drop your CSV file here"
                      : "Click to select a CSV file"}
                  </p>
                  <p className="text-gray-500 dark:text-gray-400 text-sm">
                    or drag and drop here
                  </p>
                </div>
              )}
            </div>
          </div>

          {validationErrors.length > 0 && (
            <div className="mb-6">
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                <div className="flex items-start gap-2 mb-2">
                  <AlertCircle
                    size={20}
                    className="text-red-500 flex-shrink-0 mt-0.5"
                  />
                  <h3 className="text-red-800 dark:text-red-400 font-medium">
                    Validation Errors ({validationErrors.length})
                  </h3>
                </div>
                <div className="max-h-40 overflow-y-auto pl-7 text-sm text-red-700 dark:text-red-300">
                  <ul className="list-disc pl-5 space-y-1">
                    {validationErrors.map((error, index) => (
                      <li key={index}>{error}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {uploadStatus && (
            <div className="mb-6">
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <h3 className="text-blue-800 dark:text-blue-400 font-medium mb-2">
                  Upload Progress
                </h3>
                <div className="mb-2">
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                    <div
                      className="bg-blue-500 h-2.5 rounded-full"
                      style={{
                        width: `${Math.round(
                          (uploadStatus.processed / uploadStatus.total) * 100
                        )}%`,
                      }}
                    ></div>
                  </div>
                </div>
                <div className="text-sm text-gray-700 dark:text-gray-300 flex justify-between">
                  <div>
                    Processed: {uploadStatus.processed}/{uploadStatus.total}
                  </div>
                  <div className="flex gap-4">
                    <span className="text-green-500 flex items-center gap-1">
                      <CheckCircle size={16} /> {uploadStatus.success}{" "}
                      successful
                    </span>
                    {uploadStatus.failed > 0 && (
                      <span className="text-red-500 flex items-center gap-1">
                        <AlertCircle size={16} /> {uploadStatus.failed} failed
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              Cancel
            </button>
            <button
              onClick={handleUpload}
              disabled={!file || isUploading}
              className={`px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center gap-2 ${
                !file || isUploading ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              {isUploading ? (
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
                  Processing...
                </>
              ) : (
                <>
                  <Upload size={16} />
                  Upload & Import
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BillCSVImport;
