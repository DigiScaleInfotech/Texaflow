import React from "react";

interface OrderSummaryProps {
  items: any[];
  summary: {
    subtotal: number;
    tax: number;
    discount: number;
    total: number;
  };
}

const OrderSummary: React.FC<OrderSummaryProps> = ({ items, summary }) => {
  return (
    <div className="glass-card rounded-xl p-6">
      <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
        Order Summary
      </h2>

      <div className="border-b border-gray-200 dark:border-gray-700 mb-4">
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
          {items.length} {items.length === 1 ? "item" : "items"}
        </p>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between">
          <span className="text-gray-600 dark:text-gray-400">Subtotal</span>
          <span className="text-gray-900 dark:text-white">
            ₹{summary.subtotal.toLocaleString()}
          </span>
        </div>

        {summary.tax > 0 && (
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">Tax</span>
            <span className="text-gray-900 dark:text-white">
              ₹{summary.tax.toLocaleString()}
            </span>
          </div>
        )}

        {summary.discount > 0 && (
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">Discount</span>
            <span className="text-red-500">
              -₹{summary.discount.toLocaleString()}
            </span>
          </div>
        )}

        <div className="flex justify-between pt-2 border-t border-gray-200 dark:border-gray-700 mt-2">
          <span className="font-semibold text-gray-900 dark:text-white">
            Total
          </span>
          <span className="font-semibold text-gray-900 dark:text-white">
            ₹{summary.total.toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
};

export default OrderSummary;
