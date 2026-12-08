"use client";

import { useAppSelector } from "@/hooks/redux";
import { SubscriptionGuard } from "@/components/providers/SubscriptionGuard";
import { useEffect } from "react";
import AuthCheck from "@/components/Auth/AuthCheck";
import { UserRole } from "@/types/user";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import DashboardSkeleton from "@/components/skeleton/DashboardSkeleton";

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAppSelector((state) => state.user);

  useEffect(() => {
    if (user?.role) {
      localStorage.setItem("userType", user.role);
    }
  }, [user]);

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  const content = <DashboardLayout>{children}</DashboardLayout>;

  return (
    <AuthCheck>
      {user?.role === UserRole.VENDOR ? (
        <SubscriptionGuard>{content}</SubscriptionGuard>
      ) : (
        content
      )}
    </AuthCheck>
  );
}
