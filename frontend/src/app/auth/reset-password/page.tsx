"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { authAPI } from "../../../utils/api";
import { toast } from "../../../utils/toast";

export default function ResetPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [token, setToken] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isSetupMode = searchParams?.get("mode") === "setup";

  useEffect(() => {
    // Get token and email from URL
    const tokenParam = searchParams?.get("token");
    const emailParam = searchParams?.get("email");

    if (tokenParam) {
      setToken(tokenParam);
    }

    if (emailParam) {
      setEmail(emailParam);
    }
  }, [searchParams]);

  const validateForm = () => {
    if (!token || !email) {
      setError("Invalid reset link. Please request a new password reset.");
      return false;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters long");
      return false;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      if (token && email) {
        await authAPI.resetPassword(token, email, password);
        setIsSubmitted(true);
        toast.success(
          isSetupMode
            ? "Account activated! You can now log in with your new password."
            : "Password reset successful! You can now log in with your new password."
        );
      }
    } catch (err: any) {
      const errorMessage =
        err?.message ||
        err?.response?.data?.message ||
        "Failed to reset password";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="glass-card p-8 rounded-xl shadow-lg bg-white dark:bg-[#212836] border border-gray-300 dark:border-gray-600">
      <h2 className="text-2xl font-bold mb-2 text-center text-gray-800 dark:text-gray-100">
        {isSetupMode ? "Activate Your TexaFlow Account" : "Reset Password"}
      </h2>
      {isSetupMode && (
        <p className="text-xs text-center text-emerald-600 dark:text-emerald-400 font-medium mb-5">
          Your vendor application is approved — set a strong password below to sign in.
        </p>
      )}
      {!isSetupMode && <div className="mb-4" />}

      {!token || !email ? (
        <div className="text-center">
          <div className="mb-4 p-4 bg-yellow-100 dark:bg-yellow-800/50 border border-yellow-300 dark:border-yellow-700 text-yellow-700 dark:text-yellow-300 rounded">
            {isSetupMode
              ? "This account setup link is invalid or expired. Request a new password setup link via Forgot Password."
              : "Invalid reset link. Please request a new password reset."}
          </div>
          <Link
            href="/auth/forgot-password"
            className="text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-300"
          >
            {isSetupMode ? "Set Password via Email" : "Request Password Reset"}
          </Link>
        </div>
      ) : isSubmitted ? (
        <div className="text-center">
          <div className="mb-4 p-4 bg-green-100 dark:bg-green-800/50 border border-green-300 dark:border-green-700 text-green-700 dark:text-green-300 rounded">
            {isSetupMode
              ? "Your password has been saved! Your account is now active and encrypted."
              : "Your password has been reset successfully."}
          </div>
          <Link
            href="/auth/login"
            className="inline-block px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm transition-colors"
          >
            Log In to Vendor Portal
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <p className="mb-4 text-sm text-gray-600 dark:text-gray-300">
            {isSetupMode
              ? "Choose a secure password (minimum 8 characters) to complete your vendor onboarding."
              : "Create a new password for your account."}
          </p>

          {error && (
            <div className="mb-4 p-3 bg-red-100 dark:bg-red-800/50 border border-red-300 dark:border-red-700 text-red-700 dark:text-red-300 rounded">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-200"
            >
              Email Address
            </label>
            <input
              type="email"
              id="email"
              value={email || ""}
              readOnly
              className="w-full p-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded text-gray-500 dark:text-gray-400 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-200"
            >
              New Password
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded text-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              required
              placeholder="Enter new password"
              minLength={8}
            />
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-200"
            >
              Confirm New Password
            </label>
            <input
              type="password"
              id="confirmPassword"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full p-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded text-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              required
              placeholder="Confirm your password"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className={`w-full py-2 px-4 rounded bg-blue-600 border border-blue-500 text-white font-medium transition-all duration-200 ${
              isLoading
                ? "opacity-70 cursor-not-allowed"
                : "hover:bg-blue-700 hover:shadow-lg"
            }`}
          >
            {isLoading ? (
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
                {isSetupMode ? "Activating Account..." : "Resetting Password..."}
              </span>
            ) : isSetupMode ? (
              "Set Password & Activate Account"
            ) : (
              "Reset Password"
            )}
          </button>

          <div className="mt-6 text-center">
            <Link
              href="/auth/login"
              className="text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-300"
            >
              Back to Login
            </Link>
          </div>
        </form>
      )}
    </div>
  );
}
