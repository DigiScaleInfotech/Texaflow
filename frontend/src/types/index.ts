// Re-export types from specialized files
export * from "./user";
export * from "./orgazation";
export * from "../store/slices/attendanceSlice";
export * from "../store/slices/employeesSlice";

// Original types
export interface Customer {
  id: string;
  name: string;
  mobile: string;
  joiningDate: Date;
  state: string;
  image?: string; // Make this optional as we're now using gender-based images
  gender: "male" | "female"; // Add the gender property
  email?: string;
  address?: string;
  totalOrders?: number;
  totalSpent?: number;
}

export interface Order {
  id: string;
  customerId: string;
  customerName?: string; // Added
  customerImage?: string; // Added
  orderDate: Date;
  quantity: number;
  totalPrice: number;
  status: "pending" | "processing" | "delivered";
  items?: OrderItem[]; // Added
  shippingAddress?: string; // Added
  paymentMethod?: string; // Added
  deliveryDate?: Date; // Added
}

export interface OrderItem {
  id: number;
  name: string;
  quantity: number;
  price: number;
  total: number;
}

export interface Bill {
  id: string;
  billDate: Date;
  partyName: string;
  amount: number;
  gst: number;
  totalPrice: number;
  status: "paid" | "pending";
}

// Enhanced Bill interface for the new functionality
export interface EnhancedBill {
  id: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  customerId?: string;
  vendorId?: string;
  invoiceId: string;
  issueDate: string;
  dueDate: string;
  billingAddress?: {
    street: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  items: BillItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  amountPaid: number;
  amountRemaining: number;
  status: "paid" | "pending" | "overdue" | "cancelled";
  paymentStatus: "paid" | "partial" | "unpaid";
  paymentMethod: string;
  notes?: string;
  billType: "sales" | "purchase";
  orderId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BillItem {
  id?: string;
  productId?: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  quantity: number;
  price: number;
  supplier: string;
  lowStockAlert: number;
  description?: string;
  sku?: string;
  reorderPoint?: number;
  lastRestocked?: Date;
  location?: string;
  transactions?: ProductTransaction[];
}

export interface ProductTransaction {
  id: number;
  type: "Incoming" | "Outgoing";
  quantity: number;
  date: string;
  reference: string;
}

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
  paymentHistory: SalaryPayment[];
  lastPaymentDate?: string;
}

export interface Vendor {
  id: string;
  name: string;
  company: string;
  email: string;
  mobile: string;
  status: "pending" | "approved" | "rejected";
}
