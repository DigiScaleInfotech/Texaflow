export interface InvoiceSettings {
  id?: string;
  invoicePrefix: string;
  footerText?: string;
  termsAndConditions?: string[];
  organizationName?: string;
  organizationAddress?: {
    street: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  nextInvoiceNumber: number;
  lastInvoiceDate?: string;
  invoiceNotes?: string;
  additionalFields?: Record<string, any>;
  bankDetails?: {
    bankName?: string;
    accountNumber?: string;
    ifscCode?: string;
    branchName?: string;
  };
  createdAt?: string;
  updatedAt?: string;
}
