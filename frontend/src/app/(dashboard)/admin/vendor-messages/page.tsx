"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  MessageSquare,
  Calendar,
  ChevronDown,
  ChevronUp,
  Search,
  Send,
  Filter,
  X,
  CheckCircle,
  AlertTriangle,
  Mail,
  Clock,
  Reply,
  RefreshCcw,
  Star,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useAppSelector } from "@/hooks/redux";
import { UserRole } from "@/types/user";
import apiService from "@/utils/api";
import { toast } from "@/utils/toast";

// Admin vendor messages page
export default function AdminVendorMessagesPage() {
  const router = useRouter();
  const { user } = useAppSelector((state) => state.user);
  const [isLoading, setIsLoading] = useState(true);
  const [messages, setMessages] = useState<any[]>([]);
  const [totalMessages, setTotalMessages] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [filter, setFilter] = useState("unread"); // Changed default from "all" to "unread"
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedMessage, setExpandedMessage] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState<Record<string, string>>({});
  const [submittingReply, setSubmittingReply] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Redirect non-admins to dashboard
  useEffect(() => {
    if (
      user &&
      user.role !== UserRole.ADMIN &&
      user.role !== UserRole.SUPER_ADMIN
    ) {
      router.push("/dashboard");
    }
  }, [user, router]);

  // Fetch vendor messages
  useEffect(() => {
    if (
      !user ||
      (user.role !== UserRole.ADMIN && user.role !== UserRole.SUPER_ADMIN)
    ) {
      return;
    }

    const fetchMessages = async () => {
      setIsLoading(true);
      try {
        const params: any = {
          page,
          limit,
        };

        if (filter === "unread") {
          params.isRead = false;
        } else if (filter === "read") {
          params.isRead = true;
        }

        if (searchTerm) {
          params.search = searchTerm;
        }

        const response = await apiService.get("/vendor-messages/admin", {
          params,
        });
        setMessages(response.data.results || []);
        setTotalMessages(response.data.total || 0);
      } catch (error) {
        console.error("Error fetching vendor messages:", error);
        toast.error("Failed to load vendor messages");
      } finally {
        setIsLoading(false);
      }
    };

    fetchMessages();
  }, [user, page, limit, filter, searchTerm, refreshTrigger]);

  // Handle toggle message expanded state
  const handleToggleExpand = async (messageId: string) => {
    if (expandedMessage === messageId) {
      setExpandedMessage(null);
      return;
    }

    setExpandedMessage(messageId);

    // Mark as read if not already read
    const message = messages.find((m) => m.id === messageId);
    if (message && !message.isRead) {
      try {
        await apiService.put(`/vendor-messages/admin/${messageId}/read`);

        // Update the local messages array
        setMessages(
          messages.map((m) => (m.id === messageId ? { ...m, isRead: true } : m))
        );

        // Refresh notification count (could dispatch an action to update global notification count)
      } catch (error) {
        console.error("Error marking message as read:", error);
      }
    }
  };

  // Handle submitting a reply
  const handleSubmitReply = async (messageId: string) => {
    const replyText = replyContent[messageId];
    if (!replyText || replyText.trim() === "") {
      toast.error("Please enter a reply message");
      return;
    }

    setSubmittingReply(messageId);

    try {
      await apiService.post(`/vendor-messages/admin/${messageId}/reply`, {
        response: replyText,
      });

      toast.success("Reply sent successfully");

      // Clear reply content and refresh messages
      setReplyContent({ ...replyContent, [messageId]: "" });
      setRefreshTrigger((prev) => prev + 1);
    } catch (error) {
      console.error("Error sending reply:", error);
      toast.error("Failed to send reply");
    } finally {
      setSubmittingReply(null);
    }
  };

  // Format date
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

  if (
    !user ||
    (user.role !== UserRole.ADMIN && user.role !== UserRole.SUPER_ADMIN)
  ) {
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
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
            Vendor Messages
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage and respond to vendor inquiries
          </p>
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
              <option value="unread">Unread</option>
              <option value="read">Read</option>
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

      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-blue-500"></div>
        </div>
      ) : messages.length === 0 ? (
        <div className="glass-card rounded-xl p-8 text-center">
          <MessageSquare className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-600 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No Messages Found
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            {searchTerm
              ? "No messages match your search criteria. Try a different search term."
              : filter !== "all"
              ? `No ${filter} messages available.`
              : "There are no vendor messages to display."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`glass-card rounded-xl overflow-hidden transition-shadow ${
                expandedMessage === message.id
                  ? "ring-2 ring-blue-500 shadow-lg"
                  : "hover:shadow-md"
              } ${message.isPriority ? "border-l-4 border-amber-500" : ""}`}
            >
              {/* Message Header */}
              <div
                className={`flex items-center justify-between p-4 cursor-pointer ${
                  message.isRead
                    ? "bg-white dark:bg-gray-800"
                    : message.isPriority
                    ? "bg-amber-50 dark:bg-amber-900/10"
                    : "bg-blue-50 dark:bg-blue-900/10"
                }`}
                onClick={() => handleToggleExpand(message.id)}
              >
                <div className="flex items-center space-x-4">
                  <div
                    className={`h-10 w-10 rounded-full flex items-center justify-center ${
                      message.isPriority
                        ? "bg-amber-100 dark:bg-amber-800"
                        : message.isRead
                        ? "bg-gray-100 dark:bg-gray-700"
                        : "bg-blue-100 dark:bg-blue-800"
                    }`}
                  >
                    {message.isPriority ? (
                      <Star
                        size={20}
                        className="text-amber-600 dark:text-amber-400"
                      />
                    ) : (
                      <MessageSquare
                        size={20}
                        className={
                          message.isRead
                            ? "text-gray-600 dark:text-gray-400"
                            : "text-blue-600 dark:text-blue-400"
                        }
                      />
                    )}
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900 dark:text-white flex items-center">
                      {!message.isRead && (
                        <span className="inline-block h-2 w-2 rounded-full bg-blue-500 mr-2"></span>
                      )}
                      {message.isPriority && (
                        <span className="inline-flex items-center gap-1 px-2 mr-2 py-1 text-xs font-medium rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-400">
                          <Star size={12} /> Premium
                        </span>
                      )}
                      {message.subject}
                    </h3>
                    <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                      <span className="mr-2">
                        {message.vendor?.firstName} {message.vendor?.lastName}
                      </span>
                      <span className="text-xs text-gray-400 dark:text-gray-500">
                        • {formatDate(message.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center">
                  <span
                    className="px-2.5 py-1 text-xs rounded-full mr-3 uppercase font-medium
                    ${message.reason === 'enquiry' && 'bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-400'}
                    ${message.reason === 'technical' && 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400'}
                    ${message.reason === 'billing' && 'bg-purple-100 dark:bg-purple-900/20 text-purple-800 dark:text-purple-400'}
                    ${message.reason === 'feature' && 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-400'}
                    ${message.reason === 'complaint' && 'bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-400'}
                    ${message.reason === 'other' && 'bg-gray-100 dark:bg-gray-900/20 text-gray-800 dark:text-gray-400'}
                  "
                  >
                    {message.reason}
                  </span>
                  {expandedMessage === message.id ? (
                    <ChevronUp size={20} className="text-gray-400" />
                  ) : (
                    <ChevronDown size={20} className="text-gray-400" />
                  )}
                </div>
              </div>

              {/* Message Content (Expanded) */}
              {expandedMessage === message.id && (
                <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center">
                        <div className="h-8 w-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center mr-3">
                          {message.vendor?.firstName?.[0] || "V"}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">
                            {message.vendor?.firstName}{" "}
                            {message.vendor?.lastName}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {message.vendor?.organization?.name || "Vendor"}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                        <Calendar size={14} className="mr-1" />
                        {formatDate(message.createdAt)}
                      </div>
                    </div>

                    <div className="bg-gray-50 dark:bg-gray-700/30 p-4 rounded-lg whitespace-pre-wrap">
                      {message.message}
                    </div>

                    <div className="mt-4 text-sm flex flex-wrap gap-4">
                      <div className="flex items-center">
                        <Mail size={14} className="mr-1.5 text-gray-500" />
                        <span className="text-gray-600 dark:text-gray-300">
                          {message.vendor?.email}
                        </span>
                      </div>
                      <div className="flex items-center">
                        <AlertTriangle
                          size={14}
                          className="mr-1.5 text-gray-500"
                        />
                        <span className="text-gray-600 dark:text-gray-300 capitalize">
                          {message.reason} Issue
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Admin Response (if any) */}
                  {message.adminResponse && (
                    <div className="mb-6 border-t border-gray-200 dark:border-gray-700 pt-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center">
                          <div className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center mr-3 text-white">
                            A
                          </div>
                          <div>
                            <div className="font-medium text-gray-900 dark:text-white">
                              Admin Response
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">
                              Support Team
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                          <Clock size={14} className="mr-1" />
                          {message.adminResponseDate
                            ? formatDate(message.adminResponseDate)
                            : "Not responded yet"}
                        </div>
                      </div>

                      <div className="bg-blue-50 dark:bg-blue-900/10 p-4 rounded-lg whitespace-pre-wrap">
                        {message.adminResponse}
                      </div>
                    </div>
                  )}

                  {/* Reply Form */}
                  {!message.adminResponse && (
                    <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                      <h4 className="font-medium text-gray-900 dark:text-white mb-3 flex items-center">
                        <Reply size={16} className="mr-2" />
                        Send Response
                      </h4>
                      <textarea
                        value={replyContent[message.id] || ""}
                        onChange={(e) =>
                          setReplyContent({
                            ...replyContent,
                            [message.id]: e.target.value,
                          })
                        }
                        className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 mb-3"
                        rows={4}
                        placeholder="Enter your response to the vendor..."
                      ></textarea>
                      <div className="flex justify-end">
                        <button
                          onClick={() => handleSubmitReply(message.id)}
                          disabled={submittingReply === message.id}
                          className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg flex items-center"
                        >
                          {submittingReply === message.id ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2"></div>
                              Sending...
                            </>
                          ) : (
                            <>
                              <Send size={16} className="mr-2" />
                              Send Response
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}

          {/* Pagination */}
          {totalMessages > limit && (
            <div className="flex justify-between items-center">
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Showing {(page - 1) * limit + 1}-
                {Math.min(page * limit, totalMessages)} of {totalMessages}{" "}
                messages
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-3 py-1 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage((p) => p + 1)}
                  disabled={page * limit >= totalMessages}
                  className="px-3 py-1 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}
