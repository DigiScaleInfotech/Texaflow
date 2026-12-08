import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import apiService from "@/utils/api";
import { toast } from "@/utils/toast";

export interface Order {
  id: string;
  customerId: string;
  orderDate: string;
  status: string;
  totalAmount: number;
  items: any[];
  [key: string]: any; // Allow other properties
}

export interface OrderState {
  orders: any[];
  currentOrder: any | null;
  loading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  filters: {
    status: string[];
    dateRange: {
      start: string;
      end: string;
    };
    amountRange: {
      // Add amount range to filters
      min: string;
      max: string;
    };
    search: string;
    customerId: string; // Make sure this exists
  };
  productAddLoading: boolean;
}

const initialState: OrderState = {
  orders: [],
  currentOrder: null,
  loading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  },
  filters: {
    status: [],
    dateRange: {
      start: "",
      end: "",
    },
    amountRange: {
      // Initialize amount range
      min: "",
      max: "",
    },
    search: "",
    customerId: "", // Make sure this exists with default empty string
  },
  productAddLoading: false,
};

// Helper function to ensure product image URLs are available
const processOrderItems = (items: any[] = []): any[] => {
  return items.map((item) => {
    // Create an image URL from multiple possible sources
    const imageUrl =
      item.productImageUrl ||
      item.product?.imageUrl ||
      item.product?.image ||
      "/placeholder-product.png";

    return {
      ...item,
      productImageUrl: imageUrl,
    };
  });
};

// Async thunks for API calls - fixed to match the API structure
export const fetchOrders = createAsyncThunk(
  "orders/fetchAll",
  async (params: any = {}, { rejectWithValue }) => {
    try {
      console.log("fetchOrders thunk with params:", params);

      // Ensure the status parameter is properly formatted for the backend
      if (
        params.params &&
        params.params.status &&
        Array.isArray(params.params.status)
      ) {
        // Convert array to comma-separated string if it's still an array
        params.params.status = params.params.status.join(",");
      }

      const response = await apiService.get("/orders", params);
      console.log("Orders API response:", response);
      return response.data;
    } catch (error: any) {
      console.error("Error fetching orders:", error);
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch orders"
      );
    }
  }
);

export const fetchOrderById = createAsyncThunk(
  "orders/fetchById",
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await apiService.get(`/orders/${id}`);

      // Ensure customer data is properly structured
      if (
        response.data &&
        !response.data.customer &&
        response.data.customerName
      ) {
        response.data.customer = {
          id: response.data.customerId,
          name: response.data.customerName,
          email: response.data.customerEmail,
          phone: response.data.customerPhone,
        };
      }

      return response.data;
    } catch (error: any) {
      console.error("Error fetching order:", error);
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch order"
      );
    }
  }
);

export const createOrder = createAsyncThunk(
  "orders/create",
  async (orderData: any, { rejectWithValue }) => {
    try {
      const response = await apiService.post("/orders", orderData);
      toast.success("Order created successfully!");
      return response.data;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to create order");
      return rejectWithValue(
        error.response?.data?.message || "Failed to create order"
      );
    }
  }
);

export const updateOrder = createAsyncThunk(
  "orders/update",
  async (
    { id, orderData }: { id: string; orderData: any },
    { rejectWithValue }
  ) => {
    try {
      const response = await apiService.put(`/orders/${id}`, orderData);
      toast.success("Order updated successfully!");
      return response.data;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to update order");
      return rejectWithValue(
        error.response?.data?.message || "Failed to update order"
      );
    }
  }
);

export const deleteOrder = createAsyncThunk(
  "orders/delete",
  async (id: string, { rejectWithValue }) => {
    try {
      await apiService.delete(`/orders/${id}`);
      toast.success("Order deleted successfully!");
      return id;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to delete order");
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete order"
      );
    }
  }
);

// Add a new action to update order status
export const updateOrderStatus = createAsyncThunk(
  "orders/updateStatus",
  async (
    { orderId, status }: { orderId: string; status: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await apiService.patch(`/orders/${orderId}/status`, {
        status,
      });
      return response.data;
    } catch (error: any) {
      console.error("Error updating order status:", error);
      return rejectWithValue(
        error.response?.data?.message || "Failed to update order status"
      );
    }
  }
);

// Create the slice
export const orderSlice = createSlice({
  name: "orders",
  initialState,
  reducers: {
    // Set page for pagination
    setPage: (state, action: PayloadAction<number>) => {
      state.pagination.page = action.payload;
    },
    // Set limit for pagination
    setLimit: (state, action: PayloadAction<number>) => {
      state.pagination.limit = action.payload;
    },
    // Set filters
    setFilters: (
      state,
      action: PayloadAction<Partial<OrderState["filters"]>>
    ) => {
      state.filters = { ...state.filters, ...action.payload };
      state.pagination.page = 1; // Reset to first page when filters change
    },
    // Clear current order
    clearCurrentOrder: (state) => {
      state.currentOrder = null;
    },
    // Set product add loading
    setProductAddLoading: (state, action: PayloadAction<boolean>) => {
      state.productAddLoading = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Fetch orders
    builder.addCase(fetchOrders.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchOrders.fulfilled, (state, action) => {
      console.log("Fetched orders:", action.payload);
      // Process orders to ensure product images are available
      state.orders = processOrderItems(action.payload.orders || []);
      state.loading = false;
      state.pagination.total = action.payload.total || 0;
      state.pagination.page = action.payload.page || 1;
      state.pagination.limit = action.payload.limit || 10;
      state.pagination.totalPages = action.payload.totalPages || 1;
    });
    builder.addCase(fetchOrders.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
      toast.error(action.payload as string);
    });

    // Fetch order by ID
    builder.addCase(fetchOrderById.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchOrderById.fulfilled, (state, action) => {
      state.loading = false;
      // Process order to ensure product images are available
      if (action.payload && action.payload.items) {
        action.payload.items = processOrderItems(action.payload.items);
      }
      state.currentOrder = action.payload;
    });
    builder.addCase(fetchOrderById.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Create order
    builder.addCase(createOrder.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(createOrder.fulfilled, (state, action) => {
      state.loading = false;
      // Add new order to the list
      state.orders = [action.payload.order, ...state.orders];
      state.pagination.total += 1;
      state.pagination.totalPages = Math.ceil(
        state.pagination.total / state.pagination.limit
      );
    });
    builder.addCase(createOrder.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Update order
    builder.addCase(updateOrder.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(updateOrder.fulfilled, (state, action) => {
      state.loading = false;
      // Update order in the list
      state.orders = state.orders.map((order) =>
        order.id === action.payload.order.id ? action.payload.order : order
      );
      if (
        state.currentOrder &&
        state.currentOrder.id === action.payload.order.id
      ) {
        state.currentOrder = action.payload.order;
      }
    });
    builder.addCase(updateOrder.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Delete order
    builder.addCase(deleteOrder.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(deleteOrder.fulfilled, (state, action) => {
      state.loading = false;
      // Remove order from the list
      state.orders = state.orders.filter(
        (order) => order.id !== action.payload
      );
      state.pagination.total -= 1;
      state.pagination.totalPages = Math.ceil(
        state.pagination.total / state.pagination.limit
      );
      if (state.currentOrder && state.currentOrder.id === action.payload) {
        state.currentOrder = null;
      }
    });
    builder.addCase(deleteOrder.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Add these cases for updateOrderStatus
    builder
      .addCase(updateOrderStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        state.loading = false;
        // Update the current order if it's the one being modified
        if (state.currentOrder && state.currentOrder.id === action.payload.id) {
          state.currentOrder = action.payload;
        }
        // Also update the order in the orders list if it exists there
        const index = state.orders.findIndex(
          (order) => order.id === action.payload.id
        );
        if (index !== -1) {
          state.orders[index] = action.payload;
        }
      })
      .addCase(updateOrderStatus.rejected, (state, action) => {
        state.loading = false;
        state.error =
          (action.payload as string) || "Failed to update order status";
      });
  },
});

export const {
  setPage,
  setLimit,
  setFilters,
  clearCurrentOrder,
  setProductAddLoading,
} = orderSlice.actions;
export default orderSlice.reducer;
