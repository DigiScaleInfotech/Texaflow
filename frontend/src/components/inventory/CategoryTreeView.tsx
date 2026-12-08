import React, { useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Edit,
  Trash,
  FolderPlus,
  Tag,
} from "lucide-react";

interface CategoryTreeViewProps {
  categories: any[];
  onEdit: (category: any) => void;
  onDelete: (id: string) => void;
  onAddSubcategory: (parentId: string) => void;
}

export function CategoryTreeView({
  categories,
  onEdit,
  onDelete,
  onAddSubcategory,
}: CategoryTreeViewProps) {
  // Build category tree
  const buildCategoryTree = (parentId: string | null = null): any[] => {
    return categories
      .filter((cat) => cat.parentCategoryId === parentId)
      .map((cat) => ({
        ...cat,
        children: buildCategoryTree(cat.id),
      }));
  };

  const categoryTree = buildCategoryTree(null);

  return (
    <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
      {categoryTree.length > 0 ? (
        <div>
          {categoryTree.map((category) => (
            <CategoryNode
              key={category.id}
              category={category}
              onEdit={onEdit}
              onDelete={onDelete}
              onAddSubcategory={onAddSubcategory}
              level={0}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-10 text-gray-500 dark:text-gray-400">
          No categories found. Click "Add Category" to create one.
        </div>
      )}
    </div>
  );
}

interface CategoryNodeProps {
  category: any;
  level: number;
  onEdit: (category: any) => void;
  onDelete: (id: string) => void;
  onAddSubcategory: (parentId: string) => void;
}

function CategoryNode({
  category,
  level,
  onEdit,
  onDelete,
  onAddSubcategory,
}: CategoryNodeProps) {
  const [isExpanded, setIsExpanded] = useState(level === 0);
  const hasChildren = category.children && category.children.length > 0;

  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <div className="select-none">
      <div
        className={`flex items-center py-2 px-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/30 ${
          level === 0 ? "border-b border-gray-200 dark:border-gray-700" : ""
        }`}
        style={{ marginLeft: `${level * 20}px` }}
      >
        <div
          className="w-6 cursor-pointer text-gray-500"
          onClick={toggleExpand}
        >
          {hasChildren ? (
            isExpanded ? (
              <ChevronDown size={16} />
            ) : (
              <ChevronRight size={16} />
            )
          ) : (
            <span className="w-4"></span>
          )}
        </div>

        <div className="w-6 h-6 rounded-full flex items-center justify-center mr-2 bg-gray-200 dark:bg-gray-700">
          <Tag size={12} className="text-gray-600 dark:text-gray-300" />
        </div>

        <div className="flex-1 flex items-center">
          <span className="text-gray-900 dark:text-white font-medium">
            {category.name}
          </span>
          {category.code && (
            <span className="text-xs text-gray-500 ml-2">
              ({category.code})
            </span>
          )}

          {category.productCount > 0 && (
            <span className="ml-3 px-2 py-0.5 bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300 rounded-full text-xs font-medium">
              {category.productCount} products
            </span>
          )}
        </div>

        <div className="flex space-x-1">
          <button
            onClick={() => onEdit(category)}
            className="p-1.5 text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/20 rounded"
            title="Edit category"
          >
            <Edit size={14} />
          </button>

          <button
            onClick={() => onAddSubcategory(category.id)}
            className="p-1.5 text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20 rounded"
            title="Add subcategory"
          >
            <FolderPlus size={14} />
          </button>

          <button
            onClick={() => onDelete(category.id)}
            disabled={!!category.productCount && category.productCount > 0}
            title={
              category.productCount > 0
                ? "Cannot delete category with products"
                : "Delete category"
            }
            className={`p-1.5 rounded ${
              category.productCount > 0
                ? "text-gray-400 dark:text-gray-600 cursor-not-allowed"
                : "text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
            }`}
          >
            <Trash size={14} />
          </button>
        </div>
      </div>

      {isExpanded &&
        hasChildren &&
        category.children.map((child: any) => (
          <CategoryNode
            key={child.id}
            category={child}
            level={level + 1}
            onEdit={onEdit}
            onDelete={onDelete}
            onAddSubcategory={onAddSubcategory}
          />
        ))}
    </div>
  );
}
