export enum NotificationType {
  INFO = "info",
  SUCCESS = "success",
  WARNING = "warning",
  ERROR = "error",
}

export enum NotificationCategory {
  SYSTEM = "system",
  ORDER = "order",
  INVENTORY = "inventory",
  ACCOUNT = "account",
  PAYMENT = "payment",
  VENDOR = "vendor",
  CUSTOMER = "customer",
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  category: NotificationCategory;
  link?: string;
  isRead: boolean;
  metadata?: any;
  createdAt: Date;
  updatedAt: Date;
  readAt?: Date;
  expiresAt?: Date;
}

export interface NotificationResponse {
  data: Notification[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
  };
}
