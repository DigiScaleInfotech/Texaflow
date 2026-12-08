"use client";
import React from "react";
import { apiService } from "@/utils/api";
import { useParams, useSearchParams } from "next/navigation";
import { CheckCircle, XCircle, Loader2, Mail } from "lucide-react";
import { toast } from "@/utils/toast";

// Define type for resendStatus
type ResendStatus = {
  success: boolean;
  message: string;
} | null;

const VerifyEmailPage = () => {
  const [verificationStatus, setVerificationStatus] =
    React.useState("checking");
  const [isResending, setIsResending] = React.useState(false);
  const [resendStatus, setResendStatus] = React.useState<ResendStatus>(null);

  // Get URL parameters correctly - Next.js uses different approaches for different routing types
  const params = useParams(); // For dynamic route segments like /verify/[token]
  const searchParams = useSearchParams(); // For query parameters like ?email=user@example.com

  // Get token from either dynamic route or query parameter
  const token = params?.token || searchParams?.get("token");
  // Get email from query parameter
  const email = searchParams?.get("email");

  console.log("Params:", params);
  console.log(
    "Search Params:",
    Object.fromEntries(searchParams?.entries() || [])
  );
  console.log("Token:", token);
  console.log("Email:", email);

  const verifyEmail = async () => {
    if (!token) {
      setVerificationStatus("failed");
      return;
    }

    try {
      const response = await apiService.get(
        `/auth/verify-email/${token}?email=${email}`
      );

      console.log("Verification Response:", response);
      if (response.message === "Email verified successfully") {
        setVerificationStatus("verified");
      } else {
        setVerificationStatus("failed");
      }
    } catch (error) {
      console.error("Error verifying email:", error);
      setVerificationStatus("failed");
    }
  };

  const handleResendEmail = async () => {
    if (!email) {
      toast.error("Email address not found");
      return;
    }

    setIsResending(true);
    setResendStatus(null);

    try {
      const response = await apiService.post(
        "/auth/resend-verification-email",
        { email }
      );

      // Fix: Properly check API response structure
      if (response && (response.status === 200 || response.success)) {
        setResendStatus({
          success: true,
          message:
            "Verification email sent successfully. Please check your inbox.",
        });
        toast.success("Verification email sent successfully");
      } else {
        setResendStatus({
          success: false,
          message: "Failed to resend verification email. Please try again.",
        });
        toast.success("Failed to resend verification email");
      }
    } catch (error) {
      console.error("Error resending verification email:", error);
      setResendStatus({
        success: false,
        message: "Error sending verification email. Please try again later.",
      });
      toast.success("Error sending verification email");
    } finally {
      setIsResending(false);
    }
  };

  React.useEffect(() => {
    verifyEmail();
  }, [token]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
        <div className="bg-blue-600 dark:bg-blue-700 p-6 text-center">
          <h1 className="text-2xl font-bold text-white">Email Verification</h1>
        </div>

        <div className="p-6 md:p-8">
          {verificationStatus === "checking" && (
            <div className="flex flex-col items-center text-center py-6">
              <Loader2 className="w-12 h-12 text-blue-500 dark:text-blue-400 animate-spin mb-4" />
              <p className="text-gray-700 dark:text-gray-300 text-lg">
                Verifying your email address...
              </p>
              <p className="text-gray-500 dark:text-gray-400 text-sm mt-2">
                This should only take a moment.
              </p>
            </div>
          )}

          {verificationStatus === "verified" && (
            <div className="flex flex-col items-center text-center py-6">
              <CheckCircle className="w-16 h-16 text-green-500 dark:text-green-400 mb-4" />
              <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-2">
                Email Verified!
              </h2>
              <p className="text-green-600 dark:text-green-400 mb-6">
                Your email has been successfully verified.
              </p>
              <div className="mt-4 w-full">
                <a
                  href="/login"
                  className="w-full block py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg text-center transition-colors"
                >
                  Continue to Login
                </a>
              </div>
            </div>
          )}

          {verificationStatus === "failed" && (
            <div className="flex flex-col items-center text-center py-6">
              <XCircle className="w-16 h-16 text-red-500 dark:text-red-400 mb-4" />
              <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-2">
                Verification Failed
              </h2>
              <p className="text-red-600 dark:text-red-400 mb-6">
                The verification link appears to be invalid or expired.
              </p>

              {!resendStatus && (
                <button
                  onClick={handleResendEmail}
                  disabled={isResending || !email}
                  className={`flex items-center justify-center w-full py-2.5 px-4 rounded-lg font-medium transition-colors ${
                    isResending || !email
                      ? "bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed"
                      : "bg-blue-600 hover:bg-blue-700 text-white"
                  }`}
                >
                  {isResending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Mail className="w-4 h-4 mr-2" />
                      Resend Verification Email
                    </>
                  )}
                </button>
              )}

              {!email && !resendStatus && (
                <p className="mt-2 text-sm text-amber-600 dark:text-amber-400">
                  Your email address is missing from the verification link.
                </p>
              )}

              {resendStatus && (
                <div
                  className={`mt-4 p-3 rounded-lg w-full ${
                    resendStatus.success
                      ? "bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-300 border border-green-200 dark:border-green-800/30"
                      : "bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-300 border border-red-200 dark:border-red-800/30"
                  }`}
                >
                  <p className="text-sm">{resendStatus.message}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VerifyEmailPage;
