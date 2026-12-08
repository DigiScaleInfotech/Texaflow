import React, { useState, useEffect, useRef, ReactNode } from "react";
import { createPortal } from "react-dom";
import { Edit, Eye, Trash, MoreVertical, ChevronRight } from "lucide-react";

export interface DropdownPosition {
  top?: number;
  left?: number;
  right?: number;
  bottom?: number;
}

export interface ActionItem {
  icon?: ReactNode;
  label: string;
  onClick: () => void;
  variant?: "default" | "destructive" | "accent";
  disabled?: boolean;
  subActions?: ActionItem[];
}

interface DropdownProps {
  trigger: React.ReactNode;
  children?: React.ReactNode;
  actions?: ActionItem[];
  className?: string;
  dropdownClassName?: string;
  position?: "auto" | "bottom-left" | "bottom-right" | "top-left" | "top-right";
  width?: number | string;
  closeOnClickOutside?: boolean;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  zIndex?: number;
}

const Dropdown: React.FC<DropdownProps> = ({
  trigger,
  children,
  actions,
  className = "",
  dropdownClassName = "",
  position = "auto",
  width = 200,
  closeOnClickOutside = true,
  isOpen: controlledIsOpen,
  onOpenChange,
  zIndex = 50,
}) => {
  const [isOpen, setIsOpen] = useState(controlledIsOpen || false);
  const [dropdownPosition, setDropdownPosition] = useState<DropdownPosition>(
    {}
  );
  const [activeSubMenu, setActiveSubMenu] = useState<number | null>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const isControlled = controlledIsOpen !== undefined;

  const handleOpen = (isOpen: boolean) => {
    if (!isControlled) {
      setIsOpen(isOpen);
    }
    onOpenChange?.(isOpen);
  };

  const calculatePosition = () => {
    if (!triggerRef.current) return;

    const triggerRect = triggerRef.current.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    let calculatedPosition: DropdownPosition = {};

    // Default width of dropdown
    const dropdownWidth = typeof width === "number" ? width : 200;

    switch (position) {
      case "bottom-left":
        calculatedPosition = {
          top: triggerRect.bottom + window.scrollY + 5,
          left: triggerRect.left + window.scrollX,
        };
        break;
      case "bottom-right":
        calculatedPosition = {
          top: triggerRect.bottom + window.scrollY + 5,
          right: viewportWidth - (triggerRect.right + window.scrollX),
        };
        break;
      case "top-left":
        calculatedPosition = {
          bottom: viewportHeight - (triggerRect.top + window.scrollY) + 5,
          left: triggerRect.left + window.scrollX,
        };
        break;
      case "top-right":
        calculatedPosition = {
          bottom: viewportHeight - (triggerRect.top + window.scrollY) + 5,
          right: viewportWidth - (triggerRect.right + window.scrollX),
        };
        break;
      case "auto":
      default:
        // Check if there's enough space below
        if (triggerRect.bottom + 200 > viewportHeight) {
          // Not enough space below, show above
          calculatedPosition = {
            bottom: viewportHeight - (triggerRect.top + window.scrollY) + 5,
          };
        } else {
          // Enough space below, show below
          calculatedPosition = {
            top: triggerRect.bottom + window.scrollY + 5,
          };
        }

        // Check horizontal positioning
        if (triggerRect.left + dropdownWidth > viewportWidth) {
          // Not enough space to the right, align to right
          calculatedPosition.right =
            viewportWidth - (triggerRect.right + window.scrollX);
        } else {
          // Enough space to the right, align to left
          calculatedPosition.left = triggerRect.left + window.scrollX;
        }
        break;
    }

    setDropdownPosition(calculatedPosition);
  };

  const handleToggle = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();

    calculatePosition();
    handleOpen(!isOpen);
  };

  const handleClickOutside = (e: MouseEvent) => {
    if (
      isOpen &&
      closeOnClickOutside &&
      dropdownRef.current &&
      !dropdownRef.current.contains(e.target as Node) &&
      triggerRef.current &&
      !triggerRef.current.contains(e.target as Node)
    ) {
      handleOpen(false);
      setActiveSubMenu(null);
    }
  };

  useEffect(() => {
    if (isControlled) {
      setIsOpen(controlledIsOpen);
    }
  }, [controlledIsOpen, isControlled]);

  useEffect(() => {
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      window.addEventListener("resize", calculatePosition);
      window.addEventListener("scroll", calculatePosition);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("resize", calculatePosition);
      window.removeEventListener("scroll", calculatePosition);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("resize", calculatePosition);
      window.removeEventListener("scroll", calculatePosition);
    };
  }, [isOpen]);

  // Handle submenu hover states
  const handleSubMenuEnter = (index: number) => {
    setActiveSubMenu(index);
  };

  const handleSubMenuLeave = () => {
    setActiveSubMenu(null);
  };

  const renderActionItem = (item: ActionItem, index: number) => {
    const hasSubActions = item.subActions && item.subActions.length > 0;
    const isActive = activeSubMenu === index;

    let variantClass = "text-gray-700 dark:text-gray-300";
    if (item.variant === "destructive") {
      variantClass = "text-red-600 dark:text-red-400";
    } else if (item.variant === "accent") {
      variantClass = "text-blue-600 dark:text-blue-400";
    }

    return (
      <li
        key={`action-${index}`}
        className="relative"
        onMouseEnter={() => hasSubActions && handleSubMenuEnter(index)}
        onMouseLeave={hasSubActions ? handleSubMenuLeave : undefined}
      >
        <button
          onClick={() => {
            if (!hasSubActions) {
              item.onClick();
              handleOpen(false);
            }
          }}
          disabled={item.disabled}
          className={`flex items-center w-full px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ${variantClass} ${
            item.disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
          }`}
        >
          {item.icon && <span className="mr-2">{item.icon}</span>}
          <span className="flex-grow">{item.label}</span>
          {hasSubActions && <ChevronRight size={14} className="ml-2" />}
        </button>

        {hasSubActions && isActive && (
          <div
            className="absolute top-0 left-full bg-white dark:bg-gray-800 shadow-lg rounded-md border border-gray-200 dark:border-gray-700"
            style={{
              minWidth: "160px",
              zIndex: zIndex + 1,
            }}
          >
            <ul className="py-1">
              {item.subActions && item.subActions.map((subItem, subIndex) => (
                <li key={`subaction-${index}-${subIndex}`}>
                  <button
                    onClick={() => {
                      subItem.onClick();
                      handleOpen(false);
                    }}
                    disabled={subItem.disabled}
                    className={`flex items-center w-full px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ${
                      subItem.variant === "destructive"
                        ? "text-red-600 dark:text-red-400"
                        : subItem.variant === "accent"
                        ? "text-blue-600 dark:text-blue-400"
                        : "text-gray-700 dark:text-gray-300"
                    } ${
                      subItem.disabled
                        ? "opacity-50 cursor-not-allowed"
                        : "cursor-pointer"
                    }`}
                  >
                    {subItem.icon && (
                      <span className="mr-2">{subItem.icon}</span>
                    )}
                    <span>{subItem.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </li>
    );
  };

  return (
    <>
      <div
        ref={triggerRef}
        onClick={handleToggle}
        className={`dropdown-trigger cursor-pointer ${className}`}
      >
        {trigger}
      </div>

      {isOpen &&
        createPortal(
          <div
            ref={dropdownRef}
            style={{
              ...dropdownPosition,
              position: "absolute",
              width: width,
              zIndex,
            }}
            className={`bg-white dark:bg-gray-800 shadow-lg rounded-md border border-gray-200 dark:border-gray-700 ${dropdownClassName}`}
          >
            {actions?.length ? (
              <ul className="py-1">
                {actions.map((action, index) =>
                  renderActionItem(action, index)
                )}
              </ul>
            ) : (
              children
            )}
          </div>,
          document.body
        )}
    </>
  );
};

export default Dropdown;

// Predefined action panels for common operations
export const ActionPanel = {
  // Basic CRUD operations (View, Edit, Delete)
  CRUD: ({
    onView,
    onEdit,
    onDelete,
  }: {
    onView?: () => void;
    onEdit?: () => void;
    onDelete?: () => void;
  }): ActionItem[] => [
    ...(onView
      ? [{ icon: <Eye size={16} />, label: "View", onClick: onView, variant: "default" as const }]
      : []),
    ...(onEdit
      ? [{ icon: <Edit size={16} />, label: "Edit", onClick: onEdit, variant: "default" as const }]
      : []),
    ...(onDelete
      ? [
          {
            icon: <Trash size={16} />,
            label: "Delete",
            onClick: onDelete,
            variant: "destructive" as const,
          },
        ]
      : []),
  ],

  // Custom action panel generator
  custom: (actions: ActionItem[]): ActionItem[] => actions,
};
