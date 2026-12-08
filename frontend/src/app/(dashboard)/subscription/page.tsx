"use client";

import React, { useState, useEffect } from "react";
import { useAppSelector } from "@/hooks/redux";
import SubscriptionDialog from "@/components/ui/subcription/SubscriptionDialog";

const SubscriptionPage = () => {
  const [isOpen, setIsOpen] = useState(true); // Start with dialog open
  const { user } = useAppSelector((state) => state.user) as any;
  const isVendor = user?.role === "vendor";

  // Ensure dialog stays open for vendors without subscription
  useEffect(() => {
    if (isVendor && !user?.organization?.hasActiveSubscription) {
      setIsOpen(true);
    }
  }, [user, isVendor]);

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 p-4">
      <SubscriptionDialog isOpen={isOpen} onClose={() => setIsOpen(false)} />

      {/* Only show this content if dialog is closed */}
      {!isOpen && (
        <div className="flex flex-col items-center justify-center py-12">
          <h1 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
            Choose your subscription plan
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-lg text-center">
            Please select a subscription plan to continue using our services.
          </p>
          <button
            onClick={() => setIsOpen(true)}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            View Plans
          </button>
        </div>
      )}
    </div>
  );
};

export default SubscriptionPage;
