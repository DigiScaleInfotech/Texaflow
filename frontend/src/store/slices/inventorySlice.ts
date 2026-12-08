import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import  apiService  from "@/utils/api";
import { toast } from "@/utils/toast";

export interface InventoryItem {
  id: string;
  name: string;
  description?: string;
  sku?: string;
  barcode?: string;
  category: string;
  price: number;
  costPrice: number;
  quantity: number;
  lowStockAlert?: number;
  reorderPoint?: number;
  unitOfMeasure?: string;
  location?: string;
  dimensions?: {
    width: string;
    unit: string;
  };
  weight?: {
    value: string;
    unit: string;
  };
  color?: string;
  material?: string;
  tags?: string[];
  imageUrl?: string;
  supplier?: string;
  supplierId?: string;
  isActive: boolean;
  organizationId: string;
  createdAt: Date;
  updatedAt: Date;
}

interface InventoryState {
  items: InventoryItem[];
  currentItem: InventoryItem | null;
  categories: string[];
  loading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  filters: {
    search: string;
    category: string[];
    inStock: boolean | null;
    priceRange: { min: number | null; max: number | null };
  };
}

const initialState: InventoryState = {
  items: [],
  currentItem: null,
  categories: [],
  loading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  },
  filters: {
    search: "",
    category: [],
    inStock: null,
    priceRange: { min: null, max: null },
  },
};

// Async thunks for inventory operations
export const fetchInventoryItems = createAsyncThunk(
  "inventory/fetchItems",
  async (params: any = {}, { rejectWithValue }) => {
    try {
      const response = await apiService.get("/inventory", params);
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch inventory items"
      );
    }
  }
);

export const fetchInventoryItemById = createAsyncThunk(
  "inventory/fetchItemById",
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await apiService.get(`/inventory/${id}`) as any;
      return response.product;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch inventory item"
      );
    }
  }
);

export const createInventoryItem = createAsyncThunk(
  "inventory/createItem",
  async (itemData: Partial<InventoryItem>, { rejectWithValue }) => {
    try {
      const response = await apiService.post("/inventory", itemData);
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to create inventory item"
      );
    }
  }
);

export const updateInventoryItem = createAsyncThunk(
  "inventory/updateItem",
  async (
    { id, itemData }: { id: string; itemData: Partial<InventoryItem> },
    { rejectWithValue }
  ) => {
    try {
      const response = await apiService.put(`/inventory/${id}`, itemData);
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update inventory item"
      );
    }
  }
);

export const deleteInventoryItem = createAsyncThunk(
  "inventory/deleteItem",
  async (id: string, { rejectWithValue }) => {
    try {
      await apiService.delete(`/inventory/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete inventory item"
      );
    }
  }
);

export const updateInventoryStock = createAsyncThunk(
  "inventory/updateStock",
  async (
    {
      id,
      quantity,
      operation,
      reason,
      reference,
    }: {
      id: string;
      quantity: number;
      operation?: "add" | "subtract" | "set";
      reason?: string;
      reference?: string;
    },
    { rejectWithValue }
  ) => {
    try {
      const response = await apiService.patch(`/inventory/${id}/stock`, {
        quantity,
        operation,
        reason,
        reference,
      }) as any;
      return response.product;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update inventory stock"
      );
    }
  }
);

export const fetchInventoryCategories = createAsyncThunk(
  "inventory/fetchCategories",
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiService.get("/inventory/categories") as any;
      return response.categories;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch inventory categories"
      );
    }
  }
);

// Inventory slice
const inventorySlice = createSlice({
  name: "inventory",
  initialState,
  reducers: {
    setPage(state, action: PayloadAction<number>) {
      state.pagination.page = action.payload;
    },
    setLimit(state, action: PayloadAction<number>) {
      state.pagination.limit = action.payload;
      state.pagination.page = 1; // Reset to first page when changing limit
    },
    setSearchFilter(state, action: PayloadAction<string>) {
      state.filters.search = action.payload;
      state.pagination.page = 1; // Reset to first page when changing search
    },
    setCategoryFilter(state, action: PayloadAction<string[]>) {
      state.filters.category = action.payload;
      state.pagination.page = 1; // Reset to first page when changing category filter
    },
    setInStockFilter(state, action: PayloadAction<boolean | null>) {
      state.filters.inStock = action.payload;
      state.pagination.page = 1; // Reset to first page when changing stock filter
    },
    setPriceRangeFilter(
      state,
      action: PayloadAction<{ min: number | null; max: number | null }>
    ) {
      state.filters.priceRange = action.payload;
      state.pagination.page = 1; // Reset to first page when changing price filter
    },
    resetCurrentItem(state) {
      state.currentItem = null;
    },
    resetFilters(state) {
      state.filters = initialState.filters;
      state.pagination.page = 1;
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch inventory items cases
    builder.addCase(fetchInventoryItems.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchInventoryItems.fulfilled, (state, action : any) => {
      state.loading = false;
      state.items = action.payload.products || [];
      state.pagination = action.payload.pagination || {
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 1,
      };
    });
    builder.addCase(fetchInventoryItems.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Fetch inventory item by ID cases
    builder.addCase(fetchInventoryItemById.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchInventoryItemById.fulfilled, (state, action) => {
      state.loading = false;
      state.currentItem = action.payload;
    });
    builder.addCase(fetchInventoryItemById.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Create inventory item cases
    builder.addCase(createInventoryItem.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(createInventoryItem.fulfilled, (state, action) => {
      state.loading = false;
      toast.success("Inventory item created successfully");
    });
    builder.addCase(createInventoryItem.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
      toast.error(action.payload as string);
    });

    // Update inventory item cases
    builder.addCase(updateInventoryItem.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(updateInventoryItem.fulfilled, (state, action : any) => {
      state.loading = false;
      const updatedItem = action.payload.product;
      state.items = state.items.map((item) =>
        item.id === updatedItem.id ? updatedItem : item
      );
      if (state.currentItem?.id === updatedItem.id) {
        state.currentItem = updatedItem;
      }
      toast.success("Inventory item updated successfully");
    });
    builder.addCase(updateInventoryItem.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
      toast.error(action.payload as string);
    });

    // Delete inventory item cases
    builder.addCase(deleteInventoryItem.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(deleteInventoryItem.fulfilled, (state, action) => {
      state.loading = false;
      state.items = state.items.filter((item) => item.id !== action.payload);
      toast.success("Inventory item deleted successfully");
    });
    builder.addCase(deleteInventoryItem.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
      toast.error(action.payload as string);
    });

    // Update inventory stock cases
    builder.addCase(updateInventoryStock.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(updateInventoryStock.fulfilled, (state, action) => {
      state.loading = false;
      const updatedItem = action.payload;
      state.items = state.items.map((item) =>
        item.id === updatedItem.id ? updatedItem : item
      );
      if (state.currentItem?.id === updatedItem.id) {
        state.currentItem = updatedItem;
      }
      toast.success("Inventory stock updated successfully");
    });
    builder.addCase(updateInventoryStock.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
      toast.error(action.payload as string);
    });

    // Fetch inventory categories cases
    builder.addCase(fetchInventoryCategories.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchInventoryCategories.fulfilled, (state, action) => {
      state.loading = false;
      state.categories = action.payload;
    });
    builder.addCase(fetchInventoryCategories.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });
  },
});

export const {
  setPage,
  setLimit,
  setSearchFilter,
  setCategoryFilter,
  setInStockFilter,
  setPriceRangeFilter,
  resetCurrentItem,
  resetFilters,
  clearError,
} = inventorySlice.actions;

export default inventorySlice.reducer;
