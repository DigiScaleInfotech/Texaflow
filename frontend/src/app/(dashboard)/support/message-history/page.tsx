"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  MessageSquare,
  Calendar,
  Search,
  Filter,
  X,
  Clock,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  CheckCircle,
  RefreshCcw,
} from "lucide-react";
import { useAppSelector } from "@/hooks/redux";
import { UserRole } from "@/types/user";
import apiService from "@/utils/api";
import { toast } from "@/utils/toast";

export default function MessageHistoryPage() {
  const router = useRouter();
  const { user } = useAppSelector((state) => state.user);
  const isVendor = user?.role === UserRole.VENDOR;

  const [isLoading, setIsLoading] = useState(true);
  const [messages, setMessages] = useState<any[]>([]);
  const [totalMessages, setTotalMessages] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);
  const [filter, setFilter] = useState("all"); // all, answered, pending
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedMessage, setExpandedMessage] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Redirect non-vendors to dashboard
  useEffect(() => {
    if (user && !isVendor) {
      router.push("/dashboard");
    }
  }, [user, isVendor, router]);

  // Fetch message history
  useEffect(() => {
    if (!user || !isVendor) {
      return;
    }

    const fetchMessageHistory = async () => {
      setIsLoading(true);
      try {
        const params: any = {
          page,
          limit,
          filter,
        };

        if (searchTerm) {
          params.search = searchTerm;
        }

        const response = await apiService.get("/vendor-messages/history", {
          params,
        });
        setMessages(response.data.data || []);
        setTotalMessages(response.data.total || 0);
      } catch (error) {
        console.error("Error fetching message history:", error);
        toast.error("Failed to load message history");
      } finally {
        setIsLoading(false);
      }
    };

    fetchMessageHistory();
  }, [user, isVendor, page, limit, filter, searchTerm, refreshTrigger]);

  // Format date helper
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  // Format relative time
  const formatRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) {
      return "just now";
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60);
      return `${minutes} minute${minutes > 1 ? "s" : ""} ago`;
    } else if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return `${hours} hour${hours > 1 ? "s" : ""} ago`;
    } else if (diffInSeconds < 604800) {
      const days = Math.floor(diffInSeconds / 86400);
      return `${days} day${days > 1 ? "s" : ""} ago`;
    } else {
      return formatDate(dateString);
    }
  };

  // Handle toggle message expanded state
  const handleToggleExpand = (messageId: string) => {
    if (expandedMessage === messageId) {
      setExpandedMessage(null);
    } else {
      setExpandedMessage(messageId);
    }
  };

  // Render message status badge
  const renderStatusBadge = (message: any) => {
    if (message.adminResponse) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400">
          <CheckCircle size={12} />
          Answered
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-400">
          <Clock size={12} />
          Pending
        </span>
      );
    }
  };

  // Get reason badge className
  const getReasonBadgeClass = (reason: string) => {
    switch (reason) {
      case "enquiry":
        return "bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-400";
      case "technical":
        return "bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400";
      case "billing":
        return "bg-purple-100 dark:bg-purple-900/20 text-purple-800 dark:text-purple-400";
      case "feature":
        return "bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-400";
      case "complaint":
        return "bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-400";
      default:
        return "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-400";
    }
  };

  if (!user || !isVendor) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-blue-500"></div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/support"
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 transition-colors"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Message History
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              View your support inquiries and responses
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              size={16}
            />
            <input
              type="text"
              placeholder="Search messages..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-48 md:w-64"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="relative">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="pl-4 pr-8 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
            >
              <option value="all">All Messages</option>
              <option value="answered">Answered</option>
              <option value="pending">Pending</option>
            </select>
            <Filter
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none"
              size={16}
            />
          </div>

          <button
            onClick={() => setRefreshTrigger((prev) => prev + 1)}
            className="p-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
            title="Refresh messages"
          >
            <RefreshCcw size={16} />
          </button>
        </div>
      </div>

      <div className="glass-card rounded-xl p-6">
        <Link
          href="/support"
          className="inline-flex items-center mb-6 text-blue-600 dark:text-blue-400 hover:underline gap-1"
        >
          <MessageCircle size={16} />
          Send a new message
        </Link>

        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-blue-500"></div>
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center py-12">
            <MessageSquare className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-600 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No Messages Found
            </h3>
            <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
              {searchTerm
                ? "No messages match your search criteria."
                : filter !== "all"
                ? `No ${filter} messages available.`
                : "You haven't sent any messages yet. Visit the support page to contact our team."}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden transition-shadow hover:shadow-md"
              >
                {/* Message Header */}
                <div
                  className="bg-white dark:bg-gray-800 p-4 cursor-pointer"
                  onClick={() => handleToggleExpand(message.id)}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 flex-shrink-0">
                        <MessageSquare size={20} />
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900 dark:text-white text-base">
                          {message.subject}
                        </h3>
                        <div className="flex flex-wrap items-center gap-2 mt-1 text-sm text-gray-600 dark:text-gray-400">
                          <span className="inline-flex items-center gap-1">
                            <Calendar size={14} className="text-gray-400" />
                            {formatDate(message.createdAt)}
                          </span>
                          <span>•</span>
                          <span className="capitalize">{message.reason}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {renderStatusBadge(message)}
                    </div>
                  </div>
                </div>

                {/* Message Content (Expanded) */}
                {expandedMessage === message.id && (
                  <div className="border-t border-gray-200 dark:border-gray-700 p-4 bg-gray-50 dark:bg-gray-800/50">
                    <div className="mb-4">
                      <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Your Message:
                      </h4>
                      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-3 rounded-lg whitespace-pre-wrap text-gray-800 dark:text-gray-200">
                        {message.message}
                      </div>
                    </div>

                    {message.adminResponse ? (
                      <div className="mt-6">
                        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                          <CheckCircle size={16} className="text-green-500" />
                          Admin Response:
                        </h4>
                        <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/20 p-3 rounded-lg whitespace-pre-wrap text-gray-800 dark:text-gray-200">
                          {message.adminResponse}
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                          Responded on:{" "}
                          {message.adminResponseDate
                            ? formatDate(message.adminResponseDate)
                            : "N/A"}
                        </p>
                      </div>
                    ) : (
                      <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-100 dark:border-yellow-900/30 rounded-lg flex items-center gap-2 text-sm text-yellow-800 dark:text-yellow-400">
                        <Clock size={16} />
                        <span>Awaiting response from our support team.</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}

            {/* Pagination */}
            {totalMessages > limit && (
              <div className="flex justify-between items-center mt-6">
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  Showing {(page - 1) * limit + 1}-
                  {Math.min(page * limit, totalMessages)} of {totalMessages}{" "}
                  messages
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="p-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    onClick={() => setPage((p) => p + 1)}
                    disabled={page * limit >= totalMessages}
                    className="p-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
