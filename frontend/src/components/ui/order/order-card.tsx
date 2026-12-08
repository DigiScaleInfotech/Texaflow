import React from 'react';
import { motion } from 'framer-motion';

interface OrderCardProps {
  title: string;
  value: string | number;
  icon?: React.ReactNode;
  bgColor?: string;
  textColor?: string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
}

export const OrderCard: React.FC<OrderCardProps> = ({
  title,
  value,
  icon,
  bgColor = 'bg-white dark:bg-gray-800/50',
  textColor = 'text-gray-900 dark:text-white',
  trend
}) => {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      className={`glass-card p-6 rounded-xl ${bgColor}`}
    >
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">{title}</h3>
          <p className={`text-2xl font-semibold mt-1 ${textColor}`}>{value}</p>
          {trend && (
            <p className={`text-sm mt-2 flex items-center ${
              trend.isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
            }`}>
              {trend.isPositive ? '↑' : '↓'} {trend.value}%
              <span className="text-gray-500 dark:text-gray-400 text-xs ml-1">vs last month</span>
            </p>
          )}
        </div>
        {icon && (
          <div className="p-3 bg-gray-100 dark:bg-gray-800/50 rounded-lg text-gray-600 dark:text-gray-400">
            {icon}
          </div>
        )}
      </div>
    </motion.div>
  );
};
