import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import apiService from "@/utils/api";
import { toast } from "@/utils/toast";

// Define the media state types
export interface Media {
  id: string;
  name: string;
  originalName: string;
  url: string;
  path: string;
  type: string;
  mimeType: string;
  size: number;
  createdAt: string;
  metadata?: any;
}

interface MediaState {
  items: Media[];
  selectedMedia: Media | null;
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
const initialState: MediaState = {
  items: [],
  selectedMedia: null,
  loading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 1,
  },
};

// Async thunks
export const fetchMedia = createAsyncThunk(
  "media/fetchMedia",
  async (
    params: {
      page?: number;
      limit?: number;
      type?: string;
      search?: string;
    } = {},
    { rejectWithValue }
  ) => {
    try {
      console.log("Fetching media with params:", params);
      const response = await apiService.get("/media", { params });
      console.log("API Response:", response.data);
      return response.data;
    } catch (error: any) {
      console.error("Error fetching media:", error);
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch media"
      );
    }
  }
);

export const uploadMedia = createAsyncThunk(
  "media/uploadMedia",
  async (
    {
      file,
      type = "image",
      onProgress,
    }: { file: File; type?: string; onProgress?: (progress: number) => void },
    { rejectWithValue }
  ) => {
    try {
      const formData = new FormData();
      formData.append(type, file);

      const response = await apiService.post("/media/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        onUploadProgress: (progressEvent) => {
          if (onProgress && progressEvent.total) {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            onProgress(percentCompleted);
          }
        },
      });

      toast.success("Media uploaded successfully");
      return response.data;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to upload media");
      return rejectWithValue(
        error.response?.data?.message || "Failed to upload media"
      );
    }
  }
);

export const bulkUploadMedia = createAsyncThunk(
  "media/bulkUploadMedia",
  async (
    {
      files,
      type = "image",
      onProgress,
    }: {
      files: File[];
      type?: string;
      onProgress?: (progress: number) => void;
    },
    { rejectWithValue }
  ) => {
    try {
      const formData = new FormData();
      files.forEach((file, index) => {
        formData.append(`${type}-${index}`, file);
      });
      formData.append("count", files.length.toString());
      formData.append("type", type);

      const response = await apiService.post("/media/bulk-upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        onUploadProgress: (progressEvent) => {
          if (onProgress && progressEvent.total) {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            onProgress(percentCompleted);
          }
        },
      });

      toast.success(`${files.length} files uploaded successfully`);
      return response.data;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to upload files");
      return rejectWithValue(
        error.response?.data?.message || "Failed to upload files"
      );
    }
  }
);

export const deleteMedia = createAsyncThunk(
  "media/deleteMedia",
  async (id: string, { rejectWithValue }) => {
    try {
      await apiService.delete(`/media/${id}`);
      toast.success("Media deleted successfully");
      return id;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to delete media");
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete media"
      );
    }
  }
);

// Create the slice
const mediaSlice = createSlice({
  name: "media",
  initialState,
  reducers: {
    setSelectedMedia: (state, action: PayloadAction<Media | null>) => {
      state.selectedMedia = action.payload;
    },
    clearSelectedMedia: (state) => {
      state.selectedMedia = null;
    },
    setPage: (state, action: PayloadAction<number>) => {
      state.pagination.page = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Fetch media
    builder.addCase(fetchMedia.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchMedia.fulfilled, (state, action) => {
      state.loading = false;

      console.log("Raw API response:", action.payload);

      try {
        // Make sure the results is an array before assigning to state
        if (action.payload && Array.isArray(action.payload.results)) {
          // Directly set the items array to the results
          state.items = action.payload.results;

          // Update pagination
          state.pagination = {
            page: action.payload.currentPage || 1,
            limit: action.payload.limit || 20,
            total: action.payload.total || 0,
            totalPages: action.payload.pages || 1,
          };

          console.log(
            "Successfully updated items with length:",
            state.items.length
          );
        } else {
          console.error(
            "API response doesn't contain results array:",
            action.payload
          );
          // Default to empty array if no results found
          state.items = [];
        }
      } catch (error) {
        console.error("Error processing media data:", error);
        state.items = [];
      }
    });
    builder.addCase(fetchMedia.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
      state.items = []; // Reset items on error
      console.error("Media fetch rejected:", action.payload);
    });

    // Upload media
    builder.addCase(uploadMedia.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(uploadMedia.fulfilled, (state, action) => {
      state.loading = false;
      // Add the new media to the items array
      if (action.payload.media) {
        state.items.unshift(action.payload.media);
        state.pagination.total += 1;
        state.pagination.totalPages = Math.ceil(
          state.pagination.total / state.pagination.limit
        );
      }
    });
    builder.addCase(uploadMedia.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Bulk upload media
    builder.addCase(bulkUploadMedia.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(bulkUploadMedia.fulfilled, (state, action) => {
      state.loading = false;
      // Add all newly uploaded media to the items array
      if (action.payload.media && Array.isArray(action.payload.media)) {
        state.items.unshift(...action.payload.media);
        state.pagination.total += action.payload.media.length;
        state.pagination.totalPages = Math.ceil(
          state.pagination.total / state.pagination.limit
        );
      }
    });
    builder.addCase(bulkUploadMedia.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Delete media
    builder.addCase(deleteMedia.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(deleteMedia.fulfilled, (state, action) => {
      state.loading = false;
      state.items = state.items.filter((item) => item.id !== action.payload);
      state.pagination.total -= 1;
      state.pagination.totalPages = Math.ceil(
        state.pagination.total / state.pagination.limit
      );
      // Clear selected media if it's the one being deleted
      if (state.selectedMedia && state.selectedMedia.id === action.payload) {
        state.selectedMedia = null;
      }
    });
    builder.addCase(deleteMedia.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });
  },
});

export const { setSelectedMedia, clearSelectedMedia, setPage } =
  mediaSlice.actions;
export default mediaSlice.reducer;
