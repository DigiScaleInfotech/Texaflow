import React from "react";
import { CheckCircle, CalendarIcon, CreditCard, Clock } from "lucide-react";

interface FeatureProps {
  text: string;
  highlighted?: boolean;
}

const Feature: React.FC<FeatureProps> = ({ text, highlighted = false }) => (
  <div className="flex items-center gap-2">
    <CheckCircle
      size={18}
      className={highlighted ? "text-green-500" : "text-gray-400"}
    />
    <span className="text-sm text-gray-700 dark:text-gray-300">{text}</span>
  </div>
);

interface SubscriptionCardProps {
  title: string;
  status?: "active" | "inactive" | "expired";
  price?: string | number;
  billingCycle?: string;
  startDate?: string | Date;
  endDate?: string | Date;
  daysRemaining?: number;
  valueUsed?: number;
  valueRemaining?: number;
  percentageUsed?: number;
  features?: string[];
  isCurrentPlan?: boolean;
  onUpgrade?: () => void;
  className?: string;
}

const SubscriptionCard: React.FC<SubscriptionCardProps> = ({
  title,
  status = "inactive",
  price = "9999.00",
  billingCycle = "1 year",
  startDate,
  endDate,
  daysRemaining = 0,
  valueUsed = 0,
  valueRemaining = 0,
  percentageUsed = 0,
  features = [],
  isCurrentPlan = false,
  onUpgrade,
  className = "",
}) => {
  // Format dates for display
  const formatDate = (date: string | Date | undefined) => {
    if (!date) return "N/A";
    const d = new Date(date);
    return d.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Format price for display
  const formattedPrice =
    typeof price === "number" ? `₹${price.toLocaleString()}` : price;

  return (
    <div
      className={`bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm ${className}`}
    >
      {/* Header */}
      <div className="flex justify-between items-center p-6 pb-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            {title}
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Your current subscription details
          </p>
        </div>
        <span
          className={`px-2 py-1 text-xs font-medium rounded-full ${
            status === "active"
              ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400"
              : "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400"
          }`}
        >
          {status}
        </span>
      </div>

      {/* Main content with grid layout */}
      <div className="px-6">
        {/* Key details grid - Enhanced with better styling and borders */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex items-start gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors group">
            <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-blue-500 group-hover:bg-blue-100 dark:group-hover:bg-blue-800/30 transition-colors">
              <CreditCard size={20} />
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                Price
              </p>
              <p className="font-semibold text-lg text-gray-900 dark:text-white">
                {formattedPrice}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors group">
            <div className="p-2 bg-purple-50 dark:bg-purple-900/20 rounded-lg text-purple-500 group-hover:bg-purple-100 dark:group-hover:bg-purple-800/30 transition-colors">
              <Clock size={20} />
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                Billing Cycle
              </p>
              <p className="font-semibold text-lg text-gray-900 dark:text-white">
                {billingCycle}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors group">
            <div className="p-2 bg-green-50 dark:bg-green-900/20 rounded-lg text-green-500 group-hover:bg-green-100 dark:group-hover:bg-green-800/30 transition-colors">
              <CalendarIcon size={20} />
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                Start Date
              </p>
              <p className="font-semibold text-gray-900 dark:text-white">
                {formatDate(startDate)}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors group">
            <div className="p-2 bg-amber-50 dark:bg-amber-900/20 rounded-lg text-amber-500 group-hover:bg-amber-100 dark:group-hover:bg-amber-800/30 transition-colors">
              <CalendarIcon size={20} />
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                End Date
              </p>
              <p className="font-semibold text-gray-900 dark:text-white">
                {formatDate(endDate)}
              </p>
            </div>
          </div>
        </div>

        {/* Subscription Period */}
        <div className="mt-6">
          <div className="flex justify-between mb-1">
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Subscription Period
            </span>
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {daysRemaining} days remaining
            </span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
            <div
              className="h-2.5 rounded-full bg-blue-500"
              style={{ width: `${100 - (daysRemaining / 365) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Subscription Value */}
        <div className="mt-6">
          <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-4">
            Subscription Value
          </h3>

          <div className="grid grid-cols-2 gap-4 mb-2">
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Value Used
              </p>
              <p className="font-medium text-gray-900 dark:text-white">
                ₹{valueUsed.toLocaleString()}{" "}
                <span className="text-xs text-gray-500">Savings</span>
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Value Remaining
              </p>
              <p className="font-medium text-blue-600 dark:text-blue-400">
                ₹{valueRemaining.toLocaleString()}
              </p>
            </div>
          </div>

          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div
              className="h-2 rounded-full bg-green-500"
              style={{ width: `${percentageUsed}%` }}
            ></div>
          </div>

          <div className="flex justify-between text-xs mt-1">
            <span className="text-green-600 dark:text-green-400">
              Total Savings: ₹43
            </span>
            <span className="text-gray-500 dark:text-gray-400">
              {percentageUsed.toFixed(1)}% of plan period used
            </span>
          </div>
        </div>

        {/* Features */}
        <div className="mt-6">
          <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
            Plan Features
          </h3>
          <div className="space-y-3">
            {features.map((feature, index) => (
              <Feature key={index} text={feature} highlighted={true} />
            ))}
          </div>
        </div>

        {/* Action button */}
        <div className="mt-6 pb-6">
          {isCurrentPlan ? (
            <div className="flex items-center justify-center py-2 px-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
              <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
              <span className="text-sm font-medium text-green-700 dark:text-green-400">
                You're on our premium plan
              </span>
            </div>
          ) : (
            <button
              onClick={onUpgrade}
              className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
            >
              Upgrade Plan
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default SubscriptionCard;
