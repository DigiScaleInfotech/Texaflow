import React, { useState, useRef } from "react";
import {
  Upload,
  X,
  FileText,
  Image as ImageIcon,
  FileVideo,
} from "lucide-react";
import { useAppDispatch } from "@/hooks/redux";
import { uploadMedia } from "@/store/slices/mediaSlice";

interface MediaUploaderProps {
  onSuccess?: () => void;
  allowedTypes?: string[];
}

export const MediaUploader: React.FC<MediaUploaderProps> = ({
  onSuccess,
  allowedTypes = ["image", "video"],
}) => {
  const dispatch = useAppDispatch();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileType, setFileType] = useState<string>("");
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    // Validate file type
    let type = "document";
    if (selectedFile.type.startsWith("image/")) {
      type = "image";
    } else if (selectedFile.type.startsWith("video/")) {
      type = "video";
    }

    // Check if type is allowed
    if (!allowedTypes.includes(type)) {
      setError(
        `File type not allowed. Allowed types: ${allowedTypes.join(", ")}`
      );
      return;
    }

    setError(null);
    setFile(selectedFile);
    setFileType(type);

    // Create preview for image files
    if (type === "image") {
      const reader = new FileReader();
      reader.onload = (event) => {
        setPreview(event.target?.result as string);
      };
      reader.readAsDataURL(selectedFile);
    } else {
      setPreview(null);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFile = e.dataTransfer.files[0];

      // Validate file type
      let type = "document";
      if (droppedFile.type.startsWith("image/")) {
        type = "image";
      } else if (droppedFile.type.startsWith("video/")) {
        type = "video";
      }

      // Check if type is allowed
      if (!allowedTypes.includes(type)) {
        setError(
          `File type not allowed. Allowed types: ${allowedTypes.join(", ")}`
        );
        return;
      }

      setError(null);
      setFile(droppedFile);
      setFileType(type);

      // Create preview for image files
      if (type === "image") {
        const reader = new FileReader();
        reader.onload = (event) => {
          setPreview(event.target?.result as string);
        };
        reader.readAsDataURL(droppedFile);
      } else {
        setPreview(null);
      }
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    setProgress(0);

    try {
      await dispatch(
        uploadMedia({
          file,
          type: fileType,
          onProgress: (progress) => setProgress(progress),
        })
      );

      setFile(null);
      setPreview(null);
      setProgress(0);

      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      console.error("Upload failed:", error);
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveFile = () => {
    setFile(null);
    setPreview(null);
    setError(null);
  };

  const renderFilePreview = () => {
    if (!file) return null;

    if (fileType === "image" && preview) {
      return (
        <div className="relative w-full max-w-md mx-auto">
          <img
            src={preview}
            alt="Preview"
            className="w-full rounded-lg h-auto max-h-[400px] object-contain"
          />
          <button
            onClick={handleRemoveFile}
            className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      );
    }

    if (fileType === "video") {
      return (
        <div className="relative w-full max-w-md mx-auto flex items-center justify-center border border-gray-200 dark:border-gray-700 rounded-lg p-8">
          <FileVideo size={48} className="text-blue-500" />
          <div className="ml-4">
            <p className="font-medium text-gray-900 dark:text-white">
              {file.name}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {(file.size / (1024 * 1024)).toFixed(2)} MB
            </p>
          </div>
          <button
            onClick={handleRemoveFile}
            className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      );
    }

    return (
      <div className="relative w-full max-w-md mx-auto flex items-center justify-center border border-gray-200 dark:border-gray-700 rounded-lg p-8">
        <FileText size={48} className="text-blue-500" />
        <div className="ml-4">
          <p className="font-medium text-gray-900 dark:text-white">
            {file.name}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {(file.size / (1024 * 1024)).toFixed(2)} MB
          </p>
        </div>
        <button
          onClick={handleRemoveFile}
          className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
        >
          <X size={16} />
        </button>
      </div>
    );
  };

  return (
    <div className="flex flex-col space-y-6">
      <div
        className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center cursor-pointer hover:border-blue-500 dark:hover:border-blue-400 transition-colors"
        onClick={() => fileInputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileSelect}
          className="hidden"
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

        {file ? (
          renderFilePreview()
        ) : (
          <div className="text-center">
            <div className="flex justify-center">
              {allowedTypes.includes("image") && (
                <ImageIcon size={32} className="text-gray-400 mr-2" />
              )}
              {allowedTypes.includes("video") && (
                <FileVideo size={32} className="text-gray-400" />
              )}
            </div>
            <p className="mt-2 text-gray-700 dark:text-gray-300">
              Drag and drop a file here or click to browse
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Allowed types: {allowedTypes.join(", ")}
            </p>
          </div>
        )}
      </div>

      {error && (
        <div className="bg-red-100 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-300 p-3 rounded-lg">
          {error}
        </div>
      )}

      {file && (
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
            disabled={uploading}
            className={`w-full py-2 rounded-lg flex items-center justify-center ${
              uploading
                ? "bg-gray-300 dark:bg-gray-600 cursor-not-allowed"
                : "bg-blue-500 hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-700 text-white"
            } transition-colors`}
          >
            <Upload size={18} className="mr-2" />
            {uploading ? "Uploading..." : "Upload File"}
          </button>
        </div>
      )}
    </div>
  );
};
