"use client";

import React from "react";
import { Line, Bar, Doughnut, Chart } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  BarElement,
  ArcElement,
} from "chart.js";
import { motion } from "framer-motion";
import {
  CircleCheck,
  Clock,
  AlertCircle,
  BarChart3,
  Shirt,
  CircleDollarSign,
  ShoppingBag,
  Scissors,
  Package,
} from "lucide-react";
import Image from "next/image";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const options = {
  responsive: true,
  plugins: {
    legend: {
      position: "bottom" as const,
      labels: {
        boxWidth: 8,
        usePointStyle: true,
        pointStyle: "circle",
        padding: 20,
        color: "rgb(156, 163, 175)",
      },
    },
  },
  scales: {
    y: {
      beginAtZero: true,
      border: { dash: [4, 4] },
      grid: {
        color: "rgba(156, 163, 175, 0.1)",
        drawBorder: false,
      },
      ticks: {
        color: "rgb(156, 163, 175)",
        padding: 10,
      },
    },
    x: {
      grid: {
        display: false,
      },
      ticks: {
        color: "rgb(156, 163, 175)",
        padding: 10,
      },
    },
  },
  elements: {
    line: {
      tension: 0.4,
    },
    point: {
      radius: 4,
      borderWidth: 2,
      hoverRadius: 6,
    },
  },
};

const topCustomers = [
  {
    name: "Sunil Joshi",
    image: "/boy1.jpg",
    transactions: 245,
    spending: "₹2.4M",
    trend: "+12%",
    type: "Manufacturer",
  },
  {
    name: "Priya Sharma",
    image: "/woman1.jpg",
    transactions: 189,
    spending: "₹1.8M",
    trend: "+8%",
    type: "Wholesaler",
  },
  {
    name: "Rakesh Kumar",
    image: "/boy2.jpg",
    transactions: 165,
    spending: "₹1.5M",
    trend: "+5%",
    type: "Distributor",
  },
  {
    name: "Anita Desai",
    image: "/woman2.jpg",
    transactions: 142,
    spending: "₹1.2M",
    trend: "+3%",
    type: "Retailer",
  },
  {
    name: "Rajesh Patel",
    image: "/boy3.jpg",
    transactions: 128,
    spending: "₹1.1M",
    trend: "+4%",
    type: "Manufacturer",
  },
  {
    name: "Meera Singh",
    image: "/women3.jpg",
    transactions: 112,
    spending: "₹980K",
    trend: "+2%",
    type: "Wholesaler",
  },
];

interface ChartData {
  labels: string[];
  salesData: number[];
  ordersData: number[];
  revenueData?: number[];
  customerData?: {
    purchases: number[];
    returns: number[];
  };
  inventoryData?: {
    inStock: number[];
    lowStock: number[];
  };
}

export const SalesChart = ({ data }: { data: any }) => {
  // Use only real data without fallbacks
  const labels = data?.labels || [];

  // Extract yearly and filtered data
  const monthlyLabels = labels;

  // Process yearly revenue data - create a fresh array to avoid mutating non-extensible objects
  let yearlyRevenueData = Array.isArray(data?.yearlyRevenue)
    ? [...data.yearlyRevenue] // Create a new array from the data
    : [];

  // Get the active filter from data
  const activeFilter = data?.timeRange || "";

  // Make sure to use the year from the data
  const yearValue = data?.year || new Date().getFullYear();

  // Process filtered period revenue data - no fallback demo values
  let filteredRevenue = Array.isArray(data?.salesData)
    ? [...data?.salesData] // Create a new array from sales data
    : [];

  // Check if we have data to display
  const hasData = yearlyRevenueData.length > 0 || filteredRevenue.length > 0;

  // Get monthly data - use the month names for better display
  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  // Create shortened month names for labels if not provided
  const displayLabels =
    monthlyLabels.length > 0
      ? monthlyLabels
      : monthNames.map((month) => month.substring(0, 3));

  // Format the filter name for display
  const getFilterDisplayName = (filter: string) => {
    switch (filter.toLowerCase()) {
      case "week":
        return "Weekly";
      case "month":
        return "Monthly";
      case "year":
        return "Yearly";
      case "day":
        return "Daily";
      default:
        return filter || "Current";
    }
  };

  const filterDisplayName = getFilterDisplayName(activeFilter);

  // Format currency for tooltips
  const formatCurrency = (value: number) => {
    if (value >= 10000000) {
      return `₹${(value / 10000000).toFixed(2)}Cr`;
    } else if (value >= 100000) {
      return `₹${(value / 100000).toFixed(2)}L`;
    } else if (value >= 1000) {
      return `₹${(value / 1000).toFixed(1)}K`;
    }
    return `₹${value.toFixed(0)}`;
  };
  // Create chart data with correct dataset labels - combo chart with secondary axis
  const chartData = {
    labels: displayLabels,
    datasets: [
      {
        type: "line" as const,
        label: `Yearly Revenue (${yearValue})`,
        data: yearlyRevenueData,
        borderColor: "rgb(99, 102, 241)",
        backgroundColor: "rgba(99, 102, 241, 0.1)",
        fill: false,
        tension: 0.4,
        yAxisID: "y1",
        pointRadius: 4,
        pointBackgroundColor: "rgb(99, 102, 241)",
        pointBorderColor: "rgb(99, 102, 241)",
        pointBorderWidth: 2,
      },
      {
        type: "bar" as const,
        label: `${filterDisplayName} Revenue`,
        data: filteredRevenue,
        backgroundColor: "rgba(16, 185, 129, 0.7)",
        borderColor: "rgb(16, 185, 129)",
        borderWidth: 1,
        borderRadius: 4,
        yAxisID: "y",
      },
    ],
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="border border-gray-200 dark:border-gray-700/40 p-6 rounded-xl bg-white dark:bg-[#202936]"
    >
      {" "}
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Sales Overview
        </h3>
        <div className="text-xs text-gray-500 dark:text-gray-400">
          {filterDisplayName} vs Yearly Comparison
        </div>
      </div>
      <div className="h-72">
        {hasData ? (
          <Chart
            type="bar"
            options={{
              maintainAspectRatio: false,
              scales: {
                y: {
                  type: "linear" as const,
                  display: true,
                  position: "left" as const,
                  beginAtZero: true,
                  grid: {
                    color: "rgba(156, 163, 175, 0.1)",
                  },
                  ticks: {
                    color: "rgb(156, 163, 175)",
                    padding: 10,
                    callback: function (value: any) {
                      const numValue = Number(value);
                      if (numValue >= 10000000) {
                        return `₹${(numValue / 10000000).toFixed(1)}Cr`;
                      } else if (numValue >= 100000) {
                        return `₹${(numValue / 100000).toFixed(1)}L`;
                      } else if (numValue >= 1000) {
                        return `₹${(numValue / 1000).toFixed(1)}K`;
                      }
                      return `₹${numValue}`;
                    },
                  },
                },
                y1: {
                  type: "linear" as const,
                  display: true,
                  position: "right" as const,
                  beginAtZero: true,
                  grid: {
                    drawOnChartArea: false,
                  },
                  ticks: {
                    color: "rgb(156, 163, 175)",
                    padding: 10,
                    callback: function (value: any) {
                      const numValue = Number(value);
                      if (numValue >= 10000000) {
                        return `₹${(numValue / 10000000).toFixed(1)}Cr`;
                      } else if (numValue >= 100000) {
                        return `₹${(numValue / 100000).toFixed(1)}L`;
                      } else if (numValue >= 1000) {
                        return `₹${(numValue / 1000).toFixed(1)}K`;
                      }
                      return `₹${numValue}`;
                    },
                  },
                },
                x: {
                  grid: {
                    display: false,
                  },
                  ticks: {
                    color: "rgb(156, 163, 175)",
                    padding: 10,
                  },
                },
              },
              interaction: {
                mode: "index" as const,
                intersect: false,
              },
              plugins: {
                legend: {
                  position: "bottom" as const,
                  labels: {
                    boxWidth: 8,
                    usePointStyle: true,
                    pointStyle: "circle",
                    padding: 20,
                    color: "rgb(156, 163, 175)",
                  },
                },
                tooltip: {
                  callbacks: {
                    title: function (tooltipItems) {
                      const index = tooltipItems[0].dataIndex;
                      const month = displayLabels[index] || "Month";
                      return `${month} ${yearValue}`;
                    },
                    label: function (context) {
                      const datasetLabel = context.dataset.label || "";
                      const value = context.parsed.y;
                      return `${datasetLabel}: ${formatCurrency(value)}`;
                    },
                    footer: function (tooltipItems) {
                      return "";
                    },
                  },
                },
              },
            }}
            data={chartData}
          />
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-gray-400">
            <BarChart3 size={48} className="mb-4 opacity-30" />
            <p className="text-lg">No sales data available for {yearValue}</p>
            <p className="text-sm mt-2">
              Start making sales to view your monthly performance
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export const OrdersDistributionChart = ({ data }: { data: any }) => {
  const chartData = {
    labels: data?.labels || [
      "Pending",
      "Processing",
      "Shipped",
      "Delivered",
      "Cancelled",
    ],
    datasets: [
      {
        data: data?.data || [0, 0, 0, 0, 0],
        backgroundColor: [
          "rgb(251, 191, 36)", // Pending - yellow
          "rgb(99, 102, 241)", // Processing - blue
          "rgb(139, 92, 246)", // Shipped - purple
          "rgb(34, 197, 94)", // Delivered - green
          "rgb(239, 68, 68)", // Cancelled - red
        ],
        borderWidth: 0,
        borderRadius: 4,
      },
    ],
  };

  const statusIcons = {
    Pending: <Clock size={18} />,
    Processing: <Clock size={18} />,
    Shipped: <Package size={18} />,
    Delivered: <CircleCheck size={18} />,
    Cancelled: <AlertCircle size={18} />,
  };

  const statusColors = {
    Pending: "text-yellow-500",
    Processing: "text-blue-500",
    Shipped: "text-purple-500",
    Delivered: "text-green-500",
    Cancelled: "text-red-500",
  };

  const orderStats =
    data?.labels?.map((label: string, index: number) => ({
      status: label,
      count: data?.data?.[index] || 0,
      icon: statusIcons[label as keyof typeof statusIcons] || (
        <AlertCircle size={18} />
      ),
      color:
        statusColors[label as keyof typeof statusColors] || "text-gray-500",
    })) || [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="border border-gray-200 dark:border-gray-700/40 p-4 sm:p-5 rounded-xl bg-white dark:bg-[#202936] h-full"
    >
      <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
        Orders Overview
      </h3>
      <div className="flex flex-col md:flex-row items-center h-auto md:h-[calc(100%-3rem)] w-full">
        <div className="w-full md:w-1/2 flex justify-center items-center mb-4 md:mb-0">
          <div className="w-36 h-36 sm:w-44 sm:h-44">
            <Doughnut
              data={chartData}
              options={{
                ...options,
                maintainAspectRatio: true,
                plugins: { legend: { display: false } },
              }}
            />
          </div>
        </div>
        <div className="w-full md:w-1/2 space-y-1 overflow-y-auto max-h-64 md:max-h-full pr-2">
          {orderStats.map((stat: any) => (
            <div
              key={stat.status}
              className="flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-900/50 p-2 rounded-lg"
            >
              <div className="flex items-center gap-3">
                <div className={`${stat.color}`}>{stat.icon}</div>
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {stat.status}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-lg font-semibold ${stat.color}`}>
                  {stat.count}
                </span>
                <span className="text-xs text-gray-500">orders</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export const ProductPerformanceChart = ({ data }: { data: any }) => {
  const chartData = {
    labels: data?.labels || [],
    datasets: [
      {
        label: "Sales Volume",
        data: data?.data || [],
        backgroundColor: [
          "rgba(99, 102, 241, 0.8)",
          "rgba(34, 197, 94, 0.8)",
          "rgba(251, 191, 36, 0.8)",
          "rgba(147, 51, 234, 0.8)",
          "rgba(239, 68, 68, 0.8)",
        ],
        borderRadius: 8,
      },
    ],
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      className="border border-gray-200 dark:border-gray-700/40 p-6 rounded-xl bg-white dark:bg-[#202936] h-fit"
    >
      <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
        Product Performance
      </h3>
      <div className="h-72">
        <Bar
          options={{
            ...options,
            indexAxis: "y",
            maintainAspectRatio: false,
            plugins: {
              ...options.plugins,
              legend: { display: false },
            },
          }}
          data={chartData}
        />
      </div>
    </motion.div>
  );
};

export const CustomerActivityChart = ({ data }: { data: any }) => {
  const chartData = {
    labels: data?.labels || ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    datasets: [
      {
        label: "Purchases",
        data: data?.customerData?.purchases || [],
        borderColor: "rgb(99, 102, 241)",
        backgroundColor: "rgba(99, 102, 241, 0.1)",
        fill: true,
        tension: 0.6,
      },
      {
        label: "Returns",
        data: data?.customerData?.returns || [],
        borderColor: "rgb(239, 68, 68)",
        backgroundColor: "rgba(239, 68, 68, 0.1)",
        fill: true,
        tension: 0.6,
      },
    ],
  };

  const stats = [
    {
      title: "Active Buyers",
      value: "1,248",
      trend: "+12%",
      icon: <ShoppingBag size={18} />,
      color: "text-blue-500",
    },
    {
      title: "Avg. Purchase",
      value: "₹3,500",
      trend: "+8%",
      icon: <CircleDollarSign size={18} />,
      color: "text-green-500",
    },
    {
      title: "Return Rate",
      value: "8.5%",
      trend: "-2%",
      icon: <AlertCircle size={18} />,
      color: "text-red-500",
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="border border-gray-200 dark:border-gray-700/40 p-6 rounded-xl bg-white dark:bg-[#202936] h-fit"
    >
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Customer Activity
        </h3>
        <select className="text-sm border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-1 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100">
          <option>Last 6 Months</option>
          <option>This Year</option>
        </select>
      </div>
      <div className="h-[300px]">
        <Line
          options={{
            ...options,
            maintainAspectRatio: false,
            elements: { line: { tension: 0.6 } },
          }}
          data={chartData}
        />
      </div>
      <div className="mt-4 space-y-2">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-900/50 p-2 rounded-lg"
          >
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${stat.color} bg-opacity-10`}>
                {stat.icon}
              </div>
              <span className="text-sm font-medium text-gray-900 dark:text-white">
                {stat.title}
              </span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm font-semibold text-gray-900 dark:text-white">
                {stat.value}
              </span>
              <span
                className={`text-sm ${
                  stat.trend.startsWith("+") ? "text-green-500" : "text-red-500"
                }`}
              >
                {stat.trend}
              </span>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

export const EarningsChart = ({ data }: { data: any }) => {
  // Ensure we have valid data
  const labels = data?.labels || [];
  const salesValues = data?.salesData || [];

  // Check if there's any sales data
  const hasSales = salesValues.some((value: number) => value > 0);

  // For debugging
  console.log("EarningsChart data:", { labels, salesValues, hasSales });

  // Calculate total revenue for the period
  const totalRevenue =
    salesValues.reduce((sum: number, val: number) => sum + val, 0) || 0;

  // Find the latest non-zero value for comparison
  const latestNonZeroIndex = salesValues.findIndex((val: any) => val > 0);
  const previousNonZeroIndex =
    salesValues.slice(latestNonZeroIndex + 1).findIndex((val: any) => val > 0) +
    latestNonZeroIndex +
    1;

  // Calculate percent change if we have comparable data points
  let percentChange = 0;
  if (latestNonZeroIndex >= 0 && previousNonZeroIndex >= 0) {
    const latest = salesValues[latestNonZeroIndex];
    const previous = salesValues[previousNonZeroIndex];
    percentChange = previous > 0 ? (latest / previous - 1) * 100 : 0;
  }

  // Enhanced chart data for better visualization
  const monthlyData = {
    labels: labels,
    datasets: [
      {
        label: "Monthly Earnings",
        data: salesValues,
        borderColor: "rgb(16, 185, 129)",
        backgroundColor: "rgba(16, 185, 129, 0.1)",
        fill: true,
        tension: 0.6,
      },
    ],
  };

  // Format currency for display
  const formatCurrency = (value: number) => {
    if (value >= 10000000) {
      // ≥ 1 crore
      return `₹${(value / 10000000).toFixed(2)}Cr`;
    } else if (value >= 100000) {
      // ≥ 1 lakh
      return `₹${(value / 100000).toFixed(2)}L`;
    } else if (value >= 1000) {
      return `₹${(value / 1000).toFixed(1)}K`;
    }
    return `₹${value.toFixed(0)}`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="border border-gray-200 dark:border-gray-700/40 p-6 rounded-xl bg-white dark:bg-[#212836] h-full"
    >
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Monthly Earnings
        </h3>
        <div className="flex items-center gap-2">
          <div className="text-xl font-bold text-emerald-500">
            {formatCurrency(totalRevenue)}
          </div>
          {percentChange !== 0 && (
            <div
              className={`text-xs ${
                percentChange >= 0 ? "text-emerald-500" : "text-red-500"
              }`}
            >
              {percentChange >= 0 ? "+" : ""}
              {percentChange.toFixed(1)}%
            </div>
          )}
        </div>
      </div>
      <div className="h-[calc(100%-4rem)]">
        <Line
          options={{
            ...options,
            maintainAspectRatio: false,
            plugins: {
              ...options.plugins,
              legend: { display: false },
              tooltip: {
                callbacks: {
                  label: function (context) {
                    return `Revenue: ${formatCurrency(context.parsed.y)}`;
                  },
                },
              },
            },
          }}
          data={monthlyData}
        />
      </div>
    </motion.div>
  );
};

export const YearlyRevenueChart = ({ data }: { data: any }) => {
  // Make sure we have valid data
  const labels = data?.labels || [];
  const revenueData = data?.data || [];

  // Log the data for debugging
  console.log("YearlyRevenueChart received data:", data);

  // Check if there's any revenue data
  const hasRevenue = revenueData.some((value: number) => value > 0);

  // Calculate total and identify current month's revenue
  const totalRevenue =
    revenueData.reduce((sum: number, val: number) => sum + val, 0) || 0;
  const currentMonth = new Date().getMonth();
  const currentMonthRevenue = revenueData[currentMonth] || 0;

  // Format currency for display
  const formatCurrency = (value: number) => {
    if (value >= 10000000) {
      // ≥ 1 crore
      return `₹${(value / 10000000).toFixed(2)}Cr`;
    } else if (value >= 100000) {
      // ≥ 1 lakh
      return `₹${(value / 100000).toFixed(2)}L`;
    } else if (value >= 1000) {
      return `₹${(value / 1000).toFixed(1)}K`;
    }
    return `₹${value.toFixed(0)}`;
  };

  // Enhanced yearly data for better visualization
  const yearlyData = {
    labels: labels,
    datasets: [
      {
        label: "Revenue",
        data: revenueData,
        backgroundColor: revenueData.map((value: number, index: number) =>
          index === currentMonth
            ? "rgba(59, 130, 246, 0.8)" // Highlight current month
            : "rgba(99, 102, 241, 0.7)"
        ),
        borderRadius: 6,
        borderColor: revenueData.map((value: number, index: number) =>
          index === currentMonth
            ? "rgb(37, 99, 235)" // Highlight current month border
            : "rgba(79, 70, 229, 0.8)"
        ),
        borderWidth: 1,
      },
    ],
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="border border-gray-200 dark:border-gray-700/40 p-6 rounded-xl bg-white dark:bg-[#212836] h-full"
    >
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Yearly Revenue {data?.year || new Date().getFullYear()}
        </h3>
        <div className="flex items-center gap-2">
          <div className="text-xl font-bold text-blue-500">
            {formatCurrency(totalRevenue)}
          </div>
          {currentMonthRevenue > 0 && (
            <div className="text-xs text-blue-400">
              This Month: {formatCurrency(currentMonthRevenue)}
            </div>
          )}
        </div>
      </div>

      {hasRevenue ? (
        <div className="h-[calc(100%-4rem)]">
          <Bar
            options={{
              ...options,
              maintainAspectRatio: false,
              plugins: {
                ...options.plugins,
                legend: { display: false },
                tooltip: {
                  callbacks: {
                    label: function (context) {
                      return `Revenue: ${formatCurrency(context.parsed.y)}`;
                    },
                  },
                },
              },
            }}
            data={yearlyData}
          />
        </div>
      ) : (
        <div className="h-[calc(100%-4rem)] flex flex-col items-center justify-center text-gray-400">
          <BarChart3 size={48} className="mb-4 opacity-30" />
          <p>No revenue data available for this year</p>
          <p className="text-sm mt-2">
            Start making sales to see your yearly performance
          </p>
        </div>
      )}
    </motion.div>
  );
};

export const InventoryStatusChart = ({ data }: { data: any }) => {
  const [filter, setFilter] = React.useState<
    | "Last Week"
    | "Last Month"
    | "Last Three Months"
    | "Last 6 Months"
    | "This Year"
  >("Last 6 Months");

  // Helper function to format currency values
  const formatCurrency = (value: number) => {
    if (value >= 10000000) {
      // ≥ 10 million (1 crore)
      return `₹${(value / 10000000).toFixed(2)}Cr`;
    } else if (value >= 100000) {
      // ≥ 1 lakh
      return `₹${(value / 100000).toFixed(2)}L`;
    } else if (value >= 1000) {
      return `₹${(value / 1000).toFixed(1)}K`;
    }
    return `₹${value}`;
  };

  // Use real data for statistics instead of hardcoded values
  const stats = [
    {
      title: "Total Products",
      value: data?.totalProducts?.toLocaleString() || "0",
      trend: data?.totalProductsGrowth ? `+${data.totalProductsGrowth}%` : null,
      icon: <Package size={18} />,
      color: "text-blue-500",
    },
    {
      title: "Inventory Value",
      value: data?.inventoryValue ? formatCurrency(data.inventoryValue) : "₹0",
      trend: data?.inventoryValueGrowth
        ? `+${data.inventoryValueGrowth}%`
        : null,
      icon: <CircleDollarSign size={18} />,
      color: "text-green-500",
    },
    {
      title: "Low Stock Items",
      value: data?.lowStockProducts?.toLocaleString() || "0",
      trend: data?.lowStockProductsTrend
        ? data.lowStockProductsTrend > 0
          ? `+${data.lowStockProductsTrend}`
          : `${data.lowStockProductsTrend}`
        : null,
      icon: <AlertCircle size={18} />,
      color: "text-orange-500",
    },
  ];

  // Prepare product stock line chart data using real product data
  const productStockChartData = {
    labels: data?.products?.slice(0, 10).map((p: any) => p.name) || [],
    datasets: [
      {
        label: "Current Stock",
        data: data?.products?.slice(0, 10).map((p: any) => p.quantity) || [],
        borderColor: "rgb(59, 130, 246)",
        backgroundColor: "rgba(59, 130, 246, 0.1)",
        fill: false,
        tension: 0.4,
        pointRadius: 5,
        pointBackgroundColor:
          data?.products
            ?.slice(0, 10)
            .map((p: any) =>
              p.quantity <= p.lowStockAlert
                ? "rgb(251, 191, 36)"
                : "rgb(59, 130, 246)"
            ) || [],
      },
      {
        label: "Low Stock Alert",
        data:
          data?.products?.slice(0, 10).map((p: any) => p.lowStockAlert || 0) ||
          [],
        borderColor: "rgb(251, 191, 36)",
        backgroundColor: "rgba(251, 191, 36, 0.1)",
        fill: false,
        borderDash: [5, 5],
        pointRadius: 0,
      },
    ],
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="border border-gray-200 dark:border-gray-700/40 p-4 sm:p-6 rounded-xl bg-white dark:bg-[#202936] h-full overflow-hidden"
    >
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Inventory Status
        </h3>
      </div>

      <div className="flex flex-col md:flex-row h-auto md:h-[calc(100%-4rem)] gap-3 md:gap-6">
        {/* Product stock line chart */}
        <div className="flex-1 flex justify-center items-center min-h-[200px] md:min-h-[240px]">
          <div className="w-full h-[200px] sm:h-[260px]">
            {data?.products && data.products.length > 0 ? (
              <Line
                options={{
                  ...options,
                  maintainAspectRatio: false,
                  plugins: {
                    ...options.plugins,
                    legend: {
                      display: true,
                      position: "top",
                      labels: {
                        ...options.plugins.legend.labels,
                        boxWidth: 6,
                        padding: 10,
                      },
                    },
                    tooltip: {
                      callbacks: {
                        label: function (context: any) {
                          if (context.dataset.label === "Low Stock Alert") {
                            return `Alert: ${context.raw}`;
                          }
                          return `Stock: ${context.raw}`;
                        },
                      },
                    },
                  },
                }}
                data={productStockChartData}
              />
            ) : (
              <div className="text-gray-400 text-center w-full">
                No product stock data available.
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 space-y-2 md:space-y-3 overflow-y-auto max-h-64 md:max-h-full">
          {stats.map((stat) => (
            <div
              key={stat.title}
              className="flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-900/50 p-2 md:p-3 rounded-lg"
            >
              <div className="flex items-center gap-2 md:gap-3">
                <div className={`p-2 rounded-lg ${stat.color} bg-opacity-10`}>
                  {stat.icon}
                </div>
                <span className="text-xs sm:text-sm font-medium text-gray-900 dark:text-white">
                  {stat.title}
                </span>
              </div>
              <div className="flex items-center gap-2 md:gap-3">
                <span className="text-sm md:text-base font-semibold text-gray-900 dark:text-white">
                  {stat.value}
                </span>
                {stat.trend && (
                  <span
                    className={`text-xs sm:text-sm ${
                      stat.trend.startsWith("+")
                        ? "text-green-500"
                        : "text-red-500"
                    }`}
                  >
                    {stat.trend}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

interface Customer {
  name: string;
  image: string;
  transactions: number;
  spending: string;
  trend: string;
  type: string;
}

export const TopCustomersList = ({
  customers = topCustomers,
  title = "Top Customers",
  emptyMessage = "No customers found",
}: {
  customers?: Customer[];
  title?: string;
  emptyMessage?: string;
}) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="border border-gray-200 dark:border-gray-700/40 p-4 sm:p-6 rounded-xl bg-white dark:bg-[#202936] h-full"
    >
      <div className="flex justify-between items-center mb-4 sm:mb-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          {title}
        </h3>
        <select className="text-xs sm:text-sm border border-gray-200 dark:border-gray-700 rounded-lg px-2 sm:px-3 py-1 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100">
          <option>This Month</option>
          <option>Last Month</option>
        </select>
      </div>
      <div className="space-y-1">
        <div className="grid grid-cols-12 text-xs font-medium text-gray-500 dark:text-gray-400 pb-2 border-b border-gray-200 dark:border-gray-700/40">
          <div className="col-span-5 pl-2">Customer</div>
          <div className="col-span-3 text-center">Transactions</div>
          <div className="col-span-4 text-right pr-2">Revenue</div>
        </div>
        <div className="space-y-1 pt-3 max-h-[400px] overflow-y-auto">
          {customers && customers.length > 0 ? (
            customers.map((customer: any) => (
              <div
                key={customer.id || Math.random().toString()}
                className="grid grid-cols-12 items-center py-2 sm:py-3 hover:bg-gray-50 dark:hover:bg-gray-900/50 rounded-lg transition-colors"
              >
                <div className="col-span-5 flex items-center gap-2 sm:gap-3 pl-2 min-w-0">
                  <div className="relative w-8 h-8 sm:w-10 sm:h-10 rounded-full overflow-hidden border-2 border-gray-100 dark:border-gray-800 flex-shrink-0">
                    {/* Use next/image with proper error handling */}
                    <img
                      src={
                        customer.image ||
                        customer.profilePicture ||
                        "/woman1.jpg" // Use local placeholder image
                      }
                      alt={customer.name || "Customer"}
                      width={40}
                      height={40}
                      className="object-cover w-full h-full"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = "/woman1.jpg"; // Fallback to local placeholder
                        target.onerror = null; // Prevent infinite error loop
                      }}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-gray-900 dark:text-white truncate">
                      {customer.name || "Unnamed Customer"}
                    </div>
                    <div className="text-xs text-gray-500 truncate">
                      {customer.email || customer.type || "Customer"}
                    </div>
                  </div>
                </div>
                <div className="col-span-3 text-center">
                  <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                    {customer.totalOrders || customer.transactions || 0}
                  </span>
                </div>
                <div className="col-span-4 text-right flex flex-col items-end pr-2 min-w-0">
                  <span className="text-xs sm:text-sm font-medium text-gray-900 dark:text-white truncate">
                    ₹
                    {customer.totalSpent?.toLocaleString() ||
                      customer.spending ||
                      "0"}
                  </span>
                  <span className="text-xs text-green-500 truncate">
                    {customer.lastOrderDate
                      ? new Date(customer.lastOrderDate).toLocaleDateString()
                      : customer.trend || "N/A"}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-4 text-gray-500">{emptyMessage}</div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
