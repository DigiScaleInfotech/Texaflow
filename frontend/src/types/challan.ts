export enum ChallanStatus {
  DELIVERED = "delivered",
  PENDING = "pending",
  INVOICED = "invoiced",
  CANCELLED = "cancelled",
}

export interface ChallanItem {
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
  product?: any;
}

export interface Challan {
  id: string;
  ch_id: string;
  orderId?: string;
  customerId: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  companyName?: string;
  challanDate: string;
  deliveryDate?: string;
  status: ChallanStatus;
  deliveryAddress?: string;
  deliveryCity?: string;
  deliveryState?: string;
  deliveryZip?: string;
  vehicleNumber?: string;
  transportName?: string;
  lrNumber?: string;
  subtotal: number;
  total: number;
  notes?: string;
  customerGst?: string;
  isInvoiced: boolean;
  invoiceId?: string;
  items?: ChallanItem[];
  customer?: any;
  order?: any;
  createdAt?: string;
  updatedAt?: string;
}
