"use client";

import { useAppSelector, useAppDispatch } from "../../hooks/redux";
import { logoutUser } from "../../store/slices/userSlice";
import { toast } from "../../utils/toast";
import { Clock, AlertTriangle, LogOut } from "lucide-react";

export default function PendingApproval() {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.user);

  const handleLogout = async () => {
    try {
      await dispatch(logoutUser());
      toast.success("Successfully logged out");
    } catch (error) {
      toast.error("Error logging out");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div className="w-full max-w-md p-8 space-y-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="p-3 bg-yellow-100 dark:bg-yellow-900/40 rounded-full">
            <Clock className="h-10 w-10 text-yellow-500 dark:text-yellow-400" />
          </div>

          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Account Pending Approval
          </h1>

          <div className="text-gray-600 dark:text-gray-300">
            <p className="mb-4">
              Hello{" "}
              <span className="font-semibold">
                {user?.firstName} {user?.lastName}
              </span>
              , your organization account is currently pending approval from our
              administrators.
            </p>
            <p>
              You will receive an email notification once your account has been
              approved.
            </p>
          </div>

          <div className="p-4 mt-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg flex items-start">
            <AlertTriangle className="h-5 w-5 text-blue-500 dark:text-blue-400 mr-2 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-blue-700 dark:text-blue-300">
              This usually takes 24-48 hours. If you need assistance or have any
              questions, please contact our support team at{" "}
              <a
                href="mailto:texaflowtextile.in@gmail.com"
                className="text-blue-600 dark:text-blue-400 underline"
              >
                texaflowtextile.in@gmail.com
              </a>
              .
            </p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center px-4 py-2 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-md transition-colors duration-200"
        >
          <LogOut className="h-4 w-4 mr-2" />
          Logout
        </button>
      </div>
    </div>
  );
}
