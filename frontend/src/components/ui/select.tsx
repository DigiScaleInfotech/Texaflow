import React, { useState, useRef, useEffect } from "react";
import { ChevronDown } from "lucide-react";

// Main Select component
export const Select = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<"div"> & {
    value: string;
    onValueChange: (value: string) => void;
  }
>(({ value, onValueChange, children, className, ...props }, ref) => {
  const [isOpen, setIsOpen] = useState(false);
  const selectRef = useRef<HTMLDivElement>(null);

  const toggleOpen = () => setIsOpen(!isOpen);

  // Handle click outside to close dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        selectRef.current &&
        !selectRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Context to pass values to child components
  const context = {
    isOpen,
    toggleOpen,
    value,
    onValueChange: (val: string) => {
      onValueChange(val);
      setIsOpen(false);
    },
  };

  return (
    <div ref={selectRef} className={`relative ${className || ""}`} {...props}>
      <SelectContext.Provider value={context}>
        {children}
      </SelectContext.Provider>
    </div>
  );
});

Select.displayName = "Select";

// Context for sharing state between components
const SelectContext = React.createContext<{
  isOpen: boolean;
  toggleOpen: () => void;
  value: string;
  onValueChange: (value: string) => void;
}>({
  isOpen: false,
  toggleOpen: () => {},
  value: "",
  onValueChange: () => {},
});

// Hook for child components to access context
const useSelectContext = () => {
  const context = React.useContext(SelectContext);
  if (!context) {
    throw new Error("Select components must be used within a Select component");
  }
  return context;
};

// Trigger component (button that opens the dropdown)
export const SelectTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ComponentPropsWithoutRef<"button"> & { asChild?: boolean }
>(({ className, children, ...props }, ref) => {
  const { isOpen, toggleOpen } = useSelectContext();

  return (
    <button
      ref={ref}
      onClick={toggleOpen}
      className={`flex h-10 w-full items-center justify-between rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
        className || ""
      }`}
      aria-expanded={isOpen}
      {...props}
    >
      {children}
      <ChevronDown
        className={`h-4 w-4 opacity-50 transition-transform ${
          isOpen ? "rotate-180" : ""
        }`}
      />
    </button>
  );
});

SelectTrigger.displayName = "SelectTrigger";

// Value component (displays the selected value)
export const SelectValue = React.forwardRef<
  HTMLSpanElement,
  React.ComponentPropsWithoutRef<"span"> & {
    placeholder?: string;
  }
>(({ placeholder, className, ...props }, ref) => {
  const { value } = useSelectContext();

  return (
    <span ref={ref} className={`line-clamp-1 ${className || ""}`} {...props}>
      {value || placeholder}
    </span>
  );
});

SelectValue.displayName = "SelectValue";

// Content component (dropdown container)
export const SelectContent = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<"div">
>(({ className, children, ...props }, ref) => {
  const { isOpen } = useSelectContext();

  if (!isOpen) return null;

  return (
    <div
      ref={ref}
      className={`absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 py-1 shadow-lg focus:outline-none ${
        className || ""
      }`}
      {...props}
    >
      {children}
    </div>
  );
});

SelectContent.displayName = "SelectContent";

// Item component (selectable option)
export const SelectItem = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<"div"> & { value: string }
>(({ className, children, value: itemValue, ...props }, ref) => {
  const { value, onValueChange } = useSelectContext();
  const isSelected = value === itemValue;

  return (
    <div
      ref={ref}
      className={`relative flex w-full cursor-pointer select-none items-center py-1.5 px-3 text-sm text-gray-900 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700 ${
        isSelected ? "bg-gray-100 dark:bg-gray-700 font-medium" : ""
      } ${className || ""}`}
      onClick={() => onValueChange(itemValue)}
      {...props}
    >
      {children}
    </div>
  );
});

SelectItem.displayName = "SelectItem";

// Export components
export { SelectContext };
