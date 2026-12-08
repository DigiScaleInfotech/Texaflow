import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import apiService from "@/utils/api";
import { toast } from "@/utils/toast";

// Define interfaces for bill data
interface Bill {
  id: string;
  billNumber: string;
  invoiceId: string;
  issueDate: string;
  dueDate: string;
  billType: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  companyName: string;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  amountPaid: number;
  amountRemaining: number;
  paymentStatus: string;
  status: string;
  items: any[];
  [key: string]: any;
}

// Define state interface
interface BillState {
  bills: Bill[];
  currentBill: Bill | null;
  loading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Initial state
const initialState: BillState = {
  bills: [],
  currentBill: null,
  loading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  },
};

// Async thunks
export const fetchBills = createAsyncThunk(
  "bill/fetchBills",
  async (
    params: {
      page?: number;
      limit?: number;
      search?: string;
      startDate?: string;
      endDate?: string;
      status?: string;
      type?: string;
      [key: string]: any;
    } = {},
    { rejectWithValue }
  ) => {
    try {
      const response = await apiService.get("/bills", { params });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch bills"
      );
    }
  }
);

export const fetchBillsByDateRange = createAsyncThunk(
  "bill/fetchBillsByDateRange",
  async (
    { startDate, endDate }: { startDate: string; endDate: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await apiService.get("/bills", {
        params: { startDate, endDate },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch bills by date range"
      );
    }
  }
);

export const fetchBillById = createAsyncThunk(
  "bill/fetchBillById",
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await apiService.get(`/bills/${id}`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch bill details"
      );
    }
  }
);

export const createBill = createAsyncThunk(
  "bill/createBill",
  async (billData: any, { rejectWithValue }) => {
    try {
      const response = await apiService.post("/bills", billData);
      toast.success("Bill created successfully");
      return response.data.bill;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to create bill");
      return rejectWithValue(
        error.response?.data?.message || "Failed to create bill"
      );
    }
  }
);

export const updateBill = createAsyncThunk(
  "bill/updateBill",
  async (
    { id, billData }: { id: string; billData: any },
    { rejectWithValue }
  ) => {
    try {
      const response = await apiService.put(`/bills/${id}`, billData);
      toast.success("Bill updated successfully");
      return response.data.bill;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to update bill");
      return rejectWithValue(
        error.response?.data?.message || "Failed to update bill"
      );
    }
  }
);

export const deleteBill = createAsyncThunk(
  "bill/deleteBill",
  async (id: string, { rejectWithValue }) => {
    try {
      await apiService.delete(`/bills/${id}`);
      toast.success("Bill deleted successfully");
      return id;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to delete bill");
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete bill"
      );
    }
  }
);

export const updateBillStatus = createAsyncThunk(
  "bill/updateBillStatus",
  async (
    {
      id,
      status,
    }: {
      id: string;
      status: string;
    },
    { rejectWithValue }
  ) => {
    try {
      const response = await apiService.patch(`/bills/${id}/status`, {
        status,
      });
      toast.success("Bill status updated successfully");
      return response.data.bill;
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to update bill status"
      );
      return rejectWithValue(
        error.response?.data?.message || "Failed to update bill status"
      );
    }
  }
);

export const recordBillPayment = createAsyncThunk(
  "bill/recordPayment",
  async (
    { id, paymentData }: { id: string; paymentData: any },
    { rejectWithValue }
  ) => {
    try {
      const response = await apiService.post(
        `/bills/${id}/payment`,
        paymentData
      );
      toast.success("Payment recorded successfully");
      return response.data.bill;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to record payment");
      return rejectWithValue(
        error.response?.data?.message || "Failed to record payment"
      );
    }
  }
);

// Create slice
const billSlice = createSlice({
  name: "bill",
  initialState,
  reducers: {
    resetCurrentBill: (state) => {
      state.currentBill = null;
    },
    setPage: (state, action: PayloadAction<number>) => {
      state.pagination.page = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Fetch bills
    builder.addCase(fetchBills.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchBills.fulfilled, (state, action) => {
      state.loading = false;
      state.bills = action.payload.bills || [];
      state.pagination = {
        page: action.payload.page || 1,
        limit: action.payload.limit || 10,
        total: action.payload.total || 0,
        totalPages: action.payload.totalPages || 1,
      };
    });
    builder.addCase(fetchBills.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Fetch bills by date range
    builder.addCase(fetchBillsByDateRange.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchBillsByDateRange.fulfilled, (state, action) => {
      state.loading = false;
      state.bills = action.payload.bills || [];
      state.pagination = {
        page: action.payload.page || 1,
        limit: action.payload.limit || 10,
        total: action.payload.total || 0,
        totalPages: action.payload.totalPages || 1,
      };
    });
    builder.addCase(fetchBillsByDateRange.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Fetch bill by ID
    builder.addCase(fetchBillById.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchBillById.fulfilled, (state, action) => {
      state.loading = false;
      state.currentBill = action.payload;
    });
    builder.addCase(fetchBillById.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Create bill
    builder.addCase(createBill.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(createBill.fulfilled, (state, action) => {
      state.loading = false;
      state.bills.unshift(action.payload);
      state.pagination.total += 1;
      state.pagination.totalPages = Math.ceil(
        state.pagination.total / state.pagination.limit
      );
    });
    builder.addCase(createBill.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Update bill
    builder.addCase(updateBill.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(updateBill.fulfilled, (state, action) => {
      state.loading = false;
      const index = state.bills.findIndex((b) => b.id === action.payload.id);
      if (index !== -1) {
        state.bills[index] = action.payload;
      }
      if (state.currentBill && state.currentBill.id === action.payload.id) {
        state.currentBill = action.payload;
      }
    });
    builder.addCase(updateBill.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Delete bill
    builder.addCase(deleteBill.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(deleteBill.fulfilled, (state, action) => {
      state.loading = false;
      state.bills = state.bills.filter((b) => b.id !== action.payload);
      state.pagination.total -= 1;
      state.pagination.totalPages = Math.ceil(
        state.pagination.total / state.pagination.limit
      );
      if (state.currentBill && state.currentBill.id === action.payload) {
        state.currentBill = null;
      }
    });
    builder.addCase(deleteBill.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Update bill status
    builder.addCase(updateBillStatus.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(updateBillStatus.fulfilled, (state, action) => {
      state.loading = false;
      const index = state.bills.findIndex((b) => b.id === action.payload.id);
      if (index !== -1) {
        state.bills[index] = action.payload;
      }
      if (state.currentBill && state.currentBill.id === action.payload.id) {
        state.currentBill = action.payload;
      }
    });
    builder.addCase(updateBillStatus.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Record payment
    builder.addCase(recordBillPayment.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(recordBillPayment.fulfilled, (state, action) => {
      state.loading = false;
      if (state.currentBill && state.currentBill.id === action.payload.id) {
        state.currentBill = action.payload;
      }

      // Update the bill in the bills array if it exists
      const index = state.bills.findIndex((b) => b.id === action.payload.id);
      if (index !== -1) {
        state.bills[index] = action.payload;
      }
    });
    builder.addCase(recordBillPayment.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });
  },
});

export const { resetCurrentBill, setPage } = billSlice.actions;
export default billSlice.reducer;
