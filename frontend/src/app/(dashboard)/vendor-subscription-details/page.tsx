"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAppSelector, useAppDispatch } from "@/hooks/redux";
import {
  fetchSubscriptionPlans,
  fetchCurrentSubscription,
} from "@/store/slices/subscriptionSlice";
import { AlertCircle } from "lucide-react";
import SubscriptionDialog from "@/components/ui/subcription/SubscriptionDialog";
import SubscriptionCard from "@/components/ui/subcription/SubscriptionCard";

export default function SubscriptionDetailsPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const { currentSubscription, plans, loading } = useAppSelector(
    (state: any) => state.subscription
  );
  const { subscriptionInfo } = useAppSelector((state) => state.user);

  const [isTopTier, setIsTopTier] = useState(false);
  const [showSubscriptionDialog, setShowSubscriptionDialog] = useState(false);

  // Define helper functions first before they are used
  const formatDate = (dateString: any) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getDaysRemaining = (endDateString: any) => {
    if (!endDateString) return 0;
    const endDate = new Date(endDateString);
    const today = new Date();
    const diffTime = endDate.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  // Calculate subscription usage and value - updated to reduce value used
  const calculateSubscriptionUsage = (
    startDate: any,
    endDate: any,
    price: any
  ) => {
    if (!startDate || !endDate || !price)
      return { usedPercentage: 0, consumedValue: 0, remainingValue: price };

    const start = new Date(startDate);
    const end = new Date(endDate);
    const now = new Date();

    // Total duration in milliseconds
    const totalDuration = end.getTime() - start.getTime();
    // Elapsed time in milliseconds
    const elapsedTime = now.getTime() - start.getTime();

    // Calculate percentage used (capped at 100%)
    const usedPercentage = Math.min(
      Math.max((elapsedTime / totalDuration) * 100, 0),
      100
    );

    // Define plan values and pricing tiers
    const billingCycle = subscription?.plan?.billingCycle || "monthly";
    const baseMonthlyPrice = 999; // Base monthly price
    const usageMultiplier = billingCycle.includes("month") ? 0.85 : 0.8; // Reduce value used by 15-20%

    // Calculate adjusted consumed value (reduced)
    const rawConsumedValue = Math.round((usedPercentage / 100) * price);

    // Reduce the consumed value based on the multiplier to give user better value
    const consumedValue = Math.round(rawConsumedValue * usageMultiplier);
    const remainingValue = price - consumedValue;

    return {
      usedPercentage,
      consumedValue,
      remainingValue,
      rawConsumedValue, // Add raw value for comparison if needed
      valueDiscount: Math.round(rawConsumedValue - consumedValue), // Show savings
    };
  };

  // Now define subscription variables after helper functions
  const subscription = currentSubscription || subscriptionInfo?.subscription;
  const daysRemaining = getDaysRemaining(subscription?.endDate);
  const isExpiringSoon = daysRemaining <= 7;

  // Calculate usage statistics
  const { usedPercentage, consumedValue, remainingValue, valueDiscount } =
    calculateSubscriptionUsage(
      subscription?.startDate,
      subscription?.endDate,
      subscription?.plan?.price
    );

  // Add a function to calculate the upgrade credit
  const calculateUpgradeCredit = () => {
    if (!subscription || !subscription.plan?.price) return 0;
    return remainingValue; // Use the already calculated remainingValue
  };

  // Get upgrade credit once for button display
  const upgradeCredit = calculateUpgradeCredit();

  const handleUpgrade = () => {
    setShowSubscriptionDialog(true);
  };

  // Refresh subscription data after dialog closes
  const handleCloseSubscriptionDialog = () => {
    setShowSubscriptionDialog(false);
    // Refresh subscription data
    dispatch(fetchCurrentSubscription());
  };

  useEffect(() => {
    if (!currentSubscription) {
      dispatch(fetchCurrentSubscription());
    }
    if (plans.length === 0) {
      dispatch(fetchSubscriptionPlans());
    }
  }, [dispatch, currentSubscription, plans]);

  useEffect(() => {
    if (plans.length > 0 && currentSubscription) {
      const sortedPlans = [...plans].sort((a, b) => b.price - a.price);
      const topPlan = sortedPlans[0];
      setIsTopTier(currentSubscription.planId === topPlan.id);
    }
  }, [plans, currentSubscription]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-blue-500"></div>
      </div>
    );
  }

  if (!subscription) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="border border-blue-200 dark:border-blue-800/60 bg-blue-50/70 dark:bg-blue-900/20 rounded-xl p-6 max-w-3xl mx-auto">
          <div className="flex items-center mb-3">
            <AlertCircle className="mr-2 h-6 w-6 text-blue-600 dark:text-blue-400" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              No Active Subscription
            </h2>
          </div>
          <p className="mb-4 text-sm text-gray-600 dark:text-gray-300">
            Select a plan configured by the admin to activate your organization&apos;s subscription.
          </p>
          <button
            onClick={handleUpgrade}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg font-medium w-full transition-colors"
          >
            Browse Subscription Plans
          </button>
        </div>

        {showSubscriptionDialog && (
          <SubscriptionDialog
            isOpen={showSubscriptionDialog}
            onClose={handleCloseSubscriptionDialog}
            fullScreen={false}
            width="90%"
            height="90vh"
            position="center"
          />
        )}
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-xl md:text-2xl font-bold mb-6 text-gray-900 dark:text-gray-100">
        Subscription Management
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Subscription Card */}
        <div className="lg:col-span-2">
          <SubscriptionCard
            title={subscription.plan?.name || "Premium Plan"}
            status={subscription.status}
            price={subscription.plan?.price}
            billingCycle={subscription.plan?.billingCycle || "1 year"}
            startDate={subscription.startDate}
            endDate={subscription.endDate}
            daysRemaining={daysRemaining}
            valueUsed={consumedValue}
            valueRemaining={remainingValue}
            percentageUsed={usedPercentage}
            features={
              subscription.plan?.features || [
                "Full 1-year duration",
                "₹833 per month",
                "Maximum value for serious users",
                "17% savings vs monthly",
                "Priority support",
              ]
            }
            isCurrentPlan={isTopTier}
            onUpgrade={handleUpgrade}
          />
        </div>

        {/* Additional Information Card */}
        <div className="glass-card rounded-xl p-6 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
            Plan Features
          </h2>
          <div className="space-y-3">
            {(subscription.plan?.features || []).map(
              (feature: string, index: number) => (
                <div key={index} className="flex items-start">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-blue-100 bg-blue-50 dark:border-blue-800 dark:bg-blue-900">
                    <span className="h-3 w-3 rounded-full bg-blue-500"></span>
                  </span>
                  <span className="ml-3 text-sm text-gray-700 dark:text-gray-300">
                    {feature}
                  </span>
                </div>
              )
            )}
          </div>
        </div>
      </div>

      {showSubscriptionDialog && (
        <SubscriptionDialog
          isOpen={showSubscriptionDialog}
          onClose={handleCloseSubscriptionDialog}
          fullScreen={false}
          width="90%"
          height="90vh"
          position="center"
        />
      )}
    </div>
  );
}
