"use client";

import { ReactNode, useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAppDispatch, useAppSelector } from "../../hooks/redux";
import { checkAuth, setIsAuthenticated } from "../../store/slices/userSlice";

// Routes that require an authenticated session
const protectedPrefixes = [
  "/dashboard",
  "/customers",
  "/vendors",
  "/ledger",
  "/expenses",
  "/subscription",
  "/vendor-subscription-details",
  "/profile",
  "/support",
  "/inventory",
  "/challans",
  "/orders",
  "/billing",
  "/employees",
  "/settings",
  "/admin",
  "/invoices",
  "/vendor",
];

function isProtectedRoute(pathname: string | null): boolean {
  if (!pathname) return false;
  return protectedPrefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const { user, isAuthenticated, authChecked } = useAppSelector(
    (state) => state.user
  );
  const [localAuthChecked, setLocalAuthChecked] = useState(false);

  // Only run this effect once on mount
  useEffect(() => {
    let isMounted = true;
    const verifyAuth = async () => {
      try {
        const result = await dispatch(checkAuth()).unwrap();
        if (result && result.user) {
          dispatch(setIsAuthenticated(true));
        }
        console.log("Auth check completed, authenticated:", !!result.user);
      } catch (error) {
        console.log("Auth check completed, not authenticated");
        dispatch(setIsAuthenticated(false));
      } finally {
        if (isMounted) setLocalAuthChecked(true);
      }
    };

    verifyAuth();

    return () => {
      isMounted = false;
    };
  }, [dispatch]);

  const protectedRoute = isProtectedRoute(pathname);

  useEffect(() => {
    // Only enforce login redirect on protected routes so public & 404 pages work cleanly
    if (!protectedRoute) {
      return;
    }

    // Only redirect after auth check is complete
    if (localAuthChecked && !isAuthenticated && user === null) {
      console.log("Not authenticated, redirecting to login from:", pathname);
      router.replace("/auth/login");
    }
  }, [isAuthenticated, localAuthChecked, user, pathname, router, protectedRoute]);

  // Display a loading state if still checking authentication for private routes
  if (!localAuthChecked && protectedRoute) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-500"></div>
      </div>
    );
  }

  return <>{children}</>;
}
