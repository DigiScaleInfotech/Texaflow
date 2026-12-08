import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import apiService from "@/utils/api";
import { toast } from "@/utils/toast";

// Define interface for invoice settings data
interface InvoiceSettings {
  id: string;
  organizationId: string;
  organizationName: string;
  organizationAddress: string;
  gstNumber: string;
  panNumber: string;
  phoneNumber: string;
  email: string;
  website: string;
  logoUrl: string;
  footerText: string;
  termsAndConditions: string;
  bankDetails: {
    bankName: string;
    accountNumber: string;
    ifscCode: string;
    branchName: string;
  };
  signatureImageUrl: string;
  upiId?: string;
  [key: string]: any;
}

// Define state interface
interface InvoiceSettingsState {
  settings: InvoiceSettings | null;
  loading: boolean;
  error: string | null;
}

// Initial state
const initialState: InvoiceSettingsState = {
  settings: null,
  loading: false,
  error: null,
};

// Async thunks
export const fetchInvoiceSettings = createAsyncThunk(
  "invoiceSettings/fetchInvoiceSettings",
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiService.get("/invoice-settings");
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch invoice settings"
      );
    }
  }
);

export const updateInvoiceSettings = createAsyncThunk(
  "invoiceSettings/updateInvoiceSettings",
  async (settingsData: any, { rejectWithValue }) => {
    try {
      const response = await apiService.put("/invoice-settings", settingsData);
      toast.success("Invoice settings updated successfully");
      return response.data?.settings || response.data;
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to update invoice settings"
      );
      return rejectWithValue(
        error.response?.data?.message || "Failed to update invoice settings"
      );
    }
  }
);

// Create slice
const invoiceSettingsSlice = createSlice({
  name: "invoiceSettings",
  initialState,
  reducers: {
    resetInvoiceSettings: (state) => {
      state.settings = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch invoice settings
    builder.addCase(fetchInvoiceSettings.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchInvoiceSettings.fulfilled, (state, action) => {
      state.loading = false;
      state.settings = action.payload;
    });
    builder.addCase(fetchInvoiceSettings.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Update invoice settings
    builder.addCase(updateInvoiceSettings.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(updateInvoiceSettings.fulfilled, (state, action) => {
      state.loading = false;
      state.settings = action.payload;
    });
    builder.addCase(updateInvoiceSettings.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });
  },
});

export const { resetInvoiceSettings } = invoiceSettingsSlice.actions;
export default invoiceSettingsSlice.reducer;
