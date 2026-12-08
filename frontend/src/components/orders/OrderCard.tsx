import React from "react";
import { TrendingUp, TrendingDown } from "lucide-react";

interface OrderCardProps {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
}

const OrderCard: React.FC<OrderCardProps> = ({ title, value, icon, trend }) => {
  return (
    <div id={title} className="stats-glass-effect rounded-xl p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
          <div className="flex items-baseline mt-1">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
              {value}
            </h3>
            {trend && Number(value) > 0 && (
              <span
                className={`ml-2 text-xs ${
                  trend.isPositive
                    ? "text-green-500 dark:text-green-400"
                    : "text-red-500 dark:text-red-400"
                }`}
              >
                {trend.isPositive ? "+" : ""}
                {trend.value}%
                {trend.isPositive ? (
                  <TrendingUp size={12} className="inline ml-1" />
                ) : (
                  <TrendingDown size={12} className="inline ml-1" />
                )}
              </span>
            )}
          </div>
        </div>
        <div className="h-12 w-12 bg-gray-100 dark:bg-gray-800/60 rounded-full flex items-center justify-center">
          {icon}
        </div>
      </div>
    </div>
  );
};

export default OrderCard;
