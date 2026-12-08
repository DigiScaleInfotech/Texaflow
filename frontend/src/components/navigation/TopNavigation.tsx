import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Bell,
  Menu,
  Search,
  User,
  Settings,
  LogOut,
  Sun,
  Moon,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { logoutUser } from "@/store/slices/userSlice";
import { UserRole } from "@/types/user";
import { usePathname, useRouter } from "next/navigation";
import NotificationDropdown from "../notifications/NotificationDropdown";

interface TopNavigationProps {
  toggleSidebar: () => void;
  userRole?: string;
  isMinimized?: boolean; // Add new prop to track minimized state
  toggleMinimized?: () => void; // Add new function to toggle minimized state
}

// Define search results interface
interface SearchResult {
  title: string;
  path: string;
  description: string;
  icon?: React.ReactNode;
  category: string;
}

const TopNavigation: React.FC<TopNavigationProps> = ({
  toggleSidebar,
  userRole = UserRole.ADMIN,
  isMinimized = false, // Default to not minimized
  toggleMinimized,
}) => {
  // Local theme state until next-themes is installed
  const [theme, setThemeState] = useState<"light" | "dark">("light");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [selectedResultIndex, setSelectedResultIndex] = useState(-1); // Add state for tracking selected result index
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchResultsRef = useRef<HTMLDivElement>(null);

  const dispatch = useAppDispatch();
  const router = useRouter();
  const pathname = usePathname();

  // Get user information from Redux state
  const { user } = useAppSelector((state) => state.user);
  const currentUserType = user?.role || userRole;
  const userInitial = user?.firstName
    ? user.firstName[0]
    : currentUserType === UserRole.VENDOR
    ? "V"
    : "A";

  // Define available search pages/actions
  const searchableItems: SearchResult[] = [
    // Billing related
    {
      title: "Create Sales Invoice",
      path: "/billing/add?type=sales",
      description: "Create a new sales invoice",
      category: "billing",
    },
    {
      title: "Create Purchase Invoice",
      path: "/billing/add?type=purchase",
      description: "Create a new purchase invoice",
      category: "billing",
    },
    {
      title: "All Invoices",
      path: "/billing",
      description: "View all invoices",
      category: "billing",
    },

    // Customer related
    {
      title: "Add Customer",
      path: "/customers/add",
      description: "Add a new customer",
      category: "customers",
    },
    {
      title: "All Customers",
      path: "/customers",
      description: "View all customers",
      category: "customers",
    },

    // Order related
    {
      title: "Create Order",
      path: "/orders/add",
      description: "Create a new order",
      category: "orders",
    },
    {
      title: "All Orders",
      path: "/orders",
      description: "View all orders",
      category: "orders",
    },

    // Inventory related
    {
      title: "Add Product",
      path: "/inventory/add",
      description: "Add a new product",
      category: "inventory",
    },
    {
      title: "All Products",
      path: "/inventory",
      description: "View all products",
      category: "inventory",
    },
    {
      title: "Product Categories",
      path: "/inventory/categories",
      description: "Manage product categories",
      category: "inventory",
    },

    // Admin-only: Vendor Management (only shown for admin users)
    ...(currentUserType === UserRole.ADMIN ||
    currentUserType === UserRole.SUPER_ADMIN
      ? [
          {
            title: "All Vendors",
            path: "/vendors",
            description: "View and manage all vendors",
            category: "vendors",
          },
          {
            title: "Vendor Applications",
            path: "/vendors/applications",
            description: "Review and manage vendor applications",
            category: "vendors",
          },
          {
            title: "Vendor Settings",
            path: "/vendors/settings",
            description: "Configure vendor settings",
            category: "vendors",
          },
        ]
      : []),

    {
      title: "All Employees",
      path: "/employees",
      description: "View and manage all employees",
      category: "employees",
    },
    {
      title: "Add Employee",
      path: "/employees/add",
      description: "Add a new employee",
      category: "employees",
    },

    // Profile & Settings
    {
      title: "Profile",
      path: "/profile",
      description: "View and edit your profile",
      category: "profile",
    },
    {
      title: "Dashboard",
      path: "/dashboard",
      description: "Go to dashboard",
      category: "system",
    },
    {
      title: "Settings",
      path: "/settings",
      description: "Configure application settings",
      category: "system",
    },
    {
      title: "Help & Support",
      path:
        currentUserType === UserRole.ADMIN ||
        currentUserType === UserRole.SUPER_ADMIN
          ? "/admin/vendor-messages"
          : "/support",
      description:
        currentUserType === UserRole.ADMIN ||
        currentUserType === UserRole.SUPER_ADMIN
          ? "View vendor messages"
          : "Get help and support",
      category: "system",
    },
    {
      title: "messages",
      path:
        currentUserType === UserRole.ADMIN ||
        currentUserType === UserRole.SUPER_ADMIN
          ? "/admin/vendor-messages"
          : "/support",
      description:
        currentUserType === UserRole.ADMIN ||
        currentUserType === UserRole.SUPER_ADMIN
          ? "View vendor messages"
          : "Get help and support",
      category: "system",
    },
  ];

  // Initialize theme from localStorage or system preference
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)"
    ).matches;

    setThemeState(
      savedTheme === "dark" || (!savedTheme && prefersDark) ? "dark" : "light"
    );
  }, []);

  // Handle search query changes
  useEffect(() => {
    if (searchQuery.trim() === "") {
      setSearchResults([]);
      setSelectedResultIndex(-1); // Reset selected index when search query is empty
      return;
    }

    const query = searchQuery.toLowerCase();
    const results = searchableItems.filter(
      (item) =>
        item.title.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query)
    );

    setSearchResults(results);
    setSelectedResultIndex(results.length > 0 ? 0 : -1); // Select first result by default if results exist
  }, [searchQuery]);

  // Handle click outside to close search results
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchResultsRef.current &&
        !searchResultsRef.current.contains(event.target as Node) &&
        searchInputRef.current &&
        !searchInputRef.current.contains(event.target as Node)
      ) {
        setSearchOpen(false);
        setSearchQuery("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Handle keyboard navigation in search results
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!searchOpen) return; // Only check if search is open, not if results exist

      switch (e.key) {
        case "Escape":
          setSearchOpen(false);
          setSearchQuery("");
          break;
        case "ArrowDown":
          if (searchResults.length === 0) break; // Skip arrow navigation if no results
          e.preventDefault(); // Prevent default scrolling behavior
          setSelectedResultIndex((prev) =>
            prev < searchResults.length - 1 ? prev + 1 : prev
          );
          break;
        case "ArrowUp":
          if (searchResults.length === 0) break; // Skip arrow navigation if no results
          e.preventDefault(); // Prevent default scrolling behavior
          setSelectedResultIndex((prev) => (prev > 0 ? prev - 1 : 0));
          break;
        case "Enter":
          if (
            selectedResultIndex >= 0 &&
            selectedResultIndex < searchResults.length
          ) {
            router.push(searchResults[selectedResultIndex].path);
            setSearchOpen(false);
            setSearchQuery("");
          }
          break;
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [searchOpen, searchResults, selectedResultIndex, router]);

  // Auto-scroll selected item into view when navigating with keyboard
  useEffect(() => {
    if (selectedResultIndex >= 0 && searchResultsRef.current) {
      const resultElements = searchResultsRef.current.querySelectorAll(
        "[data-result-index]"
      );
      if (resultElements[selectedResultIndex]) {
        resultElements[selectedResultIndex].scrollIntoView({
          block: "nearest",
        });
      }
    }
  }, [selectedResultIndex]);

  // Close profile dropdown when clicking outside
  useEffect(() => {
    if (!dropdownOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      // Close if click is outside the dropdown or button
      if (
        !(
          (event.target as HTMLElement).closest(".profile-dropdown") ||
          (event.target as HTMLElement).closest(".profile-dropdown-btn")
        )
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dropdownOpen]);

  const handleLogout = async () => {
    try {
      await dispatch(logoutUser()).unwrap();
      router.push("/auth/login");
    } catch (error) {
      console.error("Logout failed:", error);
      // Fallback to window.location if router fails
      window.location.href = "/auth/login";
    }
  };

  const toggleDropdown = () => {
    setDropdownOpen(!dropdownOpen);
  };

  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setThemeState(newTheme);

    // Apply theme to document
    if (newTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }

    // Save theme preference
    localStorage.setItem("theme", newTheme);
  };

  // Handle search result click
  const handleSearchResultClick = (path: string) => {
    router.push(path);
    setSearchOpen(false);
    setSearchQuery("");
  };

  // Get the current page title based on the pathname
  const getPageTitle = () => {
    const path = pathname || "";

    // Extract the main segment and format it
    const segment = path.split("/")[1] || "dashboard";
    return segment.charAt(0).toUpperCase() + segment.slice(1);
  };

  return (
    <header className="sticky top-0 z-30 bg-white dark:bg-[#212836] border-b border-l border-t  border-gray-200 dark:border-gray-700 shadow-sm h-[61px] print:hidden">
      <div className="flex items-center justify-between px-4 h-16">
        {/* Left section */}
        <div className="flex items-center">
          <button
            onClick={() => {
              // Only allow sidebar minimize/expand on desktop (lg and up)
              if (window.innerWidth >= 1024) {
                if (toggleMinimized) toggleMinimized();
              } else {
                toggleSidebar();
              }
            }}
            className="p-2 rounded-md text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none"
            aria-label={
              window.innerWidth >= 1024
                ? isMinimized
                  ? "Expand sidebar"
                  : "Minimize sidebar"
                : "Toggle sidebar"
            }
          >
            {window.innerWidth >= 1024 ? (
              isMinimized ? (
                <Menu size={20} />
              ) : (
                <ChevronLeft size={20} />
              )
            ) : (
              <Menu size={20} />
            )}
          </button>
        </div>

        {/* Right section */}
        <div className="flex items-center space-x-2">
          {/* Search button */}
          <div className="relative">
            <button
              onClick={() => {
                setSearchOpen(!searchOpen);
                setTimeout(() => {
                  if (!searchOpen && searchInputRef.current) {
                    searchInputRef.current.focus();
                  }
                }, 100);
              }}
              className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
              aria-label="Search"
            >
              <Search size={20} />
            </button>

            {/* Search Popup Modal */}
            {searchOpen && (
              <div className="fixed inset-0 z-50 overflow-y-auto flex items-start justify-center pt-16 px-4">
                {/* Backdrop */}
                <div
                  className="fixed inset-0 bg-black/30 backdrop-blur-sm transition-opacity"
                  onClick={() => {
                    setSearchOpen(false);
                    setSearchQuery("");
                  }}
                />

                {/* Search Modal */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-lg z-50 relative transition-all transform">
                  <div className="relative p-4">
                    <div className="relative">
                      <input
                        ref={searchInputRef}
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search pages..."
                        className="h-12 w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        autoFocus
                      />
                      <Search
                        size={20}
                        className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                      />
                    </div>

                    {searchResults.length > 0 && (
                      <div
                        ref={searchResultsRef}
                        className="mt-2 w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-lg rounded-lg overflow-hidden max-h-[50vh] overflow-y-auto"
                      >
                        {searchResults.map((result, index) => (
                          <div
                            key={index}
                            data-result-index={index}
                            onClick={() => handleSearchResultClick(result.path)}
                            className={`p-3 cursor-pointer flex items-center justify-between ${
                              index === selectedResultIndex
                                ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                                : "hover:bg-gray-100 dark:hover:bg-gray-700"
                            }`}
                            onMouseEnter={() => setSelectedResultIndex(index)}
                          >
                            <div>
                              <div
                                className={`${
                                  index === selectedResultIndex
                                    ? "font-medium"
                                    : ""
                                } text-gray-900 dark:text-white`}
                              >
                                {result.title}
                              </div>
                              <div className="text-gray-500 dark:text-gray-400 text-sm">
                                {result.description}
                              </div>
                            </div>
                            <ChevronRight
                              size={16}
                              className={
                                index === selectedResultIndex
                                  ? "text-blue-400"
                                  : "text-gray-400"
                              }
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    {searchQuery && searchResults.length === 0 && (
                      <div className="mt-2 p-4 text-center text-gray-500 dark:text-gray-400">
                        No results found for "{searchQuery}"
                      </div>
                    )}

                    <div className="mt-2 px-1 text-xs text-gray-500 dark:text-gray-400">
                      <span>
                        Press{" "}
                        <kbd className="px-1 py-0.5 bg-gray-100 dark:bg-gray-700 rounded">
                          ↑
                        </kbd>{" "}
                        <kbd className="px-1 py-0.5 bg-gray-100 dark:bg-gray-700 rounded">
                          ↓
                        </kbd>{" "}
                        to navigate,{" "}
                        <kbd className="px-1 py-0.5 bg-gray-100 dark:bg-gray-700 rounded">
                          Enter
                        </kbd>{" "}
                        to select,{" "}
                        <kbd className="px-1 py-0.5 bg-gray-100 dark:bg-gray-700 rounded">
                          Esc
                        </kbd>{" "}
                        to dismiss
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {/* Notifications dropdown */}
          <NotificationDropdown />

          {/* Profile dropdown */}
          <div className="relative">
            <button
              onClick={toggleDropdown}
              className="flex items-center p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 profile-dropdown-btn"
            >
              <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-blue-600 dark:text-blue-300">
                {(user as any)?.image ? (
                  <img
                    src={(user as any)?.image}
                    className="w-full h-full object-cover rounded-full"
                    alt=""
                  />
                ) : (
                  userInitial
                )}
              </div>
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 py-2 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-gray-200 dark:border-gray-700 profile-dropdown">
                <div className="px-4 py-2 border-b border-gray-200 dark:border-gray-700">
                  <p className="text-sm font-medium">
                    {user?.firstName} {user?.lastName}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {user?.email}
                  </p>
                </div>
                <Link
                  href="/profile"
                  className="flex items-center px-4 py-2 text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                  onClick={() => setDropdownOpen(false)}
                >
                  <User size={16} className="mr-2" />
                  <span>Profile</span>
                </Link>
                <button
                  className="flex items-center w-full text-left px-4 py-2 text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                  onClick={() => {
                    setDropdownOpen(false);
                    handleLogout();
                  }}
                >
                  <LogOut size={16} className="mr-2" />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default TopNavigation;
