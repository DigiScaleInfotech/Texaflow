import { User } from "./user";

export interface Organization {
  id: string;
  name: string;
  businessName?: string;
  personalContactName?: string;
  description?: string;
  email?: string;
  phone?: string;
  businessContactNumber?: string;
  username: string;
  logo?: string;
  website?: string;
  gstNumber?: string;
  panNumber?: string;
  businessType?: string;
  yearEstablished?: number;
  applicationDate?: Date;
  adminNotes?: string;
  createdAt: Date;
  updatedAt: Date;
  addresses?: Address[];
  user?: User;
  status: OrganizationStatus;
  isActive: boolean;
}

export interface Address {
  id: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
  addressType: "billing" | "shipping" | "both";
  organization?: Organization;
}

export interface OrganizationMember {
  id: string;
  organizationId: string;
  userId: string;
  role: OrganizationRole;
  joinedAt: Date;
}

export enum OrganizationRole {
  OWNER = "owner",
  ADMIN = "admin",
  VENDOR = "vendor",
  STAFF = "staff",
}

export enum OrganizationStatus {
  PENDING = "pending",
  APPROVED = "approved",
  REJECTED = "rejected",
  BLOCKED = "blocked",
}
