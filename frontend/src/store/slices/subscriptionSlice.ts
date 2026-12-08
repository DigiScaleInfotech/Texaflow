import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import apiService from "@/utils/api";
import { toast } from "@/utils/toast";
import { updateSubscriptionInfo } from "./userSlice";

export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  billingCycle:
    | "free"
    | "monthly"
    | "quarterly"
    | "yearly"
    | "3 months"
    | "6 months"
    | "1 year";
  features: string[];
  isActive: boolean;
  duration?: number;
}

export interface Subscription {
  id: string;
  planId: string;
  organizationId: string;
  status: "active" | "cancelled" | "expired" | "pending";
  startDate: string;
  endDate: string;
  plan?: SubscriptionPlan;
}

interface SubscriptionState {
  plans: SubscriptionPlan[];
  currentSubscription: Subscription | null;
  loading: boolean;
  error: string | null;
  subscribingPlanId: string | null;
  subscriptionChecked: boolean;
  gstRate: number; // Add GST rate field
  refreshTrigger?: number; // Add refresh trigger field
}

const initialState: SubscriptionState = {
  plans: [],
  currentSubscription: null,
  loading: false,
  error: null,
  subscribingPlanId: null,
  subscriptionChecked: false,
  gstRate: 18, // Default GST rate
  refreshTrigger: 0, // Initialize with 0
};

// Fetch all subscription plans
export const fetchSubscriptionPlans = createAsyncThunk(
  "subscription/fetchPlans",
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiService.get("/subscription/plans");
      return response.data.plans;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch subscription plans"
      );
    }
  }
);

// Fetch current subscription
export const fetchCurrentSubscription = createAsyncThunk(
  "subscription/fetchCurrent",
  async (_, { dispatch, rejectWithValue }) => {
    try {
      const response = await apiService.get("/subscription/current");

      // Update subscription info in user state
      const subscription = response.data?.subscription || null;
      dispatch(updateSubscriptionInfo(subscription));
      return response.data; // Return the entire data object
    } catch (error: any) {
      // Even if there's an error, update subscription info to show no active subscription
      dispatch(updateSubscriptionInfo(null));
      // If 404, just return null (user has no subscription)
      if (error.response?.status === 404) {
        return null;
      }
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch current subscription"
      );
    }
  }
);

// Subscribe to a plan
export const subscribeToPlan = createAsyncThunk(
  "subscription/subscribe",
  async (
    { planId, upgradeCredit = 0 }: { planId: string; upgradeCredit?: number },
    { rejectWithValue }
  ) => {
    try {
      const response = await apiService.post(`/subscription/subscribe`, {
        planId,
        upgradeCredit, // Send upgradeCredit to backend
      });
      toast.success("Subscription successful!");
      return response.data;
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to subscribe to plan"
      );
      return rejectWithValue(
        error.response?.data?.message || "Failed to subscribe to plan"
      );
    }
  }
);

// Cancel subscription
export const cancelSubscription = createAsyncThunk(
  "subscription/cancel",
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { subscription: SubscriptionState };
      const subscriptionId = state.subscription.currentSubscription?.id;

      if (!subscriptionId) {
        return rejectWithValue("No active subscription to cancel");
      }

      const response = await apiService.post(
        `/subscription/cancel/${subscriptionId}`
      );
      toast.success("Subscription cancelled successfully");
      return response.data;
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to cancel subscription"
      );
      return rejectWithValue(
        error.response?.data?.message || "Failed to cancel subscription"
      );
    }
  }
);

// New thunk to fetch GST rate
export const fetchGSTRate = createAsyncThunk(
  "subscription/fetchGSTRate",
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiService.get("/vendors/settings/gst");
      return response.data.rate;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch GST rate"
      );
    }
  }
);

// New thunk to update GST rate
export const updateGSTRate = createAsyncThunk(
  "subscription/updateGSTRate",
  async (rate: number, { rejectWithValue }) => {
    try {
      const response = await apiService.post("/vendors/settings/gst", { rate });
      toast.success("GST rate updated successfully");
      return response.data.rate;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to update GST rate");
      return rejectWithValue(
        error.response?.data?.message || "Failed to update GST rate"
      );
    }
  }
);

const subscriptionSlice = createSlice({
  name: "subscription",
  initialState,
  reducers: {
    setSubscribingPlan: (state, action: PayloadAction<string | null>) => {
      state.subscribingPlanId = action.payload;
    },
    clearSubscriptionError: (state) => {
      state.error = null;
    },
    resetSubscriptionState: (state) => {
      return initialState;
    },
    setGSTRate: (state, action: PayloadAction<number>) => {
      state.gstRate = action.payload;
    },
    triggerSubscriptionRefresh: (state) => {
      state.refreshTrigger = Date.now(); // Use timestamp to ensure state change is detected
    },
  },
  extraReducers: (builder) => {
    // Fetch plans
    builder.addCase(fetchSubscriptionPlans.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchSubscriptionPlans.fulfilled, (state, action) => {
      state.loading = false;
      state.plans = action.payload || [];
    });
    builder.addCase(fetchSubscriptionPlans.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Fetch current subscription
    builder.addCase(fetchCurrentSubscription.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchCurrentSubscription.fulfilled, (state, action) => {
      state.loading = false;
      state.subscriptionChecked = true; // Mark as checked regardless of result
      state.currentSubscription = action.payload?.subscription || null;
    });
    builder.addCase(fetchCurrentSubscription.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
      state.subscriptionChecked = true; // Mark as checked even on error
    });

    // Subscribe to plan
    builder.addCase(subscribeToPlan.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(subscribeToPlan.fulfilled, (state, action) => {
      state.loading = false;
      state.currentSubscription = action.payload.subscription;
      state.subscribingPlanId = null;
    });
    builder.addCase(subscribeToPlan.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
      state.subscribingPlanId = null;
    });

    // Cancel subscription
    builder.addCase(cancelSubscription.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(cancelSubscription.fulfilled, (state) => {
      state.loading = false;
      state.currentSubscription = null;
    });
    builder.addCase(cancelSubscription.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Fetch GST rate
    builder.addCase(fetchGSTRate.fulfilled, (state, action) => {
      state.gstRate = action.payload;
    });

    // Update GST rate
    builder.addCase(updateGSTRate.fulfilled, (state, action) => {
      state.gstRate = action.payload;
    });
  },
});

export const {
  setSubscribingPlan,
  clearSubscriptionError,
  resetSubscriptionState,
  setGSTRate,
  triggerSubscriptionRefresh,
} = subscriptionSlice.actions;

export default subscriptionSlice.reducer;
