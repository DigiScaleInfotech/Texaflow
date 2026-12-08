import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Users,
  ShoppingBag,
  Package,
  Settings,
  Database,
  LayoutDashboard,
  ShoppingCart,
  Receipt,
  FileCheck2,
  BookOpenCheck,
  WalletCards,
  Building2,
  UserCircle,
  Star,
  CalendarCheck,
  CreditCard,
  ChevronDown,
  ChevronRight,
  Store,
  MessageSquare,
  X,
} from "lucide-react";
import { UserRole } from "@/types/user";
import { useAppSelector } from "@/hooks/redux";
import Image from "next/image";

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  userRole?: string;
  isMinimized?: boolean;
}

type MenuItem = {
  label: string;
  href?: string;
  icon: React.ReactNode;
  subMenu?: MenuItem[];
  selected?: string[];
  strictSelected?: boolean;
};

const isUUID = (str: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    str
  );

const matchDynamicRoute = (pathname: string, pattern: string) => {
  // Convert patterns like "/inventory/[id]" to regex
  // This will match "/inventory/abc123" etc.
  const regexPattern = pattern
    .replace(/\[id\]/g, "[0-9a-fA-F-]+") // Match UUID pattern
    .replace(/\//g, "\\/"); // Escape slashes
  
  const regex = new RegExp(`^${regexPattern}$`);
  return regex.test(pathname);
};

const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  setIsOpen,
  userRole = UserRole.ADMIN,
  isMinimized = false,
}) => {
  const pathname = usePathname();
  const [expandedMenus, setExpandedMenus] = useState<Record<string, boolean>>({
    Employees: false,
    Inventory: false,
    Settings: false,
  });

  const { user } = useAppSelector((state) => state.user);
  const currentUserRole = user?.role || userRole;
  const isVendor = currentUserRole === UserRole.VENDOR;

  const menuItems: MenuItem[] = [
    {
      label: "Dashboard",
      href: "/dashboard",
      icon: <LayoutDashboard size={20} />,
      selected: ["/dashboard"],
      strictSelected: true,
    },
    {
      label: "Customers",
      href: "/customers",
      icon: <Users size={20} />,
      selected: ["/customers", "/customers/[id]", "/customers/edit/[id]"],
      strictSelected: false,
    },
    {
      label: "Orders",
      href: "/orders",
      icon: <ShoppingCart size={20} />,
      selected: ["/orders", "/orders/[id]", "/orders/edit/[id]"],
      strictSelected: false,
    },
    {
      label: "Challans",
      href: "/challans",
      icon: <FileCheck2 size={20} />,
      selected: ["/challans", "/challans/[id]", "/challans/create"],
      strictSelected: false,
    },
    {
      label: "Billing",
      href: "/billing",
      icon: <Receipt size={20} />,
      selected: ["/billing", "/billing/[id]", "/billing/edit/[id]"],
      strictSelected: false,
    },
    {
      label: "Ledger",
      href: "/ledger",
      icon: <BookOpenCheck size={20} />,
      selected: ["/ledger"],
      strictSelected: false,
    },
    {
      label: "Expenses",
      href: "/expenses",
      icon: <WalletCards size={20} />,
      selected: ["/expenses"],
      strictSelected: false,
    },
    {
      label: "Inventory",
      icon: <Database size={20} />,
      subMenu: [
        {
          label: "Products",
          href: "/inventory",
          icon: <ShoppingBag size={20} />,
          selected: ["/inventory", "/inventory/[id]", "/inventory/edit/[id]"],
          strictSelected: true ,
        },
        {
          label: "Categories",
          href: "/inventory/categories",
          icon: <Package size={20} />,
          selected: ["/inventory/categories"],
          strictSelected: false,
        },
      ],
      selected: ["/inventory", "/inventory/[id]", "/inventory/edit/[id]"],
      strictSelected: false,
    },
    {
      label: "Employees",
      icon: <Building2 size={20} />,
      subMenu: [
        {
          label: "Employee List",
          href: "/employees",
          icon: <Users size={20} />,
          selected: ["/employees", "/employees/[id]", "/employees/edit/[id]"],
          strictSelected: true,
        },
        {
          label: "Attendance",
          href: "/employees/attendance",
          icon: <CalendarCheck size={20} />,
          selected: ["/employees/attendance", "/employees/attendance/[id]", "/employees/attendance/edit/[id]"],
          strictSelected: false,
        },
        {
          label: "Salary",
          href: "/employees/salary",
          icon: <CreditCard size={20} />,
          selected: ["/employees/salary", "/employees/salary/[id]", "/employees/salary/edit/[id]"],
          strictSelected: false,
        },
      ],
      selected: ["/employees", "/employees/[id]", "/employees/edit/[id]"],
      strictSelected: false,
    },
    ...(!isVendor
      ? [
          {
            label: "Vendors",
            href: "/vendors",
            icon: <Store size={20} />,
            selected: ["/vendors", "/vendors/[id]", "/vendors/edit/[id]"],
            strictSelected: false,
          },
        ]
      : []),
    ...(!isVendor
      ? [
          {
            label: "Vendor Messages",
            href: "/admin/vendor-messages",
            icon: <MessageSquare size={20} />,
            selected: ["/admin/vendor-messages", "/admin/vendor-messages/[id]"],
            strictSelected: false,
          },
        ]
      : []),
    ...(isVendor && process.env.NEXT_PUBLIC_ENABLE_SUBSCRIPTIONS === "true"
      ? [
          {
            label: "Subscription",
            href: "/vendor-subscription-details",
            icon: <Star size={20} />,
            selected: ["/vendor-subscription-details", "/vendor-subscription-details/[id]"],
            strictSelected: false,
          },
        ]
      : []),
    ...(isVendor
      ? [
          {
            label: "Support",
            href: "/support",
            icon: <MessageSquare size={20} />,
            selected: ["/support", "/support/[id]"],
            strictSelected: false,
          },
        ]
      : []),
    {
      label: "Profile",
      href: "/profile",
      icon: <UserCircle size={20} />,
      selected: ["/profile"],
      strictSelected: true,
    },
    {
      label: "Settings",
      icon: <Settings size={20} />,
      subMenu: [
        {
          label: "Invoice Settings",
          href: "/settings/invoice",
          icon: <Receipt size={20} />,
          selected: ["/settings/invoice", "/settings/invoice/[id]"],
          strictSelected: false,
        },
      ],
      selected: ["/settings/invoice", "/settings/invoice/[id]"],
      strictSelected: false,
    },
  ];

  const isMenuSelected = (item: MenuItem) => {
    if (!item.selected) return false;
    
    return item.selected.some((pattern) => {
      // For exact match (non-dynamic routes)
      if (!pattern.includes("[id]") && pathname === pattern) {
        return true;
      }
      
      // For dynamic routes with [id]
      if (pattern.includes("[id]")) {
        return matchDynamicRoute(pathname || "", pattern);
      }
      
      // For non-strict selected items that should match subpaths
      if (!item.strictSelected) {
        return pathname?.startsWith(pattern);
      }
      
      return false;
    });
  };

  const toggleSubMenu = (label: string) => {
    if (isMinimized) return;
    setExpandedMenus((prev) => ({
      ...prev,
      [label]: !prev[label],
    }));
  };

  useEffect(() => {
    menuItems.forEach((item) => {
      if (
        item.subMenu &&
        isMenuSelected(item)
      ) {
        setExpandedMenus((prev) => ({ ...prev, [item.label]: true }));
      }
    });
    // eslint-disable-next-line
  }, [pathname]);

  return (
    <aside className="border border-gray-200 dark:border-gray-700 print:hidden">
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
      <aside
        className={`fixed top-0 left-0 z-50 h-full ${
          isMinimized ? "w-16" : "w-64"
        } bg-white dark:bg-[#212836] shadow-lg transform transition-all duration-200 ease-in-out lg:translate-x-0 lg:static lg:z-auto ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="h-full flex flex-col pt-3">
          {/* Sidebar Header */}
          <div
            className={`flex items-center justify-between ${
              isMinimized ? "p-2" : "p-4"
            } `}
          >
            {!isMinimized ? (
              <Link href="/dashboard" className="flex items-center ">
                <span className="text-xl font-bold text-gray-800 space-x-3 dark:text-white pl-2 flex items-center">
                  <div className="h-8  w-8 relative">
                    <Image
                      src="/Textile-Logo-2.png"
                      alt="Textile CRM"
                      fill
                      className="object-contain object-left dark:hidden"
                      priority
                    />
                    <Image
                      src="/Textile-Logo-1.png"
                      alt="Textile CRM"
                      fill
                      className="object-contain object-left hidden dark:block"
                      priority
                    />
                  </div>
                  <span>TexaFlow</span>
                </span>
              </Link>
            ) : (
              <div className="w-full flex pt-3 h-[44px] justify-center">
                <Link href="/dashboard" className="">
                  <div className="w-8 h-8 relative">
                    <Image
                      src="/Textile-Logo-2.png"
                      alt="Textile CRM"
                      fill
                      className="object-contain dark:hidden"
                      priority
                    />
                    <Image
                      src="/Textile-Logo-1.png"
                      alt="Textile CRM"
                      fill
                      className="object-contain hidden dark:block"
                      priority
                    />
                  </div>
                </Link>
              </div>
            )}
            {!isMinimized && (
              <button
                className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 lg:hidden"
                onClick={() => setIsOpen(false)}
              >
                <X size={20} className="text-gray-500 dark:text-gray-400" />
              </button>
            )}
          </div>

          {/* Navigation */}
          <nav
            className={`flex-1 overflow-y-auto ${isMinimized ? "p-2" : "p-4"}`}
          >
            <ul className="space-y-2">
              {menuItems.map((item) => (
                <li key={item.label}>
                  {item.subMenu ? (
                    <div>
                      <button
                        className={`w-full text-sm flex items-center ${
                          isMinimized ? "justify-center" : "justify-between"
                        } px-3 py-2 rounded-lg transition-all duration-200
                          ${
                            isMenuSelected(item)
                              ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400"
                              : "text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 dark:hover:text-blue-400 transform hover:translate-x-1"
                          }`}
                        onClick={() => toggleSubMenu(item.label)}
                        title={isMinimized ? item.label : undefined}
                      >
                        <div
                          className={`flex items-center ${
                            isMinimized ? "justify-center" : ""
                          }`}
                        >
                          <span
                            className={`${
                              isMinimized ? "" : "mr-3"
                            } transition-transform duration-200 ${
                              isMenuSelected(item)
                                ? "scale-110"
                                : "group-hover:scale-110"
                            }`}
                          >
                            {item.icon}
                          </span>
                          {!isMinimized && <span>{item.label}</span>}
                        </div>
                        {!isMinimized &&
                          (expandedMenus[item.label] ? (
                            <ChevronDown
                              size={16}
                              className="transition-transform duration-200"
                            />
                          ) : (
                            <ChevronRight
                              size={16}
                              className="transition-transform duration-200"
                            />
                          ))}
                      </button>
                      {!isMinimized && expandedMenus[item.label] && (
                        <ul className="pl-10 mt-1 space-y-1">
                          {item.subMenu.map((subItem) => (
                            <li key={subItem.href}>
                              <Link
                                href={subItem.href!}
                                className={`flex items-center px-3 py-2 rounded-lg transition-all duration-200 ${
                                  isMenuSelected(subItem)
                                    ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400"
                                    : "text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 dark:hover:text-blue-400 hover:translate-x-1"
                                }`}
                              >
                                <span
                                  className={`mr-3 transition-transform duration-200 ${
                                    isMenuSelected(subItem)
                                      ? "scale-110"
                                      : "hover:scale-110"
                                  }`}
                                >
                                  {subItem.icon}
                                </span>
                                <span>{subItem.label}</span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ) : (
                    <Link
                      href={item.href!}
                      className={`flex items-center ${
                        isMinimized ? "justify-center" : ""
                      } px-3 py-2 rounded-lg transition-all duration-200 ${
                        isMenuSelected(item)
                          ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400"
                          : "text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 dark:hover:text-blue-400 hover:translate-x-1"
                      }`}
                      title={isMinimized ? item.label : undefined}
                    >
                      <span
                        className={`${
                          isMinimized ? "" : "mr-3"
                        } transition-transform duration-200 ${
                          isMenuSelected(item)
                            ? "scale-110"
                            : "hover:scale-110"
                        }`}
                      >
                        {item.icon}
                      </span>
                      {!isMinimized && <span>{item.label}</span>}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          {/* Sidebar Footer */}
          <Link href={"/profile"}>
            {!isMinimized && (
              <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center">
                  <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white overflow-hidden">
                    {(user as any)?.image ? (
                      <img
                        src={(user as any)?.image}
                        className="w-full h-full object-cover"
                        alt={`${user?.firstName || "User"}'s profile`}
                      />
                    ) : (
                      user?.firstName?.[0] || (isVendor ? "V" : "A")
                    )}
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-800 dark:text-white">
                      {user?.firstName} {user?.lastName || ""}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {isVendor ? "Vendor Account" : "Admin Account"}
                    </p>
                  </div>
                </div>
              </div>
            )}
            {isMinimized && (
              <div className="p-2 border-t border-gray-200 dark:border-gray-700 flex justify-center">
                <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white overflow-hidden">
                  {(user as any)?.image ? (
                    <img
                      src={(user as any)?.image}
                      className="w-full h-full object-cover"
                      alt={`${user?.firstName || "User"}'s profile`}
                    />
                  ) : (
                    user?.firstName?.[0] || (isVendor ? "V" : "A")
                  )}
                </div>
              </div>
            )}
          </Link>
        </div>
      </aside>
    </aside>
  );
};

export default Sidebar;