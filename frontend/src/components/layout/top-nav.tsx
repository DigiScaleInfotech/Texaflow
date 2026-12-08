"use client";

import { Menu, Moon, Sun, ChevronLeft } from "lucide-react";
import React from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { useAppSelector } from "@/hooks/redux";

interface TopNavProps {
  isMinimized: boolean;
  isDark: boolean;
  toggleDarkMode: () => void;
  toggleSidebar: () => void;
  isMobile?: boolean;
  isMobileOpen?: boolean;
  userType?: string | null;
}

export const TopNav: React.FC<TopNavProps> = ({
  isMinimized,
  isDark,
  toggleDarkMode,
  toggleSidebar,
  isMobile = false,
  isMobileOpen = false,
  userType = null,
}) => {
  const pathname = usePathname();
  // Get user data from Redux store
  const { user } = useAppSelector((state) => state.user);

  const handleToggleDarkMode = () => {
    toggleDarkMode();
    localStorage.setItem("theme", isDark ? "light" : "dark");
  };

  // Generate user initials for the avatar
  const getUserInitials = () => {
    if (!user) return userType === "vendor" ? "V" : "A";

    const firstName = user.firstName || "";
    const lastName = user.lastName || "";

    if (firstName && lastName) {
      return `${firstName.charAt(0)}${lastName.charAt(0)}`;
    } else if (firstName) {
      return firstName.charAt(0);
    } else if (user.email) {
      return user.email.charAt(0).toUpperCase();
    }

    return userType === "vendor" ? "V" : "A";
  };

  // Get user image URL
  

  // Get display name
  const getDisplayName = () => {
    if (!user) return userType === "vendor" ? "Vendor User" : "Admin User";

    if (user.firstName && user.lastName) {
      return `${user.firstName} ${user.lastName}`;
    } else if (user.firstName) {
      return user.firstName;
    } else if (user.username) {
      return user.username;
    }

    return userType === "vendor" ? "Vendor User" : "Admin User";
  };

  // Get user email
  const getUserEmail = () => {
    if (!user)
      return userType === "vendor"
        ? "vendor@texttile.com"
        : "admin@texttile.com";
    return (
      user.email ||
      (userType === "vendor" ? "vendor@texttile.com" : "admin@texttile.com")
    );
  };

  const userImage = (user as any)?.image || null; // Uncomment this line if you have a user image URL   

  return (
    <div className="h-16 border-b border-gray-300 dark:border-gray-700/40 flex items-center justify-between px-4 md:px-8 bg-white dark:bg-[#202936]">
      <div className="flex items-center">
        <button
          onClick={toggleSidebar}
          className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors"
          aria-label={
            isMobile
              ? isMobileOpen
                ? "Close sidebar"
                : "Open sidebar"
              : isMinimized
              ? "Expand sidebar"
              : "Collapse sidebar"
          }
        >
          {isMobile ? (
            <Menu size={18} className="text-gray-700 dark:text-gray-300" />
          ) : isMinimized ? (
            <Menu size={18} className="text-gray-700 dark:text-gray-300" />
          ) : (
            <ChevronLeft
              size={18}
              className="text-gray-700 dark:text-gray-300"
            />
          )}
        </button>
      </div>

      <div className="flex items-center space-x-2">
        <button
          onClick={handleToggleDarkMode}
          className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors"
        >
          {isDark ? (
            <Sun size={18} className="text-gray-700 dark:text-gray-300" />
          ) : (
            <Moon size={18} className="text-gray-700" />
          )}
        </button>

        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center bg-blue-500 border border-gray-200 dark:border-gray-700">
            {userImage ? (
              <Image
                src={userImage}
                alt="Profile"
                width={32}
                height={32}
                className="h-full w-full object-cover"
                onError={(e) => {
                  // Fallback to initials if image fails to load
                  (e.target as HTMLImageElement).style.display = "none";
                  (e.currentTarget.parentNode as HTMLElement).setAttribute(
                    "data-content",
                    getUserInitials()
                  );
                }}
              />
            ) : (
              <span className="text-white font-medium text-sm">
                {getUserInitials()}
              </span>
            )}
          </div>
          <div className="hidden md:block">
            <p className="text-sm font-medium text-gray-800 dark:text-white">
              {getDisplayName()}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {getUserEmail()}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
