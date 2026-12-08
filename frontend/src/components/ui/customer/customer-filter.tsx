import React, { useState } from "react";
import { motion } from "framer-motion";
import { X, Users, Calendar, MapPin } from "lucide-react";
import DateRangePicker from "@/components/ui/DateRangePicker";

export interface CustomerFilters {
  gender: string[];
  state: string[];
  joinDateRange: {
    start: string;
    end: string;
  };
}

interface CustomerFilterProps {
  onApplyFilters: (filters: CustomerFilters) => void;
  onClose: () => void;
  initialFilters?: CustomerFilters;
  stateOptions?: string[]; // <-- add this
  genderOptions?: string[]; // <-- add this
}

export const CustomerFilter: React.FC<CustomerFilterProps> = ({
  onApplyFilters,
  onClose,
  initialFilters,
  stateOptions = [], // <-- default to empty array
  genderOptions = [], // <-- default to empty array
}) => {
  const [filters, setFilters] = useState<CustomerFilters>(
    initialFilters || {
      gender: [],
      state: [],
      joinDateRange: { start: "", end: "" },
    }
  );

  const [showDatePicker, setShowDatePicker] = useState(false);

  const handleGenderChange = (gender: string) => {
    setFilters((prev) => {
      if (prev.gender.includes(gender)) {
        return {
          ...prev,
          gender: prev.gender.filter((g) => g !== gender),
        };
      } else {
        return {
          ...prev,
          gender: [...prev.gender, gender],
        };
      }
    });
  };

  const handleStateChange = (state: string) => {
    setFilters((prev) => {
      if (prev.state.includes(state)) {
        return {
          ...prev,
          state: prev.state.filter((s) => s !== state),
        };
      } else {
        return {
          ...prev,
          state: [...prev.state, state],
        };
      }
    });
  };
  const handleDateRangeChange = (range: { startDate: Date; endDate: Date }) => {
    setFilters((prev) => ({
      ...prev,
      joinDateRange: {
        start: range.startDate.toISOString().split("T")[0],
        end: range.endDate.toISOString().split("T")[0],
      },
    }));
    setShowDatePicker(false);
  };

  // Helper function to get formatted date range display
  const getDateRangeDisplay = () => {
    if (filters.joinDateRange.start && filters.joinDateRange.end) {
      const startDate = new Date(filters.joinDateRange.start);
      const endDate = new Date(filters.joinDateRange.end);
      return `${startDate.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })} - ${endDate.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })}`;
    }
    return "Select date range";
  };

  // Helper function to clear date range
  const clearDateRange = () => {
    setFilters((prev) => ({
      ...prev,
      joinDateRange: { start: "", end: "" },
    }));
  };

  const handleApplyFilters = () => {
    onApplyFilters(filters);
    onClose();
  };

  const handleResetFilters = () => {
    setFilters({
      gender: [],
      state: [],
      joinDateRange: { start: "", end: "" },
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className=" glass-card p-6 rounded-xl shadow-lg max-w-md w-full max-sm:w-[80vw] max-sm:mx-auto"
    >
      <div className="flex justify-between items-center mb-4 md:min-w-[300px]">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Filter Customers
        </h3>
        <button
          onClick={onClose}
          className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
        >
          <X size={18} className="text-gray-500 dark:text-gray-400" />
        </button>
      </div>

      <div className="space-y-6">
        {/* Gender Filter */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            <Users size={16} />
            Gender
          </label>
          <div className="flex flex-wrap gap-2">
            {(genderOptions.length > 0
              ? genderOptions
              : ["male", "female", "other"]
            ).map((gender) => (
              <button
                key={gender}
                onClick={() => handleGenderChange(gender)}
                className={`px-3 py-1 rounded-full text-xs ${
                  filters.gender.includes(gender)
                    ? gender === "male"
                      ? "bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400"
                      : gender === "female"
                      ? "bg-pink-100 dark:bg-pink-500/20 text-pink-600 dark:text-pink-400"
                      : "bg-purple-100 dark:bg-purple-500/20 text-purple-600 dark:text-purple-400"
                    : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
                }`}
              >
                {gender.charAt(0).toUpperCase() + gender.slice(1)}
              </button>
            ))}
          </div>
        </div>
        {/* State Filter */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            <MapPin size={16} />
            State
          </label>
          <div className="flex flex-wrap gap-2">
            {(stateOptions.length > 0
              ? stateOptions
              : [
                  "Delhi",
                  "Maharashtra",
                  "Gujarat",
                  "Tamil Nadu",
                  "Karnataka",
                  "Telangana",
                ]
            ).map((state) => (
              <button
                key={state}
                onClick={() => handleStateChange(state)}
                className={`px-3 py-1 rounded-full text-xs ${
                  filters.state.includes(state)
                    ? "bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400"
                    : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
                }`}
              >
                {state}
              </button>
            ))}
          </div>
        </div>{" "}
        {/* Join Date Range Filter */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            <Calendar size={16} />
            Join Date Range
          </label>
          <div className="space-y-2">
            <button
              onClick={() => setShowDatePicker(true)}
              className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center justify-between"
            >
              <span
                className={
                  filters.joinDateRange.start && filters.joinDateRange.end
                    ? "text-gray-900 dark:text-white"
                    : "text-gray-500 dark:text-gray-400"
                }
              >
                {getDateRangeDisplay()}
              </span>
              <Calendar size={16} className="text-gray-400" />
            </button>

            {(filters.joinDateRange.start || filters.joinDateRange.end) && (
              <button
                onClick={clearDateRange}
                className="text-xs text-red-500 hover:text-red-700 transition-colors"
              >
                Clear date range
              </button>
            )}
          </div>

          {/* Date Range Picker Modal */}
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
                onChange={handleDateRangeChange}
                onClose={() => setShowDatePicker(false)}
              />
            </div>
          )}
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
    </motion.div>
  );
};
