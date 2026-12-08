import axios from "axios";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:9000/api";

// Create axios instance with defaults
const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Important for sending cookies
});

// Add request interceptor for debugging
api.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error("API Request Error:", error);
    return Promise.reject(error);
  }
);

// Add response interceptor for debugging and data processing
api.interceptors.response.use(
  (response) => {
    console.log(`API Response: ${response.status} for ${response.config.url}`);
    // Return the entire response object so we can access response.data directly in our thunks
    return response;
  },
  (error) => {
    console.error("API Response Error:", error.response || error);
    return Promise.reject(error);
  }
);

// Helper for POST/PUT with FormData support
function postOrPut(url: string, data: any, method: "post" | "put" = "post") {
  // If FormData, don't set Content-Type (let browser/axios handle it)
  const isFormData =
    typeof FormData !== "undefined" && data instanceof FormData;
  return api.request({
    url,
    method,
    data,
    headers: isFormData ? {} : { "Content-Type": "application/json" },
  });
}

// Helper to serialize query parameters correctly, handling arrays and numeric values properly
const serializeParams = (params: any): string => {
  if (!params) return "";

  const parts: string[] = [];

  Object.keys(params).forEach((key) => {
    const value = params[key];
    if (value === undefined || value === null) return;

    // Handle array values (like multiple status values)
    if (Array.isArray(value)) {
      if (key === "status") {
        // For status parameter, join values with commas
        parts.push(
          `${encodeURIComponent(key)}=${encodeURIComponent(value.join(","))}`
        );
      } else {
        // For other arrays, create separate parameters
        value.forEach((item) => {
          if (item !== undefined && item !== null) {
            parts.push(
              `${encodeURIComponent(key)}=${encodeURIComponent(item)}`
            );
          }
        });
      }
    } else {
      // Convert numeric values to strings for the URL
      const paramValue = typeof value === "number" ? value.toString() : value;
      parts.push(
        `${encodeURIComponent(key)}=${encodeURIComponent(paramValue)}`
      );
    }
  });

  return parts.length ? `?${parts.join("&")}` : "";
};

// Update get method to use the serializer
const get = async (endpoint: string, params: any = {}) => {
  try {
    // Support both apiService.get(url, { params }) and apiService.get(url, params)
    const rawParams = params?.params ? params.params : params;
    const queryString =
      rawParams && typeof rawParams === "object" && Object.keys(rawParams).length > 0
        ? serializeParams(rawParams)
        : "";
    // Use the api instance which already includes credentials and interceptors
    const response = await api.get(`${endpoint}${queryString}`);
    return response;
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
};

// Authentication API methods
export const authAPI = {
  async login(
    emailOrUsername: string,
    password: string,
    userType?: "admin" | "vendor",
    rememberMe?: boolean
  ) {
    try {
      const response = await api.post("/auth/login", {
        emailOrUsername,
        password,
        userType,
        rememberMe,
      });

      // No need to store token or user info in localStorage, backend uses cookies

      return response.data;
    } catch (error: any) {
      console.error("Login error:", error.response?.data || error.message);
      throw error.response?.data || { message: "Login failed" };
    }
  },

  async register(userData: any) {
    try {
      const response = await api.post("/auth/register/vendor", userData);
      return response.data;
    } catch (error: any) {
      throw error.response?.data || { message: "Registration failed" };
    }
  },

  async registerWithFiles(formData: FormData) {
    try {
      // Log FormData entries for debugging
      console.log("Submitting form data with the following entries:");
      Array.from(formData.entries()).forEach(([key, value]) => {
        if (value instanceof File) {
          console.log(`${key}: File - ${value.name} (${value.size} bytes)`);
        } else {
          console.log(`${key}: ${value}`);
        }
      });

      // Use a direct fetch API approach which handles multipart/form-data better than axios in some cases
      const response = await fetch(`${API_BASE_URL}/auth/register/vendor`, {
        method: "POST",
        body: formData,
        credentials: "include", // Important for cookies
      });

      if (!response.ok) {
        // Handle non-2xx responses
        const errorData = await response.json().catch(() => null);
        throw new Error(
          errorData?.message ||
            `Server error: ${response.status} ${response.statusText}`
        );
      }

      return await response.json();
    } catch (error: any) {
      console.error("Registration error details:", error);

      // Rethrow with meaningful message
      throw new Error(
        error.message ||
          "Server error during registration. Please try again later."
      );
    }
  },

  async checkAuth() {
    try {
      const response = await api.get("/auth/me");
      return response.data;
    } catch (error: any) {
      throw error.response?.data || { message: "Authentication check failed" };
    }
  },

  async logout() {
    try {
      const response = await api.post("/auth/logout");
      return response.data;
    } catch (error: any) {
      throw error.response?.data || { message: "Logout failed" };
    }
  },

  async updateProfile(userData: any) {
    try {
      // Check if userData is FormData
      const isFormData = userData instanceof FormData;
      const config = {
        headers: isFormData
          ? { "Content-Type": "multipart/form-data" }
          : { "Content-Type": "application/json" },
      };

      const response = await api.put("/users/profile", userData, config);
      return response.data;
    } catch (error: any) {
      throw error.response?.data || { message: "Failed to update profile" };
    }
  },

  async changePassword(passwordData: {
    currentPassword: string;
    newPassword: string;
  }) {
    try {
      const response = await api.put("/users/change-password", passwordData);
      return response.data;
    } catch (error: any) {
      throw error.response?.data || { message: "Password change failed" };
    }
  },

  async updatePreferences(preferences: any) {
    try {
      const response = await api.put("/users/preferences", { preferences });
      return response.data;
    } catch (error: any) {
      throw error.response?.data || { message: "Failed to update preferences" };
    }
  },

  async getSubscriptionPlans() {
    try {
      const response = await api.get("/subscription/plans");
      return response.data;
    } catch (error: any) {
      throw (
        error.response?.data || {
          message: "Failed to fetch subscription plans",
        }
      );
    }
  },

  async getCurrentSubscription() {
    try {
      const response = await api.get("/subscription/current");
      return response.data;
    } catch (error: any) {
      throw error.response?.data || { message: "Failed to fetch subscription" };
    }
  },

  async subscribeToPlan(planId: string) {
    try {
      const response = await api.post(`/subscription/subscribe/${planId}`);
      return response.data;
    } catch (error: any) {
      throw error.response?.data || { message: "Failed to subscribe to plan" };
    }
  },

  async cancelSubscription(subscriptionId: string) {
    try {
      const response = await api.post(`/subscription/cancel/${subscriptionId}`);
      return response.data;
    } catch (error: any) {
      throw (
        error.response?.data || { message: "Failed to cancel subscription" }
      );
    }
  },

  async createCustomer(customerData: any) {
    // Use FormData for file upload, otherwise JSON
    return postOrPut("/customers", customerData, "post").then(
      (res) => res.data
    );
  },

  async updateCustomer(customerId: string, customerData: any) {
    return postOrPut(`/customers/${customerId}`, customerData, "put").then(
      (res) => res.data
    );
  },

  async getRequiredDocuments() {
    try {
      const response = await api.get("/vendors/settings/documents");
      return response.data;
    } catch (error: any) {
      throw (
        error.response?.data || {
          message: "Failed to fetch required documents",
        }
      );
    }
  },

  async checkUsername(username: string) {
    try {
      const response = await api.get(
        `/auth/check-username?username=${username}`
      );
      return response.data;
    } catch (error: any) {
      console.error("Error checking username:", error);
      throw error;
    }
  },

  async forgotPassword(email: string) {
    try {
      const response = await api.post("/auth/forgot-password", { email });
      return response.data;
    } catch (error: any) {
      throw error.response?.data || { message: "Failed to send reset email" };
    }
  },

  async resetPassword(token: string, email: string, password: string) {
    try {
      const response = await api.post("/auth/reset-password", {
        token,
        email,
        password,
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data || { message: "Failed to reset password" };
    }
  },

  /**
   * Verify email with verification code
   */
  verifyEmailCode: async (email: string, code: string) => {
    try {
      const response = await api.post("/auth/verify-email-code", {
        email,
        code,
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data || { message: "Failed to verify email" };
    }
  },

  /**
   * Resend verification email
   */
  resendVerificationEmail: async (email: string) => {
    try {
      const response = await api.post("/auth/resend-verification-email", {
        email,
      });
      return response.data;
    } catch (error: any) {
      throw (
        error.response?.data || {
          message: "Failed to resend verification email",
        }
      );
    }
  },

  /**
   * Check if email already exists
   */
  checkEmailExists: async (email: string) => {
    try {
      const response = await api.post("/auth/check-email", { email });
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  /**
   * Send registration verification email
   */
  sendRegistrationVerificationEmail: async (email: string, name?: string) => {
    try {
      const response = await api.post("/auth/send-verification", {
        email,
        name, // Include name for personalized email
      });
      return response.data;
    } catch (error) {
      console.error("API Response Error: ", error);
      handleApiError(error);
      throw error;
    }
  },

  

  checkEmailCodeForRegistration: async (
    email: string,
    code: string,
  ) => {
    try {
      const response = await api.post("/auth/verify-email-code-at-registration", {
        email,
        code,
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data || { message: "Failed to verify email code" };
    }
  }

};




// Add payment API methods
export const paymentAPI = {
  async createRazorpayOrder(planId: string, upgradeCredit: number = 0) {
    try {
      // Use the correct backend API route
      const response = await api.post("/subscription/razorpay-order", {
        planId,
        upgradeCredit,
      });
      return response.data;
    } catch (error: any) {
      throw (
        error.response?.data || { message: "Failed to create Razorpay order" }
      );
    }
  },
};

// Admin API
export const adminAPI = {
  // Vendor application methods
  getVendorApplications: async (
    params: {
      page?: number;
      limit?: number;
      status?: string;
      search?: string;
    } = {}
  ) => {
    try {
      const queryParams = new URLSearchParams();
      if (params.page) queryParams.append("page", params.page.toString());
      if (params.limit) queryParams.append("limit", params.limit.toString());
      if (params.status) queryParams.append("status", params.status);
      if (params.search) queryParams.append("search", params.search);

      const queryString = queryParams.toString();
      const url = `/vendor-applications${queryString ? `?${queryString}` : ""}`;

      const response = await api.get(url);
      return response.data;
    } catch (error: any) {
      console.error("Error fetching vendor applications:", error);
      throw new Error(
        error.response?.data?.message || "Failed to fetch vendor applications"
      );
    }
  },

  getVendorApplicationById: async (id: string) => {
    try {
      const response = await api.get(`/vendor-applications/${id}`);
      return response.data;
    } catch (error: any) {
      console.error("Error fetching vendor application:", error);
      throw new Error(
        error.response?.data?.message || "Failed to fetch vendor application"
      );
    }
  },

  updateVendorApplicationStatus: async (
    id: string,
    status: string,
    notes?: string
  ) => {
    try {
      const response = await api.put(`/vendor-applications/${id}/status`, {
        status,
        notes,
      });
      return response.data;
    } catch (error: any) {
      console.error("Error updating vendor application status:", error);
      throw new Error(
        error.response?.data?.message ||
          "Failed to update vendor application status"
      );
    }
  },
};

// Vendor API
export const vendorAPI = {
  // Get vendor by ID
  getVendorById: async (id: string) => {
    try {
      const response = await api.get(`/vendors/${id}`);
      return response.data;
    } catch (error: any) {
      console.error("Error fetching vendor details:", error);
      throw new Error(
        error.response?.data?.message || "Failed to fetch vendor details"
      );
    }
  },

  // Get vendor products
  getVendorProducts: async (vendorId: string, params = {}) => {
    try {
      const response = await api.get(`/vendors/${vendorId}/products`, {
        params,
      });
      return response.data;
    } catch (error: any) {
      console.error("Error fetching vendor products:", error);
      throw new Error(
        error.response?.data?.message || "Failed to fetch vendor products"
      );
    }
  },

  // Get vendor orders
  getVendorOrders: async (vendorId: string, params = {}) => {
    try {
      const response = await api.get(`/vendors/${vendorId}/orders`, {
        params,
      });
      return response.data;
    } catch (error: any) {
      console.error("Error fetching vendor orders:", error);
      throw new Error(error.response?.data?.message);
    }
  },

  async getSubDistricts(state: string, district: string) {
    try {
      const response = await api.get(
        `/location/subdistricts/${state}/${district}`
      );
      return response.data;
    } catch (error: any) {
      console.error(
        `Error fetching sub-districts for ${district} in ${state}:`,
        error
      );
      throw (
        error.response?.data || { message: "Failed to fetch sub-districts" }
      );
    }
  },

  async getVillages(state: string, district: string, subDistrictIndex: string) {
    try {
      const response = await api.get(
        `/location/villages/${state}/${district}/${subDistrictIndex}`
      );
      return response.data;
    } catch (error: any) {
      console.error(`Error fetching villages:`, error);
      throw error.response?.data || { message: "Failed to fetch villages" };
    }
  },
};

// Add location API methods
export const locationAPI = {
  /**
   * Get all states
   */
  async getStates() {
    try {
      const response = await api.get("/location/states");
      return response.data;
    } catch (error: any) {
      console.error("Error fetching states:", error);
      throw error.response?.data || { message: "Failed to fetch states" };
    }
  },

  /**
   * Get districts for a state
   */
  async getDistricts(state: string) {
    try {
      const response = await api.get(`/location/districts/${state}`);
      return response.data;
    } catch (error: any) {
      console.error(`Error fetching districts for ${state}:`, error);
      throw error.response?.data || { message: "Failed to fetch districts" };
    }
  },

  /**
   * Get sub-districts for a district
   */
  async getSubDistricts(state: string, district: string) {
    try {
      const response = await api.get(
        `/location/subdistricts/${state}/${district}`
      );
      return response.data;
    } catch (error: any) {
      console.error(
        `Error fetching sub-districts for ${district} in ${state}:`,
        error
      );
      throw (
        error.response?.data || { message: "Failed to fetch sub-districts" }
      );
    }
  },

  /**
   * Get villages for a sub-district
   */
  async getVillages(state: string, district: string, subDistrict: string) {
    try {
      const response = await api.get(
        `/location/villages/${state}/${district}/${subDistrict}`
      );
      return response.data;
    } catch (error: any) {
      console.error(`Error fetching villages:`, error);
      throw error.response?.data || { message: "Failed to fetch villages" };
    }
  },
};

// Add utility method for getting file URLs
export const apiService = {
  async get(url: string, config: any = {}) {
    return api
      .get(url, config)
      .then((response) => response.data);
  },

  async post(url: string, data: any = {}, config: any = {}) {
    return api
      .post(url, data, config)
      .then((response) => response.data);
  },

  async put(url: string, data: any = {}, config: any = {}) {
    return api
      .put(url, data, config)
      .then((response) => response.data);
  },

  async patch(url: string, data: any = {}, config: any = {}) {
    return api
      .patch(url, data, config)
      .then((response) => response.data);
  },

  async delete(url: string, config: any = {}) {
    return api
      .delete(url, config)
      .then((response) => response.data);
  },

  getFileUrl(path: string): string {
    return `${API_BASE_URL}${path}`;
  },
};

// Export the axios instance for other API calls
export default api;

function handleApiError(error: unknown) {
  if (axios.isAxiosError(error)) {
    // Handle Axios errors
    if (error.response) {
      // Server responded with error status
      return (
        error.response.data || {
          message: `Server error: ${error.response.status} ${error.response.statusText}`,
        }
      );
    } else if (error.request) {
      // Request was made but no response received
      return { message: "Network error: No response from server" };
    } else {
      // Something else happened
      return { message: error.message || "Request configuration error" };
    }
  } else if (error instanceof Error) {
    // Handle regular JavaScript errors
    return { message: error.message };
  } else {
    // Handle unknown error types
    return { message: "An unknown error occurred" };
  }
}

// Add Order API methods
export const orderAPI = {
  getOrders: async (params = {}) => {
    try {
      const response = await api.get("/orders", { params });
      return response.data;
    } catch (error: any) {
      console.error("Error fetching orders:", error);
      throw error.response?.data || { message: "Failed to fetch orders" };
    }
  },

  getOrderById: async (id: string) => {
    try {
      const response = await api.get(`/orders/${id}`);
      return response.data;
    } catch (error: any) {
      console.error("Error fetching order details:", error);
      throw (
        error.response?.data || { message: "Failed to fetch order details" }
      );
    }
  },

  createOrder: async (orderData: any) => {
    try {
      const response = await api.post("/orders", orderData);
      return response.data;
    } catch (error: any) {
      console.error("Error creating order:", error);
      throw error.response?.data || { message: "Failed to create order" };
    }
  },

  updateOrder: async (id: string, orderData: any) => {
    try {
      const response = await api.put(`/orders/${id}`, orderData);
      return response.data;
    } catch (error: any) {
      console.error("Error updating order:", error);
      throw error.response?.data || { message: "Failed to update order" };
    }
  },

  deleteOrder: async (id: string) => {
    try {
      const response = await api.delete(`/orders/${id}`);
      return response.data;
    } catch (error: any) {
      console.error("Error deleting order:", error);
      throw error.response?.data || { message: "Failed to delete order" };
    }
  },

  updateOrderStatus: async (id: string, status: string) => {
    try {
      const response = await api.patch(`/orders/${id}/status`, { status });
      return response.data;
    } catch (error: any) {
      console.error("Error updating order status:", error);
      throw (
        error.response?.data || { message: "Failed to update order status" }
      );
    }
  },

  // Add a method for fetching order statistics
  getOrderStats: async () => {
    try {
      const response = await api.get("/orders/analytics/dashboard");
      return response.data;
    } catch (error: any) {
      console.error("Error fetching order statistics:", error);
      throw (
        error.response?.data || { message: "Failed to fetch order statistics" }
      );
    }
  },
};

// Challan API
export const challanAPI = {
  getChallans: async (params: any = {}) => {
    try {
      const response = await api.get("/challans", { params });
      return response.data;
    } catch (error: any) {
      console.error("Error fetching challans:", error);
      throw error.response?.data || { message: "Failed to fetch challans" };
    }
  },

  getChallanById: async (id: string) => {
    try {
      const response = await api.get(`/challans/${id}`);
      return response.data;
    } catch (error: any) {
      console.error("Error fetching challan details:", error);
      throw error.response?.data || { message: "Failed to fetch challan details" };
    }
  },

  createChallan: async (challanData: any) => {
    try {
      const response = await api.post("/challans", challanData);
      return response.data;
    } catch (error: any) {
      console.error("Error creating challan:", error);
      throw error.response?.data || { message: "Failed to create challan" };
    }
  },

  updateChallan: async (id: string, challanData: any) => {
    try {
      const response = await api.put(`/challans/${id}`, challanData);
      return response.data;
    } catch (error: any) {
      console.error("Error updating challan:", error);
      throw error.response?.data || { message: "Failed to update challan" };
    }
  },

  deleteChallan: async (id: string) => {
    try {
      const response = await api.delete(`/challans/${id}`);
      return response.data;
    } catch (error: any) {
      console.error("Error deleting challan:", error);
      throw error.response?.data || { message: "Failed to delete challan" };
    }
  },

  convertToInvoice: async (payload: { challanIds: string[]; applyGst?: boolean; dueDate?: string }) => {
    try {
      const response = await api.post("/challans/convert-to-invoice", payload);
      return response.data;
    } catch (error: any) {
      console.error("Error converting challans to invoice:", error);
      throw error.response?.data || { message: "Failed to convert challans to invoice" };
    }
  },

  downloadChallanPDF: async (id: string) => {
    try {
      const response = await api.get(`/challans/${id}/pdf`, {
        responseType: "blob",
      });
      return response.data;
    } catch (error: any) {
      console.error("Error downloading challan PDF:", error);
      throw error.response?.data || { message: "Failed to download challan PDF" };
    }
  },
};

// Customer API helper
export const customerAPI = {
  getCustomers: async (params: any = {}) => {
    try {
      const response = await api.get("/customers", { params });
      return response.data;
    } catch (error: any) {
      console.error("Error fetching customers:", error);
      throw error.response?.data || { message: "Failed to fetch customers" };
    }
  },
  getCustomerById: async (id: string) => {
    try {
      const response = await api.get(`/customers/${id}`);
      return response.data;
    } catch (error: any) {
      console.error("Error fetching customer:", error);
      throw error.response?.data || { message: "Failed to fetch customer" };
    }
  },
};

// Product API helper
export const productAPI = {
  getProducts: async (params: any = {}) => {
    try {
      const response = await api.get("/inventory", { params });
      return response.data;
    } catch (error: any) {
      console.error("Error fetching products:", error);
      throw error.response?.data || { message: "Failed to fetch products" };
    }
  },
};

// Ledger API
export const ledgerAPI = {
  getCustomerLedger: async (customerId: string, params: any = {}) => {
    try {
      const response = await api.get(`/ledger/customer/${customerId}`, { params });
      return response.data;
    } catch (error: any) {
      console.error("Error fetching customer ledger:", error);
      throw error.response?.data || { message: "Failed to fetch customer ledger" };
    }
  },

  getSuppliers: async () => {
    try {
      const response = await api.get("/ledger/suppliers");
      return response.data;
    } catch (error: any) {
      console.error("Error fetching suppliers:", error);
      throw error.response?.data || { message: "Failed to fetch suppliers" };
    }
  },

  getSupplierLedger: async (supplierId: string, params: any = {}) => {
    try {
      const response = await api.get(`/ledger/supplier/${supplierId}`, { params });
      return response.data;
    } catch (error: any) {
      console.error("Error fetching supplier ledger:", error);
      throw error.response?.data || { message: "Failed to fetch supplier ledger" };
    }
  },

  recordPayment: async (paymentData: any) => {
    try {
      const response = await api.post("/ledger/payment", paymentData);
      return response.data;
    } catch (error: any) {
      console.error("Error recording payment:", error);
      throw error.response?.data || { message: "Failed to record payment" };
    }
  },
};

// Expense API
export const expenseAPI = {
  getExpenses: async (params: any = {}) => {
    try {
      const response = await api.get("/expenses", { params });
      return response.data;
    } catch (error: any) {
      console.error("Error fetching expenses:", error);
      throw error.response?.data || { message: "Failed to fetch expenses" };
    }
  },

  getSummary: async () => {
    try {
      const response = await api.get("/expenses/summary");
      return response.data;
    } catch (error: any) {
      console.error("Error fetching expense summary:", error);
      throw error.response?.data || { message: "Failed to fetch expense summary" };
    }
  },

  getExpenseById: async (id: string) => {
    try {
      const response = await api.get(`/expenses/${id}`);
      return response.data;
    } catch (error: any) {
      console.error("Error fetching expense:", error);
      throw error.response?.data || { message: "Failed to fetch expense" };
    }
  },

  createExpense: async (expenseData: any) => {
    try {
      const response = await api.post("/expenses", expenseData);
      return response.data;
    } catch (error: any) {
      console.error("Error creating expense:", error);
      throw error.response?.data || { message: "Failed to record expense" };
    }
  },

  updateExpense: async (id: string, expenseData: any) => {
    try {
      const response = await api.put(`/expenses/${id}`, expenseData);
      return response.data;
    } catch (error: any) {
      console.error("Error updating expense:", error);
      throw error.response?.data || { message: "Failed to update expense" };
    }
  },

  deleteExpense: async (id: string) => {
    try {
      const response = await api.delete(`/expenses/${id}`);
      return response.data;
    } catch (error: any) {
      console.error("Error deleting expense:", error);
      throw error.response?.data || { message: "Failed to delete expense" };
    }
  },
};
