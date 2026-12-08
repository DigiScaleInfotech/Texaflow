import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import apiService from "@/utils/api";
import { toast } from "@/utils/toast";

// State interface
interface OrganizationState {
  organization: any | null;
  loading: boolean;
  error: string | null;
}

// Initial state
const initialState: OrganizationState = {
  organization: null,
  loading: false,
  error: null,
};

// Async thunks
export const fetchOrganization = createAsyncThunk(
  "organization/fetchOrganization",
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiService.get("/organizations/current");
      console.log("Organization API response:", response); // Debug log

      // Handle different response structures
      if (response.data) {
        return response.data.organization || response.data;
      }

      return response;
    } catch (error: any) {
      console.error("Error fetching organization:", error);
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch organization"
      );
    }
  }
);

export const updateOrganization = createAsyncThunk(
  "organization/updateOrganization",
  async (organizationData: any, { rejectWithValue }) => {
    try {
      const response = await apiService.put("/organizations", organizationData);
      return response.data.organization;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update organization"
      );
    }
  }
);

export const subscribeToNewPlan = createAsyncThunk(
  "organization/subscribeToNewPlan",
  async ({ planId }: { planId: string }, { rejectWithValue }) => {
    try {
      const response = await apiService.post("/organizations/subscribe", {
        planId,
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to subscribe to plan"
      );
    }
  }
);

// Create the slice
const organizationSlice = createSlice({
  name: "organization",
  initialState,
  reducers: {
    clearOrganization: (state) => {
      state.organization = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch organization
    builder.addCase(fetchOrganization.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchOrganization.fulfilled, (state, action) => {
      state.loading = false;
      state.organization = action.payload;
      console.log("Organization set in state:", action.payload); // Debug log
    });
    builder.addCase(fetchOrganization.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
      console.error("Organization fetch rejected:", action.payload);
    });

    // Update organization
    builder.addCase(updateOrganization.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(updateOrganization.fulfilled, (state, action) => {
      state.loading = false;
      state.organization = action.payload;
    });
    builder.addCase(updateOrganization.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Subscribe to plan
    builder.addCase(subscribeToNewPlan.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(subscribeToNewPlan.fulfilled, (state, action) => {
      state.loading = false;
      state.organization = {
        ...state.organization,
        ...action.payload.organization,
        hasActiveSubscription: true,
        subscriptionDetails: action.payload.subscription,
      };
    });
    builder.addCase(subscribeToNewPlan.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });
  },
});

export const { clearOrganization } = organizationSlice.actions;
export default organizationSlice.reducer;
