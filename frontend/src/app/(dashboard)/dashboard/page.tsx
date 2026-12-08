"use client";

import { useState, useEffect } from "react";
import { DashboardCard } from "@/components/ui/dashboard-card";
import {
  SalesChart,
  OrdersDistributionChart,
  ProductPerformanceChart,
  InventoryStatusChart,
  EarningsChart,
  YearlyRevenueChart,
  TopCustomersList,
} from "@/components/ui/dashboard-charts";
import {
  ShoppingCart,
  Users,
  Package,
  Receipt,
  Building2,
  TrendingUp,
  Clock,
  AlertCircle,
  Calendar,
} from "lucide-react";
import { motion } from "framer-motion";
import { useAppDispatch, useAppSelector } from "@/store/store";
import {
  fetchDashboardSummary,
  fetchSalesData,
  fetchOrdersData,
  fetchInventoryData,
  fetchTopCustomers,
  fetchProductPerformance,
  fetchYearlyRevenue,
} from "@/store/slices/dashboardSlice";
import { formatCurrency } from "@/utils/format";
import { Skeleton } from "@/components/ui/skeleton";
import DateRangePicker from "@/components/ui/DateRangePicker";

export default function DashboardPage() {
  const dispatch = useAppDispatch();
  const {
    summary,
    salesData,
    ordersData,
    inventoryData,
    productPerformance,
    yearlyRevenue,
    topCustomers,
    loading,
    error,
  } = useAppSelector((state) => state.dashboard) as any;

  // Ensure summary type includes lowStockProducts property if undefined
  const dashboardSummary = summary
    ? {
        ...summary,
        lowStockProducts: summary.lowStockProducts || 0,
      }
    : null;

  const [timeRange, setTimeRange] = useState<
    "week" | "month" | "year" | "custom"
  >("week");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [customDateRange, setCustomDateRange] = useState({
    startDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
    endDate: new Date(),
  });
  // Function to fetch all dashboard data
  interface TimeRange {
    range: "week" | "month" | "year";
  }

  const fetchDashboardData = (range: TimeRange["range"] | "custom"): void => {
    // For custom range, we'll use 'month' as the API parameter but with custom dates
    const apiRange = range === "custom" ? "month" : range;

    dispatch(fetchDashboardSummary(apiRange));
    dispatch(fetchSalesData(apiRange));
    dispatch(fetchOrdersData(apiRange));
    dispatch(fetchInventoryData());
    dispatch(fetchTopCustomers(5));
    dispatch(fetchProductPerformance(apiRange));
    // Use the current year instead of converting range
    dispatch(fetchYearlyRevenue(new Date().getFullYear()));
  };

  // Load data when component mounts or time range changes
  useEffect(() => {
    fetchDashboardData(timeRange);
  }, [timeRange, customDateRange, dispatch]);

  // Handle time range change
  const handleTimeRangeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value as "week" | "month" | "year" | "custom";
    setTimeRange(value);

    if (value === "custom") {
      setShowDatePicker(true);
    } else {
      setShowDatePicker(false);
    }
  };

  // Handle custom date range change
  const handleDateRangeChange = (range: { startDate: Date; endDate: Date }) => {
    setCustomDateRange(range);
    setShowDatePicker(false);
    // Trigger data fetch with custom range
    fetchDashboardData("custom");
  };

  // Format date range for display
  const formatDateRange = (startDate: Date, endDate: Date): string => {
    const options: Intl.DateTimeFormatOptions = {
      month: "short",
      day: "numeric",
      year:
        startDate.getFullYear() !== endDate.getFullYear()
          ? "numeric"
          : undefined,
    };

    return `${startDate.toLocaleDateString(
      "en-US",
      options
    )} - ${endDate.toLocaleDateString("en-US", options)}`;
  };

  // Format the chart data for components
  // First define the yearly revenue data before referencing it
  const formattedYearlyRevenue = yearlyRevenue
    ? {
        labels: yearlyRevenue.labels,
        data: yearlyRevenue.data,
      }
    : null;

  // Now use formattedYearlyRevenue in formattedSalesData
  const formattedSalesData =
    salesData && salesData.labels
      ? {
          labels: salesData.labels,
          salesData: salesData.salesData,
          yearlyRevenue: yearlyRevenue?.data || [],
          yearlyRevenueData: formattedYearlyRevenue,
          monthlyRevenue: salesData.salesData, // Use monthly sales data for monthly revenue
          ordersData: Array(salesData.labels.length).fill(0), // Placeholder if we don't have specific order count data
        }
      : null;

  const formattedOrdersData = ordersData
    ? {
        labels: ordersData.labels,
        data: ordersData.data,
      }
    : null;

  // Helper function to safely access nested trend data
  const getTrendData = (metricName: string) => {
    if (summary?.trends && summary.trends[metricName]) {
      return {
        value: summary.trends[metricName].percentChange || 0,
        isPositive: summary.trends[metricName].isPositive || false,
      };
    }
    return { value: 0, isPositive: true };
  };

  return (
    <div className="p-2  space-y-6">
      {" "}
      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 md:gap-0">
        <h1 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
          Dashboard Overview
        </h1>
        <div className="flex gap-2 relative">
          <select
            className="text-sm md:text-base bg-white dark:bg-gray-800 min-w-[190px] max-sm:w-full text-gray-900 dark:text-white px-3 md:px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700"
            value={timeRange}
            onChange={handleTimeRangeChange}
          >
            <option value="week">Last 7 days</option>
            <option value="month">Last 30 days</option>
            <option value="year">This Year</option>
            <option value="custom">Custom Range</option>
          </select>

          {timeRange === "custom" && (
            <button
              onClick={() => setShowDatePicker(true)}
              className="flex items-center gap-2 px-3 md:px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm md:text-base"
            >
              <Calendar size={18} />
              {formatDateRange(
                customDateRange.startDate,
                customDateRange.endDate
              )}
            </button>
          )}

          {/* Date Range Picker Modal */}
          {showDatePicker && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <DateRangePicker
                initialStartDate={customDateRange.startDate}
                initialEndDate={customDateRange.endDate}
                onChange={handleDateRangeChange}
                onClose={() => setShowDatePicker(false)}
              />
            </div>
          )}
        </div>
      </div>
      {/* Stats cards grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* First line */}
        {loading && !summary ? (
          // Show skeletons if loading and no data yet
          <>
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
          </>
        ) : (
          <>
            <DashboardCard
              title="Total Orders"
              value={summary?.totalOrders?.toString() || "0"}
              icon={<ShoppingCart className="text-blue-500" size={24} />}
              trend={getTrendData("orders")}
            />
            <DashboardCard
              title="Processing Orders"
              value={summary?.processingOrders?.toString() || "0"}
              icon={<Clock className="text-pink-500" size={24} />}
              trend={getTrendData("processingOrders")}
            />
            <DashboardCard
              title="Pending Orders"
              value={summary?.pendingOrders?.toString() || "0"}
              icon={<AlertCircle className="text-orange-500" size={24} />}
              trend={getTrendData("pendingOrders")}
            />
            <DashboardCard
              title="Inventory Items"
              icon={<Package className="text-purple-500" size={24} />}
              value={inventoryData?.totalProducts?.toString() || "0"}
              trend={getTrendData("inventory")}
            />

            {/* Add Low Stock Items Card */}
            <DashboardCard
              title="Low Stock Items"
              value={inventoryData?.lowStockProducts?.toString() || "0"}
              icon={<AlertCircle className="text-amber-500" size={24} />}
              trend={{ value: 0, isPositive: false }}
              // No trend available for low stock items in the current implementation
            />

            {/* Second line */}
            <DashboardCard
              title="Total Customers"
              value={summary?.totalCustomers?.toString() || "0"} // Use actual data
              icon={<Users className="text-green-500" size={24} />}
              trend={getTrendData("customers")}
            />
            {/* <DashboardCard
              title="Total Employees"
              value="126"
              icon={<Building2 className="text-indigo-500" />}
              trend={{ value: 3, isPositive: true }}
            /> */}
            <DashboardCard
              title="Growth Rate"
              value={`${(summary?.growthRate || 0).toFixed(1)}%`}
              icon={<TrendingUp className="text-emerald-500" size={24} />}
              trend={{
                value: Math.abs(summary?.growthRate || 0),
                isPositive: (summary?.growthRate || 0) >= 0,
              }}
            />
            <DashboardCard
              title="Revenue"
              value={formatCurrency(summary?.revenue || 0)}
              icon={<Receipt className="text-yellow-500" size={24} />}
              trend={getTrendData("revenue")}
            />
          </>
        )}
      </div>
      {/* Loading/Error states */}
      {loading && (
        <div className="w-full p-8 text-center">
          <p className="text-gray-600 dark:text-gray-300">
            Loading dashboard data...
          </p>
        </div>
      )}
      {error && !loading && (
        <div className="w-full p-4 bg-red-50 dark:bg-red-900/20 text-center rounded-lg">
          <p className="text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}
      {/* Main charts grid - Reorganized layout */}
      <div className="space-y-5">
        {/* Top row - Sales and Product Performance */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="chart-container h-full rounded-xl shadow-sm min-h-[350px]">
            {loading && !salesData ? (
              <Skeleton className="h-full w-full" />
            ) : (
              <SalesChart
                data={{
                  ...formattedSalesData,
                  yearlyRevenue: yearlyRevenue?.data || [],
                  monthlyRevenue: salesData?.salesData || [],
                }}
              />
            )}
          </div>
          <div className="chart-container h-full rounded-xl shadow-sm min-h-[350px]">
            {loading && !productPerformance ? (
              <Skeleton className="h-full w-full" />
            ) : (
              <ProductPerformanceChart data={productPerformance} />
            )}
          </div>
        </div>

        {/* Second row - Orders Overview (full width) */}
        <div className="grid grid-cols-1 gap-5">
          <div className="chart-container h-auto min-h-[380px] md:h-[340px] rounded-xl shadow-sm">
            {loading && !ordersData ? (
              <Skeleton className="h-full w-full" />
            ) : (
              <OrdersDistributionChart data={formattedOrdersData} />
            )}
          </div>
        </div>

        {/* Third row - Monthly Earnings (1) and Yearly Revenue (1) in 1:1 ratio */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="chart-container h-[340px] rounded-xl shadow-sm">
            {loading && !salesData ? (
              <Skeleton className="h-full w-full" />
            ) : (
              <EarningsChart data={salesData} />
            )}
          </div>
          <div className="chart-container h-[340px] rounded-xl shadow-sm">
            {loading && !yearlyRevenue ? (
              <Skeleton className="h-full w-full" />
            ) : (
              <YearlyRevenueChart data={formattedYearlyRevenue} />
            )}
          </div>
        </div>

        {/* Fourth row - Inventory Status (full width) */}
        <div className="grid grid-cols-1 gap-5">
          <div className="chart-container h-auto min-h-[450px] md:h-[340px] rounded-xl shadow-sm">
            {loading && !inventoryData ? (
              <Skeleton className="h-full w-full" />
            ) : (
              <InventoryStatusChart
                data={{
                  ...inventoryData,
                  title: "Inventory Status",
                  description: `${
                    summary?.lowStockProducts || 0
                  } products need restocking`,
                }}
              />
            )}
          </div>
        </div>

        {/* Bottom row - Top Customers (full width) */}
        <div className="grid grid-cols-1 gap-5">
          <div className="chart-container rounded-xl shadow-sm">
            {loading && !topCustomers ? (
              <Skeleton className="h-[400px] w-full" />
            ) : (
              <TopCustomersList
                customers={topCustomers}
                title="Top Customers"
                emptyMessage="No customer data available yet"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
