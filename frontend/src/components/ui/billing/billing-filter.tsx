import { useState } from "react";
import { X } from "lucide-react";

export interface BillingFilters {
  status: string[];
  dateRange: {
    start: string;
    end: string;
  };
  amountRange: {
    min: string;
    max: string;
  };
  type: string[];
}

interface BillingFilterProps {
  initialFilters: BillingFilters;
  onApplyFilters: (filters: BillingFilters) => void;
  onClose: () => void;
}

export function BillingFilter({
  initialFilters,
  onApplyFilters,
  onClose,
}: BillingFilterProps) {
  const [filters, setFilters] = useState<BillingFilters>({
    status: [...initialFilters.status],
    dateRange: {
      start: initialFilters.dateRange.start,
      end: initialFilters.dateRange.end,
    },
    amountRange: {
      min: initialFilters.amountRange.min,
      max: initialFilters.amountRange.max,
    },
    type: [...initialFilters.type],
  });

  const handleStatusChange = (status: string) => {
    setFilters((prevFilters) => {
      if (prevFilters.status.includes(status)) {
        return {
          ...prevFilters,
          status: prevFilters.status.filter((s) => s !== status),
        };
      } else {
        return {
          ...prevFilters,
          status: [...prevFilters.status, status],
        };
      }
    });
  };

  const handleTypeChange = (type: string) => {
    setFilters((prevFilters) => {
      if (prevFilters.type.includes(type)) {
        return {
          ...prevFilters,
          type: prevFilters.type.filter((t) => t !== type),
        };
      } else {
        return {
          ...prevFilters,
          type: [...prevFilters.type, type],
        };
      }
    });
  };

  const handleDateRangeChange = (field: "start" | "end", value: string) => {
    setFilters((prevFilters) => ({
      ...prevFilters,
      dateRange: {
        ...prevFilters.dateRange,
        [field]: value,
      },
    }));
  };

  const handleAmountRangeChange = (field: "min" | "max", value: string) => {
    setFilters((prevFilters) => ({
      ...prevFilters,
      amountRange: {
        ...prevFilters.amountRange,
        [field]: value,
      },
    }));
  };

  const handleReset = () => {
    setFilters({
      status: [],
      dateRange: { start: "", end: "" },
      amountRange: { min: "", max: "" },
      type: [],
    });
  };

  const handleApply = () => {
    onApplyFilters(filters);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md shadow-xl">
      <div className="flex justify-between items-center mb-5">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Filter Bills
        </h3>
        <button
          onClick={onClose}
          className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
        >
          <X size={20} className="text-gray-500 dark:text-gray-400" />
        </button>
      </div>

      {/* Bill Type */}
      <div className="mb-4">
        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Bill Type
        </h4>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => handleTypeChange("sales")}
            className={`px-3 py-1 rounded-md text-sm ${
              filters.type.includes("sales")
                ? "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
            }`}
          >
            Sales
          </button>
          <button
            onClick={() => handleTypeChange("purchase")}
            className={`px-3 py-1 rounded-md text-sm ${
              filters.type.includes("purchase")
                ? "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400"
                : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
            }`}
          >
            Purchases
          </button>
        </div>
      </div>

      {/* Status */}
      <div className="mb-4">
        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Status
        </h4>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => handleStatusChange("paid")}
            className={`px-3 py-1 rounded-md text-sm ${
              filters.status.includes("paid")
                ? "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400"
                : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
            }`}
          >
            Paid
          </button>
          <button
            onClick={() => handleStatusChange("pending")}
            className={`px-3 py-1 rounded-md text-sm ${
              filters.status.includes("pending")
                ? "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400"
                : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
            }`}
          >
            Pending
          </button>
        </div>
      </div>

      {/* Date Range */}
      <div className="mb-4">
        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Date Range
        </h4>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">
              Start Date
            </label>
            <input
              type="date"
              value={filters.dateRange.start}
              onChange={(e) => handleDateRangeChange("start", e.target.value)}
              className="w-full p-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">
              End Date
            </label>
            <input
              type="date"
              value={filters.dateRange.end}
              onChange={(e) => handleDateRangeChange("end", e.target.value)}
              className="w-full p-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm"
            />
          </div>
        </div>
      </div>

      {/* Amount Range */}
      <div className="mb-6">
        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Amount Range
        </h4>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">
              Min Amount
            </label>
            <input
              type="number"
              value={filters.amountRange.min}
              onChange={(e) => handleAmountRangeChange("min", e.target.value)}
              placeholder="Minimum"
              className="w-full p-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">
              Max Amount
            </label>
            <input
              type="number"
              value={filters.amountRange.max}
              onChange={(e) => handleAmountRangeChange("max", e.target.value)}
              placeholder="Maximum"
              className="w-full p-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm"
            />
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-between">
        <button
          onClick={handleReset}
          className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
        >
          Reset
        </button>
        <button
          onClick={handleApply}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors"
        >
          Apply Filters
        </button>
      </div>
    </div>
  );
}
