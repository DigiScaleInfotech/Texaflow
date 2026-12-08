"use client";

import React, { useEffect, useState } from "react";
import { useAppSelector } from "@/hooks/redux";
import { notificationSocket } from "@/utils/notification-socket";
import { toast } from "@/utils/toast";

interface WebSocketProviderProps {
  children: React.ReactNode;
}

export const WebSocketProvider: React.FC<WebSocketProviderProps> = ({
  children,
}) => {
  // Use the user slice instead of auth slice which isn't registered in the store
  const { isAuthenticated, user } = useAppSelector((state) => state.user);
  const { subscriptionInfo } = useAppSelector((state) => state.user);
  const [connectionAttempts, setConnectionAttempts] = useState(0);

  useEffect(() => {
    if (isAuthenticated && user?.id) {
      // Get the auth token from the Redux store
      // We'll use the user ID as the authentication token for WebSocket
      const userId = user.id;

      console.log("Connecting to WebSocket with user ID:", userId);

      // Connect to the notification WebSocket with authentication
      notificationSocket.connect(userId);

      // Setup event listeners
      const handleConnection = (data: any) => {
        console.log("WebSocket connection status:", data.status);

        if (data.status === "connected") {
          // Reset connection attempts on successful connection
          setConnectionAttempts(0);
        }
      };

      const handleError = (error: any) => {
        console.error("WebSocket connection error:", error);
        setConnectionAttempts((prev) => prev + 1);

        // Show error toast after multiple failed attempts
        if (connectionAttempts > 2) {
          toast.error("Unable to connect to notification service");
        }
      };

      const handleSubscriptionUpdate = (data: any) => {
        console.log("Received subscription update:", data);

        // Show toast notification based on subscription status
        if (data.data?.status === "expiring_soon") {
          toast.warning(
            `Subscription Alert: Your subscription will expire in ${data.data.daysRemaining} days.`
          );
        } else if (data.data?.status === "expired") {
          toast.error(`Subscription Expired: Your subscription has expired.`);
        }
      };

      // Add event listeners
      notificationSocket.addEventListener("connection", handleConnection);
      notificationSocket.addEventListener("error", handleError);
      notificationSocket.addEventListener(
        "subscription_update",
        handleSubscriptionUpdate
      );

      // Clean up on unmount
      return () => {
        notificationSocket.removeEventListener("connection", handleConnection);
        notificationSocket.removeEventListener("error", handleError);
        notificationSocket.removeEventListener(
          "subscription_update",
          handleSubscriptionUpdate
        );
        notificationSocket.disconnect();
      };
    }
  }, [isAuthenticated, user?.id, connectionAttempts]);

  // The provider doesn't render anything itself
  return <>{children}</>;
};
