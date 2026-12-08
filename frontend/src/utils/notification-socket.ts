import { toast } from "./toast";
import { store } from "@/store/store";
import {
  addNotificationFromSocket,
  setUnreadCount,
} from "@/store/slices/notificationSlice";
import { triggerSubscriptionRefresh } from "@/store/slices/subscriptionSlice";

class NotificationSocketService {
  private socket: WebSocket | null = null;
  private reconnectInterval: number = 5000; // Reconnect every 5 seconds
  private reconnectTimeout: NodeJS.Timeout | null = null;
  private sessionId: string | null = null;
  private isConnecting: boolean = false;
  private eventListeners: Map<string, Set<Function>> = new Map();

  constructor() {
    // Initialize event listener collections
    [
      "notification",
      "subscription_update",
      "connection",
      "unread_count",
      "broadcast",
      "error", // Add error event type
    ].forEach((event) => {
      this.eventListeners.set(event, new Set());
    });
  }

  /**
   * Connect to the notification WebSocket server
   */
  public connect(userId?: string): void {
    if (
      this.socket &&
      (this.socket.readyState === WebSocket.CONNECTING ||
        this.socket.readyState === WebSocket.OPEN)
    ) {
      console.log("WebSocket is already connecting or connected");
      return;
    }

    if (this.isConnecting) {
      console.log("WebSocket connection is already in progress");
      return;
    }

    this.isConnecting = true;

    try {
      // Get auth token - use provided userId or try to get from Redux
      const token = userId || this.getAuthToken();
      if (!token) {
        console.warn(
          "Cannot connect to notification service: No authentication token available"
        );
        this.isConnecting = false;
        return;
      }

      // Create WebSocket connection
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const host = process.env.NEXT_PUBLIC_API_URL
        ? new URL(process.env.NEXT_PUBLIC_API_URL).host
        : window.location.host;

      this.socket = new WebSocket(
        `${protocol}//${host}/ws/notifications?token=${token}`
      );

      // Set up event handlers
      this.socket.onopen = this.handleOpen.bind(this);
      this.socket.onclose = this.handleClose.bind(this);
      this.socket.onerror = this.handleError.bind(this);
      this.socket.onmessage = this.handleMessage.bind(this);
    } catch (error) {
      console.error("Failed to establish WebSocket connection:", error);
      this.isConnecting = false;
      this.scheduleReconnect();

      // Trigger error event
      this.triggerEvent("error", { error });
    }
  }

  /**
   * Disconnect from the WebSocket server
   */
  public disconnect(): void {
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }

    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
  }

  /**
   * Add an event listener
   */
  public addEventListener(event: string, callback: Function): void {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      listeners.add(callback);
    } else {
      this.eventListeners.set(event, new Set([callback]));
    }
  }

  /**
   * Remove an event listener
   */
  public removeEventListener(event: string, callback: Function): void {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      listeners.delete(callback);
    }
  }

  /**
   * Get current connection status
   */
  public getStatus(): "connected" | "connecting" | "disconnected" {
    if (!this.socket) return "disconnected";
    if (this.socket.readyState === WebSocket.OPEN) return "connected";
    if (this.socket.readyState === WebSocket.CONNECTING) return "connecting";
    return "disconnected";
  }

  // Private methods

  private getAuthToken(): string | null {
    // Only get user ID from Redux store (user slice)
    const state = store.getState();
    const userId = state.user?.user?.id || null;
    return userId;
  }

  private handleOpen(event: Event): void {
    console.log("WebSocket connection established");
    this.isConnecting = false;

    // Clear any reconnection timeout
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }

    // Trigger connection event
    this.triggerEvent("connection", { status: "connected" });
  }

  private handleClose(event: CloseEvent): void {
    console.log(`WebSocket connection closed: ${event.reason} (${event.code})`);
    this.isConnecting = false;
    this.socket = null;
    this.sessionId = null;

    // Schedule reconnection unless it was a normal closure or auth issue
    if (event.code !== 1000 && event.code !== 1008) {
      this.scheduleReconnect();
    }

    // Trigger connection event
    this.triggerEvent("connection", {
      status: "disconnected",
      code: event.code,
      reason: event.reason,
    });
  }

  private handleError(event: Event): void {
    console.error("WebSocket error:", event);
    this.isConnecting = false;

    // Schedule reconnection
    this.scheduleReconnect();

    // Trigger connection event
    this.triggerEvent("connection", { status: "error", event });
  }

  private handleMessage(event: MessageEvent): void {
    try {
      const message = JSON.parse(event.data);

      switch (message.type) {
        case "connection":
          this.sessionId = message.sessionId;
          break;

        case "notification":
          this.handleNotificationMessage(message);
          break;

        case "unread_count":
          this.handleUnreadCountMessage(message);
          break;

        case "subscription_update":
          this.handleSubscriptionUpdateMessage(message);
          break;

        case "broadcast":
          this.handleBroadcastMessage(message);
          break;

        default:
          console.log("Received unknown message type:", message);
      }

      // Trigger event for this message type
      this.triggerEvent(message.type, message);
    } catch (error) {
      console.error("Error handling WebSocket message:", error);
    }
  }

  private handleNotificationMessage(message: any): void {
    const { notification } = message;

    // Dispatch to Redux store
    store.dispatch(addNotificationFromSocket(notification));

    // Show toast for important notifications
    if (notification.type === "warning" || notification.type === "error") {
      toast.info(`${notification.title}: ${notification.message}`);
    }
  }

  private handleUnreadCountMessage(message: any): void {
    const { count } = message;

    // Update unread count in Redux store
    store.dispatch(setUnreadCount(count));
  }

  private handleSubscriptionUpdateMessage(message: any): void {
    const { data } = message;

    // Trigger subscription refresh in Redux
    store.dispatch(triggerSubscriptionRefresh());

    // Show toast notification based on status
    if (data.status === "expiring_soon") {
      toast.warning(
        `Subscription Expiring: Your ${data.planName} subscription will expire in ${data.daysRemaining} days.`
      );
    } else if (data.status === "expired") {
      toast.error(
        `Subscription Expired: Your ${data.planName} subscription has expired.`
      );
    }
  }

  private handleBroadcastMessage(message: any): void {
    console.log("Broadcast message received:", message);

    // Show toast for broadcast messages
    if (message.message?.text) {
      toast.info(message.message.text);
    }
  }

  private triggerEvent(event: string, data: any): void {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      listeners.forEach((callback) => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in ${event} event listener:`, error);
        }
      });
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
    }

    this.reconnectTimeout = setTimeout(() => {
      console.log("Attempting to reconnect WebSocket...");
      this.connect();
    }, this.reconnectInterval);
  }
}

// Create singleton instance
export const notificationSocket = new NotificationSocketService();

// Hook for components to use the notification socket
export function useNotificationSocket() {
  return {
    connect: (userId?: string) => notificationSocket.connect(userId),
    disconnect: () => notificationSocket.disconnect(),
    addEventListener: (event: string, callback: Function) =>
      notificationSocket.addEventListener(event, callback),
    removeEventListener: (event: string, callback: Function) =>
      notificationSocket.removeEventListener(event, callback),
    status: notificationSocket.getStatus(),
  };
}
