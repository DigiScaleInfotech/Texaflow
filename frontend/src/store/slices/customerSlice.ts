import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import api, { authAPI } from "@/utils/api";
import { toast } from "@/utils/toast";

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address?: string;
  // Add other customer properties as needed
  gender?: string;
  state?: string;
  organization?: {
    id: string;
    name: string;
  };
  createdAt: string;
  status?: string;
}

interface CustomerState {
  customers: Customer[];
  loading: boolean;
  error: string | null;
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  selectedCustomer?: Customer | null; // <-- Add this line
}

const initialState: CustomerState = {
  customers: [],
  loading: false,
  error: null,
  pagination: {
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  },
  selectedCustomer: null, // <-- Add this line
};

export const fetchCustomers = createAsyncThunk(
  "customer/fetchCustomers",
  async (
    params: {
      page?: number;
      limit?: number;
      search?: string;
      gender?: string;
      state?: string;
      startDate?: string;
      endDate?: string;
    } = {},
    { rejectWithValue }
  ) => {
    try {
      console.log("Fetching customers with params:", params);
      const response = await api.get("/customers", { params });
      console.log("Customer API response:", response);
      return response.data;
    } catch (error: any) {
      console.error("Error fetching customers:", error);
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch customers"
      );
    }
  }
);

export const forceDeleteCustomer = createAsyncThunk(
  "customer/forceDeleteCustomer",
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/customers/${id}/force-delete`);
      return { id, response };
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to force delete customer"
      );
    }
  }
);

export const deleteCustomer = createAsyncThunk(
  "customer/deleteCustomer",
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/customers/${id}`);
      return { id, response };
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete customer"
      );
    }
  }
);



export const createCustomer = createAsyncThunk(
  "customer/createCustomer",
  async (customerData: any, { rejectWithValue }) => {
    try {
      const response = await authAPI.createCustomer(customerData);
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to create customer"
      );
    }
  }
);

export const getCustomerById = createAsyncThunk(
  "customer/getCustomerById",
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/customers/${id}`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch customer details"
      );
    }
  }
);

export const updateCustomer = createAsyncThunk(
  "customer/updateCustomer",
  async (
    { id, customerData }: { id: string; customerData: any },
    { rejectWithValue }
  ) => {
    try {
      const response = await authAPI.updateCustomer(id, customerData);
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update customer"
      );
    }
  }
);

export const getCustomerStats = createAsyncThunk(
  "customer/getCustomerStats",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/customers/stats/overview");
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch customer statistics"
      );
    }
  }
);

const customerSlice = createSlice({
  name: "customer",
  initialState,
  reducers: {
    clearCustomers: (state) => {
      state.customers = [];
      state.pagination = initialState.pagination;
      state.selectedCustomer = null; // <-- Clear selectedCustomer on clear
    },
    setPage: (state, action: PayloadAction<number>) => {
      state.pagination.page = action.payload;
    },
    setSelectedCustomer: (state, action: PayloadAction<Customer | null>) => {
      state.selectedCustomer = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCustomers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCustomers.fulfilled, (state, action) => {
        state.loading = false;
        state.customers = action.payload.customers || [];
        state.pagination = {
          total: action.payload.total || 0,
          page: action.payload.page || 1,
          limit: action.payload.limit || 10,
          totalPages: action.payload.totalPages || 1,
        };
        console.log("Updated state:", {
          customers: state.customers,
          pagination: state.pagination,
        });
      })
      .addCase(fetchCustomers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        toast.error(action.payload as string);
      })
      .addCase(deleteCustomer.pending, (state) => {})
      .addCase(deleteCustomer.fulfilled, (state, action) => {
        state.customers = state.customers.filter(
          (customer) => customer.id !== action.meta.arg
        );
        state.pagination.total -= 1;
        state.pagination.totalPages = Math.ceil(
          state.pagination.total / state.pagination.limit
        );
        if (
          state.customers.length === 0 &&
          state.pagination.page > 1 &&
          state.pagination.page > state.pagination.totalPages
        ) {
          state.pagination.page -= 1;
        }
      })
      .addCase(deleteCustomer.rejected, (state, action) => {
        state.error = action.payload as string;
        toast.error(action.payload as string);
      })
      .addCase(createCustomer.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createCustomer.fulfilled, (state, action) => {
        state.loading = false;
        // Support both { customer } and direct customer object
        const customer = action.payload?.customer || action.payload;
        if (state.pagination.page === 1) {
          state.customers = [customer, ...state.customers];
        }
        state.pagination.total += 1;
        state.pagination.totalPages = Math.ceil(
          state.pagination.total / state.pagination.limit
        );
      })
      .addCase(createCustomer.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        toast.error(action.payload as string);
      })
      .addCase(getCustomerById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getCustomerById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedCustomer = action.payload; // <-- Set selectedCustomer on fetch by id
      })
      .addCase(getCustomerById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        toast.error(action.payload as string);
      })
      .addCase(updateCustomer.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateCustomer.fulfilled, (state, action) => {
        state.loading = false;
        state.customers = state.customers.map((customer) =>
          customer.id === action.payload.id
            ? { ...customer, ...action.payload.customer }
            : customer
        );
      })
      .addCase(updateCustomer.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        toast.error(action.payload as string);
      });
  },
});

export const { clearCustomers, setPage, setSelectedCustomer } =
  customerSlice.actions;
export default customerSlice.reducer;
