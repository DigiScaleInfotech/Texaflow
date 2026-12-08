import React, { useState } from "react";
import { motion } from "framer-motion";
import { X, MapPin, Calendar, CheckCircle } from "lucide-react";
import DateRangePicker from "@/components/ui/DateRangePicker"; // Add this import

interface VendorFilterProps {
  onApplyFilters: (filters: VendorFilters) => void;
  onClose: () => void;
  initialFilters?: VendorFilters;
}

export interface VendorFilters {
  status: string[];
  location: string[];
  joinDateRange: {
    start: string;
    end: string;
  };
}

export const VendorFilter: React.FC<VendorFilterProps> = ({
  onApplyFilters,
  onClose,
  initialFilters,
}) => {
  const [filters, setFilters] = useState<VendorFilters>(
    initialFilters || {
      status: [],
      location: [],
      joinDateRange: { start: "", end: "" },
    }
  );

  // Add state to control date picker visibility
  const [showDatePicker, setShowDatePicker] = useState(false);

  const handleStatusChange = (status: string) => {
    setFilters((prev) => {
      if (prev.status.includes(status)) {
        return {
          ...prev,
          status: prev.status.filter((s) => s !== status),
        };
      } else {
        return {
          ...prev,
          status: [...prev.status, status],
        };
      }
    });
  };

  const handleLocationChange = (location: string) => {
    setFilters((prev) => {
      if (prev.location.includes(location)) {
        return {
          ...prev,
          location: prev.location.filter((l) => l !== location),
        };
      } else {
        return {
          ...prev,
          location: [...prev.location, location],
        };
      }
    });
  };

  // Replace handleDateRangeChange with the new method for DateRangePicker
  const handleDateRangeSelection = ({
    startDate,
    endDate,
  }: {
    startDate: Date;
    endDate: Date;
  }) => {
    setFilters((prev) => ({
      ...prev,
      joinDateRange: {
        start: startDate.toISOString().split("T")[0],
        end: endDate.toISOString().split("T")[0],
      },
    }));
    setShowDatePicker(false);
  };

  // Format date range for display
  const getDateRangeDisplay = () => {
    if (filters.joinDateRange.start && filters.joinDateRange.end) {
      return `${new Date(
        filters.joinDateRange.start
      ).toLocaleDateString()} - ${new Date(
        filters.joinDateRange.end
      ).toLocaleDateString()}`;
    }
    return "Select date range";
  };

  const handleApplyFilters = () => {
    onApplyFilters(filters);
    onClose();
  };

  const handleResetFilters = () => {
    setFilters({
      status: [],
      location: [],
      joinDateRange: { start: "", end: "" },
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-6 rounded-xl shadow-lg max-w-md w-full"
    >
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Filter Vendors
        </h3>
        <button
          onClick={onClose}
          className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
        >
          <X size={18} className="text-gray-500 dark:text-gray-400" />
        </button>
      </div>

      <div className="space-y-6">
        {/* Status Filter */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            <CheckCircle size={16} />
            Vendor Status
          </label>
          <div className="flex flex-wrap gap-2">
            {["approved", "pending", "rejected"].map((status) => (
              <button
                key={status}
                onClick={() => handleStatusChange(status)}
                className={`px-3 py-1 rounded-full text-xs ${
                  filters.status.includes(status)
                    ? status === "approved"
                      ? "bg-green-100 dark:bg-green-500/20 text-green-600 dark:text-green-400"
                      : status === "pending"
                      ? "bg-yellow-100 dark:bg-yellow-500/20 text-yellow-600 dark:text-yellow-400"
                      : "bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400"
                    : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
                }`}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Location Filter */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            <MapPin size={16} />
            Location
          </label>
          <div className="flex flex-wrap gap-2">
            {[
              "Mumbai",
              "Surat",
              "Delhi",
              "Bangalore",
              "Chennai",
              "Kolkata",
            ].map((location) => (
              <button
                key={location}
                onClick={() => handleLocationChange(location)}
                className={`px-3 py-1 rounded-full text-xs ${
                  filters.location.includes(location)
                    ? "bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400"
                    : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
                }`}
              >
                {location}
              </button>
            ))}
          </div>
        </div>

        {/* Join Date Range Filter - Updated */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            <Calendar size={16} />
            Join Date Range
          </label>
          <button
            type="button"
            onClick={() => setShowDatePicker(true)}
            className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-left text-sm text-gray-900 dark:text-white flex justify-between items-center"
          >
            <span>{getDateRangeDisplay()}</span>
            <Calendar size={16} className="text-gray-400" />
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-2">
          <button
            onClick={handleResetFilters}
            className="flex-1 px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-sm"
          >
            Reset
          </button>
          <button
            onClick={handleApplyFilters}
            className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
          >
            Apply Filters
          </button>
        </div>
      </div>

      {/* Add DateRangePicker Modal */}
      {showDatePicker && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <DateRangePicker
            initialStartDate={
              filters.joinDateRange.start
                ? new Date(filters.joinDateRange.start)
                : new Date()
            }
            initialEndDate={
              filters.joinDateRange.end
                ? new Date(filters.joinDateRange.end)
                : new Date()
            }
            onChange={handleDateRangeSelection}
            onClose={() => setShowDatePicker(false)}
            headerText="Select Join Date Range"
          />
        </div>
      )}
    </motion.div>
  );
};
