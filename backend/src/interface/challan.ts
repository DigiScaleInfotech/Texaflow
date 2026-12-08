export enum ChallanStatus {
  DELIVERED = "delivered",
  PENDING = "pending",
  INVOICED = "invoiced", // Converted to bill/invoice
  CANCELLED = "cancelled",
}

export interface IChallanItem {
  id?: string;
  challanId?: string;
  productId?: string;
  productName: string;
  description?: string;
  hsnCode?: string;
  quantity: number;
  carton?: number;
  weight?: number;
  unit?: string;
  unitPrice: number;
  total: number;
  notes?: string;
}

export interface IChallan {
  id: string;
  ch_id: string; // Sequential identifier like CHAL-1, CHAL-2
  orderId?: string; // Optional link to an Order
  customerId: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  companyName?: string;
  challanDate: Date;
  deliveryDate?: Date;
  status: ChallanStatus;
  deliveryAddress?: string;
  deliveryCity?: string;
  deliveryState?: string;
  deliveryZip?: string;
  vehicleNumber?: string;
  transportName?: string;
  lrNumber?: string; // Lorry Receipt / Bilty No.
  subtotal: number;
  total: number;
  notes?: string;
  isInvoiced: boolean;
  invoiceId?: string; // Bill ID if invoiced
  organizationId: string;
  createdById?: string;
  items?: IChallanItem[];
  createdAt?: Date;
  updatedAt?: Date;
}
