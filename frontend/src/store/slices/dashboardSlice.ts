import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import apiService from "@/utils/api";
import { toast } from "@/utils/toast";

interface DashboardState {
  summary: {
    totalOrders: number;
    processingOrders: number;
    pendingOrders: number;
    inventoryItems: number;
    totalCustomers: number;
    totalEmployees: number;
    growthRate: number;
    revenue: number;
  } | null;
  salesData: any | null;
  ordersData: any | null;
  inventoryData: any | null;
  topCustomers: any[] | null;
  productPerformance: any | null;
  yearlyRevenue: any | null;
  loading: boolean;
  error: string | null;
}

const initialState: DashboardState = {
  summary: null,
  salesData: null,
  ordersData: null,
  inventoryData: null,
  topCustomers: null,
  productPerformance: null,
  yearlyRevenue: null,
  loading: false,
  error: null,
};

// Async thunks for fetching dashboard data
export const fetchDashboardSummary = createAsyncThunk(
  "dashboard/fetchSummary",
  async (timeRange: string = "week", { rejectWithValue }) => {
    try {
      const response = await apiService.get(
        `/dashboard/summary?timeRange=${timeRange}`
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch dashboard summary"
      );
    }
  }
);

export const fetchSalesData = createAsyncThunk(
  "dashboard/fetchSalesData",
  async (timeRange: string = "week", { rejectWithValue }) => {
    try {
      const response = await apiService.get(
        `/dashboard/sales?timeRange=${timeRange}`
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch sales data"
      );
    }
  }
);

export const fetchOrdersData = createAsyncThunk(
  "dashboard/fetchOrdersData",
  async (timeRange: string = "week", { rejectWithValue }) => {
    try {
      const response = await apiService.get(
        `/dashboard/orders?timeRange=${timeRange}`
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch orders data"
      );
    }
  }
);

export const fetchInventoryData = createAsyncThunk(
  "dashboard/fetchInventoryData",
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiService.get("/dashboard/inventory");
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch inventory data"
      );
    }
  }
);

export const fetchTopCustomers = createAsyncThunk(
  "dashboard/fetchTopCustomers",
  async (limit: number = 5, { rejectWithValue }) => {
    try {
      const response = await apiService.get(
        `/dashboard/top-customers?limit=${limit}`
      );
      return response.data.customers;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch top customers"
      );
    }
  }
);

export const fetchProductPerformance = createAsyncThunk(
  "dashboard/fetchProductPerformance",
  async (timeRange: string = "week", { rejectWithValue }) => {
    try {
      const response = await apiService.get(
        `/dashboard/product-performance?timeRange=${timeRange}`
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch product performance"
      );
    }
  }
);

// Fetch yearly revenue
export const fetchYearlyRevenue = createAsyncThunk(
  "dashboard/fetchYearlyRevenue",
  async (year: number = new Date().getFullYear(), { rejectWithValue }) => {
    try {
      // Use current year as default if no year is provided
      const currentYear = new Date().getFullYear();
      const params = { year: year || currentYear };

      const response = await apiService.get("/dashboard/yearly-revenue", {
        params,
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch yearly revenue"
      );
    }
  }
);

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    // Handle fetchDashboardSummary
    builder.addCase(fetchDashboardSummary.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchDashboardSummary.fulfilled, (state, action) => {
      state.loading = false;
      state.summary = action.payload;
    });
    builder.addCase(fetchDashboardSummary.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Handle fetchSalesData
    builder.addCase(fetchSalesData.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchSalesData.fulfilled, (state, action) => {
      state.loading = false;
      state.salesData = action.payload;
    });
    builder.addCase(fetchSalesData.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Handle fetchOrdersData
    builder.addCase(fetchOrdersData.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchOrdersData.fulfilled, (state, action) => {
      state.loading = false;
      state.ordersData = action.payload;
    });
    builder.addCase(fetchOrdersData.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Handle fetchInventoryData
    builder.addCase(fetchInventoryData.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchInventoryData.fulfilled, (state, action) => {
      state.loading = false;
      state.inventoryData = action.payload;
    });
    builder.addCase(fetchInventoryData.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Handle fetchTopCustomers
    builder.addCase(fetchTopCustomers.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchTopCustomers.fulfilled, (state, action) => {
      state.loading = false;
      state.topCustomers = action.payload;
    });
    builder.addCase(fetchTopCustomers.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Handle fetchProductPerformance
    builder.addCase(fetchProductPerformance.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchProductPerformance.fulfilled, (state, action) => {
      state.loading = false;
      state.productPerformance = action.payload;
    });
    builder.addCase(fetchProductPerformance.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Handle fetchYearlyRevenue
    builder.addCase(fetchYearlyRevenue.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchYearlyRevenue.fulfilled, (state, action) => {
      state.loading = false;
      state.yearlyRevenue = action.payload;
    });
    builder.addCase(fetchYearlyRevenue.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });
  },
});

export default dashboardSlice.reducer;
