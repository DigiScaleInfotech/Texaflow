import { useState, useEffect } from "react";
import { X, Calendar, Search, User } from "lucide-react";
import DateRangePicker from "@/components/ui/DateRangePicker";
import { useAppDispatch, useAppSelector } from "@/store/store";
import { fetchCustomers } from "@/store/slices/customerSlice";
import Image from "next/image";

export interface OrderFilters {
  status: string[];
  dateRange: {
    start: string;
    end: string;
  };
  amountRange: {
    min: string;
    max: string;
  };
  customer: {
    id: string;
    name: string;
  } | null;
}

interface OrderFilterProps {
  initialFilters: OrderFilters;
  onApplyFilters: (filters: OrderFilters) => void;
  onClose: () => void;
}

// Constants for input limits
const MAX_AMOUNT_CHARS = 8; // Limits to 10M (8 digits)

export const OrderFilter = ({
  initialFilters,
  onApplyFilters,
  onClose,
}: OrderFilterProps) => {
  const dispatch = useAppDispatch();
  const [filters, setFilters] = useState<OrderFilters>({
    ...initialFilters,
    customer: initialFilters.customer || null,
  });

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showCustomerSearch, setShowCustomerSearch] = useState(false);
  const [customerSearchTerm, setCustomerSearchTerm] = useState("");

  const { customers } = useAppSelector((state) => state.customer);
  const [filteredCustomers, setFilteredCustomers] = useState<any[]>([]);

  useEffect(() => {
    if (showCustomerSearch) {
      dispatch(fetchCustomers({ limit: 50 }));
    }
  }, [showCustomerSearch, dispatch]);

  useEffect(() => {
    if (!customerSearchTerm.trim()) {
      setFilteredCustomers(customers);
      return;
    }

    const searchLower = customerSearchTerm.toLowerCase();
    const filtered = customers.filter(
      (customer) =>
        (customer.name && customer.name.toLowerCase().includes(searchLower)) ||
        (customer.email &&
          customer.email.toLowerCase().includes(searchLower)) ||
        (customer.phone && customer.phone.toLowerCase().includes(searchLower))
    );
    setFilteredCustomers(filtered);
  }, [customerSearchTerm, customers]);

  const handleStatusChange = (status: string) => {
    if (filters.status.includes(status)) {
      setFilters({
        ...filters,
        status: filters.status.filter((s) => s !== status),
      });
    } else {
      setFilters({
        ...filters,
        status: [...filters.status, status],
      });
    }
  };

  const handleDateChange = (field: "start" | "end", value: string) => {
    setFilters({
      ...filters,
      dateRange: {
        ...filters.dateRange,
        [field]: value,
      },
    });
  };

  const handleDateRangeChange = (range: { startDate: Date; endDate: Date }) => {
    setFilters({
      ...filters,
      dateRange: {
        start: range.startDate.toISOString().split("T")[0],
        end: range.endDate.toISOString().split("T")[0],
      },
    });
    setShowDatePicker(false);
  };

  const handleAmountChange = (field: "min" | "max", value: string) => {
    // Only allow numeric values and respect character limit
    if (/^\d*$/.test(value) && value.length <= MAX_AMOUNT_CHARS) {
      setFilters({
        ...filters,
        amountRange: {
          ...filters.amountRange,
          [field]: value,
        },
      });
    }
  };

  const selectCustomer = (customer: any) => {
    setFilters({
      ...filters,
      customer: {
        id: customer.id,
        name: customer.name,
      },
    });
    setShowCustomerSearch(false);
  };

  const clearCustomerFilter = () => {
    setFilters({
      ...filters,
      customer: null,
    });
  };

  // Helper function to get formatted date range display
  const getDateRangeDisplay = () => {
    if (filters.dateRange.start && filters.dateRange.end) {
      const startDate = new Date(filters.dateRange.start);
      const endDate = new Date(filters.dateRange.end);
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
    setFilters({
      ...filters,
      dateRange: { start: "", end: "" },
    });
  };

  const handleApply = () => {
    onApplyFilters(filters);
  };

  const handleClear = () => {
    setFilters({
      status: [],
      dateRange: { start: "", end: "" },
      amountRange: { min: "", max: "" },
      customer: null,
    });
  };

  // Function to get a default profile image based on gender
  const getProfileImage = (gender: string) => {
    if (gender === "female") {
      return `/woman${Math.floor(Math.random() * 2) + 1}.jpg`;
    } else {
      return `/boy${Math.floor(Math.random() * 3) + 1}.jpg`;
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg max-w-md w-full space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Filter Orders
        </h3>
        <button
          onClick={onClose}
          className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
        >
          ×
        </button>
      </div>

      {/* Status Filter */}
      <div>
        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Order Status
        </h4>
        <div className="flex flex-wrap gap-2">
          {["pending", "processing", "delivered", "cancelled" ,"shipped" ,"returned"].map((status) => (
            <label
              key={status}
              className={`px-3 py-1.5 rounded-full text-sm cursor-pointer select-none ${
                filters.status.includes(status)
                  ? "bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 border-blue-300 dark:border-blue-700"
                  : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-600"
              }`}
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={filters.status.includes(status)}
                onChange={() => handleStatusChange(status)}
              />
              <span className="capitalize">{status}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Customer Filter */}
      <div>
        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Filter by Customer
        </h4>
        {filters.customer ? (
          <div className="flex items-center justify-between px-3 py-2 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
            <div className="flex items-center gap-2">
              <User size={16} className="text-blue-500 dark:text-blue-400" />
              <span className="text-blue-800 dark:text-blue-300 text-sm">
                {filters.customer.name}
              </span>
            </div>
            <button
              onClick={clearCustomerFilter}
              className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
            >
              <X size={16} />
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowCustomerSearch(true)}
            className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center justify-between"
          >
            <span className="text-gray-500 dark:text-gray-400">
              Select a customer
            </span>
            <User size={16} className="text-gray-400" />
          </button>
        )}
      </div>

      {/* Date Range Filter */}
      <div>
        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Order Date
        </h4>
        <div className="space-y-2">
          <button
            onClick={() => setShowDatePicker(true)}
            className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center justify-between"
          >
            <span
              className={
                filters.dateRange.start && filters.dateRange.end
                  ? "text-gray-900 dark:text-white"
                  : "text-gray-500 dark:text-gray-400"
              }
            >
              {getDateRangeDisplay()}
            </span>
            <Calendar size={16} className="text-gray-400" />
          </button>

          {(filters.dateRange.start || filters.dateRange.end) && (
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
                filters.dateRange.start
                  ? new Date(filters.dateRange.start)
                  : new Date()
              }
              initialEndDate={
                filters.dateRange.end
                  ? new Date(filters.dateRange.end)
                  : new Date()
              }
              onChange={handleDateRangeChange}
              onClose={() => setShowDatePicker(false)}
            />
          </div>
        )}
      </div>

      {/* Amount Range Filter */}
      <div>
        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Order Amount (₹)
        </h4>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
              Min
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={filters.amountRange.min}
              onChange={(e) => handleAmountChange("min", e.target.value)}
              placeholder="Min amount"
              maxLength={MAX_AMOUNT_CHARS}
              className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
            <div className="text-xs text-right text-gray-400 mt-1">
              {filters.amountRange.min.length}/{MAX_AMOUNT_CHARS}
            </div>
          </div>
          <div>
            <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
              Max
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={filters.amountRange.max}
              onChange={(e) => handleAmountChange("max", e.target.value)}
              placeholder="Max amount"
              maxLength={MAX_AMOUNT_CHARS}
              className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
            <div className="text-xs text-right text-gray-400 mt-1">
              {filters.amountRange.max.length}/{MAX_AMOUNT_CHARS}
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
        <button
          onClick={handleClear}
          className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
        >
          Clear All
        </button>
        <div className="flex space-x-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            Cancel
          </button>
          <button
            onClick={handleApply}
            className="px-4 py-2 text-sm font-medium bg-blue-500 text-white rounded-md hover:bg-blue-600"
          >
            Apply Filters
          </button>
        </div>
      </div>

      {/* Customer Search Modal */}
      {showCustomerSearch && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-md p-4 sm:p-6 shadow-xl max-h-[80vh] overflow-hidden flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                Select Customer
              </h3>
              <button
                onClick={() => setShowCustomerSearch(false)}
                className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300"
              >
                <X size={20} />
              </button>
            </div>

            <div className="relative mb-4">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={18}
              />
              <input
                type="text"
                placeholder="Search customers..."
                value={customerSearchTerm}
                onChange={(e) => setCustomerSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white"
              />
            </div>

            <div className="overflow-y-auto flex-grow">
              <ul className="space-y-1">
                {filteredCustomers.length > 0 ? (
                  filteredCustomers.map((customer) => (
                    <li key={customer.id}>
                      <button
                        onClick={() => selectCustomer(customer)}
                        className="w-full px-3 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-md flex items-center gap-3 transition-colors"
                      >
                        <div className="relative w-8 h-8 rounded-full overflow-hidden flex-shrink-0 bg-gray-100 dark:bg-gray-700">
                          {customer.avatar || customer.image ? (
                            <Image
                              src={customer.avatar || customer.image}
                              alt={customer.name}
                              fill
                              className="object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                              {customer.name.charAt(0).toUpperCase()}
                            </div>
                          )}
                        </div>
                        <div className="text-left">
                          <div className="font-medium text-gray-900 dark:text-white">
                            {customer.name}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {customer.email ||
                              customer.phone ||
                              "No contact info"}
                          </div>
                        </div>
                      </button>
                    </li>
                  ))
                ) : (
                  <div className="text-center py-6 text-gray-500 dark:text-gray-400">
                    No customers found
                  </div>
                )}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
