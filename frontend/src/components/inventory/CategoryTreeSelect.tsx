import React, { useState, useEffect } from "react";
import {
  ChevronDown,
  ChevronRight,
  Plus,
  Loader,
  FolderPlus,
} from "lucide-react";
import apiService from "@/utils/api";

interface Category {
  id: string;
  name: string;
  parentCategoryId: string | null;
  children?: Category[];
}

interface CategoryTreeNode extends Category {
  children: CategoryTreeNode[];
  level: number;
}

interface CategoryTreeSelectProps {
  selectedCategoryId?: string;
  onCategorySelect: (id: string, name: string) => void;
  onCreateCategory: () => void;
}

const CategoryTreeSelect: React.FC<CategoryTreeSelectProps> = ({
  selectedCategoryId,
  onCategorySelect,
  onCreateCategory,
}) => {
  const [categories, setCategories] = useState<CategoryTreeNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [isOpen, setIsOpen] = useState(false);

  // Fetch categories when component mounts
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        const response = await apiService.get("/categories/hierarchy");

        // Transform the flat categories into a tree structure if needed
        if (response.data?.categoryTree) {
          // If the API already returns a tree structure, use it
          const addLevelToNodes = (
            nodes: CategoryTreeNode[],
            level = 0
          ): CategoryTreeNode[] => {
            return nodes.map((node) => ({
              ...node,
              level,
              children: node.children
                ? addLevelToNodes(node.children, level + 1)
                : [],
            }));
          };

          setCategories(addLevelToNodes(response.data.categoryTree));
        } else if (response.data?.flatCategories) {
          // Build tree from flat structure
          const flatCategories = response.data.flatCategories;
          const rootCategories: CategoryTreeNode[] = [];
          const categoriesMap: Record<string, CategoryTreeNode> = {};

          // First create all category nodes with level 0
          flatCategories.forEach((cat: Category) => {
            categoriesMap[cat.id] = { ...cat, children: [], level: 0 };
          });

          // Then build the tree structure
          flatCategories.forEach((cat: Category) => {
            const node = categoriesMap[cat.id];

            if (cat.parentCategoryId && categoriesMap[cat.parentCategoryId]) {
              // Add as child to parent
              categoriesMap[cat.parentCategoryId].children.push(node);
              // Update level
              node.level = categoriesMap[cat.parentCategoryId].level + 1;
            } else {
              // Add to root categories
              rootCategories.push(node);
            }
          });

          setCategories(rootCategories);
        }
      } catch (error) {
        console.error("Error fetching categories:", error);
        setError("Failed to load categories");
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  // Recursive function to render category tree
  const renderCategoryTree = (nodes: CategoryTreeNode[]) => {
    return (
      <ul className="pl-4">
        {nodes.map((node) => (
          <li key={node.id} className="my-1">
            <div className="flex items-center">
              {node.children && node.children.length > 0 ? (
                <button
                  type="button"
                  onClick={() =>
                    setExpanded({ ...expanded, [node.id]: !expanded[node.id] })
                  }
                  className="p-1 mr-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
                >
                  {expanded[node.id] ? (
                    <ChevronDown size={14} className="text-gray-500" />
                  ) : (
                    <ChevronRight size={14} className="text-gray-500" />
                  )}
                </button>
              ) : (
                <span className="w-6"></span> // Spacer
              )}

              <button
                type="button"
                onClick={() => {
                  onCategorySelect(node.id, node.name);
                  setIsOpen(false);
                }}
                className={`flex-1 text-left px-2 py-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 ${
                  selectedCategoryId === node.id
                    ? "bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400"
                    : "text-gray-700 dark:text-gray-300"
                }`}
              >
                {node.name}
              </button>
            </div>

            {node.children &&
              node.children.length > 0 &&
              expanded[node.id] &&
              renderCategoryTree(node.children)}
          </li>
        ))}
      </ul>
    );
  };

  // Get selected category name
  const getSelectedCategoryName = (
    nodes: CategoryTreeNode[],
    id?: string
  ): string => {
    if (!id) return "Select a category";

    for (const node of nodes) {
      if (node.id === id) return node.name;
      if (node.children && node.children.length) {
        const childResult = getSelectedCategoryName(node.children, id);
        if (childResult !== "Select a category") return childResult;
      }
    }

    return "Select a category";
  };

  return (
    <div className="relative">
      <div
        className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white flex justify-between items-center cursor-pointer"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span>{getSelectedCategoryName(categories, selectedCategoryId)}</span>
        <ChevronDown
          size={16}
          className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
        />
      </div>

      {isOpen && (
        <div className="absolute z-10 mt-1 w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg max-h-60 overflow-y-auto">
          {loading ? (
            <div className="p-4 flex justify-center">
              <Loader size={20} className="animate-spin text-blue-500" />
            </div>
          ) : error ? (
            <div className="p-4 text-red-500 text-center">{error}</div>
          ) : (
            <div className="p-2">
              <button
                type="button"
                onClick={() => {
                  onCategorySelect("", "");
                  setIsOpen(false);
                }}
                className={`w-full text-left px-2 py-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 mb-2 ${
                  !selectedCategoryId
                    ? "bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400"
                    : "text-gray-700 dark:text-gray-300"
                }`}
              >
                None (No Category)
              </button>

              {renderCategoryTree(categories)}

              <div className="border-t border-gray-200 dark:border-gray-700 mt-2 pt-2">
                <button
                  type="button"
                  onClick={onCreateCategory}
                  className="w-full text-left px-2 py-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 text-blue-600 dark:text-blue-400 flex items-center"
                >
                  <Plus size={14} className="mr-1" />
                  Add New Category
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CategoryTreeSelect;
