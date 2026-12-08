"use client";

import React, { useState, useRef, useEffect } from "react";
import { MoreVertical } from "lucide-react";

/**
 * Interface for action menu items
 */
export interface ActionMenuItem {
  label: string;
  icon?: React.ReactNode;
  onClick: () => void;
  variant?: "default" | "danger" | "warning" | "success";
  disabled?: boolean;
}

/**
 * Props for the ActionMenu component
 */
interface ActionMenuProps {
  items: ActionMenuItem[];
  align?: "start" | "end" | "center";
  verticalAlign?: "top" | "bottom";
  triggerIcon?: React.ReactNode;
  title?: string;
}

/**
 * A reusable action menu component for displaying contextual actions
 */
const ActionMenu: React.FC<ActionMenuProps> = ({
  items,
  align = "end",
  verticalAlign = "top",
  triggerIcon = <MoreVertical size={16} />,
  title,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState({
    top: 0,
    left: 0,
    right: "auto",
  });

  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Calculate menu position when it opens
  const calculatePosition = () => {
    if (!buttonRef.current) return;

    const buttonRect = buttonRef.current.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    // Calculate menu width (use a default if menu isn't rendered yet)
    const menuWidth = menuRef.current?.offsetWidth || 160;
    const menuHeight = menuRef.current?.offsetHeight || 150;

    // Default position starts at the button
    let top = buttonRect.bottom + window.scrollY;
    let left = 0;

    // Handle horizontal alignment
    if (align === "start") {
      left = buttonRect.left + window.scrollX;
    } else if (align === "end") {
      left = buttonRect.right - menuWidth + window.scrollX;
    } else {
      // center
      left =
        buttonRect.left + buttonRect.width / 2 - menuWidth / 2 + window.scrollX;
    }

    // If menu would go off right edge, align it to the right edge with padding
    if (left + menuWidth > viewportWidth - 10) {
      left = viewportWidth - menuWidth - 10;
    }

    // If menu would go off left edge, align it to the left edge with padding
    if (left < 10) {
      left = 10;
    }

    // Handle vertical alignment
    if (
      verticalAlign === "bottom" ||
      buttonRect.bottom + menuHeight > viewportHeight - 10
    ) {
      // Position above the button
      top = buttonRect.top - menuHeight + window.scrollY;

      // If menu would go off top edge, position it below the button
      if (top < 10) {
        top = buttonRect.bottom + window.scrollY;
      }
    }

    setMenuPosition({ top, left, right: "auto" });
  };

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isOpen && menuRef.current && buttonRef.current) {
        // Check if the click was outside both the menu and the button
        if (
          !menuRef.current.contains(event.target as Node) &&
          !buttonRef.current.contains(event.target as Node)
        ) {
          setIsOpen(false);
        }
      }
    };

    // Add event listener
    document.addEventListener("mousedown", handleClickOutside);

    // Cleanup
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // Toggle menu
  const toggleMenu = (e: React.MouseEvent) => {
    e.stopPropagation();

    if (!isOpen) {
      // Calculate position before opening
      calculatePosition();
    }

    setIsOpen(!isOpen);
  };

  // Handle item click
  const handleItemClick = (item: ActionMenuItem) => {
    if (!item.disabled) {
      item.onClick();
      setIsOpen(false);
    }
  };

  // Get variant classes for menu items
  const getVariantClasses = (
    variant: ActionMenuItem["variant"] = "default"
  ) => {
    switch (variant) {
      case "danger":
        return "text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20";
      case "warning":
        return "text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/20";
      case "success":
        return "text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20";
      default:
        return "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700";
    }
  };

  return (
    <div className="relative action-menu-container">
      <button
        ref={buttonRef}
        onClick={toggleMenu}
        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-600 dark:text-gray-400"
        aria-label={title || "Actions"}
        title={title || "Actions"}
      >
        {triggerIcon}
      </button>

      {isOpen && (
        <div
          ref={menuRef}
          className="fixed z-50 min-w-40 whitespace-nowrap bg-white dark:bg-gray-800 shadow-lg rounded-lg border border-gray-200 dark:border-gray-700 py-2"
          style={{
            top: `${menuPosition.top}px`,
            left: `${menuPosition.left}px`,
            right: menuPosition.right,
          }}
        >
          {items.map((item, index) => (
            <button
              key={index}
              onClick={() => handleItemClick(item)}
              disabled={item.disabled}
              className={`flex items-center w-full px-4 py-2 text-sm ${getVariantClasses(
                item.variant
              )} ${
                item.disabled
                  ? "opacity-50 cursor-not-allowed"
                  : "cursor-pointer"
              }`}
            >
              {item.icon && <span className="mr-2">{item.icon}</span>}
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ActionMenu;
