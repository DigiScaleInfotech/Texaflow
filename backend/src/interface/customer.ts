export interface Customer {
  id: string;
  organizationId?: string;
  name: string;
  email?: string;
  phone: string;
  alternatePhone?: string;
  gender?: "male" | "female" | "other";
  address?: string;
  city?: string; // Optional
  district?: string; // Optional
  town?: string; // Added new field
  state?: string;
  postalCode?: string;
  country?: string;
  gstNumber?: string;
  pan?: string;
  notes?: string;
  totalOrders?: number;
  totalSpent?: number;
  status: CustomerStatus;
  creditLimit?: number;
  paymentTerms?: string;
  preferences?: string;
  image?: string;

  // New fields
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
  billingAttention?: string;
  billingCountry?: string;
  billingAddress1?: string;
  billingAddress2?: string;
  billingCity?: string;
  billingState?: string;
  billingPinCode?: string;
  billingPhone?: string;
  shippingAttention?: string;
  shippingCountry?: string;
  shippingAddress1?: string;
  shippingAddress2?: string;
  shippingCity?: string;
  shippingState?: string;
  shippingPinCode?: string;
  shippingPhone?: string;
  brokerName?: string;
  brokerWorkPhone?: string;
  brokerMobile?: string;
  brokeragePercentage?: number;
  brokerEmail?: string;
  contactPersons?: { name: string; designation: string; phone: string }[];
  bankAccountHolderName?: string;
  bankName?: string;
  bankAccountNumber?: string;
  bankIfsc?: string;
  bankUpiId?: string;
  bankQrCodeSetup?: string;
  bankQrCodeImage?: string;
  remarks?: string;

  createdAt?: Date;
  updatedAt?: Date;
}

export enum CustomerStatus {
  ACTIVE = "active",
  INACTIVE = "inactive",
  NEW = "new",
  BLOCKED = "blocked",
}
