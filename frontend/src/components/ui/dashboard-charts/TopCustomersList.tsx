import React from "react";
import Image from "next/image";
import Link from "next/link";
import { CircleUser, ArrowRight, Inbox, ShoppingCart } from "lucide-react";
import { formatCurrency } from "@/utils/format";

interface Customer {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  totalSpent?: number;
  totalOrders?: number;
  lastOrderDate?: string;
  avatar?: string;
  gender?: string;
}

interface TopCustomersListProps {
  customers: Customer[] | null;
  title?: string;
  emptyMessage?: string;
}

export const TopCustomersList: React.FC<TopCustomersListProps> = ({
  customers,
  title = "Top Customers",
  emptyMessage = "No customers found",
}) => {
  // Return placeholder if no data
  if (!customers || customers.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm h-80 flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {title}
          </h3>
        </div>
        <div className="flex-grow flex items-center justify-center flex-col">
          <Inbox size={40} className="text-gray-300 dark:text-gray-600 mb-3" />
          <p className="text-gray-500 dark:text-gray-400">{emptyMessage}</p>
        </div>
      </div>
    );
  }

  // Get avatar based on gender
  const getAvatar = (customer: Customer) => {
    if (customer.avatar) return customer.avatar;

    if (customer.gender === "female") {
      return `/woman${Math.floor(Math.random() * 2) + 1}.jpg`;
    } else {
      return `/boy${Math.floor(Math.random() * 3) + 1}.jpg`;
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm h-80 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          {title}
        </h3>
        <Link
          href="/customers"
          className="text-blue-500 text-sm flex items-center hover:underline"
        >
          View all <ArrowRight size={16} className="ml-1" />
        </Link>
      </div>

      <div className="overflow-y-auto flex-grow">
        <div className="space-y-4">
          {customers.map((customer) => (
            <Link
              key={customer.id}
              href={`/customers/${customer.id}`}
              className="flex items-center gap-3 p-2 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg transition"
            >
              <div className="relative h-10 w-10 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-700 flex-shrink-0">
                {customer.avatar || customer.gender ? (
                  <Image
                    src={getAvatar(customer)}
                    alt={customer.name}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <CircleUser className="h-10 w-10 text-gray-400" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {customer.name}
                </p>
                <div className="flex flex-col sm:flex-row sm:items-center gap-y-1 sm:gap-y-0 sm:gap-x-4 mt-1">
                  {customer.email && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      {customer.email}
                    </p>
                  )}
                  {customer.phone && (
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {customer.phone}
                    </p>
                  )}
                </div>
              </div>

              <div className="text-right flex flex-col items-end">
                <div className="text-sm font-medium text-gray-900 dark:text-white">
                  {customer.totalSpent !== undefined
                    ? formatCurrency(customer.totalSpent)
                    : "₹0"}
                </div>
                <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 mt-1">
                  <ShoppingCart size={12} className="mr-1" />
                  {customer.totalOrders || 0} orders
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};
