import React, { useState } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Order, Category } from "@shared/schema";
import { formatDate, formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { getQueryFn, apiRequest, queryClient } from "@/lib/queryClient";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Loader2,
  Filter,
  Truck,
  Download,
  Printer,
  Tag,
  RefreshCw,
  Calendar,
  X,
  DollarSign,
  MapPin,
  User,
  Eye,
  Package,
  CheckCircle,
  Clock,
  XCircle,
  Info,
  Plus,
  Minus,
  BarChart3,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import InvoiceModal from "@/components/admin/invoice-modal";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import ConfirmationDialog from "@/components/ui/confirmation-dialog";

// Order Items Preview Component
const OrderItemsPreview: React.FC<{ orderId: number }> = ({ orderId }) => {
  const { data: orderItems = [] } = useQuery({
    queryKey: [`/api/admin/orders/${orderId}/items`],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  const [productDetails, setProductDetails] = React.useState<
    Record<number, any>
  >({});

  React.useEffect(() => {
    if (orderItems.length > 0) {
      const fetchProductDetails = async () => {
        const productMap: Record<number, any> = {};
        for (const item of orderItems.slice(0, 3)) {
          // Only fetch first 3 for preview
          try {
            const response = await fetch(`/api/products/id/${item.productId}`);
            if (response.ok) {
              const product = await response.json();
              productMap[item.productId] = product;
            }
          } catch (error) {
            console.error(`Error fetching product ${item.productId}:`, error);
          }
        }
        setProductDetails(productMap);
      };
      fetchProductDetails();
    }
  }, [orderItems]);

  if (orderItems.length === 0) {
    return <div className="text-sm text-muted-foreground">No items</div>;
  }

  return (
    <div className="flex items-center gap-2">
      <div className="flex -space-x-2">
        {orderItems.slice(0, 3).map((item, index) => {
          const product = productDetails[item.productId];
          const imageUrl = product?.images?.[0] || "/placeholder-product.jpg";

          return (
            <div
              key={item.id}
              className="relative w-8 h-8 rounded border-2 border-background overflow-hidden"
              style={{ zIndex: 10 - index }}
            >
              <img
                src={imageUrl}
                alt={product?.name || `Product ${item.productId}`}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.src = "/placeholder-product.jpg";
                }}
              />
            </div>
          );
        })}
      </div>
      <div className="text-sm">
        <div className="font-medium">
          {orderItems.length} item{orderItems.length !== 1 ? "s" : ""}
        </div>
        {orderItems.length > 3 && (
          <div className="text-xs text-muted-foreground">
            +{orderItems.length - 3} more
          </div>
        )}
      </div>
    </div>
  );
};

// Fulfillment Progress Component
const FulfillmentProgress: React.FC<{ status: string }> = ({ status }) => {
  const getStatusInfo = (status: string) => {
    switch (status.toLowerCase()) {
      case "pending":
      case "order placed":
        return {
          icon: <Clock className="h-4 w-4" />,
          color: "text-yellow-600",
          bgColor: "bg-yellow-100",
          progress: 25,
          label: "Order Placed",
        };
      case "processing":
        return {
          icon: <Package className="h-4 w-4" />,
          color: "text-blue-600",
          bgColor: "bg-blue-100",
          progress: 50,
          label: "Processing",
        };
      case "shipped":
      case "out for delivery":
        return {
          icon: <Truck className="h-4 w-4" />,
          color: "text-purple-600",
          bgColor: "bg-purple-100",
          progress: 75,
          label: "Shipped",
        };
      case "delivered":
        return {
          icon: <CheckCircle className="h-4 w-4" />,
          color: "text-green-600",
          bgColor: "bg-green-100",
          progress: 100,
          label: "Delivered",
        };
      case "cancelled":
        return {
          icon: <XCircle className="h-4 w-4" />,
          color: "text-red-600",
          bgColor: "bg-red-100",
          progress: 0,
          label: "Cancelled",
        };
      default:
        return {
          icon: <Clock className="h-4 w-4" />,
          color: "text-gray-600",
          bgColor: "bg-gray-100",
          progress: 25,
          label: status,
        };
    }
  };

  const statusInfo = getStatusInfo(status);

  return (
    <div className="flex items-center gap-2">
      <div className={`p-1.5 rounded-full ${statusInfo.bgColor}`}>
        <div className={statusInfo.color}>{statusInfo.icon}</div>
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-xs font-medium">{statusInfo.label}</div>
        <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1">
          <div
            className={`h-1.5 rounded-full transition-all duration-300 ${
              status.toLowerCase() === "cancelled"
                ? "bg-red-500"
                : "bg-gradient-to-r from-blue-500 to-green-500"
            }`}
            style={{ width: `${statusInfo.progress}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
};

const AdminOrdersPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedOrders, setSelectedOrders] = useState<Set<number>>(new Set());
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [currentInvoiceOrder, setCurrentInvoiceOrder] = useState<Order | null>(
    null,
  );
  const [currentInvoiceItems, setCurrentInvoiceItems] = useState<any[]>([]);
  const [pageSize, setPageSize] = useState(10);
  const { toast } = useToast();

  // State variables for the filters - moved before filteredOrders computation
  const [quickFilter, setQuickFilter] = useState<string>("all");
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({});
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [fulfillmentCenterFilter, setFulfillmentCenterFilter] =
    useState<string>("all");
  const [orderValueRange, setOrderValueRange] = useState<number[]>([0, 10000]);
  const [customerSearch, setCustomerSearch] = useState<string>("");
  const [customerTypeFilter, setCustomerTypeFilter] = useState<string>("all");
  const [itemCountFilter, setItemCountFilter] = useState<string>("all");
  const [shippingMethodFilter, setShippingMethodFilter] =
    useState<string>("all");
  const [salesChannelFilter, setSalesChannelFilter] = useState<string>("all");
  const [cancelDialog, setCancelDialog] = useState<{
    isOpen: boolean;
    orderId: number | null;
  }>({ isOpen: false, orderId: null });

  // Order Management Report state
  const [showManagementReport, setShowManagementReport] = useState(false);

  // Create order dialog state
  const [showCreateOrderDialog, setShowCreateOrderDialog] = useState(false);
  const [createOrderForm, setCreateOrderForm] = useState({
    customerId: "",
    customerEmail: "",
    customerName: "",
    shippingAddress: "",
    paymentStatus: "unpaid",
    items: [
      {
        productId: "",
        quantity: 1,
        price: 0,
        variantId: "",
        variantColor: "",
        variantSize: "",
      },
    ],
    subtotal: 0,
    tax: 0,
    shipping: 0,
    total: 0,
    notes: "",
  });

  const [isCreatingOrder, setIsCreatingOrder] = useState(false);
  const [productSearchQueries, setProductSearchQueries] = useState<string[]>([
    "",
  ]);

  // Column selector state
  const [visibleColumns, setVisibleColumns] = useState({
    id: true,
    customer: true,
    items: true,
    date: true,
    status: true,
    fulfillment: true,
    payment: true,
    total: true,
    actions: true,
  });

  // Double-tap navigation state
  const [lastTap, setLastTap] = useState<{
    orderId: number;
    time: number;
  } | null>(null);

  // Mouse position for tooltip
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  const columnOptions = [
    { key: "id", label: "Order ID" },
    { key: "customer", label: "Customer" },
    { key: "items", label: "Items" },
    { key: "date", label: "Date" },
    { key: "status", label: "Status" },
    { key: "fulfillment", label: "Fulfillment" },
    { key: "payment", label: "Payment" },
    { key: "total", label: "Total" },
    { key: "actions", label: "Actions" },
  ];

  const toggleColumn = (columnKey: string) => {
    setVisibleColumns((prev) => ({
      ...prev,
      [columnKey]: !prev[columnKey],
    }));
  };

  const { data: orders, isLoading } = useQuery<Order[]>({
    queryKey: ["/api/admin/orders", { sortBy, sortOrder }],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  // Fetch categories for the filter dropdown
  const { data: categories } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  // Fetch all order items to enable category filtering
  const { data: allOrderItems } = useQuery<any[]>({
    queryKey: ["/api/admin/order-items"],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  // Fetch all users to enable name and email search
  const { data: users } = useQuery<any[]>({
    queryKey: ["/api/admin/users"],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  // Fetch products for create order
  const { data: products } = useQuery<any[]>({
    queryKey: ["/api/admin/products"],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  // Fetch product variants
  const { data: productVariants } = useQuery<any[]>({
    queryKey: ["/api/admin/product-variants"],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  // Order Management Report Analytics
  const orderAnalytics = React.useMemo(() => {
    if (!orders) return null;

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);

    // Orders by Status
    const ordersByStatus = {
      new: orders.filter((o) => o.status === "Order Placed").length,
      processing: orders.filter((o) => o.status === "Processing").length,
      shipped: orders.filter((o) => o.status === "Shipped").length,
      delivered: orders.filter((o) => o.status === "Delivered").length,
      cancelled: orders.filter((o) => o.status === "Cancelled").length,
    };

    // Payment Status
    const paymentByStatus = {
      pending: orders.filter(
        (o) =>
          !o.paymentStatus ||
          o.paymentStatus === "pending" ||
          o.paymentStatus === "unpaid",
      ).length,
      paid: orders.filter((o) => o.paymentStatus === "paid").length,
      failed: orders.filter((o) => o.paymentStatus === "failed").length,
      refunded: orders.filter((o) => o.paymentStatus === "refunded").length,
    };

    // Average Order Processing Time
    const deliveredOrders = orders.filter((o) => o.status === "Delivered");
    const processingTimes = deliveredOrders.map((order) => {
      const createdAt = new Date(order.createdAt);
      const updatedAt = new Date(order.updatedAt);
      return (
        Math.abs(updatedAt.getTime() - createdAt.getTime()) /
        (1000 * 60 * 60 * 24)
      ); // days
    });
    const avgProcessingTime =
      processingTimes.length > 0
        ? processingTimes.reduce((sum, time) => sum + time, 0) /
          processingTimes.length
        : 0;

    // Orders Requiring Attention
    const ordersRequiringAttention = orders.filter((order) => {
      const orderDate = new Date(order.createdAt);
      const daysSinceOrder =
        (now.getTime() - orderDate.getTime()) / (1000 * 60 * 60 * 24);

      return (
        // Payment issues
        order.paymentStatus === "failed" ||
        order.paymentStatus === "pending" ||
        // Shipping delays (processing more than 3 days)
        (order.status === "Processing" && daysSinceOrder > 3) ||
        // Shipped but not delivered for more than 7 days
        (order.status === "Shipped" && daysSinceOrder > 7)
      );
    });

    // Today's Shipments
    const todaysShipments = orders.filter((order) => {
      const updatedAt = new Date(order.updatedAt);
      return order.status === "Shipped" && updatedAt >= today;
    });

    // Today's Deliveries
    const todaysDeliveries = orders.filter((order) => {
      const updatedAt = new Date(order.updatedAt);
      return order.status === "Delivered" && updatedAt >= today;
    });

    // Return/Refund Requests (using cancelled orders as proxy)
    const returnRefundRequests = orders.filter(
      (order) =>
        order.status === "Cancelled" || order.paymentStatus === "refunded",
    );

    return {
      ordersByStatus,
      paymentByStatus,
      avgProcessingTime: Math.round(avgProcessingTime * 10) / 10,
      ordersRequiringAttention,
      todaysShipments,
      todaysDeliveries,
      returnRefundRequests,
      totalOrders: orders.length,
      totalRevenue: orders.reduce((sum, order) => sum + (order.total || 0), 0),
    };
  }, [orders]);

  // Function to get customer tag based on order history and user role
  const getCustomerTag = (order: Order) => {
    if (!order.userId || !users || !orders) return null;

    const user = users.find((u) => u.id === order.userId);

    // Check if user is a vendor (wholesale)
    if (user && user.role === "vendor") {
      return { label: "Wholesale", color: "bg-purple-100 text-purple-800" };
    }

    // Count customer's total orders
    const customerOrders = orders.filter((o) => o.userId === order.userId);
    const orderCount = customerOrders.length;

    if (orderCount === 1) {
      return { label: "New", color: "bg-green-100 text-green-800" };
    } else if (orderCount > 1) {
      return { label: "Returning", color: "bg-blue-100 text-blue-800" };
    }

    return null;
  };

  // Filter orders based on all filter criteria
  const filteredOrders = orders
    ? orders.filter((order) => {
        // Quick filter logic
        const now = new Date();
        const orderDate = new Date(order.createdAt);

        let matchesQuickFilter = true;
        switch (quickFilter) {
          case "today":
            matchesQuickFilter =
              orderDate.toDateString() === now.toDateString();
            break;
          case "week":
            const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            matchesQuickFilter = orderDate >= weekAgo;
            break;
          case "pending":
            matchesQuickFilter =
              order.status === "Order Placed" || order.status === "Processing";
            break;
          case "shipped":
            matchesQuickFilter =
              order.status === "Shipped" || order.status === "Out for Delivery";
            break;
          case "delivered":
            matchesQuickFilter = order.status === "Delivered";
            break;
          case "cancelled":
            matchesQuickFilter = order.status === "Cancelled";
            break;
          case "returns":
            matchesQuickFilter =
              order.status === "Cancelled" || order.status === "Refunded";
            break;
          case "highvalue":
            matchesQuickFilter = order.total >= 500;
            break;
          case "all":
          default:
            matchesQuickFilter = true;
        }

        // Enhanced search query - includes user name and email
        const matchesSearch = (() => {
          if (!searchQuery) return true;

          const query = searchQuery.toLowerCase();

          // Search in order ID, address, and status
          const basicMatch =
            order.id.toString().includes(searchQuery) ||
            order.shippingAddress.toLowerCase().includes(query) ||
            order.status.toLowerCase().includes(query);

          // Search in user name and email
          let userMatch = false;
          if (order.userId && users) {
            const user = users.find((u) => u.id === order.userId);
            if (user) {
              userMatch =
                (user.name && user.name.toLowerCase().includes(query)) ||
                (user.email && user.email.toLowerCase().includes(query));
            }
          }

          return basicMatch || userMatch;
        })();

        // Status filter (original)
        const matchesStatus =
          statusFilter === "all" || order.status === statusFilter;

        // Date range filter
        const matchesDateRange =
          (!dateRange.from && !dateRange.to) ||
          (dateRange.from && !dateRange.to && orderDate >= dateRange.from) ||
          (!dateRange.from && dateRange.to && orderDate <= dateRange.to) ||
          (dateRange.from &&
            dateRange.to &&
            orderDate >= dateRange.from &&
            orderDate <= dateRange.to);

        // Multi-select status filter
        const matchesSelectedStatuses = (() => {
          if (selectedStatuses.length === 0) return true;

          // Get the actual order status
          const orderStatus = order.status;

          // Check if the order status matches any of the selected statuses
          return selectedStatuses.includes(orderStatus);
        })();

        // Payment status filter
        const matchesPaymentStatus = (() => {
          if (paymentStatusFilter === "all") return true;

          // Get the actual payment status from the order
          const orderPaymentStatus = order.paymentStatus;
          const selectedStatus = paymentStatusFilter;

          // Handle null/undefined payment status as "pending"
          const normalizedOrderStatus = orderPaymentStatus || "pending";

          // Handle "unpaid" filter as "pending" since they're equivalent
          if (
            selectedStatus === "unpaid" &&
            (normalizedOrderStatus === "pending" ||
              normalizedOrderStatus === "unpaid")
          ) {
            return true;
          }

          // Handle "pending" filter
          if (
            selectedStatus === "pending" &&
            (normalizedOrderStatus === "pending" ||
              normalizedOrderStatus === "unpaid" ||
              !normalizedOrderStatus)
          ) {
            return true;
          }

          // Direct match for other statuses
          return normalizedOrderStatus === selectedStatus;
        })();

        // Order value range filter
        const matchesValueRange =
          order.total >= orderValueRange[0] &&
          order.total <= orderValueRange[1];

        // Category filter - check if any order items belong to the selected category
        const matchesCategoryFilter = (() => {
          if (categoryFilter === "all") return true;

          if (!allOrderItems) return true; // If order items not loaded yet, don't filter

          // Find order items for this order
          const orderItems = allOrderItems.filter(
            (item) => item.orderId === order.id,
          );

          // Check if any item's product belongs to the selected category
          return orderItems.some((item) => {
            if (!item.product) return false;

            const productCategoryId = item.product.categoryId;
            const productSubcategoryId = item.product.subcategoryId;
            const productDetailCategoryId = item.product.detailCategoryId;

            // Convert categoryFilter to number for comparison
            const selectedCategoryId = parseInt(categoryFilter);

            // Check if the product belongs to the selected category at any level
            return (
              productCategoryId === selectedCategoryId ||
              productSubcategoryId === selectedCategoryId ||
              productDetailCategoryId === selectedCategoryId
            );
          });
        })();

        // Customer search filter
        const matchesCustomerSearch =
          !customerSearch ||
          (order.userId && order.userId.toString().includes(customerSearch)) ||
          order.shippingAddress
            .toLowerCase()
            .includes(customerSearch.toLowerCase());

        // Customer type filter
        const matchesCustomerType = (() => {
          if (customerTypeFilter === "all") return true;

          const customerTag = getCustomerTag(order);
          if (!customerTag) return customerTypeFilter === "new"; // Default to new if no tag

          return (
            customerTag.label.toLowerCase() === customerTypeFilter.toLowerCase()
          );
        })();

        // Item count filter
        const matchesItemCount = (() => {
          if (itemCountFilter === "all") return true;

          if (!allOrderItems) return true; // If order items not loaded yet, don't filter

          // Find order items for this order
          const orderItems = allOrderItems.filter(
            (item) => item.orderId === order.id,
          );
          const itemCount = orderItems.length;

          switch (itemCountFilter) {
            case "1":
              return itemCount === 1;
            case "2-5":
              return itemCount >= 2 && itemCount <= 5;
            case "6-10":
              return itemCount >= 6 && itemCount <= 10;
            case "10+":
              return itemCount > 10;
            default:
              return true;
          }
        })();

        // Shipping method filter
        const matchesShippingMethod = (() => {
          if (shippingMethodFilter === "all") return true;
          // For now, using order status as proxy for shipping method
          // Can be enhanced when shipping method field is added to orders
          return true;
        })();

        // Sales channel filter
        const matchesSalesChannel = (() => {
          if (salesChannelFilter === "all") return true;
          // For now, treating all orders as "online" channel
          // Can be enhanced when sales channel field is added to orders
          return true;
        })();

        return (
          matchesQuickFilter &&
          matchesSearch &&
          matchesStatus &&
          matchesDateRange &&
          matchesSelectedStatuses &&
          matchesPaymentStatus &&
          matchesCategoryFilter &&
          matchesValueRange &&
          matchesCustomerSearch &&
          matchesCustomerType &&
          matchesItemCount &&
          matchesShippingMethod &&
          matchesSalesChannel
        );
      })
    : [];

  // Paginate orders
  const paginatedOrders = filteredOrders.slice(
    (page - 1) * pageSize,
    page * pageSize,
  );

  const totalPages = Math.ceil(filteredOrders.length / pageSize);

  const handleSort = (column: string) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(column);
      setSortOrder("asc");
    }
  };

  const renderSortIcon = (column: string) => {
    return (
      <ArrowUpDown
        className={`ml-1 h-4 w-4 ${
          sortBy === column ? "opacity-100" : "opacity-40"
        }`}
      />
    );
  };

  const getStatusBadge = (status: string) => {
    const statusColors: Record<string, string> = {
      pending: "bg-yellow-100 text-yellow-800",
      processing: "bg-blue-100 text-blue-800",
      shipped: "bg-green-100 text-green-800",
      delivered: "bg-green-200 text-green-800",
      cancelled: "bg-red-100 text-red-800",
    };

    return (
      <Badge
        className={
          statusColors[status.toLowerCase()] || "bg-gray-100 text-gray-800"
        }
        variant="outline"
      >
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const getPaymentStatusBadge = (status: string) => {
    const paymentStatusColors: Record<string, string> = {
      paid: "bg-green-100 text-green-800",
      unpaid: "bg-red-100 text-red-800",
      refunded: "bg-purple-100 text-purple-800",
    };

    return (
      <Badge
        className={
          paymentStatusColors[status.toLowerCase()] ||
          "bg-gray-100 text-gray-800"
        }
        variant="outline"
      >
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  // Bulk actions handlers
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const allOrderIds = new Set(paginatedOrders.map((order) => order.id));
      setSelectedOrders(allOrderIds);
    } else {
      setSelectedOrders(new Set());
    }
  };

  const handleSelectOrder = (orderId: number, checked: boolean) => {
    const newSelected = new Set(selectedOrders);
    if (checked) {
      newSelected.add(orderId);
    } else {
      newSelected.delete(orderId);
    }
    setSelectedOrders(newSelected);
  };

  const handleMarkAsShipped = async () => {
    try {
      const response = await fetch("/api/admin/orders/bulk-mark-shipped", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          orderIds: Array.from(selectedOrders),
        }),
      });

      const result = await response.json();

      if (response.ok) {
        // Show success message

        toast({
          title: "Successfully marked",
          description: "Orders marked as shipped",
        });
        // Clear selection
        setSelectedOrders(new Set());
        // Refresh orders data
        queryClient.invalidateQueries({ queryKey: ["/api/admin/orders"] });
      } else {
        toast({
          title: "Failed marked",
          description: result.message || "Failed to mark orders as shipped",
        });
      }
    } catch (error) {
      console.error("Error marking orders as shipped:", error);
      toast({
        title: "Failed marked",
        description: " Failed to mark orders as shippedv",
      });
    }
  };

  const handleExportSelected = async () => {
    if (selectedOrders.size === 0) {
      toast({
        title: "No orders selected",
        description: "Please select orders to export",
        variant: "destructive",
      });
      return;
    }

    const selectedOrdersData = paginatedOrders.filter((order) =>
      selectedOrders.has(order.id),
    );

    try {
      // Fetch order items for each selected order
      const ordersWithItems = await Promise.all(
        selectedOrdersData.map(async (order) => {
          try {
            const response = await fetch(
              `/api/admin/orders/${order.id}/items`,
              {
                credentials: "include",
              },
            );
            if (response.ok) {
              const items = await response.json();
              return { ...order, items };
            } else {
              return { ...order, items: [] };
            }
          } catch (error) {
            console.error(`Error fetching items for order ${order.id}:`, error);
            return { ...order, items: [] };
          }
        }),
      );

      // Create CSV content with order items details
      const csvHeaders = [
        "Order ID",
        "Date",
        "Customer",
        "Total",
        "Status",
        "Payment Status",
        "Payment Method",
        "Shipping Address",
        "Product ID",
        "Product Name",
        "Variant Color",
        "Variant Size",
        "Quantity",
        "Unit Price",
        "Item Total",
      ];

      const csvRows = [];

      ordersWithItems.forEach((order) => {
        if (order.items && order.items.length > 0) {
          order.items.forEach((item, index) => {
            csvRows.push([
              index === 0 ? `#${order.id}` : "", // Only show order ID on first row
              index === 0 ? formatDate(order.createdAt) : "",
              index === 0
                ? order.userId
                  ? `User #${order.userId}`
                  : "Guest"
                : "",
              index === 0 ? formatPrice(order.total) : "",
              index === 0 ? order.status : "",
              index === 0 ? order.paymentStatus : "",
              index === 0 ? order.paymentMethod || "N/A" : "",
              index === 0 ? order.shippingAddress.replace(/\n/g, " | ") : "",
              `#${item.productId}`,
              item.product?.name || "N/A",
              item.variantColor || "N/A",
              item.variantSize || "N/A",
              item.quantity,
              formatPrice(item.price),
              formatPrice(item.price * item.quantity),
            ]);
          });
        } else {
          // If no items, still include the order row
          csvRows.push([
            `#${order.id}`,
            formatDate(order.createdAt),
            order.userId ? `User #${order.userId}` : "Guest",
            formatPrice(order.total),
            order.status,
            order.paymentStatus,
            order.paymentMethod || "N/A",
            order.shippingAddress.replace(/\n/g, " | "),
            "N/A",
            "N/A",
            "N/A",
            "N/A",
            "N/A",
            "N/A",
            "N/A",
          ]);
        }
      });

      const csvContent = [
        csvHeaders.join(","),
        ...csvRows.map((row) => row.map((field) => `"${field}"`).join(",")),
      ].join("\n");

      // Create and download CSV file
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute(
        "download",
        `selected-orders-with-items-${new Date().toISOString().split("T")[0]}.csv`,
      );
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast({
        title: "Export successful",
        description: `Exported ${selectedOrders.size} orders with item details to CSV`,
      });
    } catch (error) {
      console.error("Error exporting orders:", error);
      toast({
        title: "Export failed",
        description: "Failed to export orders. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handlePrintInvoices = async () => {
    if (selectedOrders.size === 0) {
      toast({
        title: "No orders selected",
        description: "Please select orders to print invoices",
        variant: "destructive",
      });
      return;
    }

    try {
      const selectedOrdersData = paginatedOrders.filter((order) =>
        selectedOrders.has(order.id),
      );

      // Fetch all order items for selected orders
      const ordersWithItems = await Promise.all(
        selectedOrdersData.map(async (order) => {
          try {
            const response = await fetch(
              `/api/admin/orders/${order.id}/items`,
              {
                credentials: "include",
              },
            );
            if (response.ok) {
              const items = await response.json();
              return { order, items };
            } else {
              return { order, items: [] };
            }
          } catch (error) {
            console.error(`Error fetching items for order ${order.id}:`, error);
            return { order, items: [] };
          }
        }),
      );

      // Generate combined invoice HTML
      const combinedInvoicesHTML = ordersWithItems
        .map(({ order, items }, index) => {
          const invoiceHTML = generateInvoiceHTML(order, items);
          const pageBreak =
            index < ordersWithItems.length - 1
              ? '<div style="page-break-after: always;"></div>'
              : "";
          return invoiceHTML + pageBreak;
        })
        .join("");

      // Create a single print window with all invoices
      const printWindow = window.open("", "_blank");
      if (printWindow) {
        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <meta charset="utf-8">
              <title>Bulk-Invoices-${selectedOrders.size}-Orders-Stylehub</title>
              <script src="https://cdn.tailwindcss.com"></script>
              <style>
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

                @media print {
                  body { margin: 0; }
                  @page { margin: 0.5in; size: A4; }
                  .print\\:p-6 { padding: 1.5rem !important; }
                  .print\\:shadow-none { box-shadow: none !important; }
                }

                * { box-sizing: border-box; }

                body { 
                  font-family: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; 
                  margin: 0; 
                  padding: 20px;
                  color: #111827;
                  background: white;
                  -webkit-print-color-adjust: exact;
                  print-color-adjust: exact;
                }

                .max-w-4xl { max-width: 56rem; margin: 0 auto; }
                .mx-auto { margin-left: auto; margin-right: auto; }
                .bg-white { background-color: white !important; }
                .p-8 { padding: 2rem; }
                .shadow-lg { box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1); }
                .flex { display: flex; }
                .justify-between { justify-content: space-between; }
                .justify-end { justify-content: flex-end; }
                .items-start { align-items: flex-start; }
                .items-center { align-items: center; }
                .mb-8 { margin-bottom: 2rem; }
                .mb-4 { margin-bottom: 1rem; }
                .mb-2 { margin-bottom: 0.5rem; }
                .mt-2 { margin-top: 0.5rem; }
                .mt-1 { margin-top: 0.25rem; }
                .gap-3 { gap: 0.75rem; }
                .gap-4 { gap: 1rem; }
                .gap-8 { gap: 2rem; }
                .w-8 { width: 2rem; }
                .w-80 { width: 20rem; }
                .h-8 { height: 2rem; }
                .w-1\\.5 { width: 0.375rem; }
                .h-1\\.5 { height: 0.375rem; }
                .bg-red-600 { background-color: #dc2626 !important; }
                .bg-red-50 { background-color: #fef2f2 !important; }
                .text-lg { font-size: 1.125rem; line-height: 1.75rem; }
                .text-2xl { font-size: 1.5rem; line-height: 2rem; }
                .text-xl { font-size: 1.25rem; line-height: 1.75rem; }
                .text-sm { font-size: 0.875rem; line-height: 1.25rem; }
                .text-xs { font-size: 0.75rem; line-height: 1rem; }
                .font-bold { font-weight: 700; }
                .font-semibold { font-weight: 600; }
                .font-medium { font-weight: 500; }
                .text-gray-900 { color: #111827; }
                .text-gray-600 { color: #4b5563; }
                .text-right { text-align: right; }
                .text-center { text-align: center; }
                .grid { display: grid; }
                .grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
                .grid-cols-12 { grid-template-columns: repeat(12, minmax(0, 1fr)); }
                .col-span-2 { grid-column: span 2 / span 2; }
                .col-span-6 { grid-column: span 6 / span 6; }
                .space-y-2 > * + * { margin-top: 0.5rem; }
                .space-y-4 > * + * { margin-top: 1rem; }
                .whitespace-pre-line { white-space: pre-line; }
                .px-4 { padding-left: 1rem; padding-right: 1rem; }
                .py-2 { padding-top: 0.5rem; padding-bottom: 0.5rem; }
                .py-3 { padding-top: 0.75rem; padding-bottom: 0.75rem; }
                .pt-8 { padding-top: 2rem; }
                .my-2 { margin-top: 0.5rem; margin-bottom: 0.5rem; }
                .border-t { border-top: 1px solid #e5e7eb; }
                hr { border: none; border-top: 1px solid #e5e7eb; margin: 0.5rem 0; }

                hr[data-orientation="horizontal"] {
                  border: none;
                  border-top: 1px solid #e5e7eb;
                  margin: 0.5rem 0;
                  height: 1px;
                }

                /* Page break styles for printing */
                @media print {
                  .page-break {
                    page-break-after: always;
                  }
                }
              </style>
            </head>
            <body>
              ${combinedInvoicesHTML}
              <script>
                window.onload = function() {
                  setTimeout(function() {
                    window.print();
                  }, 1000);
                };

                window.onafterprint = function() {
                  window.close();
                };
              </script>
            </body>
          </html>
        `);

        printWindow.document.close();
      }

      toast({
        title: "Print invoices initiated",
        description: `Generated bulk invoice document with ${selectedOrders.size} invoice(s)`,
      });
    } catch (error) {
      console.error("Error printing invoices:", error);
      toast({
        title: "Print failed",
        description: "Failed to print invoices. Please try again.",
        variant: "destructive",
      });
    }
  };

  const generateShippingLabelHTML = (order: Order) => {
    const orderNumber = order.id.toString().padStart(8, "0");
    const trackingNumber = `STH${orderNumber}`;

    return `
      <div class="label-container">
        <div class="header">
          <div class="bold large">STYLEHUB SHIPPING</div>
          <div>Order #${order.id}</div>
        </div>

        <div class="section">
          <div class="bold">FROM:</div>
          <div>Stylehub Warehouse</div>
          <div>Main Street, Number 0678</div>
          <div>South Mountain, YK</div>
          <div>(+43) 123 456 7890</div>
        </div>

        <div class="section">
          <div class="bold">TO:</div>
          <div>${order.userId ? `Customer #${order.userId}` : "Guest Customer"}</div>
          <div style="white-space: pre-line;">${order.shippingAddress}</div>
        </div>

        <div class="section">
          <div class="bold">ORDER DETAILS:</div>
          <div>Order Date: ${formatDate(order.createdAt)}</div>
          <div>Total: ${formatPrice(order.total)}</div>
          <div>Payment: ${order.paymentMethod || "N/A"}</div>
        </div>

        <div class="barcode">
          <div class="bold">TRACKING NUMBER</div>
          <div>${trackingNumber}</div>
        </div>

        <div class="section" style="text-align: center; margin-top: 20px;">
          <div class="bold">Handle with Care</div>
          <div>This Side Up ↑</div>
        </div>
      </div>
    `;
  };

  const generateInvoiceHTML = (order: Order, orderItems: any[]) => {
    const subtotal = orderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );
    const taxRate = 0.19;
    const taxAmount = subtotal * taxRate;
    const total = subtotal + taxAmount;

    return `
      <div class="max-w-4xl mx-auto bg-white p-8 print:p-6 print:shadow-none shadow-lg">
        <div class="flex justify-between items-start mb-8">
          <div class="flex items-center gap-3">
            <div class="w-8 h-8 bg-red-600 flex items-center justify-center">
              <div class="grid grid-cols-2 gap-0.5">
                <div class="w-1.5 h-1.5 bg-white"></div>
                <div class="w-1.5 h-1.5 bg-white"></div>
                <div class="w-1.5 h-1.5 bg-white"></div>
                <div class="w-1.5 h-1.5 bg-white"></div>
              </div>
            </div>
            <div>
              <h1 class="text-lg font-bold text-gray-900">Stylehub</h1>
              <p class="text-sm text-gray-600">www.stylehub.com</p>
            </div>
          </div>
          <div class="text-right">
            <h2 class="text-2xl font-bold text-gray-900 mb-2">INVOICE</h2>
            <p class="text-gray-600">${formatDate(order.createdAt)}</p>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-8 mb-8">
          <div>
            <div class="mb-4">
              <h3 class="font-semibold text-gray-900 mb-2">Store Address</h3>
              <p class="text-sm text-gray-600 whitespace-pre-line">Main street, Number 0678,\\nSouth Mountain, YK</p>
              <p class="text-sm text-gray-600 mt-2">(+43) 123 456 7890</p>
            </div>
            <div>
              <h3 class="font-semibold text-gray-900 mb-2">Invoice Number</h3>
              <p class="text-sm text-gray-600">INV-${order.id.toString().padStart(6, "0")}</p>
            </div>
          </div>
          <div>
            <div class="mb-4">
              <h3 class="font-semibold text-gray-900 mb-2">To:</h3>
              <p class="text-sm text-gray-600">Customer #${order.userId || "Guest"}</p>
              <p class="text-sm text-gray-600 whitespace-pre-line mt-1">${order.shippingAddress}</p>
            </div>
            <div>
              <h3 class="font-semibold text-gray-900 mb-2">Total Due:</h3>
              <p class="text-xl font-bold text-gray-900">${formatPrice(order.total)}</p>
            </div>
          </div>
        </div>

        <div class="mb-8">
          <div class="bg-red-50 px-4 py-3 mb-4">
            <div class="grid grid-cols-12 gap-4 text-sm font-semibold text-gray-900">
              <div class="col-span-6">ITEM DESCRIPTION</div>
              <div class="col-span-2 text-center">UNIT PRICE</div>
              <div class="col-span-2 text-center">QTY</div>
              <div class="col-span-2 text-right">TOTAL</div>
            </div>
          </div>

          <div class="space-y-4">
            ${orderItems
              .map(
                (item, index) => `
              <div>
                <div class="grid grid-cols-12 gap-4 text-sm py-2">
                  <div class="col-span-6">
                    <pclass="font-medium text-gray-900">Product #${item.productId}</p>
                    <p class="text-gray-600 text-xs mt-1">
                      ${item.variantColor ? `Color: ${item.variantColor}` : ""}
                      ${item.variantColor && item.variantSize ? ", " : ""}
                      ${item.variantSize ? `Size: ${item.variantSize}` : ""}
                    </p>
                  </div>
                  <div class="col-span-2 text-center text-gray-900">
                    ${formatPrice(item.price)}
                  </div>
                  <div class="col-span-2 text-center text-gray-900">
                    ${item.quantity}
                  </div>
                  <div class="col-span-2 text-right font-medium text-gray-900">
                    ${formatPrice(item.price * item.quantity)}
                  </div>
                </div>
                ${index < orderItems.length - 1 ? '<hr class="my-2">' : ""}
              </div>
            `,
              )
              .join("")}
          </div>
        </div>

        <div class="flex justify-end mb-8">
          <div class="w-80">
            <div class="space-y-2">
              <div class="flex justify-between text-sm">
                <span class="text-gray-600">SUBTOTAL</span>
                <span class="text-gray-900">${formatPrice(subtotal)}</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-600">Tax Vat 19%</span>
                <span class="text-gray-900">${formatPrice(taxAmount)}</span>
              </div>
              <hr class="my-2">
              <div class="flex justify-between font-bold text-lg">
                <span class="text-gray-900">TOTAL DUE</span>
                <span class="text-gray-900">${formatPrice(total)}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-8 pt-8 border-t">
          <div>
            <h3 class="font-semibold text-gray-900 mb-2">Payment Method</h3>
            <p class="text-sm text-gray-600 capitalize">${order.paymentMethod || "N/A"}</p>
            <p class="text-sm text-gray-600 mt-1">hello@stylehub.com</p>
          </div>
          <div>
            <h3 class="font-semibold text-gray-900 mb-2">Terms & Conditions</h3>
            <p class="text-xs text-gray-600              Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
            </p>
          </div>
        </div>
      </div>
    `;
  };
  const handleApplyTags = () => {
    console.log("Apply tags:", Array.from(selectedOrders));
    // TODO: Implement tag application
  };

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ["/api/admin/orders"] });
    toast({
      title: "Data refreshed",
      description: "Orders data has been refreshed successfully",
    });
  };

  const handleExportAll = async () => {
    if (filteredOrders.length === 0) {
      toast({
        title: "No orders to export",
        description: "There are no orders matching your current filters",
        variant: "destructive",
      });
      return;
    }

    try {
      // Fetch order items for all filtered orders
      const ordersWithItems = await Promise.all(
        filteredOrders.map(async (order) => {
          try {
            const response = await fetch(
              `/api/admin/orders/${order.id}/items`,
              {
                credentials: "include",
              },
            );
            if (response.ok) {
              const items = await response.json();
              return { ...order, items };
            } else {
              return { ...order, items: [] };
            }
          } catch (error) {
            console.error(`Error fetching items for order ${order.id}:`, error);
            return { ...order, items: [] };
          }
        }),
      );

      // Create CSV content with order items details
      const csvHeaders = [
        "Order ID",
        "Date",
        "Customer",
        "Total",
        "Status",
        "Payment Status",
        "Payment Method",
        "Shipping Address",
        "Product ID",
        "Product Name",
        "Variant Color",
        "Variant Size",
        "Quantity",
        "Unit Price",
        "Item Total",
      ];

      const csvRows = [];

      ordersWithItems.forEach((order) => {
        if (order.items && order.items.length > 0) {
          order.items.forEach((item, index) => {
            csvRows.push([
              index === 0 ? `#${order.id}` : "", // Only show order ID on first row
              index === 0 ? formatDate(order.createdAt) : "",
              index === 0
                ? order.userId
                  ? `User #${order.userId}`
                  : "Guest"
                : "",
              index === 0 ? formatPrice(order.total) : "",
              index === 0 ? order.status : "",
              index === 0 ? order.paymentStatus : "",
              index === 0 ? order.paymentMethod || "N/A" : "",
              index === 0 ? order.shippingAddress.replace(/\n/g, " | ") : "",
              `#${item.productId}`,
              item.product?.name || "N/A",
              item.variantColor || "N/A",
              item.variantSize || "N/A",
              item.quantity,
              formatPrice(item.price),
              formatPrice(item.price * item.quantity),
            ]);
          });
        } else {
          // If no items, still include the order row
          csvRows.push([
            `#${order.id}`,
            formatDate(order.createdAt),
            order.userId ? `User #${order.userId}` : "Guest",
            formatPrice(order.total),
            order.status,
            order.paymentStatus,
            order.paymentMethod || "N/A",
            order.shippingAddress.replace(/\n/g, " | "),
            "N/A",
            "N/A",
            "N/A",
            "N/A",
            "N/A",
            "N/A",
            "N/A",
          ]);
        }
      });

      const csvContent = [
        csvHeaders.join(","),
        ...csvRows.map((row) => row.map((field) => `"${field}"`).join(",")),
      ].join("\n");

      // Create and download CSV file
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute(
        "download",
        `all-orders-with-items-${new Date().toISOString().split("T")[0]}.csv`,
      );
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast({
        title: "Export successful",
        description: `Exported ${filteredOrders.length} orders with item details to CSV`,
      });
    } catch (error) {
      console.error("Error exporting orders:", error);
      toast({
        title: "Export failed",
        description: "Failed to export orders. Please try again.",
        variant: "destructive",
      });
    }
  };

  const isAllSelected =
    paginatedOrders.length > 0 &&
    selectedOrders.size === paginatedOrders.length;
  const isPartiallySelected =
    selectedOrders.size > 0 && selectedOrders.size < paginatedOrders.length;

  // Get unique categories for filter dropdown
  const categoryOptions = categories
    ? [
        { id: "all", name: "All Categories" },
        ...categories.map((cat) => ({ id: cat.id.toString(), name: cat.name })),
      ]
    : [{ id: "all", name: "All Categories" }];

  // Function to toggle status selection
  const handleStatusToggle = (status: string) => {
    setSelectedStatuses((prev) =>
      prev.includes(status)
        ? prev.filter((s) => s !== status)
        : [...prev, status],
    );
  };

  // Function to get active filters count
  const getActiveFiltersCount = () => {
    let count = 0;
    if (selectedStatuses.length > 0) count++;
    if (paymentStatusFilter !== "all") count++;
    if (categoryFilter !== "all") count++;
    if (fulfillmentCenterFilter !== "all") count++;
    if (customerSearch !== "") count++;
    if (customerTypeFilter !== "all") count++;
    if (itemCountFilter !== "all") count++;
    if (shippingMethodFilter !== "all") count++;
    if (salesChannelFilter !== "all") count++;
    if (orderValueRange[0] !== 0 || orderValueRange[1] !== 10000) count++;
    if (dateRange.from || dateRange.to) count++;
    return count;
  };

  // Function to clear all advanced filters
  const clearAllFilters = () => {
    setSelectedStatuses([]);
    setPaymentStatusFilter("all");
    setCategoryFilter("all");
    setFulfillmentCenterFilter("all");
    setOrderValueRange([0, 10000]);
    setCustomerSearch("");
    setCustomerTypeFilter("all");
    setItemCountFilter("all");
    setShippingMethodFilter("all");
    setSalesChannelFilter("all");
    setDateRange({});
    setShowAdvancedFilters(false);
  };

  // Function to handle cancel order
  const handleCancelOrder = async () => {
    if (!cancelDialog.orderId) return;

    try {
      const response = await fetch(
        `/api/admin/orders/${cancelDialog.orderId}/cancel`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
        },
      );

      if (response.ok) {
        toast({
          title: "Order cancelled",
          description: `Order #${cancelDialog.orderId} has been cancelled successfully`,
        });
        queryClient.invalidateQueries({
          queryKey: ["/api/admin/orders"],
        });
      } else {
        const errorData = await response.json();
        toast({
          title: "Error",
          description: errorData.message || "Failed to cancel order",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to cancel order. Please try again.",
        variant: "destructive",
      });
    } finally {
      setCancelDialog({ isOpen: false, orderId: null }); // Close the dialog
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "INR",
    }).format(amount);
  };

  // Create order handlers
  const handleAddOrderItem = () => {
    setCreateOrderForm((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          productId: "",
          quantity: 1,
          price: 0,
          variantId: "",
          variantColor: "",
          variantSize: "",
        },
      ],
    }));
    setProductSearchQueries((prev) => [...prev, ""]);
  };

  const handleRemoveOrderItem = (index: number) => {
    if (createOrderForm.items.length > 1) {
      setCreateOrderForm((prev) => ({
        ...prev,
        items: prev.items.filter((_, i) => i !== index),
      }));
      setProductSearchQueries((prev) => prev.filter((_, i) => i !== index));
    }
  };

  const handleOrderItemChange = (index: number, field: string, value: any) => {
    setCreateOrderForm((prev) => ({
      ...prev,
      items: prev.items.map((item, i) =>
        i === index ? { ...item, [field]: value } : item,
      ),
    }));
  };

  const calculateOrderTotals = () => {
    const subtotal = createOrderForm.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );
    const tax = subtotal * 0.08; // 8% tax
    const shipping = subtotal > 50 ? 0 : 9.99;
    const total = subtotal + tax + shipping;

    setCreateOrderForm((prev) => ({
      ...prev,
      subtotal,
      tax,
      shipping,
      total,
    }));
  };

  const handleCreateOrder = async () => {
    try {
      setIsCreatingOrder(true);

      // Validate form
      if (
        !createOrderForm.shippingAddress ||
        createOrderForm.items.some(
          (item) => !item.productId || item.quantity <= 0,
        )
      ) {
        toast({
          title: "Validation Error",
          description: "Please fill in all required fields",
          variant: "destructive",
        });
        return;
      }

      const response = await fetch("/api/admin/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          customerId: createOrderForm.customerId || null,
          customerEmail: createOrderForm.customerEmail,
          customerName: createOrderForm.customerName,
          shippingAddress: createOrderForm.shippingAddress,
          items: createOrderForm.items,
          subtotal: createOrderForm.subtotal,
          tax: createOrderForm.tax,
          shipping: createOrderForm.shipping,
          total: createOrderForm.total,
          notes: createOrderForm.notes,
          status: "processing",
          paymentStatus: createOrderForm.paymentStatus,
        }),
      });

      if (response.ok) {
        toast({
          title: "Order Created",
          description: "Order has been created successfully",
        });

        // Reset form
        setCreateOrderForm({
          customerId: "",
          customerEmail: "",
          customerName: "",
          shippingAddress: "",
          paymentStatus: "unpaid",
          items: [
            {
              productId: "",
              quantity: 1,
              price: 0,
              variantId: "",
              variantColor: "",
              variantSize: "",
            },
          ],
          subtotal: 0,
          tax: 0,
          shipping: 0,
          total: 0,
          notes: "",
        });
        setProductSearchQueries([""]);

        setShowCreateOrderDialog(false);
        queryClient.invalidateQueries({ queryKey: ["/api/admin/orders"] });
      } else {
        const errorData = await response.json();
        toast({
          title: "Error",
          description: errorData.message || "Failed to create order",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create order. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsCreatingOrder(false);
    }
  };

  // Helper function to get available variants for a product
  const getProductVariants = (productId: string) => {
    if (!productVariants || !productId) return [];
    return productVariants.filter(
      (variant) => variant.productId.toString() === productId,
    );
  };

  // Helper function to get filtered products based on search
  const getFilteredProducts = (searchQuery: string) => {
    if (!products) return [];
    if (!searchQuery.trim()) return products;

    return products.filter(
      (product) =>
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.sku?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.id.toString().includes(searchQuery),
    );
  };

  // Handle product search change
  const handleProductSearchChange = (index: number, value: string) => {
    setProductSearchQueries((prev) => {
      const newQueries = [...prev];
      newQueries[index] = value;
      return newQueries;
    });
  };

  React.useEffect(() => {
    calculateOrderTotals();
  }, [createOrderForm.items]);

  const handleViewOrder = (orderId: number) => {
    // Logic to view order details
    console.log(`View order with ID: ${orderId}`);
  };

  // Handle double-tap navigation
  const handleRowTap = (orderId: number) => {
    const now = Date.now();

    if (lastTap && lastTap.orderId === orderId && now - lastTap.time < 400) {
      // Double tap detected - navigate to order details
      window.location.href = `/admin/orders/${orderId}`;
    } else {
      // Single tap - just update last tap
      setLastTap({ orderId, time: now });
    }
  };

  // Generate order info for hover tooltip
  const getOrderInfo = (order: Order) => {
    const user = users?.find((u) => u.id === order.userId);
    const customerTag = getCustomerTag(order);

    return {
      customer: user
        ? `${user.name || user.username || `User #${order.userId}`}`
        : "Guest",
      email: user?.email || order.userEmail || "No email",
      address: order.shippingAddress,
      items:
        allOrderItems?.filter((item) => item.orderId === order.id).length || 0,
      customerType: customerTag?.label || "Regular",
    };
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
        <h1 className="text-2xl font-bold">Orders</h1>
        <div className="flex items-center gap-2">
          <Button
            onClick={() => setShowManagementReport(!showManagementReport)}
            variant={showManagementReport ? "default" : "outline"}
            className="flex items-center gap-2"
          >
            <BarChart3 className="h-4 w-4" />
            Management Report
          </Button>
          <Button
            onClick={() => setShowCreateOrderDialog(true)}
            className="flex items-center gap-2"
          >
            <Package className="h-4 w-4" />
            Create Order
          </Button>
          <Button
            variant="outline"
            onClick={handleRefresh}
            className="flex items-center gap-2"
            disabled={isLoading}
          >
            <RefreshCw
              className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
          <Button
            variant="outline"
            onClick={handleExportAll}
            className="flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            Export All Orders
          </Button>

          {/* Column Selector */}
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="flex items-center gap-2">
                <Filter className="h-4 w-4" />
                Columns
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-56" align="end">
              <div className="space-y-2">
                <h4 className="font-medium text-sm">Toggle Columns</h4>
                <div className="space-y-2">
                  {columnOptions.map((column) => (
                    <div
                      key={column.key}
                      className="flex items-center space-x-2"
                    >
                      <Checkbox
                        id={`column-${column.key}`}
                        checked={
                          visibleColumns[
                            column.key as keyof typeof visibleColumns
                          ]
                        }
                        onCheckedChange={() => toggleColumn(column.key)}
                      />
                      <label
                        htmlFor={`column-${column.key}`}
                        className="text-sm font-normal cursor-pointer"
                      >
                        {column.label}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {/* Quick Filters */}
      <Card className="mb-4">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-2 mb-4">
            {/* <Label className="text-sm font-medium text-muted-foreground">
              Quick Filters:
            </Label> */}
            {[
              { value: "all", label: "All Orders" },
              { value: "today", label: "Today" },
              { value: "week", label: "This Week" },
              { value: "pending", label: "Processing" },
              { value: "shipped", label: "Shipped" },
              { value: "delivered", label: "Delivered" },
              { value: "cancelled", label: "Cancelled" },
            ].map((filter) => {
              // Calculate count for each filter
              const getFilterCount = (filterValue: string) => {
                if (!orders) return 0;

                const now = new Date();
                return orders.filter((order) => {
                  const orderDate = new Date(order.createdAt);

                  switch (filterValue) {
                    case "all":
                      return true;
                    case "today":
                      return orderDate.toDateString() === now.toDateString();
                    case "week":
                      const weekAgo = new Date(
                        now.getTime() - 7 * 24 * 60 * 60 * 1000,
                      );
                      return orderDate >= weekAgo;
                    case "pending":
                      return (
                        order.status === "Order Placed" ||
                        order.status === "Processing"
                      );
                    case "shipped":
                      return (
                        order.status === "Shipped" ||
                        order.status === "Out for Delivery"
                      );
                    case "delivered":
                      return order.status === "Delivered";
                    case "cancelled":
                      return order.status === "Cancelled";
                    default:
                      return false;
                  }
                }).length;
              };

              const count = getFilterCount(filter.value);

              return (
                <Button
                  key={filter.value}
                  variant={quickFilter === filter.value ? "default" : "outline"}
                  size="sm"
                  onClick={() => setQuickFilter(filter.value)}
                  className="relative"
                >
                  {filter.label}
                  <Badge
                    variant="secondary"
                    className={`ml-2 h-5 px-2 text-xs ${
                      quickFilter === filter.value
                        ? "bg-primary-foreground/20 text-primary-foreground"
                        : "bg-muted-foreground/10 text-muted-foreground"
                    }`}
                  >
                    {count}
                  </Badge>
                </Button>
              );
            })}
          </div>

          <div className="flex flex-col lg:flex-row gap-4">
            {/* Basic Search */}
            <div className="relative flex-1">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by order ID, address, status, user name, or email..."
                className="pl-8 h-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Date Range Picker */}
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full lg:w-[280px] justify-start text-left font-normal",
                    !dateRange.from && !dateRange.to && "text-muted-foreground",
                  )}
                >
                  <Calendar className="mr-2 h-4 w-4" />
                  {dateRange.from ? (
                    dateRange.to ? (
                      <>
                        {format(dateRange.from, "LLL dd, y")} -{" "}
                        {format(dateRange.to, "LLL dd, y")}
                      </>
                    ) : (
                      format(dateRange.from, "LLL dd, y")
                    )
                  ) : (
                    "Pick a date range"
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <CalendarComponent
                  mode="range"
                  selected={dateRange}
                  onSelect={(range) =>
                    setDateRange(range || { from: undefined, to: undefined })
                  }
                  numberOfMonths={2}
                />
              </PopoverContent>
            </Popover>

            {/* Advanced Filters Toggle */}
            <Button
              variant="outline"
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
              className="flex items-center gap-2"
            >
              <Filter className="h-4 w-4" />
              Advanced Filters
              {getActiveFiltersCount() > 0 && (
                <Badge variant="secondary" className="ml-1">
                  {getActiveFiltersCount()}
                </Badge>
              )}
            </Button>

            {getActiveFiltersCount() > 0 && (
              <Button
                variant="ghost"
                onClick={clearAllFilters}
                className="flex items-center gap-2"
              >
                <X className="h-4 w-4" />
                Clear All
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Advanced Filters Panel */}
      {showAdvancedFilters && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Advanced Filters
            </CardTitle>
            <CardDescription>
              Fine-tune your order search with multiple criteria
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Multi-select Order Status */}
              <div className="space-y-2">
                <Label>Order Status (Multi-select)</Label>
                <div className="space-y-2">
                  {[
                    "Order Placed",
                    "Processing",
                    "Shipped",
                    "Out for Delivery",
                    "Delivered",
                    "Cancelled",
                  ].map((status) => (
                    <div key={status} className="flex items-center space-x-2">
                      <Checkbox
                        id={`status-${status}`}
                        checked={selectedStatuses.includes(status)}
                        onCheckedChange={() => handleStatusToggle(status)}
                      />
                      <label htmlFor={`status-${status}`} className="text-sm">
                        {status}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Payment Status */}
              <div className="space-y-2">
                <Label>Payment Status</Label>
                <Select
                  value={paymentStatusFilter}
                  onValueChange={setPaymentStatusFilter}
                >
                  <SelectTrigger>
                    <DollarSign className="h-4 w-4 mr-2" />
                    <SelectValue placeholder="Select payment status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Payment Status</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                    <SelectItem value="unpaid">Pending</SelectItem>
                    <SelectItem value="failed">Failed</SelectItem>
                    <SelectItem value="refunded">Refunded</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Product Category */}
              <div className="space-y-2">
                <Label>Product Category</Label>
                <Select
                  value={categoryFilter}
                  onValueChange={setCategoryFilter}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categoryOptions.map((category) => (
                      <SelectItem
                        key={category.id}
                        value={category.id.toString()}
                      >
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Order Value Range */}
              <div className="space-y-2">
                <Label>Order Value Range</Label>
                <div className="px-3">
                  <Slider
                    value={orderValueRange}
                    onValueChange={setOrderValueRange}
                    max={10000}
                    min={0}
                    step={50}
                    className="w-full"
                  />
                  <div className="flex justify-between text-sm text-muted-foreground mt-1">
                    <span>${orderValueRange[0]}</span>
                    <span>${orderValueRange[1]}</span>
                  </div>
                </div>
              </div>

              {/* Item Count Filter */}
              <div className="space-y-2">
                <Label>Item Count</Label>
                <Select
                  value={itemCountFilter}
                  onValueChange={setItemCountFilter}
                >
                  <SelectTrigger>
                    <Package className="h-4 w-4 mr-2" />
                    <SelectValue placeholder="Select item count" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Item Counts</SelectItem>
                    <SelectItem value="1">1 Item</SelectItem>
                    <SelectItem value="2-5">2-5 Items</SelectItem>
                    <SelectItem value="6-10">6-10 Items</SelectItem>
                    <SelectItem value="10+">10+ Items</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Customer Type Filter */}
              <div className="space-y-2">
                <Label>Customer Type</Label>
                <Select
                  value={customerTypeFilter}
                  onValueChange={setCustomerTypeFilter}
                >
                  <SelectTrigger>
                    <User className="h-4 w-4 mr-2" />
                    <SelectValue placeholder="Select customer type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Customer Types</SelectItem>
                    <SelectItem value="new">New Customers</SelectItem>
                    <SelectItem value="returning">
                      Returning Customers
                    </SelectItem>
                    <SelectItem value="wholesale">
                      Wholesale Customers
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Shipping Method Filter */}
              <div className="space-y-2">
                <Label>Shipping Method</Label>
                <Select
                  value={shippingMethodFilter}
                  onValueChange={setShippingMethodFilter}
                >
                  <SelectTrigger>
                    <Truck className="h-4 w-4 mr-2" />
                    <SelectValue placeholder="Select shipping method" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Shipping Methods</SelectItem>
                    <SelectItem value="standard">Standard Shipping</SelectItem>
                    <SelectItem value="express">Express Shipping</SelectItem>
                    <SelectItem value="overnight">
                      Overnight Shipping
                    </SelectItem>
                    <SelectItem value="pickup">Store Pickup</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Sales Channel Filter */}
              <div className="space-y-2">
                <Label>Sales Channel</Label>
                <Select
                  value={salesChannelFilter}
                  onValueChange={setSalesChannelFilter}
                >
                  <SelectTrigger>
                    <MapPin className="h-4 w-4 mr-2" />
                    <SelectValue placeholder="Select sales channel" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Channels</SelectItem>
                    <SelectItem value="online">Online Store</SelectItem>
                    <SelectItem value="mobile">Mobile App</SelectItem>
                    <SelectItem value="phone">Phone Orders</SelectItem>
                    <SelectItem value="wholesale">Wholesale</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Order Management Report Dashboard */}
      {showManagementReport && orderAnalytics && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Order Management Report
            </CardTitle>
            <CardDescription>
              Real-time tracking and management of all order activities
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
              {/* Orders by Status */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">
                    Orders by Status
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-yellow-600">New</span>
                    <span className="font-medium">
                      {orderAnalytics.ordersByStatus.new}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-blue-600">Processing</span>
                    <span className="font-medium">
                      {orderAnalytics.ordersByStatus.processing}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-purple-600">Shipped</span>
                    <span className="font-medium">
                      {orderAnalytics.ordersByStatus.shipped}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-green-600">Delivered</span>
                    <span className="font-medium">
                      {orderAnalytics.ordersByStatus.delivered}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-red-600">Cancelled</span>
                    <span className="font-medium">
                      {orderAnalytics.ordersByStatus.cancelled}
                    </span>
                  </div>
                </CardContent>
              </Card>

              {/* Payment Status */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">
                    Payment Status
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-yellow-600">Pending</span>
                    <span className="font-medium">
                      {orderAnalytics.paymentByStatus.pending}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-green-600">Paid</span>
                    <span className="font-medium">
                      {orderAnalytics.paymentByStatus.paid}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-red-600">Failed</span>
                    <span className="font-medium">
                      {orderAnalytics.paymentByStatus.failed}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-purple-600">Refunded</span>
                    <span className="font-medium">
                      {orderAnalytics.paymentByStatus.refunded}
                    </span>
                  </div>
                </CardContent>
              </Card>

              {/* Processing Metrics */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">
                    Processing Metrics
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Avg Processing Time</span>
                    <span className="font-medium">
                      {orderAnalytics.avgProcessingTime} days
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-red-600">Need Attention</span>
                    <span className="font-medium">
                      {orderAnalytics.ordersRequiringAttention.length}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Today's Shipments</span>
                    <span className="font-medium">
                      {orderAnalytics.todaysShipments.length}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Today's Deliveries</span>
                    <span className="font-medium">
                      {orderAnalytics.todaysDeliveries.length}
                    </span>
                  </div>
                </CardContent>
              </Card>

              {/* Returns & Issues */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">
                    Returns & Issues
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Return/Refund Requests</span>
                    <span className="font-medium">
                      {orderAnalytics.returnRefundRequests.length}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Total Orders</span>
                    <span className="font-medium">
                      {orderAnalytics.totalOrders}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Total Revenue</span>
                    <span className="font-medium">
                      ₹{orderAnalytics.totalRevenue.toFixed(2)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Orders Requiring Attention */}
            {orderAnalytics.ordersRequiringAttention.length > 0 && (
              <Card className="border-red-200 bg-red-50">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-red-800 flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    Orders Requiring Attention (
                    {orderAnalytics.ordersRequiringAttention.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {orderAnalytics.ordersRequiringAttention
                      .slice(0, 5)
                      .map((order) => {
                        const orderDate = new Date(order.createdAt);
                        const daysSince = Math.floor(
                          (Date.now() - orderDate.getTime()) /
                            (1000 * 60 * 60 * 24),
                        );

                        return (
                          <div
                            key={order.id}
                            className="flex justify-between items-center text-sm bg-white rounded p-2"
                          >
                            <div>
                              <Link
                                href={`/admin/orders/${order.id}`}
                                className="font-medium text-blue-600 hover:underline"
                              >
                                Order #{order.id}
                              </Link>
                              <div className="text-xs text-gray-600">
                                {order.paymentStatus === "failed" &&
                                  "Payment Failed"}
                                {order.paymentStatus === "pending" &&
                                  "Payment Pending"}
                                {order.status === "Processing" &&
                                  daysSince > 3 &&
                                  "Processing Delay"}
                                {order.status === "Shipped" &&
                                  daysSince > 7 &&
                                  "Shipping Delay"}
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-xs text-gray-500">
                                {daysSince} days ago
                              </div>
                              <div className="text-xs font-medium">
                                ₹{order.total}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                  {orderAnalytics.ordersRequiringAttention.length > 5 && (
                    <div className="text-xs text-gray-600 mt-2 text-center">
                      +{orderAnalytics.ordersRequiringAttention.length - 5} more
                      orders need attention
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </CardContent>
        </Card>
      )}

      {/* Bulk Action Bar */}
      {selectedOrders.size > 0 && (
        <Card className="mb-4 border-primary/20 bg-primary/5">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">
                  {selectedOrders.size} order
                  {selectedOrders.size !== 1 ? "s" : ""} selected
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedOrders(new Set())}
                >
                  Clear selection
                </Button>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleMarkAsShipped}
                  className="flex items-center gap-1"
                >
                  <Truck className="h-4 w-4" />
                  Mark as Shipped
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleExportSelected}
                  className="flex items-center gap-1"
                >
                  <Download className="h-4 w-4" />
                  Export Selected
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handlePrintInvoices}
                  className="flex items-center gap-1"
                >
                  <Printer className="h-4 w-4" />
                  Print Invoices
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Order Management</CardTitle>
          <CardDescription>View and manage customer orders</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[50px]">
                        <Checkbox
                          checked={isAllSelected}
                          onCheckedChange={handleSelectAll}
                          indeterminate={isPartiallySelected}
                        />
                      </TableHead>
                      {visibleColumns.id && (
                        <TableHead className="w-[80px]">
                          <button
                            className="flex items-center"
                            onClick={() => handleSort("id")}
                          >
                            ID {renderSortIcon("id")}
                          </button>
                        </TableHead>
                      )}
                      {visibleColumns.customer && (
                        <TableHead>Customer</TableHead>
                      )}
                      {/* {visibleColumns.items && (
                        <TableHead>Items</TableHead>
                      )} */}
                      {visibleColumns.date && (
                        <TableHead>
                          <button
                            className="flex items-center"
                            onClick={() => handleSort("createdAt")}
                          >
                            Date {renderSortIcon("createdAt")}
                          </button>
                        </TableHead>
                      )}
                      {visibleColumns.status && <TableHead>Status</TableHead>}
                      {visibleColumns.fulfillment && (
                        <TableHead>Fulfillment</TableHead>
                      )}
                      {visibleColumns.payment && <TableHead>Payment</TableHead>}
                      {visibleColumns.total && (
                        <TableHead>
                          <button
                            className="flex items-center"
                            onClick={() => handleSort("total")}
                          >
                            Total {renderSortIcon("total")}
                          </button>
                        </TableHead>
                      )}
                      {visibleColumns.actions && (
                        <TableHead className="text-right w-[100px]">
                          Actions
                        </TableHead>
                      )}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedOrders.length > 0 ? (
                      paginatedOrders.map((order) => {
                        const orderInfo = getOrderInfo(order);
                        return (
                          <TooltipProvider key={order.id}>
                            <Tooltip delayDuration={300}>
                              <TooltipTrigger asChild>
                                <TableRow
                                  className="cursor-pointer hover:bg-muted/50 transition-colors duration-200 relative group"
                                  onClick={() => handleRowTap(order.id)}
                                >
                                  <TableCell>
                                    <Checkbox
                                      checked={selectedOrders.has(order.id)}
                                      onCheckedChange={(checked) =>
                                        handleSelectOrder(order.id, !!checked)
                                      }
                                      onClick={(e) => e.stopPropagation()}
                                    />
                                  </TableCell>
                                  {visibleColumns.id && (
                                    <TableCell className="font-medium">
                                      #{order.id}
                                    </TableCell>
                                  )}
                                  {visibleColumns.customer && (
                                    <TableCell>
                                      {order.userId
                                        ? (() => {
                                            const user = users?.find(
                                              (u) => u.id === order.userId,
                                            );
                                            const customerTag =
                                              getCustomerTag(order);

                                            if (user) {
                                              return (
                                                <div className="flex flex-col">
                                                  <div className="flex items-center gap-2">
                                                    <span className="font-medium">
                                                      {user.username ||
                                                        (user.firstName &&
                                                        user.lastName
                                                          ? `${user.firstName} ${user.lastName}`
                                                          : order.userFirstName ||
                                                            `User #${order.userId}`)}
                                                    </span>
                                                    {customerTag && (
                                                      <Badge
                                                        variant="outline"
                                                        className={`text-xs px-2 py-0 ${customerTag.color}`}
                                                      >
                                                        {customerTag.label}
                                                      </Badge>
                                                    )}
                                                  </div>
                                                  {(user.email ||
                                                    order.userEmail) && (
                                                    <span className="text-xs text-muted-foreground">
                                                      {user.email ||
                                                        order.userEmail}
                                                    </span>
                                                  )}
                                                </div>
                                              );
                                            }
                                            // Fallback to order data if user not found in users array
                                            return (
                                              <div className="flex flex-col">
                                                <div className="flex items-center gap-2">
                                                  <span className="font-medium">
                                                    {order.userFirstName ||
                                                      `User #${order.userId}`}
                                                  </span>
                                                  {customerTag && (
                                                    <Badge
                                                      variant="outline"
                                                      className={`text-xs px-2 py-0 ${customerTag.color}`}
                                                    >
                                                      {customerTag.label}
                                                    </Badge>
                                                  )}
                                                </div>
                                                {order.userEmail && (
                                                  <span className="text-xs text-muted-foreground">
                                                    {order.userEmail}
                                                  </span>
                                                )}
                                              </div>
                                            );
                                          })()
                                        : "Guest"}
                                    </TableCell>
                                  )}
                                  {/* {visibleColumns.items && (
                            <TableCell>
                              <OrderItemsPreview orderId={order.id} />
                            </TableCell>
                          )} */}
                                  {visibleColumns.date && (
                                    <TableCell>
                                      {formatDate(order.createdAt)}
                                    </TableCell>
                                  )}
                                  {visibleColumns.status && (
                                    <TableCell>
                                      {getStatusBadge(order.status)}
                                    </TableCell>
                                  )}
                                  {visibleColumns.fulfillment && (
                                    <TableCell>
                                      <FulfillmentProgress
                                        status={order.status}
                                      />
                                    </TableCell>
                                  )}
                                  {visibleColumns.payment && (
                                    <TableCell>
                                      {getPaymentStatusBadge(
                                        order.paymentStatus,
                                      )}
                                    </TableCell>
                                  )}
                                  {visibleColumns.total && (
                                    <TableCell className="font-medium">
                                      {formatCurrency(order.total)}
                                    </TableCell>
                                  )}
                                  {visibleColumns.actions && (
                                    <TableCell className="text-right">
                                      <div className="flex justify-end gap-1">
                                        <Link
                                          href={`/admin/orders/${order.id}`}
                                        >
                                          <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 hover:bg-green-50 text-green-600"
                                            title="View Details"
                                          >
                                            <Eye className="h-4 w-4" />
                                          </Button>
                                        </Link>

                                        <Button
                                          variant="ghost"
                                          size="icon"
                                          className="h-8 w-8 hover:bg-purple-50 text-purple-600"
                                          title="Print Invoice"
                                          onClick={async () => {
                                            try {
                                              const response = await fetch(
                                                `/api/admin/orders/${order.id}/items`,
                                                {
                                                  credentials: "include",
                                                },
                                              );
                                              if (response.ok) {
                                                const items =
                                                  await response.json();
                                                setCurrentInvoiceOrder(order);
                                                setCurrentInvoiceItems(items);
                                                setIsInvoiceModalOpen(true);
                                              } else {
                                                toast({
                                                  title: "Error",
                                                  description:
                                                    "Failed to load order items",
                                                  variant: "destructive",
                                                });
                                              }
                                            } catch (error) {
                                              toast({
                                                title: "Error",
                                                description:
                                                  "Failed to load invoice",
                                                variant: "destructive",
                                              });
                                            }
                                          }}
                                        >
                                          <Printer className="h-4 w-4" />
                                        </Button>

                                        {order.status !== "Shipped" &&
                                          order.status !== "Delivered" && (
                                            <Button
                                              variant="ghost"
                                              size="icon"
                                              className="h-8 w-8 hover:bg-blue-50 text-blue-600"
                                              title="Mark as Shipped"
                                              onClick={async () => {
                                                try {
                                                  const response = await fetch(
                                                    "/api/admin/orders/bulk-mark-shipped",
                                                    {
                                                      method: "POST",
                                                      headers: {
                                                        "Content-Type":
                                                          "application/json",
                                                      },
                                                      credentials: "include",
                                                      body: JSON.stringify({
                                                        orderIds: [order.id],
                                                      }),
                                                    },
                                                  );

                                                  const result =
                                                    await response.json();

                                                  if (response.ok) {
                                                    toast({
                                                      title: "Success",
                                                      description: `Order #${order.id} marked as shipped`,
                                                    });
                                                    queryClient.invalidateQueries(
                                                      {
                                                        queryKey: [
                                                          "/api/admin/orders",
                                                        ],
                                                      },
                                                    );
                                                  } else {
                                                    toast({
                                                      title: "Error",
                                                      description:
                                                        result.message ||
                                                        "Failed to mark order as shipped",
                                                      variant: "destructive",
                                                    });
                                                  }
                                                } catch (error) {
                                                  toast({
                                                    title: "Error",
                                                    description:
                                                      "Failed to mark order as shipped",
                                                    variant: "destructive",
                                                  });
                                                }
                                              }}
                                            >
                                              <Truck className="h-4 w-4" />
                                            </Button>
                                          )}

                                        {(order.status === "Processing" ||
                                          order.status === "Shipped" ||
                                          order.status === "Order Placed") && (
                                          <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 hover:bg-orange-50 text-orange-600"
                                            title="Print Shipping Label"
                                            onClick={async () => {
                                              try {
                                                // Generate shipping label content
                                                const labelHTML =
                                                  generateShippingLabelHTML(
                                                    order,
                                                  );

                                                // Create a print window with the shipping label
                                                const printWindow = window.open(
                                                  "",
                                                  "_blank",
                                                );
                                                if (printWindow) {
                                                  printWindow.document.write(`
                                          <!DOCTYPE html>
                                          <html>
                                            <head>
                                              <meta charset="utf-8">
                                              <title>Shipping-Label-Order-${order.id}</title>
                                              <style>
                                                @media print {
                                                  body { margin: 0; }
                                                  @page { margin: 0.5in; size: 4in 6in; }
                                                }
                                                body { 
                                                  font-family: Arial, sans-serif; 
                                                  margin: 0; 
                                                  padding: 20px;
                                                  color: #000;
                                                  background: white;
                                                  font-size: 12px;
                                                }
                                                .label-container { 
                                                  width: 4in; 
                                                  height: 6in; 
                                                  border: 2px solid #000; 
                                                  padding: 10px; 
                                                  box-sizing: border-box;
                                                }
                                                .header { text-align: center; margin-bottom: 15px; }
                                                .section { margin-bottom: 10px; }
                                                .bold { font-weight: bold; }
                                                .large { font-size: 14px; }
                                                .barcode { 
                                                  text-align: center; 
                                                  font-family: 'Courier New', monospace; 
                                                  font-size: 16px;
                                                  margin: 10px 0;
                                                  border: 1px solid #000;
                                                  padding: 5px;
                                                }
                                              </style>
                                            </head>
                                            <body>
                                              ${labelHTML}
                                              <script>
                                                window.onload = function() {
                                                  setTimeout(function() {
                                                    window.print();
                                                  }, 500);
                                                };
                                                window.onafterprint = function() {
                                                  window.close();
                                                };
                                              </script>
                                            </body>
                                          </html>
                                        `);
                                                  printWindow.document.close();
                                                }

                                                toast({
                                                  title:
                                                    "Shipping label printed",
                                                  description: `Generated shipping label for order #${order.id}`,
                                                });
                                              } catch (error) {
                                                console.error(
                                                  "Error printing shipping label:",
                                                  error,
                                                );
                                                toast({
                                                  title: "Print failed",
                                                  description:
                                                    "Failed to print shipping label. Please try again.",
                                                  variant: "destructive",
                                                });
                                              }
                                            }}
                                          >
                                            <Package className="h-4 w-4" />
                                          </Button>
                                        )}

                                        {order.status !== "Shipped" &&
                                          order.status !== "Delivered" &&
                                          order.status !== "Cancelled" && (
                                            <Button
                                              variant="ghost"
                                              size="icon"
                                              className="h-8 w-8 hover:bg-red-50 text-red-600"
                                              title="Cancel Order"
                                              onClick={() => {
                                                setCancelDialog({
                                                  isOpen: true,
                                                  orderId: order.id,
                                                });
                                              }}
                                            >
                                              <X className="h-4 w-4" />
                                            </Button>
                                          )}
                                      </div>
                                    </TableCell>
                                  )}

                                  {/* Hover indicator */}
                                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                                    <div className="flex items-center gap-1 text-xs text-muted-foreground bg-background border rounded px-2 py-1 shadow-sm">
                                      <Info className="h-3 w-3" />
                                      Double-tap to view details
                                    </div>
                                  </div>
                                </TableRow>
                              </TooltipTrigger>
                              <TooltipContent
                                side="top"
                                className="max-w-sm p-4 z-50"
                                sideOffset={10}
                              >
                                <div className="space-y-3">
                                  <div className="flex items-center gap-2 pb-2 border-b">
                                    <Package className="h-4 w-4 text-primary" />
                                    <span className="font-semibold">
                                      Order #{order.id}
                                    </span>
                                  </div>

                                  <div className="grid grid-cols-2 gap-3 text-sm">
                                    <div>
                                      <div className="text-muted-foreground text-xs uppercase tracking-wide">
                                        Customer
                                      </div>
                                      <div className="font-medium">
                                        {orderInfo.customer}
                                      </div>
                                      <div className="text-xs text-muted-foreground">
                                        {orderInfo.email}
                                      </div>
                                    </div>

                                    <div>
                                      <div className="text-muted-foreground text-xs uppercase tracking-wide">
                                        Type
                                      </div>
                                      <div className="font-medium">
                                        {orderInfo.customerType}
                                      </div>
                                    </div>
                                  </div>

                                  <div className="grid grid-cols-2 gap-3 text-sm">
                                    <div>
                                      <div className="text-muted-foreground text-xs uppercase tracking-wide">
                                        Items
                                      </div>
                                      <div className="font-medium">
                                        {orderInfo.items} item
                                        {orderInfo.items !== 1 ? "s" : ""}
                                      </div>
                                    </div>

                                    <div>
                                      <div className="text-muted-foreground text-xs uppercase tracking-wide">
                                        Total
                                      </div>
                                      <div className="font-medium text-primary">
                                        {formatPrice(order.total)}
                                      </div>
                                    </div>
                                  </div>

                                  <div>
                                    <div className="text-muted-foreground text-xs uppercase tracking-wide mb-1">
                                      Shipping Address
                                    </div>
                                    <div className="text-xs leading-relaxed max-w-xs break-words">
                                      {orderInfo.address}
                                    </div>
                                  </div>

                                  <div className="grid grid-cols-2 gap-3 text-sm">
                                    <div>
                                      <div className="text-muted-foreground text-xs uppercase tracking-wide">
                                        Status
                                      </div>
                                      <div>{getStatusBadge(order.status)}</div>
                                    </div>

                                    <div>
                                      <div className="text-muted-foreground text-xs uppercase tracking-wide">
                                        Payment
                                      </div>
                                      <div>
                                        {getPaymentStatusBadge(
                                          order.paymentStatus,
                                        )}
                                      </div>
                                    </div>
                                  </div>

                                  <div className="pt-2 border-t">
                                    <div className="text-xs text-muted-foreground">
                                      💡 Double-tap row to view full order
                                      details
                                    </div>
                                  </div>
                                </div>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        );
                      })
                    ) : (
                      <TableRow>
                        <TableCell
                          colSpan={
                            1 +
                            Object.values(visibleColumns).filter(Boolean).length
                          }
                          className="text-center py-8"
                        >
                          <p className="text-muted-foreground">
                            No orders found.
                          </p>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-6 pt-4 border-t">
                {/* Rows per page */}
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">
                    Rows per page:
                  </span>
                  <Select
                    value={pageSize.toString()}
                    onValueChange={(value) => {
                      setPageSize(parseInt(value));
                      setPage(1); // Reset to first page when changing page size
                    }}
                  >
                    <SelectTrigger className="w-[70px] h-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="5">5</SelectItem>
                      <SelectItem value="10">10</SelectItem>
                      <SelectItem value="20">20</SelectItem>
                      <SelectItem value="50">50</SelectItem>
                      <SelectItem value="100">100</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Results info */}
                <div className="text-sm text-muted-foreground">
                  {filteredOrders.length > 0 ? (
                    <>
                      {(page - 1) * pageSize + 1}-
                      {Math.min(page * pageSize, filteredOrders.length)} of{" "}
                      {filteredOrders.length}
                    </>
                  ) : (
                    "0 of 0"
                  )}
                </div>

                {/* Page navigation */}
                {totalPages > 1 && (
                  <div className="flex items-center gap-1">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage(1)}
                      disabled={page === 1}
                      className="h-8 w-8 p-0"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      <ChevronLeft className="h-4 w-4 -ml-1" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage(Math.max(1, page - 1))}
                      disabled={page === 1}
                      className="h-8 w-8 p-0"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>

                    {/* Page numbers */}
                    <div className="flex items-center gap-1">
                      {(() => {
                        const startPage = Math.max(1, page - 2);
                        const endPage = Math.min(totalPages, page + 2);
                        const pages = [];

                        // Show first page if not in range
                        if (startPage > 1) {
                          pages.push(
                            <Button
                              key={1}
                              variant={page === 1 ? "default" : "outline"}
                              size="sm"
                              onClick={() => setPage(1)}
                              className="h-8 w-8 p-0"
                            >
                              1
                            </Button>,
                          );
                          if (startPage > 2) {
                            pages.push(
                              <span
                                key="ellipsis1"
                                className="px-2 text-muted-foreground"
                              >
                                ...
                              </span>,
                            );
                          }
                        }

                        // Show pages in range
                        for (let i = startPage; i <= endPage; i++) {
                          pages.push(
                            <Button
                              key={i}
                              variant={page === i ? "default" : "outline"}
                              size="sm"
                              onClick={() => setPage(i)}
                              className="h-8 w-8 p-0"
                            >
                              {i}
                            </Button>,
                          );
                        }

                        // Show last page if not in range
                        if (endPage < totalPages) {
                          if (endPage < totalPages - 1) {
                            pages.push(
                              <span
                                key="ellipsis2"
                                className="px-2 text-muted-foreground"
                              >
                                ...
                              </span>,
                            );
                          }
                          pages.push(
                            <Button
                              key={totalPages}
                              variant={
                                page === totalPages ? "default" : "outline"
                              }
                              size="sm"
                              onClick={() => setPage(totalPages)}
                              className="h-8 w-8 p-0"
                            >
                              {totalPages}
                            </Button>,
                          );
                        }

                        return pages;
                      })()}
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage(Math.min(totalPages, page + 1))}
                      disabled={page === totalPages}
                      className="h-8 w-8 p-0"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage(totalPages)}
                      disabled={page === totalPages}
                      className="h-8 w-8 p-0"
                    >
                      <ChevronRight className="h-4 w-4" />
                      <ChevronRight className="h-4 w-4 -ml-1" />
                    </Button>
                  </div>
                )}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Invoice Modal */}
      {currentInvoiceOrder && (
        <InvoiceModal
          isOpen={isInvoiceModalOpen}
          onClose={() => {
            setIsInvoiceModalOpen(false);
            setCurrentInvoiceOrder(null);
            setCurrentInvoiceItems([]);
          }}
          order={currentInvoiceOrder}
          orderItems={currentInvoiceItems}
        />
      )}

      {/* Cancel Order Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={cancelDialog.isOpen}
        onClose={() => setCancelDialog({ isOpen: false, orderId: null })}
        onConfirm={handleCancelOrder}
        title="Cancel Order"
        description={`Are you sure you want to cancel order #${cancelDialog.orderId}? This action cannot be undone.`}
        confirmText="Cancel Order"
        cancelText="Keep Order"
        variant="destructive"
      />

      {/* Create Order Dialog */}
      <Dialog
        open={showCreateOrderDialog}
        onOpenChange={setShowCreateOrderDialog}
      >
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Order</DialogTitle>
            <DialogDescription>
              Create a new order manually for a customer
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Customer Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Customer Information</h3>

              <div>
                <Label htmlFor="customerId">Select Customer *</Label>
                <Select
                  value={createOrderForm.customerId || undefined}
                  onValueChange={(value) => {
                    if (value === "new_customer") {
                      setCreateOrderForm((prev) => ({
                        ...prev,
                        customerId: "",
                        customerName: "",
                        customerEmail: "",
                        shippingAddress: "",
                      }));
                    } else {
                      const user = users?.find(
                        (u) => u.id.toString() === value,
                      );
                      if (user) {
                        // Build shipping address from user data
                        const addressParts = [];
                        if (user.firstName && user.lastName) {
                          addressParts.push(
                            `${user.firstName} ${user.lastName}`,
                          );
                        } else if (user.username) {
                          addressParts.push(user.username);
                        }
                        if (user.address) addressParts.push(user.address);
                        if (user.city) addressParts.push(user.city);
                        if (user.state) addressParts.push(user.state);
                        if (user.zipCode) addressParts.push(user.zipCode);

                        const fullAddress = addressParts.join("\n");

                        setCreateOrderForm((prev) => ({
                          ...prev,
                          customerId: value,
                          customerName:
                            user.firstName && user.lastName
                              ? `${user.firstName} ${user.lastName}`
                              : user.username || "",
                          customerEmail: user.email || "",
                          shippingAddress: fullAddress,
                        }));
                      }
                    }
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select customer" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="new_customer">New Customer</SelectItem>
                    {users?.map((user) => (
                      <SelectItem key={user.id} value={user.id.toString()}>
                        {user.firstName && user.lastName
                          ? `${user.firstName} ${user.lastName}`
                          : user.username}{" "}
                        - {user.email}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="customerName">Customer Name</Label>
                <Input
                  id="customerName"
                  value={createOrderForm.customerName}
                  onChange={(e) =>
                    setCreateOrderForm((prev) => ({
                      ...prev,
                      customerName: e.target.value,
                    }))
                  }
                  placeholder="Enter customer name"
                />
              </div>

              <div>
                <Label htmlFor="customerEmail">Customer Email</Label>
                <Input
                  id="customerEmail"
                  type="email"
                  value={createOrderForm.customerEmail}
                  onChange={(e) =>
                    setCreateOrderForm((prev) => ({
                      ...prev,
                      customerEmail: e.target.value,
                    }))
                  }
                  placeholder="Enter customer email"
                />
              </div>

              <div>
                <Label htmlFor="shippingAddress">Shipping Address *</Label>
                <textarea
                  id="shippingAddress"
                  className="w-full p-2 border rounded-md min-h-[100px]"
                  value={createOrderForm.shippingAddress}
                  onChange={(e) =>
                    setCreateOrderForm((prev) => ({
                      ...prev,
                      shippingAddress: e.target.value,
                    }))
                  }
                  placeholder="Enter full shipping address"
                  required
                />
              </div>

              <div>
                <Label htmlFor="paymentStatus">Payment Status</Label>
                <Select
                  value={createOrderForm.paymentStatus || "unpaid"}
                  onValueChange={(value) =>
                    setCreateOrderForm((prev) => ({
                      ...prev,
                      paymentStatus: value,
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="paid">Paid</SelectItem>
                    <SelectItem value="unpaid">Unpaid</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="notes">Order Notes (Optional)</Label>
                <textarea
                  id="notes"
                  className="w-full p-2 border rounded-md"
                  value={createOrderForm.notes}
                  onChange={(e) =>
                    setCreateOrderForm((prev) => ({
                      ...prev,
                      notes: e.target.value,
                    }))
                  }
                  placeholder="Any additional notes for this order"
                  rows={3}
                />
              </div>
            </div>

            {/* Order Items */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Order Items</h3>
                <Button
                  onClick={handleAddOrderItem}
                  size="sm"
                  className="flex items-center gap-1"
                >
                  <Plus className="h-4 w-4" />
                  Add Item
                </Button>
              </div>

              <div className="space-y-3 max-h-[300px] overflow-y-auto">
                {createOrderForm.items.map((item, index) => (
                  <div key={index} className="border rounded-lg p-3 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="font-medium">Item {index + 1}</span>
                      {createOrderForm.items.length > 1 && (
                        <Button
                          onClick={() => handleRemoveOrderItem(index)}
                          size="sm"
                          variant="outline"
                          className="text-red-600 hover:text-red-700"
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                      )}
                    </div>

                    <div>
                      <Label>Product Search</Label>
                      <div className="space-y-2">
                        <Select
                          value={item.productId || undefined}
                          onValueChange={(value) => {
                            handleOrderItemChange(index, "productId", value);
                            handleOrderItemChange(index, "variantId", "");
                            handleOrderItemChange(index, "variantColor", "");
                            handleOrderItemChange(index, "variantSize", "");
                            // Set the default price from the product
                            const product = getFilteredProducts("").find(
                              (p) => p.id.toString() === value,
                            );
                            if (product) {
                              handleOrderItemChange(
                                index,
                                "price",
                                product.price,
                              );
                            }
                          }}
                        >
                          <SelectTrigger className="h-auto min-h-[40px]">
                            <SelectValue placeholder="Search and select product...">
                              {item.productId &&
                                (() => {
                                  const selectedProduct = products?.find(
                                    (p) => p.id.toString() === item.productId,
                                  );
                                  return selectedProduct ? (
                                    <div className="flex flex-col items-start py-1">
                                      <span className="font-medium text-sm truncate max-w-[200px]">
                                        {selectedProduct.name}
                                      </span>
                                      <span className="text-xs text-muted-foreground">
                                        ${selectedProduct.price} • Stock:{" "}
                                        {selectedProduct.stock || 0}
                                      </span>
                                    </div>
                                  ) : (
                                    "Select product..."
                                  );
                                })()}
                            </SelectValue>
                          </SelectTrigger>
                          <SelectContent className="max-h-80 w-[400px]">
                            <div className="p-3 sticky top-0 bg-background border-b">
                              <Input
                                placeholder="Search products by name, SKU..."
                                value={productSearchQueries[index] || ""}
                                onChange={(e) =>
                                  handleProductSearchChange(
                                    index,
                                    e.target.value,
                                  )
                                }
                                className="h-9"
                              />
                            </div>
                            <div className="max-h-60 overflow-y-auto">
                              {(() => {
                                const filteredProducts = getFilteredProducts(
                                  productSearchQueries[index] || "",
                                );

                                if (filteredProducts.length === 0) {
                                  return (
                                    <div className="p-4 text-center">
                                      <div className="text-sm text-muted-foreground">
                                        {productSearchQueries[index]?.trim()
                                          ? "No products found matching your search"
                                          : "No products available"}
                                      </div>
                                    </div>
                                  );
                                }

                                return filteredProducts.map((product) => (
                                  <SelectItem
                                    key={product.id}
                                    value={product.id.toString()}
                                    className="p-3 cursor-pointer hover:bg-muted/50"
                                  >
                                    <div className="flex flex-col space-y-1 w-full">
                                      <div className="flex justify-between items-start">
                                        <span className="font-medium text-sm leading-tight max-w-[250px] truncate">
                                          {product.name}
                                        </span>
                                        <span className="text-sm font-semibold text-primary ml-2">
                                          ${product.price}
                                        </span>
                                      </div>
                                      <div className="flex items-center space-x-3 text-xs text-muted-foreground">
                                        <span className="flex items-center">
                                          <Package className="h-3 w-3 mr-1" />
                                          Stock: {product.stock || 0}
                                        </span>
                                        {product.sku && (
                                          <span className="flex items-center">
                                            <Tag className="h-3 w-3 mr-1" />
                                            {product.sku}
                                          </span>
                                        )}
                                      </div>
                                      {product.description && (
                                        <p className="text-xs text-muted-foreground line-clamp-1 max-w-[300px]">
                                          {product.description}
                                        </p>
                                      )}
                                    </div>
                                  </SelectItem>
                                ));
                              })()}
                            </div>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {/* Variant Selection */}
                    {item.productId &&
                      getProductVariants(item.productId).length > 0 && (
                        <div className="space-y-2">
                          <Label>Variant Options</Label>
                          <Select
                            value={item.variantId || undefined}
                            onValueChange={(value) => {
                              const variant = getProductVariants(
                                item.productId,
                              ).find((v) => v.id.toString() === value);
                              if (variant) {
                                handleOrderItemChange(
                                  index,
                                  "variantId",
                                  value,
                                );
                                handleOrderItemChange(
                                  index,
                                  "variantColor",
                                  variant.color || "",
                                );
                                handleOrderItemChange(
                                  index,
                                  "variantSize",
                                  variant.size || "",
                                );
                                handleOrderItemChange(
                                  index,
                                  "price",
                                  variant.price,
                                );
                              }
                            }}
                          >
                            <SelectTrigger className="h-auto min-h-[40px]">
                              <SelectValue placeholder="Select variant...">
                                {item.variantId &&
                                  (() => {
                                    const selectedVariant = getProductVariants(
                                      item.productId,
                                    ).find(
                                      (v) => v.id.toString() === item.variantId,
                                    );
                                    return selectedVariant ? (
                                      <div className="flex flex-col items-start py-1">
                                        <div className="flex items-center space-x-2">
                                          {selectedVariant.color && (
                                            <span className="px-2 py-1 bg-muted rounded text-xs">
                                              {selectedVariant.color}
                                            </span>
                                          )}
                                          {selectedVariant.size && (
                                            <span className="px-2 py-1 bg-muted rounded text-xs">
                                              {selectedVariant.size}
                                            </span>
                                          )}
                                        </div>
                                        <span className="text-xs text-muted-foreground mt-1">
                                          ${selectedVariant.price} • Stock:{" "}
                                          {selectedVariant.stock || 0}
                                        </span>
                                      </div>
                                    ) : (
                                      "Select variant..."
                                    );
                                  })()}
                              </SelectValue>
                            </SelectTrigger>
                            <SelectContent className="w-[350px]">
                              {getProductVariants(item.productId).map(
                                (variant) => (
                                  <SelectItem
                                    key={variant.id}
                                    value={variant.id.toString()}
                                    className="p-3"
                                  >
                                    <div className="flex flex-col space-y-2">
                                      <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-2">
                                          {variant.color && (
                                            <div className="flex items-center space-x-1">
                                              <div
                                                className="w-3 h-3 rounded-full border"
                                                style={{
                                                  backgroundColor:
                                                    variant.color.toLowerCase(),
                                                }}
                                              ></div>
                                              <span className="text-sm font-medium">
                                                {variant.color}
                                              </span>
                                            </div>
                                          )}
                                          {variant.size && (
                                            <span className="px-2 py-1 bg-muted rounded text-xs font-medium">
                                              {variant.size}
                                            </span>
                                          )}
                                        </div>
                                        <span className="text-sm font-semibold text-primary">
                                          ${variant.price}
                                        </span>
                                      </div>
                                      <div className="flex items-center space-x-3 text-xs text-muted-foreground">
                                        <span>Stock: {variant.stock || 0}</span>
                                        {variant.sku && (
                                          <span>SKU: {variant.sku}</span>
                                        )}
                                      </div>
                                    </div>
                                  </SelectItem>
                                ),
                              )}
                            </SelectContent>
                          </Select>

                          {/* Display selected variant info */}
                          {(item.variantColor || item.variantSize) && (
                            <div className="flex items-center space-x-2 text-sm">
                              <span className="text-muted-foreground">
                                Selected:
                              </span>
                              {item.variantColor && (
                                <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                                  {item.variantColor}
                                </span>
                              )}
                              {item.variantSize && (
                                <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs">
                                  {item.variantSize}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      )}

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label>Quantity</Label>
                        <Input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) =>
                            handleOrderItemChange(
                              index,
                              "quantity",
                              parseInt(e.target.value) || 1,
                            )
                          }
                        />
                      </div>
                      <div>
                        <Label>Price ($)</Label>
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          value={item.price}
                          onChange={(e) =>
                            handleOrderItemChange(
                              index,
                              "price",
                              parseFloat(e.target.value) || 0,
                            )
                          }
                        />
                      </div>
                    </div>

                    <div className="text-right text-sm font-medium">
                      Subtotal: ${(item.price * item.quantity).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t pt-4 space-y-2">
                <h4 className="font-semibold">Order Summary</h4>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>${createOrderForm.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tax (8%):</span>
                    <span>${createOrderForm.tax.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between">
                    <span>Shipping:</span>
                    <span>${createOrderForm.shipping.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between font-semibold text-base border-t pt-1">
                    <span>Total:</span>
                    <span>${createOrderForm.total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowCreateOrderDialog(false)}
              disabled={isCreatingOrder}
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreateOrder}
              disabled={isCreatingOrder}
              className="flex items-center gap-2"
            >
              {isCreatingOrder && <Loader2 className="h-4 w-4 animate-spin" />}
              Create Order
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminOrdersPage;
