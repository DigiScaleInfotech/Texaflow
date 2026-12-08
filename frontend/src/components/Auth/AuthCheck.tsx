"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAppSelector } from "@/hooks/redux";

interface AuthCheckProps {
  children: React.ReactNode;
  requiredUserType?: "admin" | "vendor" | "both";
}

export default function AuthCheck({
  children,
  requiredUserType = "both",
}: AuthCheckProps) {
  const router = useRouter();
  const pathname = usePathname();

  // Use Redux state instead of localStorage
  const { user, isAuthenticated, isLoading, authChecked } = useAppSelector(
    (state) => state.user
  );

  useEffect(() => {
    // If authentication check is done and user is not authenticated, redirect to login
    if (authChecked && !isAuthenticated) {
      router.push("/auth/login");
      return;
    }

    // If authenticated but user type doesn't match required type, redirect to dashboard
    if (
      authChecked &&
      isAuthenticated &&
      requiredUserType !== "both" &&
      user?.role !== requiredUserType
    ) {
      router.push("/dashboard");
    }
  }, [isAuthenticated, authChecked, user, requiredUserType, router]);

  // Show loading spinner while checking auth
  if (isLoading || !authChecked) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Only render children if authenticated and has the right user type
  const hasRightType =
    requiredUserType === "both" || user?.role === requiredUserType;
  return isAuthenticated && hasRightType ? <>{children}</> : null;
}
