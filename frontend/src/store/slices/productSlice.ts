import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import apiService from "@/utils/api";
import { toast } from "@/utils/toast";

// State interface
interface ProductState {
  products: Product[];
  currentProduct: any | null;
  transactions: any[];
  loading: boolean;
  transactionsLoading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  inventoryStats: any | null; // Add this property for inventory statistics
}

// Product interface
export interface Product {
  id: string;
  name: string;
  description?: string;
  sku?: string;
  barcode?: string;
  categoryId?: string;
  categoryName?: string;
  price: number;
  costPrice: number;
  quantity: number;
  lowStockAlert?: number;
  reorderPoint?: number;
  unitOfMeasure?: string;
  location?: string;
  dimensions?: {
    width?: number | string;
    height?: number | string;
    depth?: number | string;
    length?: number | string;
    unit?: string;
  };
  weight?: {
    value?: number | string;
    unit?: string;
  };
  color?: string;
  material?: string;
  tags?: string[];
  imageUrl?: string;
  supplier?: string;
  supplierId?: string;
  isActive: boolean;
  organizationId: string;
  createdAt: string;
  updatedAt: string;
}

// Initial state
const initialState: ProductState = {
  products: [],
  currentProduct: null,
  transactions: [],
  loading: false,
  transactionsLoading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  },
  inventoryStats: null, // Initialize with null
};

// Data transformation function
export const prepareProductData = (formData: any) => {
  const productData = { ...formData };

  if (productData.dimensions) {
    for (const [key, value] of Object.entries(productData.dimensions)) {
      if (key !== "unit" && value === "") {
        delete productData.dimensions[key];
      } else if (key !== "unit" && typeof value === "string") {
        const numValue = parseFloat(value);
        if (!isNaN(numValue)) {
          productData.dimensions[key] = numValue;
        }
      }
    }

    const hasDimensions = ["width", "height", "depth", "length"].some(
      (key) => productData.dimensions[key] !== undefined
    );

    if (!hasDimensions) {
      delete productData.dimensions;
    }
  }

  if (productData.weight) {
    if (productData.weight.value === "") {
      delete productData.weight.value;
    } else if (typeof productData.weight.value === "string") {
      const numValue = parseFloat(productData.weight.value);
      if (!isNaN(numValue)) {
        productData.weight.value = numValue;
      }
    }

    if (productData.weight.value === undefined) {
      delete productData.weight;
    }
  }

  return productData;
};

// Async thunks
export const fetchProducts = createAsyncThunk(
  "product/fetchProducts",
  async (
    params: {
      page?: number;
      limit?: number;
      search?: string;
      [key: string]: any;
    } = {},
    { rejectWithValue }
  ) => {
    try {
      const response = (await apiService.get("/inventory", { params })) as {
        data: {
          products: Product[];
          total: number;
          page: number;
          limit: number;
          totalPages: number;
        };
      };

      const data = response.data;

      return {
        products: data.products || [],
        pagination: {
          total: data.total || 0,
          page: data.page || 1,
          limit: data.limit || 10,
          totalPages: data.totalPages || 1,
        },
      };
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch products"
      );
    }
  }
);

export const fetchProductById = createAsyncThunk(
  "product/fetchProductById",
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await apiService.get(`/inventory/${id}`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch product details"
      );
    }
  }
);

export const createProduct = createAsyncThunk(
  "product/create",
  async (productData: any, { rejectWithValue }) => {
    try {
      if (productData.category && !productData.categoryId) {
        try {
          const categoryResponse = await apiService.post("/categories", {
            name: productData.category,
          });

          productData.categoryId = categoryResponse.data.category.id;
        } catch (error) {
          console.error("Error creating new category:", error);
        }
      }

      const processedData = prepareProductData(productData);
      const response = await apiService.post("/inventory", processedData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to create product"
      );
    }
  }
);

export const updateProduct = createAsyncThunk(
  "product/update",
  async (
    { id, productData }: { id: string; productData: any },
    { rejectWithValue }
  ) => {
    try {
      if (productData.category && !productData.categoryId) {
        try {
          const categoryResponse = await apiService.post("/categories", {
            name: productData.category,
          });

          productData.categoryId = categoryResponse.data.category.id;
        } catch (error) {
          console.error("Error creating new category:", error);
        }
      }

      const processedData = prepareProductData(productData);

      console.log("Updating product with data from slcier:", processedData ,productData);
      const response = await apiService.put(`/inventory/${id}`, processedData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update product"
      );
    }
  }
);

export const deleteProduct = createAsyncThunk(
  "product/deleteProduct",
  async (id: string, { rejectWithValue }) => {
    try {
      await apiService.delete(`/inventory/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete product"
      );
    }
  }
);

export const updateProductStock = createAsyncThunk(
  "product/updateProductStock",
  async (
    {
      id,
      quantity,
      operation,
      notes,
    }: {
      id: string;
      quantity: number;
      operation: "add" | "subtract" | "set";
      notes?: string;
    },
    { rejectWithValue }
  ) => {
    try {
      const response = await apiService.patch(`/inventory/${id}/stock`, {
        quantity,
        operation,
        notes,
      });

      const operationDisplay =
        operation === "add"
          ? "added to"
          : operation === "subtract"
          ? "removed from"
          : "updated for";

      return response.data?.product || response.data || response || { id };
    } catch (error: any) {
      let errorMessage = "Failed to update product stock";
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      toast.error(errorMessage);
      return rejectWithValue(errorMessage);
    }
  }
);

export const fetchProductTransactions = createAsyncThunk(
  "product/fetchProductTransactions",
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await apiService.get(`/inventory/${id}/transactions`);
      return response.data.transactions;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch transaction history"
      );
    }
  }
);

export const fetchInventoryStats = createAsyncThunk(
  "product/fetchInventoryStats",
  async (_, { rejectWithValue }) => {
    try {
      console.log("Fetching inventory stats from API");
      // Fix the API endpoint - remove /api prefix to match other endpoints pattern
      const response = await apiService.get("/inventory/stats");
      console.log("API response for inventory stats:", response.data);
      return response.data;
    } catch (error: any) {
      console.error("Error in fetchInventoryStats:", error);
      return rejectWithValue(
        error.response?.data?.message || "Error fetching inventory stats"
      );
    }
  }
);

const productSlice = createSlice({
  name: "product",
  initialState,
  reducers: {
    resetCurrentProduct: (state) => {
      state.currentProduct = null;
    },
    setPage: (state, action: PayloadAction<number>) => {
      state.pagination.page = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(fetchProducts.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchProducts.fulfilled, (state, action) => {
      state.loading = false;
      state.products = action.payload.products;

      const pagination = action.payload.pagination || {};
      state.pagination = {
        page: pagination.page || 1,
        limit: pagination.limit || state.pagination.limit,
        total: pagination.total || state.products.length,
        totalPages:
          pagination.totalPages ||
          Math.ceil(
            (pagination.total || state.products.length) /
              (pagination.limit || state.pagination.limit)
          ),
      };
    });
    builder.addCase(fetchProducts.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    builder.addCase(fetchProductById.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchProductById.fulfilled, (state, action) => {
      state.loading = false;
      state.currentProduct = action.payload;
    });
    builder.addCase(fetchProductById.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    builder.addCase(createProduct.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(createProduct.fulfilled, (state, action) => {
      state.loading = false;
      state.products.unshift(action.payload);
      state.pagination.total += 1;
      state.pagination.totalPages = Math.ceil(
        state.pagination.total / state.pagination.limit
      );
    });
    builder.addCase(createProduct.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    builder.addCase(updateProduct.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(updateProduct.fulfilled, (state, action) => {
      state.loading = false;
    });
    builder.addCase(updateProduct.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    builder.addCase(deleteProduct.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(deleteProduct.fulfilled, (state, action) => {
      state.loading = false;
      state.products = state.products.filter((p) => p.id !== action.payload);
      state.pagination.total -= 1;
      state.pagination.totalPages = Math.ceil(
        state.pagination.total / state.pagination.limit
      );

      if (state.currentProduct && state.currentProduct.id === action.payload) {
        state.currentProduct = null;
      }
    });
    builder.addCase(deleteProduct.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    builder.addCase(updateProductStock.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(updateProductStock.fulfilled, (state, action) => {
      state.loading = false;

      const index = state.products.findIndex((p) => p.id === action.payload.id);
      if (index !== -1) {
        state.products[index] = action.payload;
      }

      if (
        state.currentProduct &&
        state.currentProduct.id === action.payload.id
      ) {
        state.currentProduct = action.payload;
      }
    });
    builder.addCase(updateProductStock.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    builder.addCase(fetchProductTransactions.pending, (state) => {
      state.transactionsLoading = true;
    });
    builder.addCase(fetchProductTransactions.fulfilled, (state, action) => {
      state.transactionsLoading = false;
      state.transactions = action.payload;
    });
    builder.addCase(fetchProductTransactions.rejected, (state) => {
      state.transactionsLoading = false;
    });

    builder
      .addCase(fetchInventoryStats.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchInventoryStats.fulfilled, (state, action) => {
        state.loading = false;
        state.inventoryStats = action.payload;
        console.log("Inventory stats stored in Redux:", action.payload);
      })
      .addCase(fetchInventoryStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        console.error("Failed to fetch inventory stats:", action.payload);
      });
  },
});

export const { resetCurrentProduct, setPage } = productSlice.actions;
export default productSlice.reducer;
