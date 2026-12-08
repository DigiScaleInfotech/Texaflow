"use client";

import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import {
  ChevronDown,
  ChevronRight,
  Plus,
  Search,
  Edit,
  Trash,
  Tag,
  Save,
  X,
  FolderPlus,
  Loader,
  AlertTriangle,
} from "lucide-react";
import Link from "next/link";
import { toast } from "@/utils/toast";
import { useAppDispatch, useAppSelector } from "@/store/store";
import {
  fetchCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "@/store/slices/categorySlice";
import { CategoryForm } from "@/components/inventory/CategoryForm";
import { CategoryTreeView } from "@/components/inventory/CategoryTreeView";
import apiService from "@/utils/api";

export default function CategoriesPage() {
  const dispatch = useAppDispatch();

  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<any>(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState<string | null>(
    null
  );
  const [viewMode, setViewMode] = useState<"list" | "node">("list"); // Changed "tree" to "node"

  // Function to fetch categories data
  const fetchCategoriesData = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await apiService.get("/categories");
      console.log("Categories API response:", response);

      if (!Array.isArray(response.data.categories)) {
        console.error("API did not return categories array:", response.data);
        setError("Invalid data received from server");
        return;
      }

      console.log("Returning categories array:", response.data.categories);
      setCategories(response.data.categories);
    } catch (error: any) {
      console.error("Error fetching categories:", error);
      setError(error.response?.data?.message || "Failed to fetch categories");
    } finally {
      setLoading(false);
    }
  };

  // Initial data fetch
  useEffect(() => {
    fetchCategoriesData();
  }, []);

  console.log("Categories:", categories);

  const filteredCategories = useMemo(() => {
    if (!categories) return [];
    if (!searchQuery.trim()) {
      return categories;
    }
    return categories.filter(
      (category) =>
        category.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        category.description
          ?.toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        category.code?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery, categories]);

  const handleOpenAddModal = (parentId?: string) => {
    setEditingCategory(null);
    setSelectedParentId(parentId || ""); // Store selected parent ID
    setIsAddModalOpen(true);
  };

  const handleEditCategory = (category: any) => {
    setEditingCategory(category);
    setSelectedParentId(""); // Reset selected parent ID when editing
    setIsAddModalOpen(true);
  };

  // Add state to store selected parent ID
  const [selectedParentId, setSelectedParentId] = useState<string>("");

  const handleDeleteCategory = async (id: string) => {
    try {
      await dispatch(deleteCategory(id)).unwrap();
      toast.success("Category deleted successfully");
      setDeleteConfirmation(null);
      // Refresh data after deletion
      fetchCategoriesData();
    } catch (error: any) {
      toast.error(error || "Failed to delete category");
    }
  };

  const handleSaveCategory = async (categoryData: any) => {
    try {
      if (editingCategory) {
        await dispatch(
          updateCategory({ id: editingCategory.id, categoryData })
        ).unwrap();
        toast.success("Category updated successfully");
      } else {
        await dispatch(createCategory(categoryData));
        toast.success("Category created successfully");
      }
      setIsAddModalOpen(false);
      // Refresh data after creation/update
      fetchCategoriesData();
    } catch (error: any) {
      toast.error(error || "Failed to save category");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div className="flex flex-wrap gap-2 justify-between items-center">
        {" "}
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Category Management
        </h1>
        <button
          onClick={() => handleOpenAddModal()}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2"
        >
          <Plus size={20} />
          Add Category
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <Search
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
            size={20}
          />
          <input
            type="text"
            placeholder="Search categories..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setViewMode("list")}
            className={`px-4 py-2 border rounded-lg transition-colors ${
              viewMode === "list"
                ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800"
                : "border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300"
            }`}
          >
            List View
          </button>
          <button
            onClick={() => setViewMode("node")}
            className={`px-4 py-2 border rounded-lg transition-colors ${
              viewMode === "node"
                ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800"
                : "border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300"
            }`}
          >
            Node View
          </button>
        </div>
      </div>
      <div className="glass-card p-4 rounded-xl">
        {deleteConfirmation && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                Confirm Deletion
              </h3>
              <p className="text-gray-600 dark:text-gray-300 mb-6">
                Are you sure you want to delete this category? All associated
                products will lose their category assignment.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setDeleteConfirmation(null)}
                  className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300"
                >
                  Cancel
                </button>
                <button
                  onClick={() =>
                    deleteConfirmation &&
                    handleDeleteCategory(deleteConfirmation)
                  }
                  className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                >
                  Delete Category
                </button>
              </div>
            </div>
          </div>
        )}

        {isAddModalOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-lg w-full">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                  {editingCategory
                    ? "Edit Category"
                    : selectedParentId
                    ? "Add Subcategory"
                    : "Add New Category"}
                </h3>
                <button
                  onClick={() => setIsAddModalOpen(false)}
                  className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                >
                  <X size={20} />
                </button>
              </div>

              <CategoryForm
                initialData={editingCategory}
                parentCategories={
                  categories?.filter((c) => !c.parentCategoryId) || []
                }
                preSelectedParentId={selectedParentId}
                onSave={handleSaveCategory}
                onCancel={() => setIsAddModalOpen(false)}
                isSubmitting={loading}
              />
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-10">
            <Loader className="animate-spin mr-2" size={20} />
            <span>Loading categories...</span>
          </div>
        ) : error ? (
          <div className="flex items-center justify-center py-10 text-red-500">
            <AlertTriangle className="mr-2" size={20} />
            <span>{error}</span>
          </div>
        ) : viewMode === "list" ? (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-800">
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                    Description
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                    Parent Category
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                    Products
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                {filteredCategories.length > 0 ? (
                  filteredCategories.map((category) => (
                    <tr
                      key={category.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center"
                            style={{
                              backgroundColor: category.color || "#CBD5E1",
                            }}
                          >
                            <Tag size={12} className="text-white" />
                          </div>
                          <span className="text-gray-900 dark:text-white font-medium">
                            {category.name}
                          </span>
                          {category.code && (
                            <span className="text-xs text-gray-500 ml-2">
                              ({category.code})
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-700 dark:text-gray-300">
                        {category.description || "-"}
                      </td>
                      <td className="px-6 py-4 text-gray-700 dark:text-gray-300">
                        {category.parentCategory?.name || "-"}
                      </td>
                      <td className="px-6 py-4 text-center text-gray-700 dark:text-gray-300">
                        <span className="px-2.5 py-1 bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300 rounded-full text-xs font-medium">
                          {category.productCount || 0}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-center space-x-2">
                          <button
                            onClick={() => handleEditCategory(category)}
                            className="p-2 text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/20 rounded-lg"
                            title="Edit Category"
                          >
                            <Edit size={16} />
                          </button>
                          <button
                            onClick={() => setDeleteConfirmation(category.id)}
                            className={`p-2 rounded-lg ${
                              category.productCount > 0
                                ? "text-gray-400 dark:text-gray-600 cursor-not-allowed"
                                : "text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                            }`}
                            disabled={
                              !!category.productCount &&
                              category.productCount > 0
                            }
                            title={
                              category.productCount > 0
                                ? "Cannot delete category with products"
                                : "Delete category"
                            }
                          >
                            <Trash size={16} />
                          </button>
                          <button
                            onClick={() => handleOpenAddModal(category.id)}
                            className="p-2 text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg"
                            title="Add subcategory"
                          >
                            <FolderPlus size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-20 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <Tag
                          size={64}
                          className="text-gray-300 dark:text-gray-600 mb-4"
                        />
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                          No categories found
                        </h3>
                        <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-md">
                          {searchQuery
                            ? "No categories match your search criteria. Try adjusting your search terms."
                            : "Get started by creating your first category to organize your products."}
                        </p>
                        <div className="flex gap-3">
                          <button
                            onClick={() => handleOpenAddModal()}
                            className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                          >
                            <Plus size={18} />
                            Add Category
                          </button>
                          {searchQuery && (
                            <button
                              onClick={() => setSearchQuery("")}
                              className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                            >
                              Clear Search
                            </button>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mt-4">
            {filteredCategories.length > 0 ? (
              filteredCategories.map((category) => (
                <div
                  key={category.id}
                  className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex justify-between flex-wrap items-start mb-3">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center"
                        style={{
                          backgroundColor: category.color || "#CBD5E1",
                        }}
                      >
                        <Tag size={14} className="text-white" />
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900 dark:text-white truncate max-w-[180px]">
                          {category.name}
                        </h3>
                        {category.code && (
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {category.code}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleEditCategory(category)}
                        className="p-1.5 text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/20 rounded-lg"
                        title="Edit Category"
                      >
                        <Edit size={14} />
                      </button>
                      <button
                        onClick={() => handleOpenAddModal(category.id)}
                        className="p-1.5 text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg"
                        title="Add Subcategory"
                      >
                        <FolderPlus size={14} />
                      </button>
                      <button
                        onClick={() => setDeleteConfirmation(category.id)}
                        className={`p-1.5 rounded-lg ${
                          category.productCount > 0
                            ? "text-gray-400 dark:text-gray-600 cursor-not-allowed"
                            : "text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                        }`}
                        disabled={category.productCount > 0}
                        title={
                          category.productCount > 0
                            ? "Cannot delete category with products"
                            : "Delete category"
                        }
                      >
                        <Trash size={14} />
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2 text-sm">
                    {category.description && (
                      <p className="text-gray-600 dark:text-gray-300 text-xs line-clamp-2">
                        {category.description}
                      </p>
                    )}
                    <div className="flex justify-between mt-2">
                      <div className="text-gray-600 dark:text-gray-400 text-xs">
                        Parent: {category.parentCategory?.name || "None"}
                      </div>
                      <div className="text-xs">
                        <span className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300 rounded-full font-medium">
                          {category.productCount || 0} products
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <Tag
                  size={64}
                  className="text-gray-300 dark:text-gray-600 mb-4"
                />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  No categories found
                </h3>
                <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-md">
                  {searchQuery
                    ? "No categories match your search criteria. Try adjusting your search terms."
                    : "Get started by creating your first category to organize your products."}
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => handleOpenAddModal()}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                  >
                    <Plus size={18} />
                    Add Category
                  </button>
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    >
                      Clear Search
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
