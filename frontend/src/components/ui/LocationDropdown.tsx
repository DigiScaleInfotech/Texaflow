import React, { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import {
  fetchStates,
  fetchDistricts,
  fetchSubDistricts,
  setSelectedState,
  setSelectedDistrict,
  setSelectedSubDistrict,
} from "@/store/slices/locationSlice";

interface LocationDropdownProps {
  onStateChange?: (state: string) => void;
  onDistrictChange?: (district: string) => void;
  onSubDistrictChange?: (subDistrict: any, index: number) => void;
  initialState?: string;
  initialDistrict?: string;
  requiredLevels?: "state" | "district" | "subdistrict";
  className?: string;
  disabled?: boolean;
  state?: string; // Added for direct value control
  district?: string; // Added for direct value control
  subDistrict?: string; // Added for direct value control
  isDistrictRequired?: boolean; // New prop to control district requirement
}

const LocationDropdown: React.FC<LocationDropdownProps> = ({
  onStateChange,
  onDistrictChange,
  onSubDistrictChange,
  initialState = "",
  initialDistrict = "",
  requiredLevels = "district",
  className = "",
  disabled = false,
  state, // New prop for controlled component
  district, // New prop for controlled component
  subDistrict, // New prop for controlled component
  isDistrictRequired = true, // Default to true for backward compatibility
}) => {
  const dispatch = useAppDispatch();
  const {
    states,
    districts,
    subDistricts,
    loading,
    error,
    selectedState,
    selectedDistrict,
  } = useAppSelector((state: any) => state.location);

  const [selectedSubDistrictIndex, setSelectedSubDistrictIndex] =
    useState<number>(-1);

  // Use controlled props if provided, otherwise use the redux state
  const currentState = state !== undefined ? state : selectedState;
  const currentDistrict = district !== undefined ? district : selectedDistrict;

  // Fetch states on component mount
  useEffect(() => {
    if (states.length === 0) {
      dispatch(fetchStates());
    }

    // Set initial state if provided
    if (initialState && initialState !== currentState) {
      dispatch(setSelectedState(initialState));
    }
  }, [dispatch, states.length, initialState, currentState]);

  // Fetch districts when state changes
  useEffect(() => {
    if (
      currentState &&
      (!districts[currentState] || districts[currentState]?.length === 0)
    ) {
      dispatch(fetchDistricts(currentState));
    }

    // Set initial district if provided
    if (
      initialDistrict &&
      currentState &&
      initialDistrict !== currentDistrict
    ) {
      dispatch(setSelectedDistrict(initialDistrict));
    }
  }, [dispatch, currentState, districts, initialDistrict, currentDistrict]);

  // Fetch sub-districts when district changes
  useEffect(() => {
    if (requiredLevels !== "subdistrict") return;

    if (currentState && currentDistrict) {
      const key = `${currentState}-${currentDistrict}`;
      if (!subDistricts[key] || subDistricts[key]?.length === 0) {
        dispatch(
          fetchSubDistricts({
            state: currentState,
            district: currentDistrict,
          })
        );
      }
    }
  }, [dispatch, currentState, currentDistrict, subDistricts, requiredLevels]);

  // Handle state selection
  const handleStateSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newState = e.target.value;
    dispatch(setSelectedState(newState));
    setSelectedSubDistrictIndex(-1);

    if (onStateChange) {
      onStateChange(newState);
    }
  };

  // Handle district selection
  const handleDistrictSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newDistrict = e.target.value;
    dispatch(setSelectedDistrict(newDistrict));
    setSelectedSubDistrictIndex(-1);

    if (onDistrictChange) {
      onDistrictChange(newDistrict);
    }
  };

  // Handle sub-district selection
  const handleSubDistrictSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const index = parseInt(e.target.value);
    setSelectedSubDistrictIndex(index);

    const key = `${currentState}-${currentDistrict}`;
    const subDistrictList = subDistricts[key] || [];

    if (onSubDistrictChange && index >= 0 && index < subDistrictList.length) {
      const selectedSubDistrict = subDistrictList[index];
      dispatch(setSelectedSubDistrict(selectedSubDistrict));
      onSubDistrictChange(selectedSubDistrict, index);
    }
  };

  // Get the current districts list for the selected state
  const currentDistrictsList = currentState
    ? districts[currentState] || []
    : [];

  // Get the current sub-districts list for the selected state and district
  const key = `${currentState}-${currentDistrict}`;
  const currentSubDistricts = subDistricts[key] || [];

  return (
    <div className={`space-y-4 ${className}`}>
      {/* State Dropdown */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          State <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <select
            className={`w-full px-4 py-2 bg-white  ${
              currentState && "text-black  dark:text-white"
            } dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              disabled ? "opacity-70 cursor-not-allowed" : ""
            }`}
            value={currentState}
            onChange={handleStateSelect}
            disabled={disabled || loading.states}
            required
          >
            <option value="">Select State</option>
            {states.map((state: any) => (
              <option
                className="text-black  dark:text-white"
                key={state}
                value={state}
              >
                {state}
              </option>
            ))}
          </select>
          {loading.states && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <Loader2 className="animate-spin h-5 w-5 text-gray-400" />
            </div>
          )}
        </div>
      </div>

      {/* District Dropdown - Modified to conditionally require */}
      {(requiredLevels === "district" || requiredLevels === "subdistrict") && (
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            District {isDistrictRequired && <span className="text-red-500">*</span>}
          </label>
          <div className="relative">
            <select
              className={`w-full px-4 py-2 bg-white dark:bg-gray-800 border ${
                currentDistrict && "text-black  dark:text-white"
              } border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                disabled || !currentState ? "opacity-70 cursor-not-allowed" : ""
              }`}
              value={currentDistrict}
              onChange={handleDistrictSelect}
              disabled={disabled || !currentState || loading.districts}
              required={isDistrictRequired} // Now conditionally required
            >
              <option value="">Select District</option>
              {currentDistrictsList.map((district: any) => (
                <option
                  className="text-black  dark:text-white"
                  key={district}
                  value={district}
                >
                  {district}
                </option>
              ))}
            </select>
            {loading.districts && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <Loader2 className="animate-spin h-5 w-5 text-gray-400" />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Sub-District Dropdown */}
      {requiredLevels === "subdistrict" && (
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Sub-District
          </label>
          <div className="relative">
            <select
              className={`w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                disabled || !currentDistrict
                  ? "opacity-70 cursor-not-allowed"
                  : ""
              }`}
              value={selectedSubDistrictIndex}
              onChange={handleSubDistrictSelect}
              disabled={disabled || !currentDistrict || loading.subDistricts}
            >
              <option value="-1">Select Sub-District</option>
              {currentSubDistricts.map((subDistrict: any, index: number) => (
                <option key={index} value={index}>
                  {subDistrict.name || `Sub-District ${index + 1}`}
                </option>
              ))}
            </select>
            {loading.subDistricts && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <Loader2 className="animate-spin h-5 w-5 text-gray-400" />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Error display */}
      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </div>
  );
};

export default LocationDropdown;
