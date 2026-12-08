import React from "react";
import { formatDistanceToNow } from "date-fns";
import { useRouter } from "next/navigation";
import {
  Bell,
  CheckCircle,
  AlertCircle,
  Info,
  AlertTriangle,
  X,
  ExternalLink,
} from "lucide-react";
import { Notification, NotificationType } from "@/types/notification";
import { useAppDispatch } from "@/hooks/redux";
import {
  markNotificationAsRead,
  deleteNotification,
} from "@/store/slices/notificationSlice";

interface NotificationItemProps {
  notification: Notification;
  onClose?: () => void;
}

const NotificationItem: React.FC<NotificationItemProps> = ({
  notification,
  onClose,
}) => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const getIcon = () => {
    switch (notification.type) {
      case NotificationType.SUCCESS:
        return <CheckCircle size={18} className="text-green-500" />;
      case NotificationType.ERROR:
        return <AlertCircle size={18} className="text-red-500" />;
      case NotificationType.WARNING:
        return <AlertTriangle size={18} className="text-amber-500" />;
      case NotificationType.INFO:
      default:
        return <Info size={18} className="text-blue-500" />;
    }
  };

  const getTimeAgo = (date: Date) => {
    return formatDistanceToNow(new Date(date), { addSuffix: true });
  };

  const handleClick = () => {
    if (!notification.isRead) {
      dispatch(markNotificationAsRead(notification.id));
    }

    if (notification.link) {
      router.push(notification.link);
      if (onClose) onClose();
    }
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    dispatch(deleteNotification(notification.id));
  };

  return (
    <div
      className={`p-3 border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer flex items-start gap-3 ${
        notification.isRead ? "opacity-75" : "bg-blue-50 dark:bg-blue-900/10"
      }`}
      onClick={handleClick}
    >
      <div className="flex-shrink-0 mt-0.5">{getIcon()}</div>

      <div className="flex-grow min-w-0">
        <div className="flex items-start justify-between gap-2">
          <h4 className="font-medium text-gray-900 dark:text-white text-sm truncate">
            {notification.title}
          </h4>
          <div className="flex-shrink-0 flex items-center gap-1">
            {notification.link && (
              <ExternalLink size={14} className="text-gray-400" />
            )}
            <button
              onClick={handleDelete}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              <X size={14} />
            </button>
          </div>
        </div>

        <p className="text-gray-700 dark:text-gray-300 text-xs line-clamp-2 mt-1">
          {notification.message}
        </p>

        <div className="flex items-center justify-between mt-2">
          <span className="text-gray-500 dark:text-gray-400 text-xs">
            {getTimeAgo(notification.createdAt)}
          </span>

          {notification.isRead ? (
            <span className="text-xs text-gray-500 dark:text-gray-400">
              Read
            </span>
          ) : (
            <span className="text-xs text-blue-600 dark:text-blue-400 font-medium">
              New
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationItem;
