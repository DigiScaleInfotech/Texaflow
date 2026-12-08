import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import apiService from "@/utils/api";
import { toast } from "@/utils/toast";

// Define types
interface Category {
  id: string;
  name: string;
  description?: string;
  code?: string;
  isActive: boolean;
  color?: string;
  parentCategoryId?: string | null;
  parentCategory?: Category;
  children?: Category[];
  productCount?: number;
  organizationId: string;
}

interface CategoryState {
  categories: Category[];
  loading: boolean;
  error: string | null;
}

// Initial state
const initialState: CategoryState = {
  categories: [],
  loading: false,
  error: null,
};

// Async thunks
export const fetchCategories = createAsyncThunk(
  "category/fetchCategories",
  async (params: any = {}, { rejectWithValue }) => {
    try {
      const response = await apiService.get("/categories");
      console.log("Categories API response:", response);
      // Fix: use correct path for categories array
      const categories = response.data.categories;
      if (!Array.isArray(categories)) {
        console.error("API did not return categories array:", response.data);
        return rejectWithValue("API did not return categories array");
      }
      // Debug log for categories array
      console.log("Returning categories array:", categories);
      return categories;
    } catch (error: any) {
      console.error("Error fetching categories:", error);
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch categories"
      );
    }
  }
);

export const fetchCategoryHierarchy = createAsyncThunk(
  "category/fetchHierarchy",
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiService.get("/categories/hierarchy");
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch category hierarchy"
      );
    }
  }
);

export const createCategory = createAsyncThunk(
  "category/createCategory",
  async (categoryData: any, { rejectWithValue, dispatch }) => {
    try {
      const response = await apiService.post("/categories", categoryData);
      // Refresh categories list after successful creation
      return response.data?.category;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to create category"
      );
    }
  }
);

export const updateCategory = createAsyncThunk(
  "category/updateCategory",
  async (
    { id, categoryData }: { id: string; categoryData: any },
    { rejectWithValue, dispatch }
  ) => {
    try {
      const response = await apiService.put(`/categories/${id}`, categoryData);
      // Refresh categories list after successful update
      dispatch(fetchCategories({}));
      return response.data?.category;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update category"
      );
    }
  }
);

export const deleteCategory = createAsyncThunk(
  "category/deleteCategory",
  async (id: string, { rejectWithValue, dispatch }) => {
    try {
      await apiService.delete(`/categories/${id}`);
      // Refresh categories list after successful deletion
      dispatch(fetchCategories({}));
      return id;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete category"
      );
    }
  }
);

// Create the slice
const categorySlice = createSlice({
  name: "category",
  initialState,
  reducers: {
    clearCategories: (state) => {
      state.categories = [];
    },
  },
  extraReducers: (builder) => {
    // Fetch categories
    builder.addCase(fetchCategories.pending, (state) => {
      // Debug log for pending
      console.log("fetchCategories.pending");
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchCategories.fulfilled, (state, action) => {
      // Debug log for fulfilled
      console.log("Fetched categories:", action.payload);
      state.loading = false;
      state.categories = action.payload;
    });
    builder.addCase(fetchCategories.rejected, (state, action) => {
      // Debug log for rejected
      console.error("fetchCategories.rejected:", action.payload);
      state.loading = false;
      state.error = action.payload as string;
    });

    // Fetch hierarchy
    builder.addCase(fetchCategoryHierarchy.fulfilled, (state, action) => {
      // Either replace categories with flat categories or keep tree structure separately
      if (action.payload.flatCategories) {
        state.categories = action.payload.flatCategories;
      }
    });

    // Create category
    builder.addCase(createCategory.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(createCategory.fulfilled, (state, action) => {
      state.loading = false;
      console.log("Category created:", action.payload);
      state.categories.push(action.payload);
      // No need to update state manually since fetchCategories will be called
    });
    builder.addCase(createCategory.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Update category
    builder.addCase(updateCategory.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(updateCategory.fulfilled, (state, action) => {
      state.loading = false;
      // No need to update state manually since fetchCategories will be called
    });
    builder.addCase(updateCategory.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Delete category
    builder.addCase(deleteCategory.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(deleteCategory.fulfilled, (state, action) => {
      state.loading = false;
      // No need to update state manually since fetchCategories will be called
    });
    builder.addCase(deleteCategory.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });
  },
});

export const { clearCategories } = categorySlice.actions;
export default categorySlice.reducer;
