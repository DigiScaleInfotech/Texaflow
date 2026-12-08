// Define employee role types
export enum EmployeeRole {
  MANAGER = "Manager",
  SUPERVISOR = "Supervisor",
  WORKER = "Worker",
  ACCOUNTANT = "Accountant",
  HR_SPECIALIST = "HR Specialist",
  QUALITY_CONTROL = "Quality Control",
  SALESPERSON = "Salesperson",
  DRIVER = "Driver",
  CLEANER = "Cleaner",
  SECURITY = "Security",
  OTHER = "Other",
}

export interface Employee {
  id?: string;
  name: string;
  email?: string;
  mobile: string;
  role: string;
  department: string;
  salary: number;
  paidSalary?: number;
  totalSalary?: number;
  joiningDate: string;
  address: string;
  gender: "male" | "female";
  notes?: string;
  education?: string;
  skills?: string[];
  employeeId?: string;
  emergencyContact?: string;
  birthDate?: string;
  paymentHistory?: any[];
  salaryPayments?: any[];
  lastPaymentDate?: string;
}
