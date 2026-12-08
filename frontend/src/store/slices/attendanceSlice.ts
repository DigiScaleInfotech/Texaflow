import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import apiService from "@/utils/api";
import { toast } from "@/utils/toast";

// Types
export enum AttendanceStatus {
  PRESENT = "present",
  ABSENT = "absent",
  LATE = "late",
  LEAVE = "leave",
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  date: string;
  status: AttendanceStatus;
  notes?: string;
  employee: {
    id: string;
    name: string;
    role: string;
    gender: string;
    image?: string;
  };
}

export interface AttendanceSummary {
  total: number;
  present: number;
  absent: number;
  late: number;
  leave: number;
}

export interface DateAttendanceSummary extends AttendanceSummary {
  date: string;
}

export interface AttendanceStats {
  dateRange: {
    startDate: string;
    endDate: string;
  };
  bestPerformers: {
    employeeId: string;
    name: string;
    presentDays: number;
    totalDays: number;
    rate: number;
  }[];
  attendanceTimeline: DateAttendanceSummary[];
  summary: AttendanceSummary;
}

// State interface
interface AttendanceState {
  records: AttendanceRecord[];
  dateRecords: AttendanceRecord[];
  summary: AttendanceSummary | null;
  stats: AttendanceStats | null;
  allRecords: AttendanceRecord[];
  historyLoading: boolean;
  totalHistoryPages: number;
  loading: boolean;
  error: string | null;
}

// Initial state
const initialState: AttendanceState = {
  records: [],
  dateRecords: [],
  summary: null,
  stats: null,
  allRecords: [],
  historyLoading: false,
  totalHistoryPages: 1,
  loading: false,
  error: null,
};

// Async thunks
export const fetchAttendanceRecords = createAsyncThunk(
  "attendance/fetchRecords",
  async (
    params: {
      date?: string;
      employeeId?: string;
      status?: AttendanceStatus;
      page?: number;
      limit?: number;
    } = {},
    { rejectWithValue }
  ) => {
    try {
      const response = await apiService.get("/attendance", { params });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch attendance records"
      );
    }
  }
);

export const fetchAttendanceByDate = createAsyncThunk(
  "attendance/fetchByDate",
  async (date: string, { rejectWithValue }) => {
    try {
      const response = await apiService.get(`/attendance/date/${date}`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch attendance for date"
      );
    }
  }
);

export const fetchAttendanceStats = createAsyncThunk(
  "attendance/fetchStats",
  async (
    params: { startDate?: string; endDate?: string } = {},
    { rejectWithValue }
  ) => {
    try {
      const response = await apiService.get("/attendance/stats", { params });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch attendance statistics"
      );
    }
  }
);

export const markAttendance = createAsyncThunk(
  "attendance/mark",
  async (
    data: {
      employeeId: string;
      date: string;
      status: AttendanceStatus;
      notes?: string;
    },
    { rejectWithValue }
  ) => {
    try {
      const response = await apiService.post("/attendance/mark", data);
      toast.success("Attendance marked successfully");
      return response.data.attendance;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to mark attendance");
      return rejectWithValue(
        error.response?.data?.message || "Failed to mark attendance"
      );
    }
  }
);

export const fetchAllAttendance = createAsyncThunk(
  "attendance/fetchAllAttendance",
  async (
    params: {
      page?: number;
      limit?: number;
    } = {},
    { rejectWithValue }
  ) => {
    try {
      const response = await apiService.get("/attendance", { params });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch attendance records"
      );
    }
  }
);

// Create the slice
const attendanceSlice = createSlice({
  name: "attendance",
  initialState,
  reducers: {
    clearAttendanceRecords: (state) => {
      state.records = [];
      state.dateRecords = [];
      state.summary = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch attendance records
    builder.addCase(fetchAttendanceRecords.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchAttendanceRecords.fulfilled, (state, action) => {
      state.loading = false;
      state.records = action.payload.records || [];
    });
    builder.addCase(fetchAttendanceRecords.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Fetch attendance by date
    builder.addCase(fetchAttendanceByDate.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchAttendanceByDate.fulfilled, (state, action) => {
      state.loading = false;
      state.dateRecords = action.payload.records || [];
      state.summary = action.payload.summary;
    });
    builder.addCase(fetchAttendanceByDate.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Fetch attendance stats
    builder.addCase(fetchAttendanceStats.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchAttendanceStats.fulfilled, (state, action) => {
      state.loading = false;
      state.stats = action.payload;
    });
    builder.addCase(fetchAttendanceStats.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Mark attendance - properly update stats and records
    builder.addCase(markAttendance.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(markAttendance.fulfilled, (state, action) => {
      state.loading = false;

      const updatedAttendance = action.payload;

      // Update in date records if exists or add if not
      const index = state.dateRecords.findIndex(
        (record) => record.employeeId === updatedAttendance.employeeId
      );

      // Store the previous status if we're updating an existing record
      const previousStatus =
        index !== -1 ? state.dateRecords[index].status : null;

      if (index !== -1) {
        state.dateRecords[index] = updatedAttendance;
      } else {
        state.dateRecords.push(updatedAttendance);
      }

      // Properly update summary counts by decrementing previous status and incrementing new status
      if (state.summary) {
        if (previousStatus) {
          // Decrement previous status count
          if (previousStatus === AttendanceStatus.PRESENT)
            state.summary.present--;
          else if (previousStatus === AttendanceStatus.ABSENT)
            state.summary.absent--;
          else if (previousStatus === AttendanceStatus.LATE)
            state.summary.late--;
          else if (previousStatus === AttendanceStatus.LEAVE)
            state.summary.leave--;
        }

        // Increment new status count
        if (updatedAttendance.status === AttendanceStatus.PRESENT)
          state.summary.present++;
        else if (updatedAttendance.status === AttendanceStatus.ABSENT)
          state.summary.absent++;
        else if (updatedAttendance.status === AttendanceStatus.LATE)
          state.summary.late++;
        else if (updatedAttendance.status === AttendanceStatus.LEAVE)
          state.summary.leave++;

        // Update total only if we're adding a new record
        if (index === -1) {
          state.summary.total++;
        }
      }

      // Update stats if they exist
      if (state.stats) {
        // Find which performer to update by employeeId
        const performerIndex = state.stats.bestPerformers.findIndex(
          (p) => p.employeeId === updatedAttendance.employeeId
        );

        if (performerIndex !== -1) {
          const performer = state.stats.bestPerformers[performerIndex];

          // Update performer stats based on status change
          if (
            previousStatus === AttendanceStatus.PRESENT &&
            updatedAttendance.status !== AttendanceStatus.PRESENT
          ) {
            performer.presentDays--;
          } else if (
            previousStatus !== AttendanceStatus.PRESENT &&
            updatedAttendance.status === AttendanceStatus.PRESENT
          ) {
            performer.presentDays++;
          }

          // Recalculate rate
          if (performer.totalDays > 0) {
            performer.rate = performer.presentDays / performer.totalDays;
          }

          // Re-sort the performers array
          state.stats.bestPerformers.sort(
            (a, b) => b.rate - a.rate || b.presentDays - a.presentDays
          );
        }

        // Update overall summary
        if (updatedAttendance.status === AttendanceStatus.PRESENT) {
          if (!previousStatus || previousStatus !== AttendanceStatus.PRESENT) {
            state.stats.summary.present++;
          }
        } else if (previousStatus === AttendanceStatus.PRESENT) {
          state.stats.summary.present--;
        }
      }
    });
    builder.addCase(markAttendance.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Fetch all attendance records with pagination
    builder.addCase(fetchAllAttendance.pending, (state) => {
      state.historyLoading = true;
      state.error = null;
    });
    builder.addCase(fetchAllAttendance.fulfilled, (state, action) => {
      state.historyLoading = false;
      state.allRecords = action.payload.records || [];
      state.totalHistoryPages = action.payload.totalPages || 1;
    });
    builder.addCase(fetchAllAttendance.rejected, (state, action) => {
      state.historyLoading = false;
      state.error = action.payload as string;
      toast.error(
        (action.payload as string) || "Failed to fetch attendance records"
      );
    });
  },
});

export const { clearAttendanceRecords } = attendanceSlice.actions;
export default attendanceSlice.reducer;
