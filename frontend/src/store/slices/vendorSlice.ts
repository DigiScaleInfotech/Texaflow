import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import apiService from "@/utils/api";
import { toast } from "@/utils/toast";
import { OrganizationStatus } from "@/types/orgazation";

// Define vendor interface
interface Vendor {
  id: string;
  name: string;
  email: string;
  phone: string;
  gstNumber: string;
  joinDate: string;
  status: OrganizationStatus;
  address?: string;
  organizationName?: string;
  contactPerson?: string;
  businessType?: string;
}

// Define state interface
interface StatusCounts {
  all: number;
  pending: number;
  approved: number;
  rejected: number;
  blocked: number;
}

interface VendorState {
  vendors: Vendor[];
  currentVendor: Vendor | null;
  loading: boolean;
  error: string | null;
  statusCounts: StatusCounts;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Initial state
const initialState: VendorState = {
  vendors: [],
  currentVendor: null,
  loading: false,
  error: null,
  statusCounts: {
    all: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    blocked: 0,
  },
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  },
};

// Async thunks
export const fetchVendors = createAsyncThunk(
  "vendor/fetchVendors",
  async (params: Record<string, any> = {}, { rejectWithValue }) => {
    try {
      const response = await apiService.get("/vendors", { params });
      const data  = response.data;
      return {
        vendors: data.vendors || [],
        statusCounts: data.statusCounts || {
          all: data.total || 0,
          pending: 0,
          approved: 0,
          rejected: 0,
          blocked: 0,
        },
        pagination: {
          total: data.total || 0,
          page: data.page || 1,
          limit: data.limit || 10,
          totalPages: data.totalPages || 1,
        },
      };
    } catch (error: any) {
      console.error("Error fetching vendors:", error);
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch vendors"
      );
    }
  }
);

export const fetchVendorById = createAsyncThunk(
  "vendor/fetchVendorById",
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await apiService.get(`/vendors/${id}`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch vendor details"
      );
    }
  }
);

export const createVendor = createAsyncThunk(
  "vendor/createVendor",
  async (vendorData: any, { rejectWithValue }) => {
    try {
      const response = await apiService.post("/vendors", vendorData) as {
        vendor: Vendor;
      }
      return response.vendor;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to create vendor"
      );
    }
  }
);

export const updateVendor = createAsyncThunk(
  "vendor/updateVendor",
  async (
    { id, vendorData }: { id: string; vendorData: any },
    { rejectWithValue }
  ) => {
    try {
      const response = await apiService.put(`/vendors/${id}`, vendorData) as {
        vendor: Vendor;
      }
      return { id, vendor: response.vendor };
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update vendor"
      );
    }
  }
);

export const deleteVendor = createAsyncThunk(
  "vendor/deleteVendor",
  async (id: string, { rejectWithValue }) => {
    try {
      await apiService.delete(`/vendors/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete vendor"
      );
    }
  }
);

// Slice
const vendorSlice = createSlice({
  name: "vendor",
  initialState,
  reducers: {
    setPage(state, action: PayloadAction<number>) {
      state.pagination.page = action.payload;
    },
    setLimit(state, action: PayloadAction<number>) {
      state.pagination.limit = action.payload;
    },
    clearCurrentVendor(state) {
      state.currentVendor = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch vendors
    builder.addCase(fetchVendors.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchVendors.fulfilled, (state, action) => {
      state.loading = false;
      state.vendors = action.payload.vendors;
      state.pagination = action.payload.pagination;
      if (action.payload.statusCounts) {
        state.statusCounts = action.payload.statusCounts;
      }
    });
    builder.addCase(fetchVendors.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Fetch vendor by ID
    builder.addCase(fetchVendorById.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchVendorById.fulfilled, (state, action) => {
      state.loading = false;
      state.currentVendor = action.payload;
    });
    builder.addCase(fetchVendorById.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Create vendor
    builder.addCase(createVendor.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(createVendor.fulfilled, (state, action) => {
      state.loading = false;
      state.vendors.unshift(action.payload);
      state.pagination.total += 1;
      state.pagination.totalPages = Math.ceil(
        state.pagination.total / state.pagination.limit
      );
    });
    builder.addCase(createVendor.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Update vendor
    builder.addCase(updateVendor.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(updateVendor.fulfilled, (state, action) => {
      state.loading = false;
      const index = state.vendors.findIndex(
        (vendor) => vendor.id === action.payload.id
      );
      if (index !== -1) {
        state.vendors[index] = action.payload.vendor;
      }
      if (state.currentVendor?.id === action.payload.id) {
        state.currentVendor = action.payload.vendor;
      }
    });
    builder.addCase(updateVendor.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Delete vendor
    builder.addCase(deleteVendor.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(deleteVendor.fulfilled, (state, action) => {
      state.loading = false;
      state.vendors = state.vendors.filter(
        (vendor) => vendor.id !== action.payload
      );
      state.pagination.total -= 1;
      state.pagination.totalPages = Math.ceil(
        state.pagination.total / state.pagination.limit
      );
      if (state.currentVendor?.id === action.payload) {
        state.currentVendor = null;
      }
    });
    builder.addCase(deleteVendor.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });
  },
});

export const { setPage, setLimit, clearCurrentVendor } = vendorSlice.actions;
export default vendorSlice.reducer;
