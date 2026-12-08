"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "../../../hooks/redux";
import { loginUser, logoutUser } from "../../../store/slices/userSlice";
import { toast } from "../../../utils/toast";
import { OrganizationStatus } from "../../../types/orgazation";
import { UserRole } from "../../../types/user";
import { Clock } from "lucide-react";

const PENDING_APPROVAL_MESSAGE =
  "Your application is under review. Within 24 hours, the Admin will review and approve your application. Once approved, you will be able to log in.";

export default function LoginPage() {
  const dispatch = useAppDispatch();
  const { isLoading: loading, error } = useAppSelector((state) => state.user);
  const router = useRouter();
  const [formData, setFormData] = useState({
    emailOrUsername: "",
    password: "",
    remember: false,
  });
  const [userType, setUserType] = useState<"admin" | "vendor">("vendor");
  const [showPassword, setShowPassword] = useState(false);
  const [pendingNotice, setPendingNotice] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (pendingNotice) setPendingNotice(null);
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const toggleUserType = () => {
    setUserType(userType === "admin" ? "vendor" : "admin");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPendingNotice(null);

    try {
      console.log("Attempting login with:", {
        emailOrUsername: formData.emailOrUsername,
        userType,
      });

      // Call login API through Redux thunk with userType information
      const resultAction = await dispatch(
        loginUser({
          emailOrUsername: formData.emailOrUsername,
          password: formData.password,
          userType: userType,
          rememberMe: formData.remember,
        })
      );

      if (loginUser.fulfilled.match(resultAction)) {
        const { user, organizationStatus } = resultAction.payload;

        if (organizationStatus === OrganizationStatus.PENDING) {
          await dispatch(logoutUser());
          setPendingNotice(PENDING_APPROVAL_MESSAGE);
          toast.info("Your application will be reviewed and approved within 24 hours.");
          return;
        }

        // Show appropriate toast based on user role
        toast.success(
          `Successfully logged in as ${
            userType === "admin" ? "Administrator" : "Vendor"
          }!`
        );

        console.log("Login successful:", { user, organizationStatus });

        // Force a hard navigation instead of using Next.js router
        if (
          user?.role === UserRole.ADMIN ||
          user?.role === UserRole.SUPER_ADMIN
        ) {
          console.log("Redirecting admin to dashboard...");
          window.location.href = "/dashboard";
        } else if (
          organizationStatus === OrganizationStatus.BLOCKED ||
          organizationStatus === OrganizationStatus.REJECTED
        ) {
          console.log("Redirecting vendor to blocked account...");
          window.location.href = "/account-blocked";
        } else {
          // Approved vendors
          console.log("Redirecting vendor to dashboard...");
          window.location.href = "/dashboard";
        }
      } else if (loginUser.rejected.match(resultAction)) {
        const payloadMessage =
          typeof resultAction.payload === "string" ? resultAction.payload : "";
        const isPending =
          payloadMessage.toLowerCase().includes("under review") ||
          payloadMessage.toLowerCase().includes("24 hours") ||
          payloadMessage.toLowerCase().includes("approve");

        if (isPending) {
          setPendingNotice(payloadMessage || PENDING_APPROVAL_MESSAGE);
          toast.info("Your application will be reviewed and approved within 24 hours.");
        } else {
          console.error("Login rejected:", resultAction.payload);
          toast.error(
            userType === "admin"
              ? "Administrator login failed. Please check your credentials."
              : "Vendor login failed. Please check your credentials."
          );
        }
      }
    } catch (error) {
      console.error("Login error:", error);
      // Different error messages based on user type
      toast.error(
        userType === "admin"
          ? "Administrator login failed. Please check your credentials."
          : "Vendor login failed. Please check your credentials."
      );
    }
  };

  return (
    <div className="glass-card p-8 rounded-xl shadow-lg bg-white dark:bg-[#212836] border border-gray-300 dark:border-gray-600">
      {/* Enhanced Toggle Switch with better animation */}
      

      <h2 className="text-2xl font-bold mb-6 text-center text-gray-800 dark:text-gray-100">
        {userType === "admin" ? "Admin Login" : "Vendor Login"}
      </h2>

      {pendingNotice ? (
        <div className="mb-4 p-4 rounded-xl bg-amber-50 dark:bg-amber-900/25 border border-amber-300 dark:border-amber-700/70 text-amber-900 dark:text-amber-200 flex items-start gap-3">
          <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="text-sm leading-relaxed">
            <p className="font-semibold mb-0.5">Pending Admin Approval</p>
            <p>{pendingNotice}</p>
          </div>
        </div>
      ) : (
        error && (
          <div className="mb-4 p-3 bg-red-100 dark:bg-red-800/50 border border-red-300 dark:border-red-700 text-red-700 dark:text-red-300 rounded">
            {error}
          </div>
        )
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="emailOrUsername"
            className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-200"
          >
            Email or Username
          </label>
          <input
            type="text"
            id="emailOrUsername"
            name="emailOrUsername"
            value={formData.emailOrUsername}
            onChange={handleChange}
            className="w-full p-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded text-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:outline-none placeholder-gray-400"
            required
            placeholder={`Enter your ${
              userType === "admin" ? "admin" : "vendor"
            } email or username`}
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-200"
          >
            Password
          </label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="w-full p-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded text-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:outline-none placeholder-gray-400"
              required
              placeholder="Enter your password"
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-sm text-gray-600 dark:text-gray-400 hover:text-blue-500 dark:hover:text-blue-300"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                  className="w-5 h-5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88"
                  />
                </svg>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                  className="w-5 h-5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>

        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <input
              type="checkbox"
              id="remember"
              onChange={(e) =>
                setFormData({ ...formData, remember: e.target.checked })
              }
              className="h-4 w-4 rounded bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-blue-500 focus:ring-blue-500"
            />
            <label
              htmlFor="remember"
              className="ml-2 block text-sm text-gray-700 dark:text-gray-200"
            >
              Remember me
            </label>
          </div>

          <Link
            href="/auth/forgot-password"
            className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-300"
          >
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`w-full py-2 px-4 rounded bg-blue-600 border border-blue-500 text-white font-medium transition-all duration-200 ${
            loading
              ? "opacity-70 cursor-not-allowed"
              : "hover:bg-blue-700 hover:shadow-lg"
          }`}
        >
          {loading ? (
            <span className="flex items-center justify-center">
              <svg
                className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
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
              Logging in...
            </span>
          ) : (
            "Log In"
          )}
        </button>
      </form>
      {userType !== "admin" && (
        <div className="mt-6 text-center">
          <p className="text-gray-700 dark:text-gray-300">
            Don't have a vendor account?
            <Link
              href={"/auth/vendor/register"}
              className="text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-300"
            >
              Register as Vendor
            </Link>
          </p>
        </div>
      )}
    </div>
  );
}
