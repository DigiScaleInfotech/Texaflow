import React, { useEffect, useState, useRef, useCallback } from "react";
import { Bell, CheckCircle, Trash2, Loader2, AlertCircle } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import {
  fetchNotifications,
  fetchUnreadCount,
  markAllNotificationsAsRead,
} from "@/store/slices/notificationSlice";
import NotificationItem from "./NotificationItem";
import { NotificationCategory, NotificationType } from "@/types/notification";

interface NotificationListProps {
  onClose?: () => void;
  maxHeight?: string;
}

const NotificationList: React.FC<NotificationListProps> = ({
  onClose,
  maxHeight = "80vh",
}) => {
  const dispatch = useAppDispatch();
  const { notifications, loading, unreadCount, pagination } = useAppSelector(
    (state) => state.notification
  );
  const [filter, setFilter] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const hasScrolledRef = useRef<boolean>(false);
  const scrollThrottleRef = useRef<NodeJS.Timeout | null>(null);

  // Fetch notifications initially
  useEffect(() => {
    // Initial fetch - specify replace: true to ensure notifications are replaced, not appended
    dispatch(
      fetchNotifications({
        limit: 10,
        page: 1,
        replace: true,
      })
    ).catch((err) => {
      setError("Failed to load notifications");
      console.error("Error fetching notifications:", err);
    });

    // Get unread count
    dispatch(fetchUnreadCount());
  }, [dispatch, filter]);

  // Debounced handleLoadMore function with useCallback
  const handleLoadMore = useCallback(async () => {
    if (pagination.hasMore && !loadingMore && !loading) {
      setLoadingMore(true);
      try {
        await dispatch(
          fetchNotifications({
            limit: 10,
            page: Math.floor(notifications.length / 10) + 1,
            replace: false,
          })
        ).unwrap();
      } catch (err) {
        setError("Failed to load more notifications");
        console.error("Error loading more notifications:", err);
      } finally {
        setLoadingMore(false);
        // Reset the scroll flag after loading completes
        hasScrolledRef.current = false;
      }
    }
  }, [
    pagination.hasMore,
    loadingMore,
    loading,
    dispatch,
    notifications.length,
  ]);

  // Improved scroll event handler with throttling
  const handleScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
      const scrollThreshold = 100; // Pixels from bottom to trigger load more

      // Check if close to bottom
      if (scrollHeight - scrollTop <= clientHeight + scrollThreshold) {
        // Use flags and throttling to prevent multiple calls
        if (!hasScrolledRef.current) {
          hasScrolledRef.current = true;

          // Throttle to prevent multiple rapid calls
          if (scrollThrottleRef.current) {
            clearTimeout(scrollThrottleRef.current);
          }

          scrollThrottleRef.current = setTimeout(() => {
            handleLoadMore();
          }, 300);
        }
      }
    },
    [handleLoadMore]
  );

  const handleMarkAllRead = () => {
    dispatch(markAllNotificationsAsRead())
      .unwrap()
      .then(() => {
        // Successfully marked all as read
      })
      .catch((err) => {
        console.error("Failed to mark all as read:", err);
      });
  };

  const handleClearRead = () => {
    // This function isn't implemented - you'll need to import it
    // dispatch(clearReadNotifications());
    console.log("Clear read function not implemented");
  };

  // Filter options
  const filterOptions = [
    { value: null, label: "All" },
    // { value: NotificationCategory.SYSTEM, label: "System" },
    // { value: NotificationCategory.ORDER, label: "Orders" },
    // { value: NotificationCategory.INVENTORY, label: "Inventory" },
    // { value: NotificationCategory.PAYMENT, label: "Payments" },
    // { value: NotificationCategory.VENDOR, label: "Vendors" },
    // { value: NotificationCategory.CUSTOMER, label: "Customers" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center sm:relative sm:inset-auto sm:block">
      {/* Mobile overlay backdrop */}
      <div
        className="fixed inset-0 bg-black/30 sm:hidden"
        onClick={onClose}
      ></div>

      <div className="w-[95%] max-w-md bg-white dark:bg-gray-900 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 max-h-[85vh] sm:max-h-full flex flex-col z-10 relative mx-auto">
        {/* Header */}
        <div className="p-3 sm:p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white flex items-center gap-2">
              <Bell size={18} className="text-blue-500" />
              Notifications
              {unreadCount > 0 && (
                <span className="bg-blue-500 text-white text-xs px-2 py-0.5 rounded-full">
                  {unreadCount}
                </span>
              )}
            </h3>

            <div className="flex items-center gap-3">
              <button
                onClick={handleMarkAllRead}
                disabled={unreadCount === 0}
                className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1 py-1"
              >
                <CheckCircle size={14} />
                <span className="hidden sm:inline">Mark all read</span>
                <span className="sm:hidden">Read all</span>
              </button>

              <button
                onClick={handleClearRead}
                className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-300 flex items-center gap-1 py-1"
              >
                <Trash2 size={14} />
                <span className="hidden sm:inline">Clear read</span>
                <span className="sm:hidden">Clear</span>
              </button>
            </div>
          </div>

          {/* Filter tabs - scrollable on mobile */}
          <div className="flex items-center space-x-2 mt-3 overflow-x-auto scrollbar-hide pb-2 -mx-2 px-2">
            {filterOptions.map((option) => (
              <button
                key={option.value || "all"}
                onClick={() => setFilter(option.value)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap ${
                  filter === option.value
                    ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
                    : "bg-gray-100 text-gray-700 dark:bg-gray-800/70 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700/70"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Notification List with improved scroll handling */}
        <div
          ref={scrollContainerRef}
          className="overflow-y-auto"
          style={{
            maxHeight: "calc(60vh)",
            height: "auto",
            overscrollBehavior: "contain", // Prevents scroll chaining issues on mobile
          }}
          onScroll={handleScroll}
        >
          {error && (
            <div className="flex items-center justify-center p-4 text-red-500 dark:text-red-400 bg-red-50 dark:bg-red-900/20">
              <AlertCircle size={16} className="mr-2" />
              {error}
            </div>
          )}

          {loading && notifications.length === 0 ? (
            <div className="flex items-center justify-center p-8">
              <Loader2 size={24} className="animate-spin text-blue-500" />
            </div>
          ) : notifications.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <Bell size={40} className="mx-auto mb-2 opacity-20" />
              <p>No notifications found</p>
            </div>
          ) : (
            <>
              {notifications.map((notification: any) => (
                <NotificationItem
                  key={notification.id}
                  notification={{
                    ...notification,
                    userId: notification.userId ?? "",
                    updatedAt:
                      notification.updatedAt ?? notification.createdAt ?? "",
                    type: notification.type as NotificationType,
                    category: notification.category as NotificationCategory,
                  }}
                  onClose={onClose}
                />
              ))}

              {/* Loading more indicator */}
              {loadingMore && (
                <div className="flex items-center justify-center p-4">
                  <Loader2 size={20} className="animate-spin text-blue-500" />
                </div>
              )}

              {/* End of list message */}
              {!pagination.hasMore &&
                notifications.length > 0 &&
                !loadingMore && (
                  <div className="text-center py-3 text-sm text-gray-500 dark:text-gray-400">
                    End of notifications
                  </div>
                )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationList;
