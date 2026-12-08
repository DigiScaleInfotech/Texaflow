"use client";

import { useEffect, useMemo } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAppSelector, useAppDispatch } from "@/store/store";
import { fetchCurrentSubscription } from "@/store/slices/subscriptionSlice";

interface SubscriptionGuardProps {
  children: React.ReactNode;
}

interface LocalStorageSubscriptionInfo {
  hasActiveSubscription: boolean;
  expiresAt: string | null;
  lastChecked: string;
}

const SUBSCRIPTIONS_ENABLED =
  process.env.NEXT_PUBLIC_ENABLE_SUBSCRIPTIONS === "true";

export function SubscriptionGuard({ children }: SubscriptionGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useAppDispatch();

  const {
    user,
    isLoading: userLoading,
    subscriptionInfo,
  } = useAppSelector((state) => state.user);

  // Add safety check for subscription state
  const subscriptionState = useAppSelector((state: any) => state.subscription);
  const currentSubscription = subscriptionState?.currentSubscription || null;
  const subscriptionLoading = subscriptionState?.loading || false;
  const subscriptionChecked = subscriptionState?.subscriptionChecked || false;

  const isVendor = user?.role === "vendor";

  // Public routes that don't require subscription check
  const publicRoutes = [
    "/subscription",
    "/auth/login",
    "/auth/register",
    "/auth/forgot-password",
    "/auth/reset-password",
  ];

  // Get subscription info from localStorage on component mount
  const localStorageSubscription = useMemo(() => {
    if (typeof window !== "undefined") {
      try {
        const storedData = localStorage.getItem("subscriptionInfo");
        if (storedData) {
          const parsedData = JSON.parse(
            storedData
          ) as LocalStorageSubscriptionInfo;

          // Check if the stored data is still valid (not expired and less than 24 hours old)
          const lastChecked = new Date(parsedData.lastChecked);
          const now = new Date();
          const hoursSinceLastCheck =
            (now.getTime() - lastChecked.getTime()) / (1000 * 60 * 60);

          // Return the data if it's less than 24 hours old
          if (hoursSinceLastCheck < 24) {
            return parsedData;
          }
        }
      } catch (error) {
        console.error(
          "Error reading subscription data from localStorage:",
          error
        );
      }
    }
    return null;
  }, []);

  // Determine if user has active subscription with fallback to localStorage
  const hasActiveSubscription = useMemo(() => {
    // First check user state subscription info
    if (subscriptionInfo?.hasActiveSubscription) {
      // Save to localStorage for future use
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(
            "subscriptionInfo",
            JSON.stringify({
              hasActiveSubscription: true,
              expiresAt: subscriptionInfo.expiresAt,
              lastChecked: new Date().toISOString(),
            })
          );
        } catch (error) {
          console.error(
            "Error saving subscription data to localStorage:",
            error
          );
        }
      }
      return true;
    }

    // Then check current subscription from subscription state
    if (currentSubscription && currentSubscription.status === "active") {
      // Save to localStorage for future use
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(
            "subscriptionInfo",
            JSON.stringify({
              hasActiveSubscription: true,
              expiresAt: currentSubscription.endDate,
              lastChecked: new Date().toISOString(),
            })
          );
        } catch (error) {
          console.error(
            "Error saving subscription data to localStorage:",
            error
          );
        }
      }
      return true;
    }

    // Finally, fall back to localStorage data
    if (localStorageSubscription) {
      // Check if the subscription is still valid according to expiresAt
      if (localStorageSubscription.expiresAt) {
        const expiryDate = new Date(localStorageSubscription.expiresAt);
        if (expiryDate > new Date()) {
          return localStorageSubscription.hasActiveSubscription;
        }
      } else {
        // If no expiresAt, just use the stored value
        return localStorageSubscription.hasActiveSubscription;
      }
    }

    return false;
  }, [subscriptionInfo, currentSubscription, localStorageSubscription]);

  // Only fetch if subscriptions are enabled and we don't have subscription info yet
  useEffect(() => {
    if (!SUBSCRIPTIONS_ENABLED) return;
    if (
      isVendor &&
      !subscriptionLoading &&
      !subscriptionChecked &&
      !subscriptionInfo?.hasActiveSubscription &&
      !localStorageSubscription?.hasActiveSubscription
    ) {
      console.log("Fetching current subscription for vendor...");
      dispatch(fetchCurrentSubscription());
    }
  }, [
    isVendor,
    subscriptionLoading,
    subscriptionChecked,
    subscriptionInfo,
    localStorageSubscription,
    dispatch,
  ]);

  // Clear subscription cache on logout
  useEffect(() => {
    if (!user && typeof window !== "undefined") {
      localStorage.removeItem("subscriptionInfo");
    }
  }, [user]);

  // Optimized redirection logic with localStorage support
  useEffect(() => {
    if (!SUBSCRIPTIONS_ENABLED) return;
    if (userLoading) return;
    if (!user) return;

    // Only check and redirect for vendors
    if (isVendor) {
      const isPublicRoute = publicRoutes.some((route) =>
        pathname?.includes(route)
      );

      // Use hasActiveSubscription which now includes localStorage fallback
      if (!hasActiveSubscription && !isPublicRoute) {
        router.replace("/subscription");
      } else if (hasActiveSubscription && pathname === "/subscription") {
        router.replace("/dashboard");
      }
    }
  }, [userLoading, user, isVendor, hasActiveSubscription, pathname, router]);

  return <>{children}</>;
}
