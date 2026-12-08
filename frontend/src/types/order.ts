export enum OrderStatus {
  PENDING = "pending",
  PROCESSING = "processing",
  SHIPPED = "shipped",
  DELIVERED = "delivered",
  CANCELLED = "cancelled",
  RETURNED = "returned",
}

export enum PaymentStatus {
  PENDING = "pending",
  PAID = "paid",
  FAILED = "failed",
  REFUNDED = "refunded",
  PARTIALLY_PAID = "partially_paid",
}

export interface Order {
  id: string;
  or_id?: string;
  customerId: string;
  customer?: any;
  organizationId: string;
  organization?: any;
  orderDate: Date | string;
  deliveryDate?: Date | string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod?: string;
  shippingMethod?: string;
  shippingAddress?: {
    street: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  notes?: string;
  subtotal: number;
  tax: number;
  total: number;
  createdById?: string;
  createdBy?: any;
  items: OrderItem[];
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  name: string;
  productName?: string;
  description?: string;
  hsnCode?: string;
  quantity: number;
  carton?: number;
  weight?: number;
  unit?: string;
  price: number;
  unitPrice?: number;
  total: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface OrderCreateDTO {
  customerId: string;
  orderDate?: string;
  deliveryDate?: string;
  shippingAddress?: {
    street: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  paymentMethod?: string;
  shippingMethod?: string;
  notes?: string;
  items: OrderItemCreateDTO[];
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  subtotal?: number;
  tax?: number;
  total?: number;
}

export interface OrderItemCreateDTO {
  productId: string;
  quantity: number;
  price: number;
  name?: string;
  description?: string;
}
