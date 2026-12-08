"use client";

import React, { useState, useEffect } from "react";
import { useAppSelector } from "@/hooks/redux";
import { UserRole } from "@/types/user";
import useTheme from "@/hooks/useTheme";
import Sidebar from "../navigation/Sidebar";
import TopNavigation from "../navigation/TopNavigation";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  children,
}) => {
  const { user } = useAppSelector((state) => state.user);
  const userRole = user?.role || UserRole.ADMIN;
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const { theme, setTheme } = useTheme();

  // Load minimized state from localStorage on component mount
  useEffect(() => {
    const savedMinimizedState = localStorage.getItem("sidebarMinimized");
    if (savedMinimizedState !== null) {
      setIsMinimized(savedMinimizedState === "true");
    }
  }, []);

  // Toggle minimized state and save to localStorage
  const toggleMinimized = () => {
    const newState = !isMinimized;
    setIsMinimized(newState);
    localStorage.setItem("sidebarMinimized", String(newState));
  };

  return (
    <div className="flex h-screen  p-[0.1px] dark:bg-[#4f5769] dark:text-[#f0f0f3]">
      {/* Sidebar with correct user role and minimized state */}
      <Sidebar
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
        userRole={userRole}
        isMinimized={isMinimized}
      />

      {/* Main content */}
      <div className="flex flex-col flex-1 overflow-hidden">
        <TopNavigation
          toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          userRole={userRole}
          isMinimized={isMinimized}
          toggleMinimized={toggleMinimized}
        />
        <main
          className={`flex-1 overflow-y-auto p-4 md:p-6 m-[0.1px] bg-gray-100 dark:bg-[#212836] dark:text-[#6A737F] transition-all duration-300 ${
            isMinimized ? "lg:ml-0" : ""
          }`}
        >
          {children}
        </main>
      </div>
    </div>
  );
};
