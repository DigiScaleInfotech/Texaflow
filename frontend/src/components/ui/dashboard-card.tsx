import React from "react";
import { motion } from "framer-motion";
import { TrendingUp, TrendingDown } from "lucide-react";

interface DashboardCardProps {
  title: string;
  value: string | number;
  icon?: React.ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
}

export const DashboardCard: React.FC<DashboardCardProps> = ({
  title,
  value,
  icon,
  trend,
}) => {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="stats-glass-effect p-2 sm:p-4 rounded-xl min-w-0 max-h-[200px] shadow-lg flex flex-col justify-between"
    >
      <div className="flex flex-row justify-between items-start gap-2">
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 break-words">
            {title}
          </h3>
          <p className="text-2xl font-semibold mt-1 text-gray-900 dark:text-white break-words">
            {value}
          </p>
          {Number(value) > 0 && trend && (
            <div
              className={`text-sm mt-1 flex items-center gap-1 ${
                trend.isPositive ? "text-green-600" : "text-red-600"
              }`}
            >
              {trend.isPositive ? (
                <>
                  <TrendingUp size={14} />
                  <span>+{trend.value.toFixed(1)}%</span>
                </>
              ) : (
                <>
                  <TrendingDown size={14} />
                  <span>{trend.value.toFixed(1)}%</span>
                </>
              )}
            </div>
          )}
        </div>
        {icon && (
          <div className="p-3 bg-gray-100 dark:bg-gray-800/50 rounded-lg text-gray-600 dark:text-gray-400 flex-shrink-0">
            {icon}
          </div>
        )}
      </div>
    </motion.div>
  );
};
