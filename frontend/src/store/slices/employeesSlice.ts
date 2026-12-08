import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import  apiService  from "@/utils/api";
import { toast } from "@/utils/toast";

// Types
export interface SalaryPayment {
  id: string;
  date: string;
  amount: number;
  bonus: number;
  deduction: number;
  message: string;
}

export interface Employee {
  id: string;
  name: string;
  mobile: string;
  role: string;
  salary: number;
  paidSalary: number;
  totalSalary: number;
  gender: string;
  employeeId?: string;
  email?: string;
  department?: string;
  joiningDate?: string;
  address?: string;
  performanceRating?: number;
  emergencyContact?: string;
  birthDate?: string;
  education?: string;
  skills?: string[];
  paymentHistory?: SalaryPayment[];
  salaryPayments?: SalaryPayment[]; // Add this field for direct server response
  lastPaymentDate?: string;
  image ?: string;
}

// State interface
interface EmployeesState {
  employees: Employee[];
  selectedEmployee: Employee | null;
  loading: boolean;
  error: string | null;
  totalCount: number;
}

// Initial state
const initialState: EmployeesState = {
  employees: [],
  selectedEmployee: null,
  loading: false,
  error: null,
  totalCount: 0,
};

// Async thunks with real API implementation
export const fetchEmployees = createAsyncThunk(
  "employees/fetchAll",
  async (
    params: {
      search?: string;
      role?: string;
      gender?: string;
      page?: number;
      limit?: number;
      minSalary?: number;
      maxSalary?: number;
    } = {},
    { rejectWithValue }
  ) => {
    try {
      const response = await apiService.get("/employees", {params});
      console.log("Fetched employees:", response);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch employees"
      );
    }
  }
);

export const fetchEmployeeById = createAsyncThunk(
  "employees/fetchById",
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await apiService.get(`/employees/${id}`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch employee details"
      );
    }
  }
);

export const createEmployee = createAsyncThunk(
  "employees/create",
  async (employeeData: Partial<Employee>, { rejectWithValue }) => {
    try {
      const response = await apiService.post("/employees", employeeData) as any;
      toast.success("Employee created successfully");
      return response.employee;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to create employee");
      return rejectWithValue(
        error.response?.data?.message || "Failed to create employee"
      );
    }
  }
);

export const updateEmployee = createAsyncThunk(
  "employees/update",
  async (
    { id, data }: { id: string; data: Partial<Employee> },
    { rejectWithValue }
  ) => {
    try {
      const response = await apiService.put(`/employees/${id}`, data) as any;
      toast.success("Employee updated successfully");
      return response.employee;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to update employee");
      return rejectWithValue(
        error.response?.data?.message || "Failed to update employee"
      );
    }
  }
);

export const deleteEmployee = createAsyncThunk(
  "employees/delete",
  async (id: string, { rejectWithValue }) => {
    try {
      await apiService.delete(`/employees/${id}`);
      toast.success("Employee deleted successfully");
      return id;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to delete employee");
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete employee"
      );
    }
  }
);

// Create the slice
const employeesSlice = createSlice({
  name: "employees",
  initialState,
  reducers: {
    setSelectedEmployee: (state, action: PayloadAction<Employee | null>) => {
      state.selectedEmployee = action.payload;
    },
    clearSelectedEmployee: (state) => {
      state.selectedEmployee = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch all employees
    builder.addCase(fetchEmployees.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchEmployees.fulfilled, (state, action) => {
      state.loading = false;
      state.employees = action.payload.employees || [];
      state.totalCount = action.payload.total || 0;
    });
    builder.addCase(fetchEmployees.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Fetch employee by ID
    builder.addCase(fetchEmployeeById.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchEmployeeById.fulfilled, (state, action) => {
      state.loading = false;
      state.selectedEmployee = action.payload;

      // Also update the employee in the list if it exists
      const index = state.employees.findIndex(
        (emp) => emp.id === action.payload.id
      );
      if (index !== -1) {
        state.employees[index] = {
          ...state.employees[index],
          ...action.payload,
        };
      }
    });
    builder.addCase(fetchEmployeeById.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Create employee
    builder.addCase(createEmployee.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(createEmployee.fulfilled, (state, action) => {
      state.loading = false;
      state.employees.unshift(action.payload);
      state.totalCount += 1;
    });
    builder.addCase(createEmployee.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Update employee
    builder.addCase(updateEmployee.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(updateEmployee.fulfilled, (state, action) => {
      state.loading = false;

      // Update in the list
      const index = state.employees.findIndex(
        (emp) => emp.id === action.payload.id
      );
      if (index !== -1) {
        state.employees[index] = action.payload;
      }

      // Update selected employee if it matches
      if (state.selectedEmployee?.id === action.payload.id) {
        state.selectedEmployee = action.payload;
      }
    });
    builder.addCase(updateEmployee.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Delete employee
    builder.addCase(deleteEmployee.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(deleteEmployee.fulfilled, (state, action) => {
      state.loading = false;
      state.employees = state.employees.filter(
        (emp) => emp.id !== action.payload
      );
      state.totalCount -= 1;

      // Clear selected employee if it was deleted
      if (state.selectedEmployee?.id === action.payload) {
        state.selectedEmployee = null;
      }
    });
    builder.addCase(deleteEmployee.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });
  },
});

export const { setSelectedEmployee, clearSelectedEmployee } =
  employeesSlice.actions;
export default employeesSlice.reducer;
