import { Organization, OrganizationRole } from "./orgazation";

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  username?: string; // Add username field
  phone: string;
  role: UserRole;
  organizationRole?: OrganizationRole;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date;
  organization?: Organization;
}

export enum UserRole {
  SUPER_ADMIN = "super_admin",
  ADMIN = "admin",
  VENDOR = "vendor",
}

// User authentication types
export interface LoginRequest {
  emailOrUsername: string; // Changed from email
  password: string;
  userType?: "admin" | "vendor"; // Add userType field
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  message: string;
}
