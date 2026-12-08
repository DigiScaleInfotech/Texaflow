import React, { useState, useEffect, useCallback } from "react";
import {
  X,
  Upload,
  Image as ImageIcon,
  FileVideo,
  Trash2,
  Search,
  Filter,
  Loader,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/store";
import {
  fetchMedia,
  setSelectedMedia,
  deleteMedia,
  setPage,
} from "@/store/slices/mediaSlice";
import { MediaUploader } from "./MediaUploader";
import { MediaBulkUploader } from "./MediaBulkUploader";
import { toast } from "@/utils/toast";
import { formatFileSize } from "@/utils/formatters";
import Image from "next/image";
import Pagination from "../ui/Pagination";
import { motion, AnimatePresence } from "framer-motion";

interface MediaManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect?: (media: any) => void;
  allowMultiple?: boolean;
  allowedTypes?: string[];
  title?: string;
}

export const MediaManagerModal: React.FC<MediaManagerModalProps> = ({
  isOpen,
  onClose,
  onSelect,
  allowMultiple = false,
  allowedTypes = ["image", "video"],
  title = "Media Manager",
}) => {
  const dispatch = useAppDispatch();

  // Add default values to handle initial undefined state
  const mediaState = useAppSelector((state) => state.media) || {
    items: [],
    loading: false,
    pagination: { page: 1, limit: 20, total: 0, totalPages: 1 },
  };
  const {
    items = [],
    loading = false,
    pagination = { page: 1, limit: 20, total: 0, totalPages: 1 },
  } = mediaState;

  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<"library" | "upload" | "bulk">(
    "library"
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [error, setError] = useState<string | null>(null);

  // Fetch media when component mounts or filtering changes
  useEffect(() => {
    if (isOpen) {
      loadMedia();
    }
  }, [isOpen, pagination.page, typeFilter, debouncedSearch]);

  // Debounce search term
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 500);

    return () => {
      clearTimeout(handler);
    };
  }, [searchTerm]);

  const loadMedia = useCallback(() => {
    setError(null);

    try {
      const params: any = {
        page: pagination.page,
        limit: pagination.limit,
      };

      if (typeFilter !== "all") {
        params.type = typeFilter;
      }

      if (debouncedSearch) {
        params.search = debouncedSearch;
      }

      console.log("Fetching media with params:", params);
      dispatch(fetchMedia(params));
    } catch (err) {
      console.error("Error loading media:", err);
      setError("Failed to load media");
    }
  }, [
    dispatch,
    pagination.page,
    pagination.limit,
    typeFilter,
    debouncedSearch,
  ]);

  const handlePageChange = (newPage: number) => {
    dispatch(setPage(newPage));
  };

  const handleSelectItem = (mediaId: string) => {
    if (!allowMultiple) {
      // Single selection mode
      setSelectedItems([mediaId]);

      // If onSelect provided, immediately select the item
      if (onSelect) {
        const selectedMedia = items.find((item) => item.id === mediaId);
        if (selectedMedia) {
          onSelect(selectedMedia);
          onClose();
        }
      }
    } else {
      // Multiple selection mode
      setSelectedItems((prev) =>
        prev.includes(mediaId)
          ? prev.filter((id) => id !== mediaId)
          : [...prev, mediaId]
      );
    }
  };

  const handleConfirmSelection = () => {
    if (selectedItems.length === 0) {
      toast.error("Please select at least one media item");
      return;
    }

    if (onSelect) {
      if (allowMultiple) {
        const selectedMedia = items.filter((item) =>
          selectedItems.includes(item.id)
        );
        onSelect(selectedMedia);
      } else {
        const selectedMedia = items.find(
          (item) => item.id === selectedItems[0]
        );
        onSelect(selectedMedia);
      }
      onClose();
    }
  };

  const handleDeleteMedia = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm("Are you sure you want to delete this media?")) {
      try {
        await dispatch(deleteMedia(id)).unwrap();
        setSelectedItems((prev) => prev.filter((itemId) => itemId !== id));
        toast.success("Media deleted successfully");
      } catch (error) {
        toast.error("Failed to delete media");
      }
    }
  };

  const handleUploadSuccess = () => {
    // Switch back to library tab after successful upload
    setActiveTab("library");
    loadMedia();
  };

  console.log("Current media items:", items);
  console.log("Media pagination:", pagination);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center -top-10 bg-black/50">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] flex flex-col"
      >
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            {title}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            <X size={24} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 dark:border-gray-700">
          <button
            type="button"
            className={`px-4 py-2 font-medium text-sm ${
              activeTab === "library"
                ? "border-b-2 border-blue-500 text-blue-600 dark:text-blue-400"
                : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            }`}
            onClick={() => setActiveTab("library")}
          >
            Media Library
          </button>
          <button
            type="button"
            className={`px-4 py-2 font-medium text-sm ${
              activeTab === "upload"
                ? "border-b-2 border-blue-500 text-blue-600 dark:text-blue-400"
                : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            }`}
            onClick={() => setActiveTab("upload")}
          >
            Upload New
          </button>
          <button
            type="button"
            className={`px-4 py-2 font-medium text-sm ${
              activeTab === "bulk"
                ? "border-b-2 border-blue-500 text-blue-600 dark:text-blue-400"
                : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            }`}
            onClick={() => setActiveTab("bulk")}
          >
            Bulk Upload
          </button>
        </div>

        {/* Content area */}
        <div className="flex-1 overflow-hidden flex flex-col">
          {activeTab === "library" && (
            <>
              {/* Search and filter */}
              <div className="p-4 flex items-center space-x-4">
                <div className="flex-1 relative">
                  <input
                    type="text"
                    placeholder="Search media..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  />
                  <Search
                    className="absolute left-3 top-2.5 text-gray-400"
                    size={20}
                  />
                </div>
                <div className="relative">
                  <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white appearance-none"
                  >
                    <option value="all">All Types</option>
                    <option value="image">Images</option>
                    <option value="video">Videos</option>
                    <option value="document">Documents</option>
                  </select>
                  <Filter
                    className="absolute left-3 top-2.5 text-gray-400"
                    size={20}
                  />
                </div>
              </div>

              {/* Media grid */}
              <div className="flex-1 overflow-y-auto p-4">
                {loading ? (
                  <div className="flex justify-center items-center h-64">
                    <Loader className="animate-spin text-blue-500" size={40} />
                  </div>
                ) : error ? (
                  <div className="flex flex-col justify-center items-center h-64 text-red-500">
                    <p>{error}</p>
                    <button
                      onClick={loadMedia}
                      className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                    >
                      Try Again
                    </button>
                  </div>
                ) : !items || items.length === 0 ? (
                  <div className="flex flex-col justify-center items-center h-64 text-gray-500 dark:text-gray-400">
                    <ImageIcon size={48} className="mb-4 opacity-50" />
                    <p>No media found</p>
                    <button
                      onClick={() => setActiveTab("upload")}
                      className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                    >
                      Upload Media
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    <AnimatePresence>
                      {items.map((item) => (
                        <motion.div
                          key={item.id}
                          layout
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          className={`relative border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden group cursor-pointer ${
                            selectedItems.includes(item.id)
                              ? "ring-2 ring-blue-500"
                              : ""
                          }`}
                          onClick={() => handleSelectItem(item.id)}
                        >
                          {/* Media preview */}
                          <div className="h-32 bg-gray-100 dark:bg-gray-900 flex items-center justify-center">
                            {item.type === "image" ? (
                              <div className="relative w-full h-full">
                                <Image
                                  src={item.url}
                                  alt={item.name || "Image"}
                                  fill
                                  className="object-cover"
                                  unoptimized={true}
                                  onError={(e) => {
                                    console.error(
                                      "Image failed to load:",
                                      item.url
                                    );
                                    (e.target as HTMLImageElement).src =
                                      "/placeholder-image.png";
                                  }}
                                />
                              </div>
                            ) : item.type === "video" ? (
                              <div className="w-full h-full relative">
                                {/* Video thumbnail */}
                                <div className="absolute inset-0 flex items-center justify-center bg-gray-800">
                                  <FileVideo
                                    size={40}
                                    className="text-gray-300"
                                  />
                                </div>
                                {/* Play button overlay */}
                                <div className="absolute inset-0 flex items-center justify-center">
                                  <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                                    <div className="w-0 h-0 border-t-8 border-t-transparent border-l-12 border-l-white border-b-8 border-b-transparent ml-1"></div>
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div className="flex flex-col items-center justify-center">
                                <FileVideo
                                  size={40}
                                  className="text-gray-400"
                                />
                                <span className="text-xs text-gray-500 mt-1">
                                  {item.type || "Unknown"}
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Info overlay on hover */}
                          <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white p-2 transform transition-transform translate-y-full group-hover:translate-y-0">
                            <div className="truncate text-sm">
                              {item.name || item.originalName}
                            </div>
                            <div className="flex justify-between items-center mt-1">
                              <span className="text-xs opacity-75">
                                {formatFileSize(item.size || 0)}
                              </span>
                              <button
                                onClick={(e) => handleDeleteMedia(item.id, e)}
                                className="text-red-400 hover:text-red-300"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </div>

                          {/* Selection checkmark */}
                          {selectedItems.includes(item.id) && (
                            <div className="absolute top-2 right-2 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-4 w-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M5 13l4 4L19 7"
                                />
                              </svg>
                            </div>
                          )}
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                )}
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                  <Pagination
                    currentPage={pagination.page}
                    totalPages={pagination.totalPages}
                    onPageChange={handlePageChange}
                  />
                </div>
              )}
            </>
          )}

          {activeTab === "upload" && (
            <div className="flex-1 p-4 overflow-y-auto">
              <MediaUploader
                onSuccess={handleUploadSuccess}
                allowedTypes={allowedTypes}
              />
            </div>
          )}

          {activeTab === "bulk" && (
            <div className="flex-1 p-4 overflow-y-auto">
              <MediaBulkUploader
                onSuccess={handleUploadSuccess}
                allowedTypes={allowedTypes}
              />
            </div>
          )}
        </div>

        {/* Footer */}
        {activeTab === "library" && (
          <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex justify-between items-center">
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {selectedItems.length} item{selectedItems.length !== 1 ? "s" : ""}{" "}
              selected
            </div>
            <div className="flex space-x-2">
              <button
                onClick={onClose}
                className="px-4 py-2 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmSelection}
                type="button"
                disabled={selectedItems.length === 0}
                className={`px-4 py-2 rounded-lg ${
                  selectedItems.length === 0
                    ? "bg-blue-400 cursor-not-allowed"
                    : "bg-blue-500 hover:bg-blue-600"
                } text-white transition-colors`}
              >
                {allowMultiple ? "Select Items" : "Select Item"}
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};
