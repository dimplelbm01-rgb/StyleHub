import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Bell,
  Package,
  ShoppingCart,
  Users,
  AlertTriangle,
  CheckCircle,
  Info,
  Clock,
  Archive,
  MoreHorizontal,
  Eye,
  Trash2,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useLocation } from "wouter";

interface Notification {
  id: number;
  title: string;
  message: string;
  type: string;
  category: string;
  priority: string;
  isRead: boolean;
  isArchived: boolean;
  relatedEntityType?: string;
  relatedEntityId?: number;
  relatedData?: any;
  actionRequired: boolean;
  actionUrl?: string;
  actionLabel?: string;
  source: string;
  triggeredBy?: number;
  createdAt: string;
  readAt?: string;
  archivedAt?: string;
  triggeredByUser?: {
    id: number;
    username: string;
    firstName?: string;
    lastName?: string;
  };
}

export const NotificationsDropdown: React.FC = () => {
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  // Fetch notifications
  const { data: notifications = [], isLoading } = useQuery<Notification[]>({
    queryKey: ["/api/admin/notifications"],
    queryFn: async () => {
      const response = await fetch(
        "/api/admin/notifications?limit=20&isArchived=false",
      );
      if (!response.ok) throw new Error("Failed to fetch notifications");
      return response.json();
    },
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  // Fetch notification count
  const { data: countData } = useQuery<{ count: number }>({
    queryKey: ["/api/admin/notifications/count"],
    queryFn: async () => {
      const response = await fetch("/api/admin/notifications/count");
      if (!response.ok) throw new Error("Failed to fetch notification count");
      return response.json();
    },
    refetchInterval: 30000,
  });

  // Mark as read mutation
  const markAsReadMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("PATCH", `/api/admin/notifications/${id}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/notifications"] });
      queryClient.invalidateQueries({
        queryKey: ["/api/admin/notifications/count"],
      });
    },
    onError: (error) => {
      console.error("Error marking notification as read:", error);
    },
  });

  // Archive mutation
  const archiveMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("PATCH", `/api/admin/notifications/${id}/archive`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/notifications"] });
      queryClient.invalidateQueries({
        queryKey: ["/api/admin/notifications/count"],
      });
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("DELETE", `/api/admin/notifications/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/notifications"] });
      queryClient.invalidateQueries({
        queryKey: ["/api/admin/notifications/count"],
      });
    },
  });

  // Mark all as read mutation
  const markAllAsReadMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("PATCH", "/api/admin/notifications/mark-all-read");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/notifications"] });
      queryClient.invalidateQueries({
        queryKey: ["/api/admin/notifications/count"],
      });
      // Optional: Add toast notification for success
      console.log("All notifications marked as read successfully");
    },
    onError: (error) => {
      console.error("Error marking all notifications as read:", error);
      // Optional: Add toast notification for error
    },
  });

  const getNotificationIcon = (type: string, category: string) => {
    switch (type) {
      case "order":
        return <ShoppingCart className="h-4 w-4 text-blue-600" />;
      case "product":
        return <Package className="h-4 w-4 text-purple-600" />;
      case "vendor":
        return <Users className="h-4 w-4 text-orange-600" />;
      case "user":
        return <Users className="h-4 w-4 text-green-600" />;
      case "system":
        if (category === "error") {
          return <AlertTriangle className="h-4 w-4 text-red-600" />;
        } else if (category === "success") {
          return <CheckCircle className="h-4 w-4 text-green-600" />;
        } else if (category === "warning") {
          return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
        }
        return <Info className="h-4 w-4 text-blue-600" />;
      default:
        return <Bell className="h-4 w-4 text-gray-600" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "bg-red-100 text-red-800 border-red-200";
      case "high":
        return "bg-orange-100 text-orange-800 border-orange-200";
      case "medium":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "low":
        return "bg-gray-100 text-gray-800 border-gray-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const handleNotificationClick = async (notification: Notification) => {
    console.log(
      "Notification clicked:",
      notification.id,
      "isRead:",
      notification.isRead,
    );

    // Mark as read if not already read
    if (!notification.isRead) {
      try {
        console.log("Marking notification as read:", notification.id);
        await markAsReadMutation.mutateAsync(notification.id);
        console.log("Successfully marked as read");
      } catch (error) {
        console.error("Failed to mark notification as read:", error);
      }
    }

    // Check if notification is related to stock management
    const isStockRelated =
      notification.title.toLowerCase().includes("stock") ||
      notification.message.toLowerCase().includes("stock") ||
      notification.title.toLowerCase().includes("manage stock") ||
      notification.message.toLowerCase().includes("manage stock") ||
      notification.title.toLowerCase().includes("inventory") ||
      notification.message.toLowerCase().includes("inventory") ||
      notification.title.toLowerCase().includes("out of stock") ||
      notification.message.toLowerCase().includes("out of stock") ||
      notification.title.toLowerCase().includes("low stock") ||
      notification.message.toLowerCase().includes("low stock");

    // Navigate to action URL if available, otherwise check for stock-related navigation
    if (isStockRelated) {
      // Navigate to inventory page for stock-related notifications
      navigate("/admin/inventory");
      setDropdownOpen(false);
    } else if (notification.actionUrl) {
      navigate(notification.actionUrl);
      setDropdownOpen(false);
    } else {
      // Close dropdown even if no action URL
      setDropdownOpen(false);
    }
  };

  const unreadCount = countData?.count || 0;

  return (
    <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary" size="icon" className="relative">
          <Bell className="h-5 w-5 size_icon" />
          {unreadCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center"
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-96 p-0" align="end">
        <div className="p-4 border-b">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Notifications</h3>
            {unreadCount > 0 && (
              <Button
                variant="secondary"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  console.log("Mark all as read clicked");
                  markAllAsReadMutation.mutate();
                }}
                disabled={markAllAsReadMutation.isPending}
              >
                {markAllAsReadMutation.isPending
                  ? "Marking..."
                  : "Mark all read"}
              </Button>
            )}
          </div>
        </div>

        <ScrollArea className="h-96">
          {isLoading ? (
            <div className="p-4 text-center text-sm text-muted-foreground">
              Loading notifications...
            </div>
          ) : notifications.length === 0 ? (
            <div className="p-4 text-center text-sm text-muted-foreground">
              No notifications
            </div>
          ) : (
            <div className="divide-y">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 hover:bg-gray-50 transition-colors cursor-pointer ${
                    !notification.isRead ? "bg-blue-50" : ""
                  }`}
                  onClick={() => handleNotificationClick(notification)}
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 mt-1">
                      {getNotificationIcon(
                        notification.type,
                        notification.category,
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <h4
                          className={`text-sm font-medium ${!notification.isRead ? "text-gray-900" : "text-gray-700"}`}
                        >
                          {notification.title}
                        </h4>
                        <div className="flex items-center gap-2 ml-2">
                          <Badge
                            className={`text-xs ${getPriorityColor(notification.priority)}`}
                          >
                            {notification.priority}
                          </Badge>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="secondary"
                                size="sm"
                                className="h-6 w-6 p-0"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <MoreHorizontal className="h-3 w-3" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={async (e) => {
                                  e.stopPropagation();
                                  e.preventDefault();
                                  if (!notification.isRead) {
                                    try {
                                      console.log(
                                        "Marking individual notification as read:",
                                        notification.id,
                                      );
                                      await markAsReadMutation.mutateAsync(
                                        notification.id,
                                      );
                                      console.log(
                                        "Individual notification marked as read successfully",
                                      );
                                    } catch (error) {
                                      console.error(
                                        "Failed to mark individual notification as read:",
                                        error,
                                      );
                                    }
                                  }
                                }}
                                disabled={notification.isRead}
                              >
                                <Eye className="h-4 w-4 mr-2" />
                                {notification.isRead
                                  ? "Already read"
                                  : "Mark as read"}
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={(e) => {
                                  e.stopPropagation();
                                  e.preventDefault();
                                  console.log(
                                    "Archiving notification:",
                                    notification.id,
                                  );
                                  archiveMutation.mutate(notification.id);
                                }}
                                disabled={archiveMutation.isPending}
                              >
                                <Archive className="h-4 w-4 mr-2" />
                                {archiveMutation.isPending
                                  ? "Archiving..."
                                  : "Archive"}
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={(e) => {
                                  e.stopPropagation();
                                  e.preventDefault();
                                  console.log(
                                    "Deleting notification:",
                                    notification.id,
                                  );
                                  deleteMutation.mutate(notification.id);
                                }}
                                className="text-red-600"
                                disabled={deleteMutation.isPending}
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                {deleteMutation.isPending
                                  ? "Deleting..."
                                  : "Delete"}
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">
                        {notification.message}
                      </p>

                      <div className="flex items-center justify-between mt-2">
                        <span className="text-xs text-gray-500">
                          {formatDistanceToNow(
                            new Date(notification.createdAt),
                            { addSuffix: true },
                          )}
                        </span>

                        {notification.actionRequired &&
                          notification.actionLabel && (
                            <Badge variant="outline" className="text-xs">
                              {notification.actionLabel}
                            </Badge>
                          )}
                      </div>

                      {notification.triggeredByUser && (
                        <div className="text-xs text-gray-500 mt-1">
                          by{" "}
                          {notification.triggeredByUser.firstName ||
                            notification.triggeredByUser.username}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>

        {notifications.length > 0 && (
          <div className="p-4 border-t">
            <Button
              variant="secondary"
              size="sm"
              className="w-full"
              onClick={() => {
                navigate("/admin/notifications");
                setDropdownOpen(false);
              }}
            >
              View all notifications
            </Button>
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
