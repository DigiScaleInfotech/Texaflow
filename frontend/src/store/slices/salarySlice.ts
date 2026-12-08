import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import apiService from "@/utils/api";
import { toast } from "@/utils/toast";

// Define state interface
interface SalaryState {
  settings: {
    payDay: number;
    reminderDays: number;
    autoPayEnabled: boolean;
  } | null;
  employees: any[];
  payments: any[];
  summary: any | null;
  loading: boolean;
  error: string | null;
  salarySettingsSaved: boolean;
}

const initialState: SalaryState = {
  settings: null,
  employees: [],
  payments: [],
  summary: null,
  loading: false,
  error: null,
  salarySettingsSaved: false,
};

// Add function to handle conversion between backend and frontend format
const convertSettingsFromBackend = (backendSettings: any) => {
  // Check if settings are nested in a settings property (organization settings format)
  const settingsData = backendSettings.settings || backendSettings;

  return {
    payDay:
      settingsData.payDay ||
      settingsData.salaryPayDay ||
      backendSettings.salaryPayDay ||
      1,
    autoPayEnabled:
      settingsData.autoPayEnabled !== undefined
        ? settingsData.autoPayEnabled
        : settingsData.salaryAutoPayEnabled !== undefined
        ? settingsData.salaryAutoPayEnabled
        : backendSettings.salaryAutoPayEnabled !== undefined
        ? backendSettings.salaryAutoPayEnabled
        : false,
    reminderDays: settingsData.reminderDays || 3,
  };
};

// Fetch salary settings
export const fetchSalarySettings = createAsyncThunk(
  "salary/fetchSettings",
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiService.get("/organizations/salary-settings");
      console.log("Fetched salary settings:", response.data);
      return response.data;
    } catch (error: any) {
      console.error("Error fetching salary settings:", error);
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch salary settings"
      );
    }
  }
);

// Update salary settings
export const updateSalarySettings = createAsyncThunk(
  "salary/updateSettings",
  async (
    settings: { salaryPayDay?: number; salaryAutoPayEnabled?: boolean },
    { rejectWithValue }
  ) => {
    try {
      console.log("Sending settings update:", settings);
      const response = await apiService.put(
        "/organizations/salary-settings",
        settings // Send directly without wrapping in another settings object
      );

      console.log("Settings update response:", response.data);
      toast.success("Salary settings updated successfully");
      return response.data; // Return full response data
    } catch (error: any) {
      console.error("Error updating salary settings:", error);
      toast.error(error.response?.data?.message || "Failed to update settings");
      return rejectWithValue(
        error.response?.data?.message || "Failed to update salary settings"
      );
    }
  }
);

// Add the missing fetchSalarySummary function
export const fetchSalarySummary = createAsyncThunk(
  "salary/fetchSummary",
  async (month: string, { rejectWithValue }) => {
    try {
      const response = await apiService.get(`/salary/summary?month=${month}`);
      return response.data;
    } catch (error: any) {
      console.error("Error fetching salary summary:", error);
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch salary summary"
      );
    }
  }
);

// Add fetchSalaryPayments function
export const fetchSalaryPayments = createAsyncThunk(
  "salary/fetchPayments",
  async (params: { month: string; search?: string }, { rejectWithValue }) => {
    try {
      const { month, search } = params;
      const queryParams = new URLSearchParams();

      if (month) queryParams.append("month", month);
      if (search) queryParams.append("search", search);

      const response = await apiService.get(
        `/salary?${queryParams.toString()}`
      );
      return response.data.payments || [];
    } catch (error: any) {
      console.error("Error fetching salary payments:", error);
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch salary payments"
      );
    }
  }
);

// Create salary payment
export const createSalaryPayment = createAsyncThunk(
  "salary/createPayment",
  async (paymentData: any, { rejectWithValue }) => {
    try {
      const response = await apiService.post("/salary", paymentData);
      toast.success("Salary payment created successfully");
      return response.data;
    } catch (error: any) {
      console.error("Error creating salary payment:", error);
      toast.error(error.response?.data?.message || "Failed to create payment");
      return rejectWithValue(
        error.response?.data?.message || "Failed to create salary payment"
      );
    }
  }
);

// Create the slice
const salarySlice = createSlice({
  name: "salary",
  initialState,
  reducers: {
    setAutoPayDay: (state, action: PayloadAction<number>) => {
      if (!state.settings) {
        state.settings = {
          payDay: action.payload,
          reminderDays: 3,
          autoPayEnabled: false,
        };
      } else {
        state.settings.payDay = action.payload;
      }
    },
    setAutoPayEnabled: (state, action: PayloadAction<boolean>) => {
      if (!state.settings) {
        state.settings = {
          payDay: 1,
          reminderDays: 3,
          autoPayEnabled: action.payload,
        };
      } else {
        state.settings.autoPayEnabled = action.payload;
      }
    },
    // Add a new action to reset the saved flag
    resetSalarySettingsSaved: (state) => {
      state.salarySettingsSaved = false;
    },
  },
  extraReducers: (builder) => {
    // Fetch salary settings
    builder.addCase(fetchSalarySettings.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchSalarySettings.fulfilled, (state, action) => {
      state.loading = false;
      state.settings = convertSettingsFromBackend(action.payload);
    });
    builder.addCase(fetchSalarySettings.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Update salary settings
    builder.addCase(updateSalarySettings.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(updateSalarySettings.fulfilled, (state, action) => {
      state.loading = false;
      // Handle both response formats - direct settings or nested in a settings property
      state.settings = convertSettingsFromBackend(action.payload);
      state.salarySettingsSaved = true;
    });
    builder.addCase(updateSalarySettings.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Add handlers for fetchSalarySummary
    builder.addCase(fetchSalarySummary.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchSalarySummary.fulfilled, (state, action) => {
      state.loading = false;
      state.summary = action.payload;
    });
    builder.addCase(fetchSalarySummary.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Add handlers for fetchSalaryPayments
    builder.addCase(fetchSalaryPayments.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchSalaryPayments.fulfilled, (state, action) => {
      state.loading = false;
      state.payments = action.payload;
    });
    builder.addCase(fetchSalaryPayments.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Add handlers for createSalaryPayment
    builder.addCase(createSalaryPayment.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(createSalaryPayment.fulfilled, (state, action) => {
      state.loading = false;
      // Optionally add the new payment to the payments array
      if (action.payload.payment) {
        state.payments = [action.payload.payment, ...state.payments];
      }
    });
    builder.addCase(createSalaryPayment.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });
  },
});

export const { setAutoPayDay, setAutoPayEnabled, resetSalarySettingsSaved } =
  salarySlice.actions;
export default salarySlice.reducer;
