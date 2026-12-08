import { Organization } from "./orgazation";

export interface ContactPerson {
  name: string;
  designation: string;
  phone: string;
}

export interface Customer {
  id: string;
  cus_id?: string;
  organizationId: string;
  name: string;
  email?: string;
  phone: string;
  alternatePhone?: string;
  gender?: "male" | "female" | "other";
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  gstNumber?: string;
  pan?: string;
  notes?: string;
  totalOrders: number;
  totalSpent: number;
  status: CustomerStatus;
  creditLimit?: number;
  paymentTerms?: string;
  preferences?: string;
  image?: string;

  // New extended fields
  accountType?: string;
  salutation?: string;
  firstName?: string;
  lastName?: string;
  companyName?: string;
  displayName?: string;
  workPhone?: string;
  mobile?: string;
  partyLanguage?: string;
  accountsPayableReceivable?: string;
  currency?: string;
  openingBalance?: number;
  isMsmeRegistered?: boolean;
  msmeType?: string;
  msmeRegNumber?: string;
  allowPortalAccess?: boolean;
  tds?: string;

  // Billing address
  billingAttention?: string;
  billingCountry?: string;
  billingAddress1?: string;
  billingAddress2?: string;
  billingCity?: string;
  billingState?: string;
  billingPinCode?: string;
  billingPhone?: string;

  // Shipping address
  shippingAttention?: string;
  shippingCountry?: string;
  shippingAddress1?: string;
  shippingAddress2?: string;
  shippingCity?: string;
  shippingState?: string;
  shippingPinCode?: string;
  shippingPhone?: string;

  // Brokerage
  brokerName?: string;
  brokerWorkPhone?: string;
  brokerMobile?: string;
  brokeragePercentage?: number;
  brokerEmail?: string;

  // Contact Persons
  contactPersons?: ContactPerson[];

  // Bank Details
  bankAccountHolderName?: string;
  bankName?: string;
  bankAccountNumber?: string;
  bankIfsc?: string;
  bankUpiId?: string;
  bankQrCodeSetup?: string;
  bankQrCodeImage?: string;

  // Remarks
  remarks?: string;

  createdAt: Date;
  updatedAt: Date;
  organization?: Organization;
}

export enum CustomerStatus {
  ACTIVE = "active",
  INACTIVE = "inactive",
  NEW = "new",
  BLOCKED = "blocked",
}

// Filter interface for customer filtering
export interface CustomerFilters {
  gender: string[];
  state: string[];
  joinDateRange: {
    start: string;
    end: string;
  };
}
