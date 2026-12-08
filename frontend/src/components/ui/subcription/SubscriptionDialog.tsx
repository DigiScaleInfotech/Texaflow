"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { shallowEqual } from "react-redux";
import {
  Tag,
  Check,
  X,
  ChevronRight,
  Lock,
  ArrowLeft,
  CheckCircle,
  Loader,
} from "lucide-react";
import Iridescence from "./Iridescence";
import Image from "next/image";
import Script from "next/script";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import {
  fetchSubscriptionPlans,
  subscribeToPlan,
  setSubscribingPlan,
  fetchGSTRate,
  SubscriptionPlan,
} from "@/store/slices/subscriptionSlice";
import { paymentAPI } from "@/utils/api";

interface SubscriptionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  fullScreen?: boolean; // Control if dialog takes full screen
  width?: string; // Custom width (e.g., "800px", "80%")
  height?: string; // Custom height (e.g., "600px", "80vh")
  position?: "center" | "top"; // Dialog position
}

// Steps in the subscription flow
type SubscriptionStep = "select-plan" | "payment" | "confirmation";

export default function SubscriptionDialog({
  isOpen,
  onClose,
  fullScreen = true,
  width,
  height,
  position = "center",
}: SubscriptionDialogProps) {
  const router = useRouter();
  const dispatch = useAppDispatch();

  // Optimized selector with shallow equality check
  const { plans, loading, gstRate } = useAppSelector(
    (state: any) => ({
      plans: state.subscription.plans,
      loading: state.subscription.loading,
      gstRate: state.subscription.gstRate,
    }),
    shallowEqual
  );

  // Get current subscription info from Redux to filter plans and calculate credit
  const { currentSubscription } = useAppSelector(
    (state: any) => state.subscription
  );
  const { subscriptionInfo } = useAppSelector((state) => state.user);

  // Calculate credit from current subscription if upgrading
  const currentPlan = currentSubscription || subscriptionInfo?.subscription;
  const [upgradeCredit, setUpgradeCredit] = useState<number>(0);

  // Calculate available credit from current subscription
  useEffect(() => {
    if (currentPlan?.plan) {
      // Calculate consumed value for current plan
      const startDate = new Date(currentPlan.startDate);
      const endDate = new Date(currentPlan.endDate);
      const now = new Date();

      // Total duration and elapsed time
      const totalDuration = endDate.getTime() - startDate.getTime();
      const elapsedTime = Math.min(
        now.getTime() - startDate.getTime(),
        totalDuration
      );
      const remainingTime = totalDuration - elapsedTime;

      // Calculate remaining value as a percentage
      const remainingPercentage = remainingTime / totalDuration;
      const credit = Math.round(remainingPercentage * currentPlan.plan.price);

      setUpgradeCredit(credit);
    }
  }, [currentPlan]);

  // State management
  const [currentStep, setCurrentStep] =
    useState<SubscriptionStep>("select-plan");
  const [selectedPlan, setSelectedPlan] = useState<string>("");
  const [paymentLoading, setPaymentLoading] = useState(false);

  // Add state to track expanded plan
  const [expandedPlan, setExpandedPlan] = useState<string | null>(null);

  // Toggle plan expansion
  const togglePlanExpansion = useCallback((planId: string) => {
    setExpandedPlan((prev) => (prev === planId ? null : planId));
  }, []);

  // Close dialog automatically after successful subscription
  useEffect(() => {
    if (currentStep === "confirmation") {
      // Set a timeout to close the dialog
      const timer = setTimeout(() => {
        onClose();
      }, 3000); // Close after 3 seconds

      return () => clearTimeout(timer);
    }
  }, [currentStep, onClose]);

  // Memoize default plans to prevent recreation on every render
  const defaultPlans = useMemo(
    () => [
      {
        id: "plan-1",
        name: "Basic",
        price: 999,
        billingCycle: "monthly" as const,
        features: [
          "1-month duration",
          "₹999 per month",
          "Ideal for new users",
          "Monthly renewal option",
        ],
        isActive: true,
      },
      {
        id: "plan-2",
        name: "Starter",
        price: 2699,
        billingCycle: "3 months" as const,
        features: [
          "3-month duration",
          "₹899 per month (₹2,699 total)",
          "Great for short-term users",
          "10% savings vs monthly",
        ],
        isActive: true,
      },
      {
        id: "plan-3",
        name: "Pro",
        price: 4799,
        billingCycle: "6 months" as const,
        features: [
          "6-month duration",
          "₹799 per month (₹4,799 total)",
          "Most popular choice",
          "20% savings vs monthly",
          "Best value for versatility",
        ],
        isActive: true,
      },
      {
        id: "plan-4",
        name: "Premium",
        price: 9999,
        billingCycle: "1 year" as const,
        features: [
          "Full 1-year duration",
          "₹833 per month (₹9,999 total)",
          "Maximum value for serious users",
          "17% savings vs monthly",
          "Priority support",
        ],
        isActive: true,
      },
    ],
    []
  );

  // Use API plans if available, otherwise use defaults
  const subscriptionPlans = useMemo(
    () => (plans && plans.length > 0 ? plans : defaultPlans),
    [plans, defaultPlans]
  );

  // Filter plans to only show upgrades (higher price than current plan)
  // And filter out plans that would cost 0 after applying credit
  const filteredPlans = useMemo(() => {
    if (!currentPlan?.plan) {
      return subscriptionPlans;
    }

    return subscriptionPlans.filter((plan: any) => {
      // Must be higher priced than current plan
      const isHigherPriced = plan.price > (currentPlan.plan?.price || 0);

      // Must cost more than 0 after applying credit
      const finalPrice = plan.price - upgradeCredit;
      const hasPositivePrice = finalPrice > 0;

      return isHigherPriced && hasPositivePrice;
    });
  }, [subscriptionPlans, currentPlan, upgradeCredit]);

  // Display message if no upgrade plans are available
  const noUpgradePlansAvailable = currentPlan && filteredPlans.length === 0;

  // Set default plan once plans are loaded
  useEffect(() => {
    if (filteredPlans.length > 0 && !selectedPlan) {
      const preferredId =
        typeof window !== "undefined"
          ? localStorage.getItem("preferredSubscriptionPlanId")
          : null;
      setSelectedPlan(
        (preferredId && filteredPlans.find((p: any) => p.id === preferredId)?.id) ||
          filteredPlans.find((p: any) => p.id === "plan-3")?.id ||
          filteredPlans[0]?.id
      );
    }
  }, [filteredPlans, selectedPlan]);

  // Fetch latest active plans whenever dialog opens
  useEffect(() => {
    if (isOpen) {
      const promise = dispatch(fetchSubscriptionPlans());
      return () => {
        if (promise.abort) promise.abort();
      };
    }
  }, [dispatch, isOpen]);

  // Fetch GST rate
  useEffect(() => {
    if (isOpen) {
      dispatch(fetchGSTRate());
    }
  }, [dispatch, isOpen]);

  // Memoized event handlers
  const handleSelectPlan = useCallback((planId: string) => {
    setSelectedPlan(planId);
  }, []);

  // Get currently selected plan
  const getCurrentPlan = useCallback(() => {
    return (
      filteredPlans.find((plan: any) => plan.id === selectedPlan) ||
      subscriptionPlans.find((plan: any) => plan.id === selectedPlan)
    );
  }, [filteredPlans, subscriptionPlans, selectedPlan]);

  const handleProceedToPayment = useCallback(async () => {
    const cur = getCurrentPlan();
    if (cur && (Number(cur.price) === 0 || cur.billingCycle === "free")) {
      setPaymentLoading(true);
      try {
        await dispatch(
          subscribeToPlan({
            planId: selectedPlan,
            upgradeCredit: 0,
          } as any)
        ).unwrap();
        setCurrentStep("confirmation");
      } catch (err) {
        console.error("Failed to activate free plan:", err);
      } finally {
        setPaymentLoading(false);
      }
      return;
    }
    setCurrentStep("payment");
  }, [getCurrentPlan, selectedPlan, dispatch]);

  const handleBackToPlans = useCallback(() => {
    setCurrentStep("select-plan");
  }, []);

  const handleSkip = useCallback(() => {
    onClose();
    router.push("/dashboard");
  }, [onClose, router]);

  const handleCompleteSubscription = useCallback(() => {
    onClose();
    router.push("/dashboard");
  }, [onClose, router]);

  // Razorpay handler
  const handleRazorpayPayment = async () => {
    setPaymentLoading(true);
    try {
      // 1. Call backend to create Razorpay order (use paymentAPI)
      const { order, key } = await paymentAPI.createRazorpayOrder(
        selectedPlan,
        upgradeCredit
      );

      // 2. Open Razorpay checkout
      const options = {
        key,
        amount: order.amount,
        currency: order.currency,
        name: "TexaFlow CRM",
        description: "Subscription Payment",
        order_id: order.id,
        handler: async function (response: any) {
          try {
            // Pass all required fields as a single object
            await dispatch(
              subscribeToPlan({
                planId: selectedPlan,
                upgradeCredit,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpayOrderId: response.razorpay_order_id,
                razorpaySignature: response.razorpay_signature,
              } as any) // <-- Type assertion to allow extra fields
            ).unwrap();
            setCurrentStep("confirmation");
          } catch (err) {
            // handle error
          } finally {
            setPaymentLoading(false);
          }
        },
        prefill: {
          name: currentPlan?.organizationName || "",
          email: "",
        },
        theme: { color: "#2563eb" },
        modal: {
          ondismiss: () => setPaymentLoading(false),
        },
      };

      // @ts-ignore
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      setPaymentLoading(false);
      // handle error
    }
  };

  // Only Razorpay payment submit
  const handlePaymentSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      await handleRazorpayPayment();
    },
    [selectedPlan, upgradeCredit, dispatch]
  );

  // PlanItem component - memoized
  const PlanItem: React.FC<{
    plan: SubscriptionPlan;
    upgradeCredit: number;
    selectedPlan: string;
    onSelect: (planId: string) => void;
    height?: string;
  }> = React.memo(({ plan, upgradeCredit, selectedPlan, onSelect, height }) => {
    // Calculate discount information
    const calculateDiscount = () => {
      if (
        plan.billingCycle === "monthly" ||
        (plan as any).billingCycle === "1 month"
      ) {
        return null; // No discount for monthly plan
      }

      let monthlyPrice = 0;
      let totalMonths = 1;
      let discountPercentage = 0;

      // Determine monthly price and total months based on plan
      if (plan.billingCycle === "3 months") {
        monthlyPrice = plan.price / 3;
        totalMonths = 3;
        discountPercentage = 10; // 10% off
      } else if (plan.billingCycle === "6 months") {
        monthlyPrice = plan.price / 6;
        totalMonths = 6;
        discountPercentage = 20; // 20% off
      } else if (plan.billingCycle === "1 year") {
        monthlyPrice = plan.price / 12;
        totalMonths = 12;
        discountPercentage = 17; // 17% off
      }

      // Calculate regular/non-discounted price
      const regularMonthlyPrice = 999; // Base price from the basic plan
      const regularPrice = regularMonthlyPrice * totalMonths;
      const savings = regularPrice - plan.price;

      return {
        monthlyPrice,
        regularPrice,
        savings,
        discountPercentage,
      };
    };

    const discount = calculateDiscount() as any; // Type assertion to allow null or object

    // Calculate final price after applying upgrade credit
    const finalPrice = Math.max(plan.price - upgradeCredit, 0);
    const creditApplied = upgradeCredit > 0;
    const isExpanded = expandedPlan === plan.id;

    return (
      <div
        className={`relative border rounded-xl overflow-hidden cursor-pointer transition-all duration-300 backdrop-blur-md ${
          selectedPlan === plan.id
            ? `border-blue-800 ring-2 ring-blue-800/30 bg-white/5`
            : "border-gray-800/20 hover:border-blue-800/60 bg-white/40"
        } ${plan.id === "plan-3" ? "bg-white/5" : ""}`}
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-start",
          maxHeight: "100%",
          minWidth: "100%",
        }}
      >
        {/* Popular tag for Pro plan */}
        {plan.id === "plan-3" && (
          <div className="z-[9999] absolute top-0 right-0 bg-blue-700 text-white text-xs font-bold px-3 py-1 rounded-bl-lg">
            MOST POPULAR
          </div>
        )}

        {/* Plan header - Always visible, clickable to expand */}
        <div
          onClick={() => togglePlanExpansion(plan.id)}
          className={`p-3 sm:p-4 backdrop-blur-sm ${
            selectedPlan === plan.id ? "bg-blue-100/80" : "bg-white/5"
          }`}
        >
          <div className="flex flex-col items-center text-center">
            <div className="flex items-center justify-between w-full">
              <h3 className="font-semibold text-lg sm:text-xl text-gray-900">
                {plan.name}
              </h3>
              <div className="hidden max-sm:flex items-center text-gray-500">
                <svg
                xmlns="http://www.w3.org/2000/svg"
                className={`h-5 w-5 text-gray-500 transition-transform ${
                  isExpanded ? "rotate-180" : ""
                }`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
              </div>
            </div>

            <div className="mt-2 flex flex-col items-center">
              {discount?.discountPercentage > 0 && (
                <span className="px-2 py-0.5 bg-green-100 text-green-800 rounded-full text-xs font-semibold mb-1">
                  SAVE {discount.discountPercentage}%
                </span>
              )}
              <div className="flex items-center gap-2">
                {Number(plan.price) === 0 ? (
                  <span className="text-2xl sm:text-3xl font-extrabold text-green-600">
                    FREE
                  </span>
                ) : (
                  <>
                    {creditApplied && (
                      <span className="text-sm text-gray-500 line-through">
                        ₹{plan.price.toLocaleString("en-IN")}
                      </span>
                    )}
                    <span className="text-2xl sm:text-3xl font-bold text-gray-900">
                      ₹{finalPrice.toLocaleString("en-IN")}
                    </span>
                    {!creditApplied && (
                      <span className="text-sm text-gray-500 line-through">
                        ₹{discount?.regularPrice && discount.regularPrice.toLocaleString("en-IN")}
                      </span>
                    )}
                  </>
                )}
              </div>
              <span className="mt-0.5 text-xs sm:text-sm text-gray-700 font-medium">
                {Number(plan.price) === 0 ? "Free Trial / Plan" : `per ${plan.billingCycle}`}
              </span>
              {/* Mobile-only expand/collapse indicator */}
              <div className="sm:hidden mt-2 text-xs text-blue-600 font-medium flex items-center">
                {isExpanded ? "Tap to collapse" : "Tap to view features"}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className={`ml-1 h-4 w-4 transition-transform ${
                    isExpanded ? "rotate-180" : ""
                  }`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Features list - Only collapsible on mobile */}
        <div className="hidden sm:block p-3 sm:p-4 bg-gray-100/80 backdrop-blur-sm">
          <ul className="space-y-2">
            {plan.features &&
              plan.features.map((feature, index) => (
                <li key={index} className="flex items-start">
                  <Check
                    size={16}
                    className="mt-0.5 mr-2 text-green-700 flex-shrink-0"
                  />
                  <span className="text-gray-800 text-xs sm:text-sm font-medium">
                    {feature}
                  </span>
                </li>
              ))}
          </ul>
        </div>

        {/* Mobile-only collapsible features */}
        <motion.div
          initial="collapsed"
          animate={isExpanded ? "expanded" : "collapsed"}
          variants={{
            expanded: { height: "auto", opacity: 1 },
            collapsed: { height: 0, opacity: 0 },
          }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className="overflow-hidden sm:hidden"
        >
          <div className="p-3 sm:p-4 bg-gray-100/80 backdrop-blur-sm">
            <ul className="space-y-2">
              {plan.features &&
                plan.features.map((feature, index) => (
                  <li key={index} className="flex items-start">
                    <Check
                      size={16}
                      className="mt-0.5 mr-2 text-green-700 flex-shrink-0"
                    />
                    <span className="text-gray-800 text-xs sm:text-sm font-medium">
                      {feature}
                    </span>
                  </li>
                ))}
            </ul>
          </div>
        </motion.div>

        {/* Selection button */}
        <div className="p-3 text-center bg-white/40 backdrop-blur-sm">
          <button
            className={`w-full py-2 sm:py-2.5 rounded-lg transition-colors ${
              selectedPlan === plan.id
                ? "bg-blue-700 text-white"
                : "bg-gray-800/70 text-white hover:bg-gray-800/90"
            }`}
            onClick={(e) => {
              e.stopPropagation();
              onSelect(plan.id);
            }}
          >
            {selectedPlan === plan.id ? "Selected" : "Select Plan"}
          </button>
        </div>

        {/* Selection indicator */}
        {selectedPlan === plan.id && (
          <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-blue-700"></div>
        )}
      </div>
    );
  });
  PlanItem.displayName = "PlanItem";

  // Render functions
  const renderPlanSelection = useCallback(
    () => (
      <>
        <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold drop-shadow-md mx-auto text-center pt-6 sm:pt-10 pb-4 sm:pb-6 z-10 text-white px-4">
          {currentPlan ? "Upgrade Your Plan" : "Choose Your Plan"}
        </h2>
        {noUpgradePlansAvailable ? (
          <div className="flex flex-col items-center justify-center h-64 text-center p-4 sm:p-8">
            <div className="bg-white/80 backdrop-blur-sm p-4 sm:p-6 rounded-xl border border-gray-200 shadow-lg">
              <CheckCircle className="mx-auto h-12 w-12 sm:h-16 sm:w-16 text-green-500 mb-4" />
              <h3 className="text-lg sm:text-xl font-medium text-gray-900 mb-2">
                You're Already on Our Best Plan!
              </h3>
              <p className="text-sm sm:text-base text-gray-600">
                You're currently subscribed to our top-tier plan. There are no
                higher plans available for upgrade at this time.
              </p>
            </div>
          </div>
        ) : (
          <div className="overflow-y-auto flex-grow relative z-10 px-3 sm:px-6 md:px-12 min-h-[60%]">
            {loading ? (
              <div className="flex justify-center items-center h-60">
                <Loader className="animate-spin text-blue-500" size={40} />
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mx-auto w-full max-w-7xl">
                {filteredPlans.map((plan: any) => (
                  <div key={plan.id} className="w-full">
                    <PlanItem
                      plan={plan}
                      upgradeCredit={upgradeCredit}
                      selectedPlan={selectedPlan}
                      onSelect={handleSelectPlan}
                      height={height}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        {/* Actions - Fixed at bottom */}
        <div className="p-4 sm:p-8 flex flex-col sm:flex-row justify-between items-center gap-4 flex-shrink-0 relative z-10 max-w-5xl mx-auto w-full">
          {currentPlan && (
            <button
              onClick={handleSkip}
              className="w-full sm:w-auto px-6 sm:px-8 py-3 border border-gray-800/40 rounded-lg text-gray-900 bg-white/40 hover:bg-white/50 transition-colors backdrop-blur-sm text-base font-medium"
            >
              {currentPlan && "Back"}
            </button>
          )}

          {!noUpgradePlansAvailable && selectedPlan  && (
            <button
              onClick={handleProceedToPayment}
              disabled={loading || paymentLoading}
              className="w-full sm:w-auto px-6 sm:px-8 py-3 rounded-lg bg-blue-700 text-white flex items-center justify-center gap-2 hover:bg-blue-800 min-w-[220px] text-base font-semibold shadow-md"
            >
              {paymentLoading ? (
                <>
                  <Loader className="animate-spin h-5 w-5" />
                  Activating...
                </>
              ) : getCurrentPlan() && (Number(getCurrentPlan()?.price) === 0 || getCurrentPlan()?.billingCycle === "free") ? (
                <>
                  Activate Free Plan
                  <CheckCircle size={18} />
                </>
              ) : (
                <>
                  Proceed to Payment
                  <ChevronRight size={18} />
                </>
              )}
            </button>
          )}
        </div>
      </>
    ),
    [
      loading,
      filteredPlans,
      noUpgradePlansAvailable,
      upgradeCredit,
      currentPlan,
      handleProceedToPayment,
      handleSkip,
      selectedPlan,
      handleSelectPlan,
      height,
      expandedPlan,
    ]
  );

  const renderPaymentForm = useCallback(() => {
    const selectedPlanDetails = getCurrentPlan();

    // Calculate discount information
    const calculateDiscount = () => {
      if (
        !selectedPlanDetails ||
        selectedPlanDetails.billingCycle === "monthly"
      ) {
        return null;
      }

      let totalMonths = 1;
      let discountPercentage = 0;
      let monthlyBasePrice = 999; // Base monthly price

      // Determine months based on billing cycle
      if (selectedPlanDetails.billingCycle === "3 months") {
        totalMonths = 3;
        discountPercentage = 10;
      } else if (selectedPlanDetails.billingCycle === "6 months") {
        totalMonths = 6;
        discountPercentage = 20;
      } else if (selectedPlanDetails.billingCycle === "1 year") {
        totalMonths = 12;
        discountPercentage = 17;
      }

      const regularPrice = monthlyBasePrice * totalMonths;
      const savings = regularPrice - selectedPlanDetails.price;
      const monthlyPrice = selectedPlanDetails.price / totalMonths;

      return {
        regularPrice,
        savings,
        discountPercentage,
        monthlyPrice,
        totalMonths,
      };
    };

    const discount = calculateDiscount();

    // Calculate final price after credit
    const originalPrice = selectedPlanDetails?.price || 0;
    const finalPrice = Math.max(originalPrice - upgradeCredit, 0);

    // Use dynamic GST rate from Redux store
    const gstAmount = Math.round(finalPrice * (gstRate / 100));
    const totalAmount = finalPrice + gstAmount;

    // If final price is 0 or very low, show free upgrade option
    if (finalPrice <= 10) {
      // Using 10 rupees as minimum threshold
      return (
        <div className="flex flex-col items-center justify-center h-full p-8 text-center">
          <div className="bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-800/30 rounded-xl p-8 max-w-xl">
            <CheckCircle className="w-16 h-16 mx-auto text-green-500 mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              Free Upgrade Available!
            </h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              You have enough credit from your current plan to upgrade at no
              additional cost.
            </p>
            <button
              onClick={async () => {
                try {
                  await dispatch(
                    subscribeToPlan({
                      planId: selectedPlan,
                      upgradeCredit,
                      isFreeUpgrade: true,
                    } as any)
                  ).unwrap();
                  setCurrentStep("confirmation");
                } catch (error) {
                  console.error("Free upgrade failed:", error);
                }
              }}
              className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg"
            >
              Complete Free Upgrade
            </button>
          </div>
        </div>
      );
    }

    return (
      <>
        <div className="flex items-center gap-3 px-4 sm:px-8 pt-6 sm:pt-10 pb-4 sm:pb-6 z-10 relative">
          <button
            onClick={handleBackToPlans}
            className="p-2 rounded-full bg-white/80 hover:bg-white backdrop-blur-sm text-gray-800 transition-colors"
          >
            <ArrowLeft size={18} />
          </button>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold drop-shadow-md z-10 text-white">
            Complete Your Subscription
          </h2>
        </div>

        <div className="overflow-y-auto flex-grow relative z-10 px-4 sm:px-6 md:px-12 py-4">
          <div className="max-w-4xl mx-auto grid grid-cols-1 gap-6 sm:gap-8">
            {/* Left panel - Plan summary */}
            <div className="lg:col-span-1">
              <div className="bg-white/80 backdrop-blur-sm p-4 sm:p-6 rounded-xl border border-gray-300/50 shadow-lg">
                <h3 className="font-semibold text-lg mb-4 text-gray-900">
                  Order Summary
                </h3>
                <div className="flex items-center gap-3 border-b border-gray-200 pb-4 mb-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Tag size={20} className="text-blue-700" />
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">
                      {selectedPlanDetails?.name} Plan
                    </h4>
                    <p className="text-sm text-gray-600">
                      {selectedPlanDetails?.billingCycle} subscription
                    </p>
                  </div>
                </div>

                <div className="space-y-3 text-sm text-gray-700">
                  {/* Show original plan price */}
                  <div className="flex justify-between">
                    <span>Plan price</span>
                    <span>₹{originalPrice.toLocaleString("en-IN")}</span>
                  </div>

                  {/* Show credit applied from current subscription */}
                  {upgradeCredit > 0 && (
                    <div className="flex justify-between text-green-600 font-medium">
                      <span>Credit from current plan</span>
                      <span>- ₹{upgradeCredit.toLocaleString("en-IN")}</span>
                    </div>
                  )}

                  {/* Show subtotal after credit */}
                  <div className="flex justify-between font-medium">
                    <span>Subtotal</span>
                    <span>₹{finalPrice.toLocaleString("en-IN")}</span>
                  </div>

                  {/* GST calculation on final price with dynamic rate */}
                  <div className="flex justify-between">
                    <span>GST ({gstRate}%)</span>
                    <span>₹{gstAmount.toLocaleString("en-IN")}</span>
                  </div>

                  {/* Total amount */}
                  <div className="border-t border-gray-200 pt-3 mt-3 flex justify-between font-medium text-gray-900">
                    <span>Total amount</span>
                    <span>₹{totalAmount.toLocaleString("en-IN")}</span>
                  </div>

                  {/* Display per month cost for better clarity */}
                  {discount && (
                    <div className="bg-blue-50 p-3 rounded-lg mt-3">
                      <p className="text-blue-700 text-xs font-medium text-center">
                        Effective monthly cost:
                        <span className="font-bold ml-1">
                          ₹
                          {Math.round(discount.monthlyPrice).toLocaleString(
                            "en-IN"
                          )}
                        </span>
                        <span className="block mt-1">
                          You save ₹{discount.savings.toLocaleString("en-IN")}{" "}
                          compared to monthly billing
                        </span>
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right panel - Razorpay payment */}
            <div className="lg:col-span-1 flex flex-col justify-center items-center">
              <form onSubmit={handlePaymentSubmit} className="w-full">
                <button
                  type="submit"
                  disabled={paymentLoading}
                  className="w-full py-3 px-4 bg-blue-700 text-white rounded-lg hover:bg-blue-800 flex items-center justify-center gap-2 text-base sm:text-lg"
                >
                  {paymentLoading ? (
                    <>
                      <svg
                        className="animate-spin h-4 w-4 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      Processing...
                    </>
                  ) : (
                    <>
                      <Lock size={16} />
                      Pay with Razorpay ₹{totalAmount.toLocaleString("en-IN")}
                    </>
                  )}
                </button>
                <div className="mt-4 text-center text-xs text-gray-500 flex items-center justify-center">
                  <Lock size={12} className="mr-1" />
                  Your payment is secure with Razorpay
                </div>
              </form>
            </div>
          </div>
        </div>
      </>
    );
  }, [
    getCurrentPlan,
    handleBackToPlans,
    handlePaymentSubmit,
    paymentLoading,
    upgradeCredit,
    gstRate,
    selectedPlan,
    dispatch,
  ]);

  const renderConfirmation = useCallback(() => {
    const selectedPlanDetails = getCurrentPlan();
    const finalPrice = Math.max(
      (selectedPlanDetails?.price || 0) - upgradeCredit,
      0
    );
    const totalWithGST = Math.round(finalPrice * (1 + gstRate / 100));

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center justify-center h-full px-4 sm:px-6 pt-6 sm:pt-10 pb-4 sm:pb-6 z-20 relative max-w-xl mx-auto"
      >
        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-green-100 flex items-center justify-center mb-4 sm:mb-6">
          <CheckCircle size={40} className="text-green-600" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3 sm:mb-4 text-center">
          Payment Successful!
        </h2>
        <p className="text-sm sm:text-base text-gray-700 text-center mb-6 sm:mb-8">
          Thank you for subscribing to our {selectedPlanDetails?.name} plan.
          Your subscription is now active.
        </p>
        <div className="bg-white/80 backdrop-blur-sm border border-gray-200 rounded-xl p-4 sm:p-6 w-full shadow-lg mb-6 sm:mb-8">
          <h3 className="font-medium text-gray-900 mb-3 sm:mb-4 text-center">
            Subscription Details
          </h3>
          <div className="space-y-3 sm:space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-gray-100">
              <span className="text-sm sm:text-base text-gray-600">Plan</span>
              <span className="text-sm sm:text-base font-medium text-gray-900">
                {selectedPlanDetails?.name}
              </span>
            </div>
            <div className="flex justify-between items-center pb-2 border-b border-gray-100">
              <span className="text-sm sm:text-base text-gray-600">
                Duration
              </span>
              <span className="text-sm sm:text-base font-medium text-gray-900">
                {selectedPlanDetails?.billingCycle}
              </span>
            </div>
            <div className="flex justify-between items-center pb-2 border-b border-gray-100">
              <span className="text-sm sm:text-base text-gray-600">
                Amount Paid
              </span>
              <span className="text-sm sm:text-base font-medium text-gray-900">
                ₹{totalWithGST.toLocaleString("en-IN")}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm sm:text-base text-gray-600">
                Transaction ID
              </span>
              <span className="text-sm sm:text-base font-medium text-gray-900">
                TXN{Math.floor(Math.random() * 1000000)}
              </span>
            </div>
          </div>
        </div>
        <button
          onClick={handleCompleteSubscription}
          className="w-full sm:w-auto px-6 sm:px-8 py-3 rounded-lg bg-blue-700 text-white flex items-center justify-center gap-2 hover:bg-blue-800 min-w-[220px] text-base"
        >
          Continue to Dashboard
          <ChevronRight size={18} />
        </button>
      </motion.div>
    );
  }, [getCurrentPlan, handleCompleteSubscription, upgradeCredit, gstRate]);

  if (!isOpen) return null;

  // Calculate dialog container styles based on props
  const dialogStyles = {
    width: fullScreen
      ? "100%"
      : width || (typeof window !== "undefined" && window.innerWidth < 640)
      ? "95%"
      : "80%",
    height: fullScreen ? "100%" : height || "100vh",
    maxWidth: fullScreen ? "none" : width ? undefined : "1200px",
    maxHeight: fullScreen ? "none" : height ? undefined : "100vh",
    margin: fullScreen ? "0" : "auto",
    position: "relative" as const,
    borderRadius: fullScreen ? "0" : "12px",
    overflow: "hidden",
  };

  // Calculate container position styles
  const containerStyles = {
    alignItems: fullScreen
      ? "flex-start"
      : position === "center"
      ? "center"
      : "flex-start",
    paddingTop: position === "top" && !fullScreen ? "5vh" : "0",
    overflow: "hidden", // Add overflow hidden here
    display: "flex",
    height: "100%",
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 bg-black bg-opacity-80 flex justify-center -top-0 "
          style={containerStyles}
        >
          <motion.div
            initial={{ opacity: 0, scale: fullScreen ? 1 : 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: fullScreen ? 1 : 0.9 }}
            className="relative flex flex-col  bg-white dark:bg-gray-900  p-0"
            style={dialogStyles}
          >
            {/* Close button - only show when not fullscreen */}
            {!fullScreen && (
              <button
                onClick={onClose}
                className="absolute top-4 right-4 z-50 p-2 rounded-full bg-white/80 hover:bg-white text-gray-800"
              >
                <X size={20} />
              </button>
            )}

            {/* Iridescence background */}
            <div className=" inset-0 z-0 ">
              <Iridescence />
            </div>

            {currentStep === "select-plan" && renderPlanSelection()}
            {currentStep === "payment" && renderPaymentForm()}
            {currentStep === "confirmation" && renderConfirmation()}
          </motion.div>
          {/* Razorpay script */}
          <Script
            src="https://checkout.razorpay.com/v1/checkout.js"
            strategy="afterInteractive"
          />
        </div>
      )}
    </AnimatePresence>
  );
}
