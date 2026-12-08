import { useState, useEffect } from "react";
import { Save, X, Loader } from "lucide-react";

interface CategoryFormProps {
  initialData?: any;
  parentCategories: any[];
  onSave: (data: any) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
  preSelectedParentId?: string; // Add new prop for pre-selected parent ID
}

export function CategoryForm({
  initialData,
  parentCategories,
  onSave,
  onCancel,
  isSubmitting = false,
  preSelectedParentId = "", // Default to empty string
}: CategoryFormProps) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    code: "",
    parentCategoryId: preSelectedParentId || "", // Set default from prop
    isActive: true,
    color: "#" + Math.floor(Math.random() * 16777215).toString(16), // Random color
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || "",
        description: initialData.description || "",
        code: initialData.code || "",
        parentCategoryId: initialData.parentCategoryId || "",
        isActive: initialData.isActive !== false, // Default to true if not specified
        color:
          initialData.color ||
          "#" + Math.floor(Math.random() * 16777215).toString(16),
      });
    } else if (preSelectedParentId) {
      // If we have a pre-selected parent but no initial data (new subcategory)
      setFormData((prev) => ({
        ...prev,
        parentCategoryId: preSelectedParentId,
      }));
    }
  }, [initialData, preSelectedParentId]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value, type } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]:
        type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      color: e.target.value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="space-y-4">
        <div>
          <label
            htmlFor="name"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
          >
            Category Name*
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter category name"
          />
        </div>

        <div>
          <label
            htmlFor="description"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
          >
            Description
          </label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={3}
            className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter category description (optional)"
          />
        </div>

        <div>
          <label
            htmlFor="code"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
          >
            Category Code
          </label>
          <input
            type="text"
            id="code"
            name="code"
            value={formData.code}
            onChange={handleChange}
            className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Optional code"
          />
        </div>

        <div>
          <label
            htmlFor="color"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
          >
            Category Color
          </label>
          <div className="flex items-center gap-3">
            <input
              type="color"
              id="color"
              name="color"
              value={formData.color}
              onChange={handleColorChange}
              className="w-10 h-10 rounded-md border border-gray-200 dark:border-gray-700"
            />
            <input
              type="text"
              value={formData.color}
              onChange={handleColorChange}
              className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="#RRGGBB"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="parentCategoryId"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
          >
            Parent Category
          </label>
          <select
            id="parentCategoryId"
            name="parentCategoryId"
            value={formData.parentCategoryId}
            onChange={handleChange}
            className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">No Parent (Top Level)</option>
            {parentCategories.map(
              (category) =>
                // Don't show the current category as a parent option when editing
                initialData?.id !== category.id && (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                )
            )}
          </select>
        </div>

  
      </div>

      <div className="mt-6 flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          disabled={isSubmitting}
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Loader size={16} className="animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save size={16} />
              Save
            </>
          )}
        </button>
      </div>
    </form>
  );
}
