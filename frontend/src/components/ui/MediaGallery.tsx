import React, { useState, useEffect } from "react";
import {
  Grid,
  List,
  Image as ImageIcon,
  FileVideo,
  File,
  Trash2,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { fetchMedia, deleteMedia } from "@/store/slices/mediaSlice";
import { formatFileSize, formatDate } from "@/utils/formatters";
import Image from "next/image";
import Pagination from "./Pagination";
import { toast } from "@/utils/toast";

interface MediaGalleryProps {
  onSelect?: (media: any) => void;
  allowMultiple?: boolean;
  maxSelections?: number;
  allowedTypes?: string[];
  showDelete?: boolean;
  emptyMessage?: string;
}

export const MediaGallery: React.FC<MediaGalleryProps> = ({
  onSelect,
  allowMultiple = false,
  maxSelections = 10,
  allowedTypes = ["image", "video", "document"],
  showDelete = false,
  emptyMessage = "No media found",
}) => {
  const dispatch = useAppDispatch();
  const { items, loading, pagination } = useAppSelector((state) => state.media);

  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");

  // Fetch media on mount and when filters change
  useEffect(() => {
    loadMedia();
  }, [pagination.page, typeFilter, searchTerm]);

  // Debounce search
  useEffect(() => {
    const handler = setTimeout(() => {
      if (searchTerm) {
        loadMedia();
      }
    }, 500);

    return () => clearTimeout(handler);
  }, [searchTerm]);

  const loadMedia = () => {
    const params: any = {
      page: pagination.page,
      limit: pagination.limit,
    };

    if (typeFilter !== "all") {
      params.type = typeFilter;
    }

    if (searchTerm) {
      params.search = searchTerm;
    }

    dispatch(fetchMedia(params));
  };

  const handlePageChange = (newPage: number) => {
    dispatch(
      fetchMedia({
        page: newPage,
        limit: pagination.limit,
        type: typeFilter !== "all" ? typeFilter : undefined,
        search: searchTerm || undefined,
      })
    );
  };

  const handleSelectItem = (mediaId: string) => {
    if (!allowMultiple) {
      // Single selection mode
      const selectedMedia = items.find((item) => item.id === mediaId);
      setSelectedItems([mediaId]);

      if (onSelect && selectedMedia) {
        onSelect(selectedMedia);
      }
    } else {
      // Multiple selection mode
      if (selectedItems.includes(mediaId)) {
        // Deselect
        setSelectedItems((prev) => prev.filter((id) => id !== mediaId));
      } else {
        // Select if under max
        if (selectedItems.length < maxSelections) {
          setSelectedItems((prev) => [...prev, mediaId]);
        } else {
          toast.info(`You can only select up to ${maxSelections} items`);
        }
      }
    }
  };

  const handleDeleteMedia = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();

    if (window.confirm("Are you sure you want to delete this media?")) {
      try {
        await dispatch(deleteMedia(id)).unwrap();
        toast.success("Media deleted successfully");
        setSelectedItems((prev) => prev.filter((itemId) => itemId !== id));
      } catch (error) {
        toast.error("Failed to delete media");
      }
    }
  };

  const getMediaPreview = (item: any) => {
    const { type, url } = item;

    if (type === "image") {
      return (
        <div className="relative w-full h-full">
          <Image
            src={url}
            alt={item.name || "Image"}
            fill
            className="object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src = "/placeholder-image.png";
            }}
          />
        </div>
      );
    } else if (type === "video") {
      return (
        <div className="flex items-center justify-center h-full w-full bg-gray-800">
          <FileVideo size={40} className="text-gray-300" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
              <div className="w-0 h-0 border-t-6 border-t-transparent border-l-10 border-l-white border-b-6 border-b-transparent ml-1"></div>
            </div>
          </div>
        </div>
      );
    } else {
      return (
        <div className="flex flex-col items-center justify-center h-full">
          <File size={40} className="text-gray-400" />
          <span className="text-xs text-gray-500 mt-1">{type}</span>
        </div>
      );
    }
  };

  // Filter items by allowed types
  const filteredItems = items.filter((item) =>
    allowedTypes.includes(item.type)
  );

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap gap-3 items-center justify-between pb-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setViewMode("grid")}
            className={`p-2 rounded-md ${
              viewMode === "grid"
                ? "bg-blue-500 text-white"
                : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300"
            }`}
          >
            <Grid size={18} />
          </button>
          <button
            onClick={() => setViewMode("list")}
            className={`p-2 rounded-md ${
              viewMode === "list"
                ? "bg-blue-500 text-white"
                : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300"
            }`}
          >
            <List size={18} />
          </button>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="ml-2 p-2 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300"
          >
            <option value="all">All Types</option>
            {allowedTypes.includes("image") && (
              <option value="image">Images</option>
            )}
            {allowedTypes.includes("video") && (
              <option value="video">Videos</option>
            )}
            {allowedTypes.includes("document") && (
              <option value="document">Documents</option>
            )}
          </select>
        </div>

        <div className="relative">
          <input
            type="text"
            placeholder="Search media..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8 py-2 pr-4 w-full sm:w-64 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300"
          />
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4 absolute left-2.5 top-3 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
      </div>

      {loading && items.length === 0 ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="text-center py-12">
          <div className="mx-auto w-12 h-12 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4">
            <File size={24} className="text-gray-400" />
          </div>
          <p className="text-gray-500 dark:text-gray-400">{emptyMessage}</p>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              onClick={() => handleSelectItem(item.id)}
              className={`relative border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden group cursor-pointer h-36 transition-all ${
                selectedItems.includes(item.id)
                  ? "ring-2 ring-blue-500"
                  : "hover:border-blue-400 dark:hover:border-blue-500"
              }`}
            >
              {/* Media preview */}
              <div className="h-full bg-gray-100 dark:bg-gray-900 flex items-center justify-center">
                {getMediaPreview(item)}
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
                  {showDelete && (
                    <button
                      onClick={(e) => handleDeleteMedia(item.id, e)}
                      className="text-red-400 hover:text-red-300"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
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
            </div>
          ))}
        </div>
      ) : (
        <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  File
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
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Date
                </th>
                {showDelete && (
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {filteredItems.map((item) => (
                <tr
                  key={item.id}
                  onClick={() => handleSelectItem(item.id)}
                  className={`hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer ${
                    selectedItems.includes(item.id)
                      ? "bg-blue-50 dark:bg-blue-900/20"
                      : ""
                  }`}
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="h-10 w-10 rounded-md overflow-hidden bg-gray-100 dark:bg-gray-700 flex-shrink-0">
                      {item.type === "image" ? (
                        <Image
                          src={item.url}
                          alt={item.name || ""}
                          width={40}
                          height={40}
                          className="h-full w-full object-cover"
                        />
                      ) : item.type === "video" ? (
                        <div className="h-full w-full flex items-center justify-center bg-gray-800">
                          <FileVideo size={20} className="text-gray-300" />
                        </div>
                      ) : (
                        <div className="h-full w-full flex items-center justify-center bg-gray-100 dark:bg-gray-700">
                          <File
                            size={20}
                            className="text-gray-500 dark:text-gray-400"
                          />
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                      {item.name || item.originalName}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        item.type === "image"
                          ? "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300"
                          : item.type === "video"
                          ? "bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300"
                          : "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300"
                      }`}
                    >
                      {item.type}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    {formatFileSize(item.size || 0)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    {formatDate(item.createdAt)}
                  </td>
                  {showDelete && (
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={(e) => handleDeleteMedia(item.id, e)}
                        className="text-red-500 hover:text-red-600"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="pt-4 flex justify-center">
          <Pagination
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={handlePageChange}
          />
        </div>
      )}

      {/* Selection info - only show in multiple selection mode */}
      {allowMultiple && selectedItems.length > 0 && (
        <div className="px-4 py-3 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 text-sm text-gray-700 dark:text-gray-300">
          {selectedItems.length} item{selectedItems.length !== 1 ? "s" : ""}{" "}
          selected
        </div>
      )}
    </div>
  );
};
