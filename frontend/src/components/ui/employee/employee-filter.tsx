import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  X,
  Briefcase,
  DollarSign,
  Users,
  MapPin,
  Search,
  Check,
} from "lucide-react";

interface EmployeeFilterProps {
  onApplyFilters: (filters: EmployeeFilters) => void;
  onClose: () => void;
  initialFilters?: EmployeeFilters;
  availableRoles?: string[];
  availableStates?: string[];
}

export interface EmployeeFilters {
  roles: string[];
  salaryRange: {
    min: string;
    max: string;
  };
  gender: string[];
  states: string[];
}

export const EmployeeFilter: React.FC<EmployeeFilterProps> = ({
  onApplyFilters,
  onClose,
  initialFilters,
  availableRoles = [],
  availableStates = [],
}) => {
  const [filters, setFilters] = useState<EmployeeFilters>(
    initialFilters || {
      roles: [],
      salaryRange: { min: "", max: "" },
      gender: [],
      states: [],
    }
  );

  const [stateSearchTerm, setStateSearchTerm] = useState("");
  const [roleSearchTerm, setRoleSearchTerm] = useState("");

  // Indian states list for default states if none provided
  const defaultIndianStates = [
    "Andhra Pradesh",
    "Arunachal Pradesh",
    "Assam",
    "Bihar",
    "Chhattisgarh",
    "Goa",
    "Gujarat",
    "Haryana",
    "Himachal Pradesh",
    "Jharkhand",
    "Karnataka",
    "Kerala",
    "Madhya Pradesh",
    "Maharashtra",
    "Manipur",
    "Meghalaya",
    "Mizoram",
    "Nagaland",
    "Odisha",
    "Punjab",
    "Rajasthan",
    "Sikkim",
    "Tamil Nadu",
    "Telangana",
    "Tripura",
    "Uttar Pradesh",
    "Uttarakhand",
    "West Bengal",
    "Delhi",
    "Jammu and Kashmir",
    "Ladakh",
  ];

  // Use provided states or fallback to default Indian states
  const allStates =
    availableStates.length > 0 ? availableStates : defaultIndianStates;

  // Filter states based on search term
  const filteredStates =
    stateSearchTerm.trim() !== ""
      ? allStates.filter((state) =>
          state.toLowerCase().includes(stateSearchTerm.toLowerCase())
        )
      : allStates;

  // Filter roles based on search term
  const filteredRoles =
    roleSearchTerm.trim() !== ""
      ? availableRoles.filter((role) =>
          role.toLowerCase().includes(roleSearchTerm.toLowerCase())
        )
      : availableRoles;

  const handleRoleChange = (role: string) => {
    setFilters((prev) => {
      if (prev.roles.includes(role)) {
        return {
          ...prev,
          roles: prev.roles.filter((r) => r !== role),
        };
      } else {
        return {
          ...prev,
          roles: [...prev.roles, role],
        };
      }
    });
  };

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
      if (prev.states.includes(state)) {
        return {
          ...prev,
          states: prev.states.filter((s) => s !== state),
        };
      } else {
        return {
          ...prev,
          states: [...prev.states, state],
        };
      }
    });
  };

  const handleSalaryRangeChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: "min" | "max"
  ) => {
    const { value } = e.target;

    // Only accept numeric values
    if (/^\d*$/.test(value)) {
      setFilters((prev) => ({
        ...prev,
        salaryRange: {
          ...prev.salaryRange,
          [field]: value,
        },
      }));
    }
  };

  const handleApplyFilters = () => {
    onApplyFilters(filters);
    onClose();
  };

  const handleResetFilters = () => {
    setFilters({
      roles: [],
      salaryRange: { min: "", max: "" },
      gender: [],
      states: [],
    });
    setStateSearchTerm("");
    setRoleSearchTerm("");
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-5 w-full max-w-md"
    >
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white">
          Filter Employees
        </h3>
        <button
          onClick={onClose}
          className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          <X size={20} />
        </button>
      </div>

      {/* Roles filter section - improved with filter tags */}
      <div className="mb-5">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Briefcase size={18} className="text-blue-500 dark:text-blue-400" />
            <h4 className="text-sm font-medium text-gray-900 dark:text-white">
              Roles
            </h4>
          </div>
          {filters.roles.length > 0 && (
            <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 text-xs px-2 py-1 rounded-full">
              {filters.roles.length} selected
            </span>
          )}
        </div>

        {availableRoles.length > 5 && (
          <div className="relative mb-2">
            <Search
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              size={14}
            />
            <input
              type="text"
              placeholder="Search roles..."
              value={roleSearchTerm}
              onChange={(e) => setRoleSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg"
            />
          </div>
        )}

        <div className="flex flex-wrap gap-2 mt-2">
          {filteredRoles.length > 0 ? (
            filteredRoles.map((role) => (
              <button
                key={role}
                onClick={() => handleRoleChange(role)}
                className={`px-3 py-1.5 rounded-md text-sm transition-all ${
                  filters.roles.includes(role)
                    ? "bg-blue-500 text-white shadow-sm"
                    : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                }`}
              >
                <div className="flex items-center gap-1.5">
                  {filters.roles.includes(role) && (
                    <Check size={14} className="flex-shrink-0" />
                  )}
                  <span>{role}</span>
                </div>
              </button>
            ))
          ) : (
            <div className="w-full text-center py-2 text-sm text-gray-500 dark:text-gray-400">
              {roleSearchTerm ? "No matching roles" : "No roles available"}
            </div>
          )}
        </div>
      </div>

      {/* Gender Filter - improved with toggle buttons */}
      <div className="mb-5">
        <div className="flex items-center gap-2 mb-2">
          <Users size={18} className="text-purple-500 dark:text-purple-400" />
          <h4 className="text-sm font-medium text-gray-900 dark:text-white">
            Gender
          </h4>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {["male", "female"].map((gender) => (
            <button
              key={gender}
              onClick={() => handleGenderChange(gender)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                filters.gender.includes(gender)
                  ? "bg-purple-500 text-white shadow-sm"
                  : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:bg-gray-200 dark:hover:bg-gray-700"
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                {filters.gender.includes(gender) && (
                  <Check size={14} className="flex-shrink-0" />
                )}
                <span className="capitalize">{gender}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* State Filter - Improved with dynamic chips */}
      <div className="mb-5">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <MapPin size={18} className="text-green-500 dark:text-green-400" />
            <h4 className="text-sm font-medium text-gray-900 dark:text-white">
              State
            </h4>
          </div>
          {filters.states.length > 0 && (
            <span className="bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 text-xs px-2 py-1 rounded-full">
              {filters.states.length} selected
            </span>
          )}
        </div>

        <div className="relative mb-2">
          <Search
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
            size={14}
          />
          <input
            type="text"
            placeholder="Search states..."
            value={stateSearchTerm}
            onChange={(e) => setStateSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg"
          />
        </div>

        {/* Selected states chips at the top */}
        {filters.states.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {filters.states.map((state) => (
              <div
                key={`chip-${state}`}
                className="bg-green-500 text-white text-xs rounded-full px-2 py-1 flex items-center gap-1"
              >
                <span>{state}</span>
                <button
                  onClick={() => handleStateChange(state)}
                  className="hover:text-green-200"
                >
                  <X size={12} />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="bg-gray-50 dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700 rounded-lg p-2">
          <div className="max-h-36 overflow-y-auto custom-scrollbar">
            <div className="grid grid-cols-2 gap-1">
              {filteredStates.length > 0 ? (
                filteredStates.map((state) => (
                  <button
                    key={state}
                    onClick={() => handleStateChange(state)}
                    className={`py-1.5 px-2 rounded-md text-sm text-left transition-colors ${
                      filters.states.includes(state)
                        ? "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 font-medium"
                        : "hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      {filters.states.includes(state) && (
                        <Check
                          size={14}
                          className="text-green-500 flex-shrink-0"
                        />
                      )}
                      <span className="truncate">{state}</span>
                    </div>
                  </button>
                ))
              ) : (
                <div className="col-span-2 text-sm text-gray-500 dark:text-gray-400 text-center py-2">
                  {stateSearchTerm
                    ? "No matching states"
                    : "No states available"}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Salary Range Filter - improved UI */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-3">
          <DollarSign
            size={18}
            className="text-yellow-500 dark:text-yellow-400"
          />
          <h4 className="text-sm font-medium text-gray-900 dark:text-white">
            Salary Range
          </h4>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">
              Minimum (₹)
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-500 sm:text-sm">₹</span>
              </div>
              <input
                type="text"
                placeholder="Min"
                value={filters.salaryRange.min}
                onChange={(e) => handleSalaryRangeChange(e, "min")}
                className="w-full pl-8 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">
              Maximum (₹)
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-500 sm:text-sm">₹</span>
              </div>
              <input
                type="text"
                placeholder="Max"
                value={filters.salaryRange.max}
                onChange={(e) => handleSalaryRangeChange(e, "max")}
                className="w-full pl-8 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
        </div>
      </div>

   
      {/* Action Buttons */}
      <div className="flex gap-3 pt-2">
        <button
          onClick={handleResetFilters}
          className="flex-1 px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-sm font-medium"
        >
          Reset
        </button>
        <button
          onClick={handleApplyFilters}
          className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium"
        >
          Apply Filters
        </button>
      </div>

      {/* Add custom scrollbar styles */}
      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: rgba(156, 163, 175, 0.5);
          border-radius: 20px;
        }
        .dark .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: rgba(156, 163, 175, 0.3);
        }
      `}</style>
    </motion.div>
  );
};
