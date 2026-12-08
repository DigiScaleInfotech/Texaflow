"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  HelpCircle,
  MessageSquare,
  Clock,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { useAppSelector } from "@/hooks/redux";
import { UserRole } from "@/types/user";
import VendorSupportForm from "@/components/vendor/VendorSupportForm";
import Link from "next/link";

export default function SupportPage() {
  const router = useRouter();
  const { user } = useAppSelector((state) => state.user);
  const isVendor = user?.role === UserRole.VENDOR;

  // Redirect non-vendors to dashboard
  useEffect(() => {
    if (user && !isVendor) {
      router.push("/dashboard");
    }
  }, [user, isVendor, router]);

  if (!user || !isVendor) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-blue-500"></div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div className="flex justify-between items-center max-sm:flex-col max-sm:gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
            Support Center
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Contact our team with any questions or issues you may have
          </p>
        </div>

        {/* Add this link to message history */}
        <Link
          href="/support/message-history"
          className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 hover:bg-gray-50 dark:hover:bg-gray-700 max-sm:hidden"
        >
          <MessageSquare size={16} />
          View Message History
        </Link>

        <Link
          href="/support/message-history"
          className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium transition-colors  items-center gap-2 hover:bg-gray-50 dark:hover:bg-gray-700 hidden max-sm:flex mb-0"
        >
          <MessageSquare size={20} />
          View Message History
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <VendorSupportForm />
          <div className="glass-card rounded-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Clock size={20} />
              Support Hours
            </h3>
            <div className="space-y-3 ">
              <div className="flex items-center">
                <div className="w-1/2 text-gray-700 dark:text-gray-300">
                  Monday - Friday:
                </div>
                <div className="w-1/2 text-right text-gray-900 dark:text-white font-medium">
                  9:00 AM - 6:00 PM
                </div>
              </div>
              <div className="flex items-center">
                <div className="w-1/2 text-gray-700 dark:text-gray-300">
                  Saturday:
                </div>
                <div className="w-1/2 text-right text-gray-900 dark:text-white font-medium">
                  10:00 AM - 2:00 PM
                </div>
              </div>
              <div className="flex items-center">
                <div className="w-1/2 text-gray-700 dark:text-gray-300">
                  Sunday:
                </div>
                <div className="w-1/2 text-right text-gray-900 dark:text-white font-medium">
                  Closed
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 text-center">
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  All times are in Indian Standard Time (IST)
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-card rounded-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <HelpCircle size={20} />
              Common Questions
            </h3>
            <div className="space-y-4">
              <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <h4 className="font-medium text-blue-800 dark:text-blue-400 mb-1">
                  How do I update my product inventory?
                </h4>
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  Navigate to the Inventory section and select the product you
                  wish to update.
                </p>
              </div>

              <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <h4 className="font-medium text-blue-800 dark:text-blue-400 mb-1">
                  How do I manage my subscription?
                </h4>
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  Go to the Subscription page to view your current plan and
                  payment history.
                </p>
              </div>

              <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <h4 className="font-medium text-blue-800 dark:text-blue-400 mb-1">
                  What payment methods do you accept?
                </h4>
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  We accept credit/debit cards, UPI, and bank transfers for
                  subscription payments.
                </p>
              </div>
            </div>
          </div>

      
        </div>
      </div>
    </motion.div>
  );
}
