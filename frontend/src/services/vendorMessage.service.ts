import apiService from "@/utils/api";

export interface VendorMessageRequest {
  subject: string;
  message: string;
  reason: string;
}

export interface VendorMessageResponse {
  id: string;
  vendorId: string;
  subject: string;
  message: string;
  reason: string;
  createdAt: string;
  isRead: boolean;
  adminResponse?: string;
  adminResponseDate?: string;
}

export const VendorMessageService = {
  /**
   * Send a message to admin
   */
  async sendMessageToAdmin(
    messageData: VendorMessageRequest
  ): Promise<VendorMessageResponse> {
    const response = await apiService.post(
      "/vendor-messages/admin",
      messageData
    );
    return response.data.data;
  },

  /**
   * Get all messages for the current vendor
   */
  async getVendorMessages(params?: { page?: number; limit?: number }): Promise<{
    results: VendorMessageResponse[];
    total: number;
    page: number;
    limit: number;
  }> {
    const response = await apiService.get("/vendor-messages", { params });
    return response.data;
  },

  /**
   * Get a specific message by ID
   */
  async getMessageById(messageId: string): Promise<VendorMessageResponse> {
    const response = await apiService.get(`/vendor-messages/${messageId}`);
    return response.data;
  },
};
