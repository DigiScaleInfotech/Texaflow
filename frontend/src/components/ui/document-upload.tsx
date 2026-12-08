"use client";

import React, { useState, useRef } from "react";
import { FileText, Upload, X, Check, AlertCircle } from "lucide-react";

interface DocumentUploadProps {
  label: string;
  description?: string;
  required?: boolean;
  accept?: string;
  onChange: (file: File | null) => void;
  error?: string;
}

export function DocumentUpload({
  label,
  description,
  required = false,
  accept = ".pdf,.doc,.docx,.jpg,.jpeg,.png",
  onChange,
  error,
}: DocumentUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] || null;
    if (selectedFile) {
      setFile(selectedFile);
      onChange(selectedFile);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      // Check file type against accept attribute
      const fileType = droppedFile.type;
      const fileExtension = `.${droppedFile.name
        .split(".")
        .pop()
        ?.toLowerCase()}`;

      const acceptTypes = accept.split(",");
      const isAccepted = acceptTypes.some((type) => {
        if (type.startsWith(".")) {
          return fileExtension === type.toLowerCase();
        } else {
          return fileType.includes(type);
        }
      });

      if (isAccepted) {
        setFile(droppedFile);
        onChange(droppedFile);
      } else {
        alert(`Invalid file type. Please upload ${accept} files only.`);
      }
    }
  };

  const handleRemoveFile = () => {
    setFile(null);
    onChange(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const getFileIcon = () => {
    if (!file) return null;

    const extension = file.name.split(".").pop()?.toLowerCase();

    if (["jpg", "jpeg", "png", "gif"].includes(extension || "")) {
      return (
        <img
          src={URL.createObjectURL(file)}
          alt="Preview"
          className="h-10 w-10 object-cover rounded"
        />
      );
    }

    return <FileText className="h-10 w-10 text-blue-500" />;
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      </div>

      {description && (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {description}
        </p>
      )}

      {file ? (
        <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg">
          <div className="flex items-center space-x-3">
            {getFileIcon()}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                {file.name}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {(file.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleRemoveFile}
            className="p-1 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <div
          className={`border-2 border-dashed rounded-lg p-6 text-center hover:bg-gray-50 dark:hover:bg-gray-900/50 transition-colors cursor-pointer ${
            isDragging
              ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
              : "border-gray-300 dark:border-gray-700"
          } ${error ? "border-red-300 dark:border-red-700" : ""}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            accept={accept}
          />
          <div className="space-y-2">
            <div className="flex justify-center">
              <Upload className="h-10 w-10 text-gray-400 dark:text-gray-500" />
            </div>
            <div className="flex flex-col space-y-1">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Drag & drop your file here, or click to browse
              </span>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                Supported formats: PDF, DOC, DOCX, JPG, PNG
              </span>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-center text-sm text-red-600 dark:text-red-400 mt-1">
          <AlertCircle size={14} className="mr-1" />
          {error}
        </div>
      )}
    </div>
  );
}
