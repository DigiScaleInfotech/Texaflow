import React, { useState, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import {
  fetchCustomers,
  setSelectedCustomer,
} from "@/store/slices/customerSlice";
import { Search, User, X, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface CustomerSelectProps {
  onSelectCustomer: (customer: any) => void;
  initialCustomerId?: string;
  disabled?: boolean;
}

export default function CustomerSelect({
  onSelectCustomer,
  initialCustomerId,
  disabled = false,
}: CustomerSelectProps) {
  const dispatch = useAppDispatch();
  const { customers, loading, selectedCustomer } = useAppSelector(
    (state) => state.customer
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Fetch customers when component mounts
  useEffect(() => {
    dispatch(fetchCustomers({ limit: 100 }));
  }, [dispatch]);

  // If initialCustomerId is provided, select that customer
  useEffect(() => {
    if (initialCustomerId && customers.length > 0) {
      const customer = customers.find((c) => c.id === initialCustomerId);
      if (customer) {
        dispatch(setSelectedCustomer(customer));
        onSelectCustomer(customer);
      }
    }
  }, [initialCustomerId, customers, dispatch, onSelectCustomer]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    // Only show dropdown if search has content
    setIsDropdownOpen(e.target.value.length > 0);

    // Fetch filtered customers if search query is longer than 2 characters
    if (e.target.value.length >= 2) {
      dispatch(fetchCustomers({ search: e.target.value, limit: 10 }));
    }
  };

  const handleSelectCustomer = (customer: any) => {
    dispatch(setSelectedCustomer(customer));
    onSelectCustomer(customer);
    setIsDropdownOpen(false);
    setSearchQuery("");
  };

  const clearSelectedCustomer = () => {
    dispatch(setSelectedCustomer(null));
    onSelectCustomer(null);
  };

  // Filter customers by search query
  const filteredCustomers = searchQuery.length >= 2 ? customers : [];

  return (
    <div className="relative">
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
        Customer*
      </label>

      {selectedCustomer ? (
        <div className="flex items-center justify-between bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
              {(selectedCustomer as any).image ? (
                <Image
                  src={(selectedCustomer as any).image}
                  alt={(selectedCustomer as any).name}
                  width={40}
                  height={40}
                  className="rounded-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      "/customer-default.jpg";
                  }}
                />
              ) : (
                <User size={20} className="text-gray-500 dark:text-gray-400" />
              )}
            </div>
            <div>
              <div className="font-medium text-gray-900 dark:text-white">
                {selectedCustomer.name}
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                {selectedCustomer.phone}
                {selectedCustomer.email && ` • ${selectedCustomer.email}`}
              </div>
            </div>
          </div>

          {!disabled && (
            <button
              onClick={clearSelectedCustomer}
              className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
              title="Clear selection"
            >
              <X size={18} className="text-gray-500 dark:text-gray-400" />
            </button>
          )}
        </div>
      ) : (
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>

          <input
            type="text"
            placeholder="Search customers by name, phone or email..."
            value={searchQuery}
            onChange={handleSearchChange}
            onFocus={() => setIsDropdownOpen(searchQuery.length > 0)}
            onBlur={() => setTimeout(() => setIsDropdownOpen(false), 200)}
            className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
            disabled={disabled}
          />

          {isDropdownOpen && (
            <div className="absolute z-10 mt-1 w-full bg-white dark:bg-gray-800 shadow-lg rounded-lg border border-gray-200 dark:border-gray-700 max-h-96 overflow-auto">
              {loading ? (
                <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                  <div className="animate-spin inline-block h-6 w-6 border-2 border-gray-300 dark:border-gray-600 border-t-blue-600 rounded-full mb-2"></div>
                  <p>Loading customers...</p>
                </div>
              ) : filteredCustomers.length > 0 ? (
                <div>
                  {filteredCustomers.map((customer) => (
                    <div
                      key={customer.id}
                      className="p-3 hover:bg-gray-50 dark:hover:bg-gray-750 cursor-pointer border-b border-gray-100 dark:border-gray-700 last:border-0"
                      onClick={() => handleSelectCustomer(customer)}
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
                          {(customer as any)?.image ? (
                            <Image
                              src={(customer as any).image}
                              alt={(customer as any).name}
                              width={40}
                              height={40}
                              className="rounded-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src =
                                  "/customer-default.jpg";
                              }}
                            />
                          ) : (
                            <User
                              size={20}
                              className="text-gray-500 dark:text-gray-400"
                            />
                          )}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">
                            {customer.name}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            {customer.phone}
                            {customer.email && ` • ${customer.email}`}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : searchQuery.length >= 2 ? (
                <div className="p-4 text-center">
                  <p className="text-gray-500 dark:text-gray-400 mb-2">
                    No customers found
                  </p>
                  <Link
                    href="/customers/add"
                    className="inline-flex items-center gap-1 text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
                  >
                    <Plus size={16} />
                    Add New Customer
                  </Link>
                </div>
              ) : (
                <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                  Type at least 2 characters to search
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
