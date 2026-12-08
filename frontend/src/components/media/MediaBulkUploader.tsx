import React, { useState, useRef } from "react";
import {
  Upload,
  X,
  FileText,
  Image as ImageIcon,
  FileVideo,
  Check,
  Trash2,
} from "lucide-react";
import { useAppDispatch } from "@/hooks/redux";
import { bulkUploadMedia } from "@/store/slices/mediaSlice";
import { toast } from "@/utils/toast";

interface MediaBulkUploaderProps {
  onSuccess?: () => void;
  allowedTypes?: string[];
}

export const MediaBulkUploader: React.FC<MediaBulkUploaderProps> = ({
  onSuccess,
  allowedTypes = ["image", "video"],
}) => {
  const dispatch = useAppDispatch();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [files, setFiles] = useState<File[]>([]);
  const [fileTypes, setFileTypes] = useState<string[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [uploadType, setUploadType] = useState<string>(
    allowedTypes[0] || "image"
  );
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);

  const handleFilesSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;

    const selectedFiles = Array.from(e.target.files);
    processFiles(selectedFiles);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFiles = Array.from(e.dataTransfer.files);
      processFiles(droppedFiles);
    }
  };

  const processFiles = (selectedFiles: File[]) => {
    // Filter files by allowed types
    const newFiles: File[] = [];
    const newFileTypes: string[] = [];
    const newPreviews: string[] = [];
    const newErrors: string[] = [];

    selectedFiles.forEach((file) => {
      let type = "document";
      if (file.type.startsWith("image/")) {
        type = "image";
      } else if (file.type.startsWith("video/")) {
        type = "video";
      }

      // Check if type is allowed
      if (!allowedTypes.includes(type)) {
        newErrors.push(`${file.name}: File type not allowed.`);
        return;
      }

      newFiles.push(file);
      newFileTypes.push(type);

      // Create preview for image files
      if (type === "image") {
        const reader = new FileReader();
        reader.onload = (event) => {
          const previewUrl = event.target?.result as string;
          setPreviews((prevPreviews) => {
            const index = newFiles.indexOf(file);
            if (index !== -1) {
              const updatedPreviews = [...prevPreviews];
              updatedPreviews[index] = previewUrl;
              return updatedPreviews;
            }
            return prevPreviews;
          });
        };
        reader.readAsDataURL(file);
        newPreviews.push(""); // Placeholder until the preview is loaded
      } else {
        newPreviews.push(""); // No preview for non-image files
      }
    });

    setFiles((prevFiles) => [...prevFiles, ...newFiles]);
    setFileTypes((prevTypes) => [...prevTypes, ...newFileTypes]);
    setPreviews((prevPreviews) => [...prevPreviews, ...newPreviews]);
    setErrors((prevErrors) => [...prevErrors, ...newErrors]);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleRemoveFile = (index: number) => {
    setFiles((prevFiles) => prevFiles.filter((_, i) => i !== index));
    setFileTypes((prevTypes) => prevTypes.filter((_, i) => i !== index));
    setPreviews((prevPreviews) => prevPreviews.filter((_, i) => i !== index));
  };

  const handleRemoveAllFiles = () => {
    setFiles([]);
    setFileTypes([]);
    setPreviews([]);
    setErrors([]);
  };

  const handleUpload = async () => {
    if (files.length === 0) {
      toast.error("Please select at least one file");
      return;
    }

    setUploading(true);
    setProgress(0);

    try {
      // Filter files by selected upload type
      const filteredFiles = files.filter(
        (_, index) => fileTypes[index] === uploadType
      );

      if (filteredFiles.length === 0) {
        toast.error(`No ${uploadType} files selected`);
        setUploading(false);
        return;
      }

      await dispatch(
        bulkUploadMedia({
          files: filteredFiles,
          type: uploadType,
          onProgress: (progress) => setProgress(progress),
        })
      );

      setFiles([]);
      setFileTypes([]);
      setPreviews([]);
      setErrors([]);
      setProgress(0);

      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      console.error("Bulk upload failed:", error);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex flex-col space-y-6">
      {/* Type selector */}
      <div className="flex space-x-2">
        {allowedTypes.map((type) => (
          <button
            key={type}
            className={`px-4 py-2 rounded-lg ${
              uploadType === type
                ? "bg-blue-500 text-white"
                : "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600"
            }`}
            onClick={() => setUploadType(type)}
          >
            {type.charAt(0).toUpperCase() + type.slice(1)}s
          </button>
        ))}
      </div>

      {/* Drop area */}
      <div
        className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center cursor-pointer hover:border-blue-500 dark:hover:border-blue-400 transition-colors"
        onClick={() => fileInputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFilesSelect}
          className="hidden"
          multiple
          accept={allowedTypes
            .map((type) => {
              switch (type) {
                case "image":
                  return "image/*";
                case "video":
                  return "video/*";
                case "document":
                  return ".pdf,.doc,.docx,.txt";
                default:
                  return "*";
              }
            })
            .join(",")}
        />

        <div className="text-center">
          <div className="flex justify-center">
            <Upload size={32} className="text-gray-400" />
          </div>
          <p className="mt-2 text-gray-700 dark:text-gray-300">
            Drag and drop files here or click to browse
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Select multiple files for bulk upload
          </p>
        </div>
      </div>

      {/* File list */}
      {files.length > 0 && (
        <>
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">
              Selected Files ({files.length})
            </h3>
            <button
              onClick={handleRemoveAllFiles}
              className="text-red-500 hover:text-red-600 flex items-center"
            >
              <Trash2 size={16} className="mr-1" />
              Remove All
            </button>
          </div>

          <div className="max-h-80 overflow-y-auto border border-gray-200 dark:border-gray-700 rounded-lg">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Preview
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Size
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {files.map((file, index) => (
                  <tr
                    key={index}
                    className={
                      fileTypes[index] !== uploadType ? "opacity-50" : ""
                    }
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="h-10 w-10 rounded overflow-hidden bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                        {fileTypes[index] === "image" && previews[index] ? (
                          <img
                            src={previews[index]}
                            alt="Preview"
                            className="h-full w-full object-cover"
                          />
                        ) : fileTypes[index] === "video" ? (
                          <FileVideo size={24} className="text-blue-500" />
                        ) : (
                          <FileText size={24} className="text-blue-500" />
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900 dark:text-white truncate max-w-xs">
                        {file.name}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-1 text-xs rounded-full ${
                          fileTypes[index] === "image"
                            ? "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
                            : fileTypes[index] === "video"
                            ? "bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200"
                            : "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200"
                        }`}
                      >
                        {fileTypes[index]}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {(file.size / (1024 * 1024)).toFixed(2)} MB
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => handleRemoveFile(index)}
                        className="text-red-500 hover:text-red-600"
                      >
                        <X size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Error messages */}
      {errors.length > 0 && (
        <div className="bg-red-100 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-300 p-3 rounded-lg">
          <p className="font-medium">The following errors occurred:</p>
          <ul className="list-disc list-inside text-sm mt-1">
            {errors.map((error, index) => (
              <li key={index}>{error}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Upload progress and button */}
      {files.length > 0 && (
        <div className="flex flex-col space-y-4">
          {uploading && (
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
              <div
                className="bg-blue-500 h-2.5 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 text-center">
                {progress}% uploaded
              </p>
            </div>
          )}

          <button
            onClick={handleUpload}
            disabled={
              uploading ||
              files.filter((_, index) => fileTypes[index] === uploadType)
                .length === 0
            }
            className={`w-full py-2 rounded-lg flex items-center justify-center ${
              uploading ||
              files.filter((_, index) => fileTypes[index] === uploadType)
                .length === 0
                ? "bg-gray-300 dark:bg-gray-600 cursor-not-allowed"
                : "bg-blue-500 hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-700 text-white"
            } transition-colors`}
          >
            <Upload size={18} className="mr-2" />
            {uploading
              ? "Uploading..."
              : `Upload ${
                  files.filter((_, index) => fileTypes[index] === uploadType)
                    .length
                } ${uploadType}s`}
          </button>
        </div>
      )}
    </div>
  );
};
