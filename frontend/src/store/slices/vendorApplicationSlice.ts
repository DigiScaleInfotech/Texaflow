import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import apiService from "@/utils/api";
import { toast } from "@/utils/toast";
import { OrganizationStatus } from "@/types/orgazation";

// Define types
interface VendorApplication {
  id: string;
  organizationName: string;
  contactPerson: string;
  email: string;
  phone: string;
  gstNumber: string;
  businessType: string;
  applicationDate: string;
  status: OrganizationStatus;
  address?: any;
  notes?: string;
  documents?: string[];
  rejectionReason?: string;
}

interface VendorApplicationState {
  applications: VendorApplication[];
  currentApplication: VendorApplication | null;
  loading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  filters: {
    status: OrganizationStatus | "all";
    search: string;
  };
}

// Initial state
const initialState: VendorApplicationState = {
  applications: [],
  currentApplication: null,
  loading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  },
  filters: {
    status: "all",
    search: "",
  },
};

// Async thunks
export const fetchVendorApplications = createAsyncThunk(
  "vendorApplication/fetchAll",
  async (params: any = {}, { rejectWithValue }) => {
    try {
      console.log("Fetching vendor applications with params:", params);

      // Make sure we're using the correct endpoint
      const response = await apiService.get("/vendor-applications", params);
      console.log("API Response:", response);
      const data = response.data;

      return {
        applications: data.applications || [],
        pagination: {
          total: data.total || 0,
          page: data.page || 1,
          limit: data.limit || 10,
          totalPages: data.totalPages || 1,
        },
      };
    } catch (error: any) {
      console.error("Error fetching vendor applications:", error);
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch vendor applications"
      );
    }
  }
);

export const fetchApplicationById = createAsyncThunk(
  "vendorApplication/fetchById",
  async (id: string, { rejectWithValue }) => {
    try {
      console.log(`Fetching vendor application with ID: ${id}`);

      // Add detailed logging to diagnose the issue
      const endpoint = `/vendor-applications/${id}`;
      console.log(`API endpoint: ${endpoint}`);

      const response = await apiService.get(endpoint) as any; // Cast to any to avoid TypeScript errors

      console.log("Application data response:", response);

      // Handle both response structures (application or data.application)
      let application: VendorApplication | null = null;
      
      if (response?.application) {
        application = response.application;
      } else if (response?.data?.application) {
        application = response.data.application;
      } else if (response && 'id' in response) {
        application = response as VendorApplication;
      }

      if (!application) {
        throw new Error("Application data not found in response");
      }

      return application;
    } catch (error: any) {
      console.error("Error fetching application details:", error);
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch application details"
      );
    }
  }
);

export const updateApplicationStatus = createAsyncThunk(
  "vendorApplication/updateStatus",
  async (
    {
      id,
      status,
      notes,
    }: { id: string; status: OrganizationStatus; notes?: string },
    { rejectWithValue }
  ) => {
    try {
      console.log(`Updating application ${id} status to ${status}`);

      // Use the correct endpoint for this operation
      const endpoint = `/vendor-applications/${id}/status`;
      console.log(`API endpoint: ${endpoint}`);

      const response = await apiService.put(endpoint, {
        status,
        notes,
      }) as any; // Cast to any to avoid TypeScript errors

      console.log("Update status response:", response);

      // Handle different response formats
      let application = response?.application || response?.data?.application;

      if (!application && response) {
        application = response;
      }

      if (!application) {
        throw new Error("Updated application data not found in response");
      }

      return application;
    } catch (error: any) {
      console.error("Error updating application status:", error);
      return rejectWithValue(
        error.response?.data?.message || "Failed to update application status"
      );
    }
  }
);

// Create the slice
const vendorApplicationSlice = createSlice({
  name: "vendorApplication",
  initialState,
  reducers: {
    setPage(state, action: PayloadAction<number>) {
      state.pagination.page = action.payload;
    },
    setStatusFilter(state, action: PayloadAction<OrganizationStatus | "all">) {
      state.filters.status = action.payload;
    },
    setSearchQuery(state, action: PayloadAction<string>) {
      state.filters.search = action.payload;
    },
    clearCurrentApplication(state) {
      state.currentApplication = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch applications
    builder.addCase(fetchVendorApplications.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchVendorApplications.fulfilled, (state, action) => {
      state.loading = false;
      state.applications = action.payload.applications;
      state.pagination = action.payload.pagination;
    });
    builder.addCase(fetchVendorApplications.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Fetch application by ID
    builder.addCase(fetchApplicationById.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchApplicationById.fulfilled, (state, action) => {
      state.loading = false;
      state.currentApplication = action.payload;
    });
    builder.addCase(fetchApplicationById.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Update application status
    builder.addCase(updateApplicationStatus.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(updateApplicationStatus.fulfilled, (state, action) => {
      state.loading = false;
      // Update in applications list
      const index = state.applications.findIndex(
        (app) => app.id === action.payload.id
      );
      if (index !== -1) {
        state.applications[index] = action.payload;
      }
      // Update current application if it's the one being updated
      if (state.currentApplication?.id === action.payload.id) {
        state.currentApplication = action.payload;
      }
    });
    builder.addCase(updateApplicationStatus.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });
  },
});

export const {
  setPage,
  setStatusFilter,
  setSearchQuery,
  clearCurrentApplication,
} = vendorApplicationSlice.actions;
export default vendorApplicationSlice.reducer;
