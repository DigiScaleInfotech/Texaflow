import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { locationAPI } from "@/utils/api";
import { toast } from "@/utils/toast";

// Define interfaces for our state
interface LocationState {
  states: string[];
  districts: { [state: string]: string[] };
  subDistricts: { [key: string]: any[] };
  loading: {
    states: boolean;
    districts: boolean;
    subDistricts: boolean;
  };
  error: string | null;
  selectedState: string;
  selectedDistrict: string;
  selectedSubDistrict: any;
}

const initialState: LocationState = {
  states: [],
  districts: {},
  subDistricts: {},
  loading: {
    states: false,
    districts: false,
    subDistricts: false,
  },
  error: null,
  selectedState: "",
  selectedDistrict: "",
  selectedSubDistrict: null,
};

// Async thunks for API calls
export const fetchStates = createAsyncThunk(
  "location/fetchStates",
  async (_, { rejectWithValue }) => {
    try {
      const response = await locationAPI.getStates();
      if (response.success) {
        return response.data;
      } else {
        return rejectWithValue(response.message || "Failed to fetch states");
      }
    } catch (error: any) {
      console.error("Error fetching states:", error);
      return rejectWithValue(error.message || "Failed to fetch states");
    }
  }
);

export const fetchDistricts = createAsyncThunk(
  "location/fetchDistricts",
  async (state: string, { rejectWithValue }) => {
    try {
      const response = await locationAPI.getDistricts(state);
      if (response.success) {
        return {
          state,
          districts: response.data,
        };
      } else {
        return rejectWithValue(response.message || "Failed to fetch districts");
      }
    } catch (error: any) {
      console.error(`Error fetching districts for ${state}:`, error);
      return rejectWithValue(error.message || "Failed to fetch districts");
    }
  }
);

export const fetchSubDistricts = createAsyncThunk(
  "location/fetchSubDistricts",
  async (
    { state, district }: { state: string; district: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await locationAPI.getSubDistricts(state, district);
      if (response.success) {
        return {
          key: `${state}-${district}`,
          subDistricts: response.data,
        };
      } else {
        return rejectWithValue(
          response.message || "Failed to fetch sub-districts"
        );
      }
    } catch (error: any) {
      console.error(
        `Error fetching sub-districts for ${district} in ${state}:`,
        error
      );
      return rejectWithValue(error.message || "Failed to fetch sub-districts");
    }
  }
);

// Create the slice
const locationSlice = createSlice({
  name: "location",
  initialState,
  reducers: {
    setSelectedState: (state, action: PayloadAction<string>) => {
      state.selectedState = action.payload;
      state.selectedDistrict = "";
      state.selectedSubDistrict = null;
    },
    setSelectedDistrict: (state, action: PayloadAction<string>) => {
      state.selectedDistrict = action.payload;
      state.selectedSubDistrict = null;
    },
    setSelectedSubDistrict: (state, action: PayloadAction<any>) => {
      state.selectedSubDistrict = action.payload;
    },
    resetLocationSelections: (state) => {
      state.selectedState = "";
      state.selectedDistrict = "";
      state.selectedSubDistrict = null;
    },
  },
  extraReducers: (builder) => {
    // States reducers
    builder
      .addCase(fetchStates.pending, (state) => {
        state.loading.states = true;
        state.error = null;
      })
      .addCase(fetchStates.fulfilled, (state, action) => {
        state.loading.states = false;
        state.states = action.payload;
      })
      .addCase(fetchStates.rejected, (state, action) => {
        state.loading.states = false;
        state.error = action.payload as string;
        toast.error(action.payload as string);
      });

    // Districts reducers
    builder
      .addCase(fetchDistricts.pending, (state) => {
        state.loading.districts = true;
        state.error = null;
      })
      .addCase(fetchDistricts.fulfilled, (state, action) => {
        state.loading.districts = false;
        state.districts = {
          ...state.districts,
          [action.payload.state]: action.payload.districts,
        };
      })
      .addCase(fetchDistricts.rejected, (state, action) => {
        state.loading.districts = false;
        state.error = action.payload as string;
        toast.error(action.payload as string);
      });

    // SubDistricts reducers
    builder
      .addCase(fetchSubDistricts.pending, (state) => {
        state.loading.subDistricts = true;
        state.error = null;
      })
      .addCase(fetchSubDistricts.fulfilled, (state, action) => {
        state.loading.subDistricts = false;
        state.subDistricts = {
          ...state.subDistricts,
          [action.payload.key]: action.payload.subDistricts,
        };
      })
      .addCase(fetchSubDistricts.rejected, (state, action) => {
        state.loading.subDistricts = false;
        state.error = action.payload as string;
        toast.error(action.payload as string);
      });
  },
});

export const {
  setSelectedState,
  setSelectedDistrict,
  setSelectedSubDistrict,
  resetLocationSelections,
} = locationSlice.actions;

export default locationSlice.reducer;
