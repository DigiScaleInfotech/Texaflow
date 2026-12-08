import React, { useState } from "react";
import { Line, Doughnut } from "react-chartjs-2";
import {
  Package,
  AlertCircle,
  ShoppingBag,
  CircleDollarSign,
} from "lucide-react";
import { motion } from "framer-motion";
import { formatCurrency } from "@/utils/format";

interface InventoryStatusChartProps {
  data: {
    stockStatus?: {
      labels: string[];
      data: number[];
    };
    categories?: {
      labels: string[];
      data: number[];
    };
    inventoryValue?: number;
    totalProducts?: number;
    lowStockProducts?: number;
    outOfStockProducts?: number;
  } | null;
  title?: string;
  description?: string;
}

export const InventoryStatusChart: React.FC<InventoryStatusChartProps> = ({
  data : rowdata ,
  title = "Inventory Status",
  description,
}) => {
  const [filter, setFilter] = useState<string>("Last 6 Months");

  let data : any = rowdata || null;

  // Handle no data scenario
  if (!data || (!data.stockStatus && !data.categories)) {
    return (
      <div className="border border-gray-200 dark:border-gray-700/40 p-6 rounded-xl bg-white dark:bg-[#202936] h-80 flex flex-col items-center justify-center">
        <Package size={40} className="text-gray-300 dark:text-gray-600 mb-3" />
        <p className="text-gray-500 dark:text-gray-400">
          No inventory data available
        </p>
      </div>
    );
  }

  // Check if we have any data for charts
  const hasStockData =
    data.stockStatus && data.stockStatus.data.some((value : any) => value > 0);
  const hasCategoryData =
    data.categories && data.categories.data.some((value : any) => value > 0);

  // Create chart data
  const stockChartData = {
    labels: data.stockStatus?.labels || [
      "In Stock",
      "Low Stock",
      "Out of Stock",
    ],
    datasets: [
      {
        data: data.stockStatus?.data || [0, 0, 0],
        backgroundColor: [
          "rgba(59, 130, 246, 0.8)", // blue
          "rgba(249, 115, 22, 0.8)", // orange
          "rgba(239, 68, 68, 0.8)", // red
        ],
        borderWidth: 0,
        borderRadius: 4,
      },
    ],
  };

  const categoryChartData = {
    labels: data.categories?.labels || [],
    datasets: [
      {
        data: data.categories?.data || [],
        backgroundColor: [
          "rgba(59, 130, 246, 0.8)", // blue
          "rgba(16, 185, 129, 0.8)", // green
          "rgba(249, 115, 22, 0.8)", // orange
          "rgba(139, 92, 246, 0.8)", // purple
          "rgba(236, 72, 153, 0.8)", // pink
          "rgba(14, 165, 233, 0.8)", // light blue
        ],
        borderWidth: 0,
        borderRadius: 4,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom" as const,
        labels: {
          boxWidth: 10,
          usePointStyle: true,
          pointStyle: "circle",
          padding: 20,
          color: document.documentElement.classList.contains("dark")
            ? "rgb(229, 231, 235)"
            : "rgb(75, 85, 99)",
        },
      },
      tooltip: {
        backgroundColor: document.documentElement.classList.contains("dark")
          ? "rgb(55, 65, 81)"
          : "white",
        titleColor: document.documentElement.classList.contains("dark")
          ? "rgb(229, 231, 235)"
          : "rgb(17, 24, 39)",
        bodyColor: document.documentElement.classList.contains("dark")
          ? "rgb(209, 213, 219)"
          : "rgb(75, 85, 99)",
        borderColor: document.documentElement.classList.contains("dark")
          ? "rgb(75, 85, 99)"
          : "rgb(229, 231, 235)",
        borderWidth: 1,
      },
    },
    cutout: "65%",
  };

  // Stats cards based on real data
  const stats = [
    {
      title: "Total Products",
      value: data.totalProducts?.toString() || "0",
      trend: "",
      icon: <Package size={18} />,
      color: "text-blue-500",
    },
    {
      title: "Inventory Value",
      value: formatCurrency(data.inventoryValue || 0),
      trend: "",
      icon: <CircleDollarSign size={18} />,
      color: "text-green-500",
    },
    {
      title: "Low Stock Items",
      value: data.lowStockProducts?.toString() || "0",
      trend: "",
      icon: <AlertCircle size={18} />,
      color: "text-orange-500",
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="border border-gray-200 dark:border-gray-700/40 p-6 rounded-xl bg-white dark:bg-[#202936] h-fit"
    >
      <div className="flex justify-between items-center mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {title}
          </h3>
          {description && (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {description}
            </p>
          )}
        </div>

        {data.lowStockProducts > 0 && (
          <div className="bg-amber-100 dark:bg-amber-900/30 px-3 py-1 rounded-full flex items-center">
            <AlertCircle
              size={14}
              className="text-amber-600 dark:text-amber-400 mr-1"
            />
            <span className="text-xs font-medium text-amber-700 dark:text-amber-400">
              {data.lowStockProducts} items need restock
            </span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Stock status chart */}
        <div className="flex flex-col items-center">
          <div className="h-60 w-full flex items-center justify-center">
            {hasStockData ? (
              <Doughnut data={stockChartData} options={options} />
            ) : (
              <div className="flex flex-col items-center justify-center">
                <ShoppingBag
                  size={32}
                  className="text-gray-300 dark:text-gray-600 mb-2"
                />
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  No stock data
                </p>
              </div>
            )}
          </div>
          <p className="mt-2 text-sm font-medium text-gray-700 dark:text-gray-300">
            Stock Status Distribution
          </p>
        </div>

        {/* Categories chart */}
        <div className="flex flex-col items-center">
          <div className="h-60 w-full flex items-center justify-center">
            {hasCategoryData ? (
              <Doughnut
                data={categoryChartData}
                options={{ ...options, cutout: "60%" }}
              />
            ) : (
              <div className="flex flex-col items-center justify-center">
                <Package
                  size={32}
                  className="text-gray-300 dark:text-gray-600 mb-2"
                />
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  No category data
                </p>
              </div>
            )}
          </div>
          <p className="mt-2 text-sm font-medium text-gray-700 dark:text-gray-300">
            Product Categories
          </p>
        </div>
      </div>

      {/* Stats cards */}
      <div className="mt-6 grid grid-cols-3 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="flex flex-col items-center p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50"
          >
            <div
              className={`p-2 rounded-full ${stat.color} bg-opacity-10 mb-2`}
            >
              {stat.icon}
            </div>
            <span className="text-sm font-medium text-gray-900 dark:text-white">
              {stat.title}
            </span>
            <span className="text-lg font-semibold text-gray-900 dark:text-white">
              {stat.value}
            </span>
          </div>
        ))}
      </div>
    </motion.div>
  );
};
