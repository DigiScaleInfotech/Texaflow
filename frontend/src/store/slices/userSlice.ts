import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { User, RegisterRequest, AuthResponse } from "../../types/user";
import { authAPI } from "../../utils/api";
import { OrganizationStatus } from "../../types/orgazation";

// Define the state interface with loading and error states
interface UserState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean; // Changed from 'loading' to 'isLoading' for consistency
  error: string | null;
  organizationStatus: OrganizationStatus | null;
  authChecked: boolean; // New flag to track if auth check has been performed
  subscriptionInfo: {
    hasActiveSubscription: boolean;
    expiresAt: string | null;
    lastChecked: string;
    subscription: any | null; // Add direct subscription data
  } | null;
}

const initialState: UserState = {
  user: null,
  isAuthenticated: false,
  isLoading: false, // Changed from 'loading' to 'isLoading'
  error: null,
  organizationStatus: null,
  authChecked: false,
  subscriptionInfo: null,
};

// Update LoginRequest interface
export interface LoginRequest {
  emailOrUsername: string; // Changed from email
  password: string;
  userType: "admin" | "vendor" | undefined; // User type for authentication
  rememberMe?: boolean; // Optional remember me flag
}

// Interface for user profile update data
interface UpdateUserProfileData {
  firstName?: string;
  lastName?: string;
  username?: string;
  email?: string;
  phone?: string;
  currentPassword?: string;
  newPassword?: string;
  preferences?: {
    twoFactorEnabled?: boolean;
    emailNotifications?: boolean;
  };
}

// Async thunk for login
export const loginUser = createAsyncThunk(
  "user/login",
  async (credentials: LoginRequest, { rejectWithValue }) => {
    try {
      const response = await authAPI.login(
        credentials.emailOrUsername,
        credentials.password,
        credentials.userType,
        credentials.rememberMe
      );

      console.log("Login successful, user:", response.user);
      return response;
    } catch (error: any) {
      localStorage.removeItem("isAuthenticated");
      return rejectWithValue(error.response?.data?.message || "Login failed");
    }
  }
);

// Async thunk for checking authentication status
export const checkAuth = createAsyncThunk(
  "user/checkAuth",
  async (_, { rejectWithValue }) => {
    try {
      // Directly verify with server - no need to check localStorage
      // since authentication is handled with cookies
      const response = await authAPI.checkAuth();
      console.log("Auth check response:", response);
      return response;
    } catch (error) {
      // No need to remove anything from localStorage
      return rejectWithValue("Not authenticated");
    }
  }
);

// Async thunk for registration
export const registerUser = createAsyncThunk(
  "user/register",
  async (userData: RegisterRequest, { rejectWithValue }) => {
    try {
      const response = await authAPI.register(userData);
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Registration failed"
      );
    }
  }
);

// Modify the updateUserProfile thunk to handle file uploads with FormData
export const updateUserProfile = createAsyncThunk(
  "user/updateProfile",
  async (userData: any, { rejectWithValue }) => {
    try {
      let response;

      // Check if there's a profile image file to upload
      if (userData.profileImage instanceof File) {
        // Create FormData for file upload
        const formData = new FormData();

        // Add user data fields to FormData
        Object.keys(userData).forEach((key) => {
          if (key === "profileImage") {
            formData.append("image", userData.profileImage); // Use 'image' as field name for backend
          } else if (
            key !== "security" &&
            key !== "preferences" &&
            key !== "organization"
          ) {
            formData.append(key, userData[key]);
          }
        });

        // Add nested objects if they exist
        if (userData.security) {
          Object.keys(userData.security).forEach((key) => {
            formData.append(`security[${key}]`, userData.security[key]);
          });
        }

        if (userData.preferences) {
          Object.keys(userData.preferences).forEach((key) => {
            formData.append(`preferences[${key}]`, userData.preferences[key]);
          });
        }

        if (userData.organization) {
          Object.keys(userData.organization).forEach((key) => {
            formData.append(`organization[${key}]`, userData.organization[key]);
          });
        }

        response = await authAPI.updateProfile(formData);
      } else {
        // Standard JSON update without file
        response = await authAPI.updateProfile(userData);
      }

      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update profile"
      );
    }
  }
);

// Async thunk for logout
export const logoutUser = createAsyncThunk(
  "user/logout",
  async (_, { rejectWithValue }) => {
    try {
      await authAPI.logout();
      localStorage.removeItem("isAuthenticated");
      return null;
    } catch (error: any) {
      return rejectWithValue("Logout failed");
    }
  }
);

// Add action to update subscription info
export const updateSubscriptionInfo = createAsyncThunk(
  "user/updateSubscriptionInfo",
  async (subscription: any | null, { getState }) => {
    const subscriptionInfo = {
      hasActiveSubscription: !!subscription && subscription.status === "active",
      expiresAt: subscription ? subscription.endDate : null,
      lastChecked: new Date().toISOString(),
      subscription: subscription,
    };

    // Save to localStorage for faster access on future page loads
    try {
      localStorage.setItem(
        "subscriptionInfo",
        JSON.stringify({
          hasActiveSubscription: subscriptionInfo.hasActiveSubscription,
          expiresAt: subscriptionInfo.expiresAt,
          lastChecked: subscriptionInfo.lastChecked,
        })
      );
    } catch (error) {
      console.error("Error saving subscription data to localStorage:", error);
    }

    return subscriptionInfo;
  }
);

// Async thunk for refreshing user data
export const refreshUserData = createAsyncThunk(
  "user/refreshData",
  async (_, { rejectWithValue }) => {
    try {
      // Use the same endpoint as checkAuth to get fresh user data
      const response = await authAPI.checkAuth();
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to refresh user data"
      );
    }
  }
);

// Add a dedicated thunk for password changes
export const changeUserPassword = createAsyncThunk(
  "user/changePassword",
  async (
    passwordData: { currentPassword: string; newPassword: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await authAPI.changePassword(passwordData);
      return response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to change password"
      );
    }
  }
);

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    // Keep simple actions for direct state changes
    clearError(state) {
      state.error = null;
    },
    setIsAuthenticated(state, action: PayloadAction<boolean>) {
      state.isAuthenticated = action.payload;
      if (action.payload) {
        localStorage.setItem("isAuthenticated", "true");
      } else {
        localStorage.removeItem("isAuthenticated");
      }
    },
  },
  extraReducers: (builder) => {
    // Login cases
    builder.addCase(loginUser.pending, (state) => {
      state.isLoading = true; // Changed from 'loading' to 'isLoading'
      state.error = null;
    });
    builder.addCase(loginUser.fulfilled, (state, action) => {
      state.isLoading = false; // Changed from 'loading' to 'isLoading'
      state.user = action.payload.user;
      state.isAuthenticated = true;
      state.organizationStatus = action.payload.organizationStatus;
      state.authChecked = true;

      // Store subscription info directly from login response
      if (action.payload.subscription) {
        const subscriptionInfo = {
          hasActiveSubscription:
            action.payload.subscription.status === "active",
          expiresAt: action.payload.subscription.endDate || null,
          lastChecked: new Date().toISOString(),
          subscription: action.payload.subscription,
        };

        state.subscriptionInfo = subscriptionInfo;

        // Save to localStorage for faster access on future page loads
        try {
          localStorage.setItem(
            "subscriptionInfo",
            JSON.stringify({
              hasActiveSubscription: subscriptionInfo.hasActiveSubscription,
              expiresAt: subscriptionInfo.expiresAt,
              lastChecked: subscriptionInfo.lastChecked,
            })
          );
        } catch (error) {
          console.error(
            "Error saving subscription data to localStorage:",
            error
          );
        }
      } else {
        state.subscriptionInfo = {
          hasActiveSubscription: false,
          expiresAt: null,
          lastChecked: new Date().toISOString(),
          subscription: null,
        };

        // Clear localStorage
        try {
          localStorage.removeItem("subscriptionInfo");
        } catch (error) {
          console.error(
            "Error removing subscription data from localStorage:",
            error
          );
        }
      }
    });
    builder.addCase(loginUser.rejected, (state, action) => {
      state.isLoading = false; // Changed from 'loading' to 'isLoading'
      state.error = action.payload as string;
      state.isAuthenticated = false;
      state.authChecked = true;
    });

    // Check auth cases
    builder.addCase(checkAuth.pending, (state) => {
      state.isLoading = true; // Changed from 'loading' to 'isLoading'
    });
    builder.addCase(checkAuth.fulfilled, (state, action) => {
      state.isLoading = false; // Changed from 'loading' to 'isLoading'
      state.user = action.payload.user;
      state.isAuthenticated = true;
      state.organizationStatus = action.payload.organizationStatus;
      state.authChecked = true;
    });
    builder.addCase(checkAuth.rejected, (state) => {
      state.isLoading = false; // Changed from 'loading' to 'isLoading'
      state.user = null;
      state.isAuthenticated = false;
      state.authChecked = true;
    });

    // Register cases
    builder.addCase(registerUser.pending, (state) => {
      state.isLoading = true; // Changed from 'loading' to 'isLoading'
      state.error = null;
    });
    builder.addCase(registerUser.fulfilled, (state) => {
      state.isLoading = false; // Changed from 'loading' to 'isLoading'
      // Typically after registration, user needs to login
      // We don't set isAuthenticated to true here
    });
    builder.addCase(registerUser.rejected, (state, action) => {
      state.isLoading = false; // Changed from 'loading' to 'isLoading'
      state.error = action.payload as string;
    });

    // Update profile cases
    builder.addCase(updateUserProfile.pending, (state) => {
      // state.isLoading = true; // Changed from 'loading' to 'isLoading'
      state.error = null;
    });
    builder.addCase(updateUserProfile.fulfilled, (state, action) => {
      state.isLoading = false; // Changed from 'loading' to 'isLoading'
      state.user = action.payload.user;
    });
    builder.addCase(updateUserProfile.rejected, (state, action) => {
      state.isLoading = false; // Changed from 'loading' to 'isLoading'
      state.error = action.payload as string;
    });

    // Logout cases
    builder.addCase(logoutUser.pending, (state) => {
      state.isLoading = true; // Changed from 'loading' to 'isLoading'
    });
    builder.addCase(logoutUser.fulfilled, (state) => {
      state.isLoading = false; // Changed from 'loading' to 'isLoading'
      state.user = null;
      state.isAuthenticated = false;
      state.organizationStatus = null;
      state.authChecked = true;
      state.subscriptionInfo = null;

      // Clear subscription info from localStorage on logout
      try {
        localStorage.removeItem("subscriptionInfo");
      } catch (error) {
        console.error(
          "Error removing subscription data from localStorage:",
          error
        );
      }
    });
    builder.addCase(logoutUser.rejected, (state, action) => {
      state.isLoading = false; // Changed from 'loading' to 'isLoading'
      state.error = action.payload as string;
      // Still reset auth state even if the server call fails
      state.user = null;
      state.isAuthenticated = false;
      state.authChecked = true;
    });

    // Update subscription info cases
    builder.addCase(updateSubscriptionInfo.fulfilled, (state: any, action) => {
      state.subscriptionInfo = action.payload;
    });

    // Refresh user data cases
    builder.addCase(refreshUserData.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(refreshUserData.fulfilled, (state, action) => {
      state.isLoading = false;
      state.user = action.payload.user;
      state.organizationStatus = action.payload.organizationStatus;
      state.isAuthenticated = true;

      // Update subscription info if available in the response
      if (action.payload.subscription) {
        state.subscriptionInfo = {
          hasActiveSubscription:
            action.payload.subscription.status === "active",
          expiresAt: action.payload.subscription.endDate || null,
          lastChecked: new Date().toISOString(),
          subscription: action.payload.subscription,
        };
      }
    });
    builder.addCase(refreshUserData.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.payload as string;
    });

    // Add cases for password change
    builder.addCase(changeUserPassword.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(changeUserPassword.fulfilled, (state) => {
      state.isLoading = false;
      // We don't need to update the user state since only the password changed
    });
    builder.addCase(changeUserPassword.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.payload as string;
    });
  },
});

export const { clearError, setIsAuthenticated } = userSlice.actions;
export default userSlice.reducer;
