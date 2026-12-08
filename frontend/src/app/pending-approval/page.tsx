"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAppSelector, useAppDispatch } from "../../hooks/redux";
import { logoutUser, refreshUserData } from "../../store/slices/userSlice";
import { toast } from "../../utils/toast";
import { Clock, LogOut, RefreshCw } from "lucide-react";
import apiService from "../../utils/api";
import { OrganizationStatus } from "../../types/orgazation";

export default function PendingApprovalPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user, isAuthenticated, organizationStatus } = useAppSelector(
    (state) => state.user
  );
  const [isChecking, setIsChecking] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace("/auth/login");
    }

    // If user is approved, redirect to dashboard
    if (organizationStatus === OrganizationStatus.APPROVED) {
      router.replace("/dashboard");
    }
  }, [isAuthenticated, organizationStatus, router]);

  const handleLogout = async () => {
    try {
      await dispatch(logoutUser());
      toast.success("Successfully logged out");
      router.push("/auth/login");
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Error logging out");
    }
  };

  const checkApplicationStatus = async () => {
    try {
      setIsChecking(true);
      // Get fresh user data from the server
      const result = await dispatch(refreshUserData()).unwrap();

      // Check if status has changed
      if (result.organizationStatus === OrganizationStatus.APPROVED) {
        toast.success("Your application has been approved!");
        router.push("/dashboard");
      } else if (result.organizationStatus === OrganizationStatus.REJECTED) {
        toast.error("Your application has been rejected.");
        router.push("/account-blocked");
      } else {
        toast.info("Your application is still under review.");
      }
    } catch (error) {
      console.error("Status check error:", error);
      toast.error("Failed to check application status");
    } finally {
      setIsChecking(false);
    }
  };

  const handleRefreshStatus = () => {
    checkApplicationStatus();
  };

  if (!isAuthenticated) {
    return null; // Don't render anything if not authenticated
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div className="w-full max-w-md p-8 space-y-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="p-3 bg-yellow-100 dark:bg-yellow-900/40 rounded-full">
            <Clock className="h-10 w-10 text-yellow-500" />
          </div>

          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Application Pending Approval
          </h1>

          <div className="text-gray-600 dark:text-gray-300">
            <p className="mb-4">
              Hello{" "}
              <span className="font-semibold">
                {user?.firstName} {user?.lastName}
              </span>
              , your application is currently under review.
            </p>
            <p>
              Our team is reviewing your vendor application. You will be able to
              access the dashboard once your application is approved.
            </p>
          </div>

          <div className="p-4 mt-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <p className="text-sm text-blue-700 dark:text-blue-300">
              Within 24 hours, the Admin will review and approve your
              application. We&apos;ll notify you by email once approved.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <button
            onClick={handleRefreshStatus}
            disabled={isChecking}
            className="w-full flex items-center justify-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors duration-200 disabled:opacity-50"
          >
            <RefreshCw
              className={`h-4 w-4 mr-2 ${isChecking ? "animate-spin" : ""}`}
            />
            {isChecking ? "Checking Status..." : "Check Application Status"}
          </button>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center px-4 py-2 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-md transition-colors duration-200"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}
