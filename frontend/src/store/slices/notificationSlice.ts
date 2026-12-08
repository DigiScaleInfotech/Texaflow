import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import apiService from "@/utils/api";
import { toast } from "@/utils/toast";

// Notification Interface
export interface Notification {
  id: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
  category: string;
  link?: string;
  metadata?: any;
}

interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
}

const initialState: NotificationState = {
  notifications: [],
  unreadCount: 0,
  loading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    hasMore: false,
  },
};

// Async Thunks
export const fetchNotifications = createAsyncThunk(
  "notification/fetchNotifications",
  async (
    {
      page = 1,
      limit = 10,
      unreadOnly = false,
      replace = false,
    }: {
      page?: number;
      limit?: number;
      unreadOnly?: boolean;
      replace?: boolean;
    },
    { rejectWithValue }
  ) => {
    try {
      const response = await apiService.get(
        `/notifications?page=${page}&limit=${limit}&unreadOnly=${unreadOnly}`
      );
      return {
        ...response.data,
        replace,
      };
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch notifications"
      );
    }
  }
);

export const fetchUnreadCount = createAsyncThunk(
  "notification/fetchUnreadCount",
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiService.get("/notifications/unread-count");
      return response.data.count;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch unread count"
      );
    }
  }
);

export const markNotificationAsRead = createAsyncThunk(
  "notification/markAsRead",
  async (notificationId: string, { rejectWithValue }) => {
    try {
      const response = await apiService.put(
        `/notifications/${notificationId}/read`
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to mark notification as read"
      );
    }
  }
);

export const markAllNotificationsAsRead = createAsyncThunk(
  "notification/markAllAsRead",
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiService.put("/notifications/mark-all-read");
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to mark all as read"
      );
    }
  }
);

export const deleteNotification = createAsyncThunk(
  "notification/deleteNotification",
  async (notificationId: string, { rejectWithValue, dispatch }) => {
    try {
      dispatch(removeNotificationFromState(notificationId));
      await apiService.delete(`/notifications/${notificationId}`);
      return notificationId;
    } catch (error: any) {
      dispatch(fetchNotifications({ page: 1, limit: 10 }));
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete notification"
      );
    }
  }
);

// Slice
const notificationSlice = createSlice({
  name: "notification",
  initialState,
  reducers: {
    clearNotifications: (state) => {
      state.notifications = [];
      state.pagination = initialState.pagination;
    },

    removeNotificationFromState: (state, action: PayloadAction<string>) => {
      const notificationId = action.payload;
      const wasUnread = state.notifications.find(
        (n) => n.id === notificationId && !n.isRead
      );

      state.notifications = state.notifications.filter(
        (n) => n.id !== notificationId
      );

      if (wasUnread && state.unreadCount > 0) {
        state.unreadCount -= 1;
      }

      if (state.pagination.total > 0) {
        state.pagination.total -= 1;
      }
    },

    // ✅ Add notification from socket
    addNotificationFromSocket: (state, action: PayloadAction<Notification>) => {
      const newNotification = action.payload;
      const exists = state.notifications.some(
        (n) => n.id === newNotification.id
      );
      if (!exists) {
        state.notifications.unshift(newNotification);
        state.pagination.total += 1;
        if (!newNotification.isRead) {
          state.unreadCount += 1;
        }
      }
    },

    // ✅ Mark as read from socket
    markNotificationAsReadFromSocket: (
      state,
      action: PayloadAction<{ id: string }>
    ) => {
      const index = state.notifications.findIndex(
        (n) => n.id === action.payload.id
      );
      if (index !== -1 && !state.notifications[index].isRead) {
        state.notifications[index].isRead = true;
        if (state.unreadCount > 0) {
          state.unreadCount -= 1;
        }
      }
    },

    setUnreadCount: (state, action: PayloadAction<number>) => {
      state.unreadCount = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(fetchNotifications.pending, (state) => {
      state.loading = true;
      state.error = null;
    });

    builder.addCase(fetchNotifications.fulfilled, (state, action) => {
      state.loading = false;
      const { data, pagination, replace } = action.payload;

      if (replace || pagination.page === 1) {
        state.notifications = data;
      } else {
        const existingIds = new Set(state.notifications.map((n) => n.id));
        const uniqueNew = data.filter((n: Notification) => !existingIds.has(n.id));
        state.notifications = [...state.notifications, ...uniqueNew];
      }

      state.pagination = {
        page: pagination.page,
        limit: pagination.limit,
        total: pagination.total,
        hasMore: pagination.hasMore,
      };
    });

    builder.addCase(fetchNotifications.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    builder.addCase(fetchUnreadCount.fulfilled, (state, action) => {
      state.unreadCount = action.payload;
    });

    builder.addCase(fetchUnreadCount.rejected, (state, action) => {
      state.error = action.payload as string;
    });

    builder.addCase(markNotificationAsRead.fulfilled, (state, action) => {
      const updated = action.payload.data;
      const index = state.notifications.findIndex((n) => n.id === updated.id);
      if (index !== -1) {
        state.notifications[index] = updated;
      }
      if (state.unreadCount > 0) {
        state.unreadCount -= 1;
      }
    });

    builder.addCase(markAllNotificationsAsRead.fulfilled, (state) => {
      state.notifications = state.notifications.map((n) => ({
        ...n,
        isRead: true,
      }));
      state.unreadCount = 0;
    });

    builder.addCase(deleteNotification.rejected, (state, action) => {
      state.error = action.payload as string;
    });

    
  },
});

// Exports
export const {
  clearNotifications,
  removeNotificationFromState,
  addNotificationFromSocket,
  markNotificationAsReadFromSocket,
  setUnreadCount,
} = notificationSlice.actions;

export default notificationSlice.reducer;
