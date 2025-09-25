import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  Download,
  Calendar,
  Filter,
  ChevronDown,
  BarChart3,
  LineChart as LineChartIcon,
  PieChart as PieChartIcon,
  Table2,
  Package,
  Clock,
  CheckCircle,
  XCircle,
  Truck,
  DollarSign,
  Users,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Activity,
  PieChart,
  Loader2,
  Eye,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts";
import { useQuery } from "@tanstack/react-query";
import { getQueryFn } from "@/lib/queryClient";
import { Order } from "@shared/schema";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableFooter,
} from "@/components/ui/table";
import { Label } from "@/components/ui/label";
import { useLocation } from "wouter";
import { navigate } from "wouter/use-browser-location";
import { useRegional } from "@/contexts/regional-context";

// Sample data for reports and analytics
const monthlySalesData = [
  { month: "Jan", sales: 42500 },
  { month: "Feb", sales: 47800 },
  { month: "Mar", sales: 52000 },
  { month: "Apr", sales: 49500 },
  { month: "May", sales: 55200 },
  { month: "Jun", sales: 60000 },
  { month: "Jul", sales: 58500 },
  { month: "Aug", sales: 62100 },
];

const categoryPerformanceData = [
  { name: "Clothing", sales: 45000, percentage: 70 },
  { name: "Accessories", sales: 32000, percentage: 60 },
  { name: "Footwear", sales: 24000, percentage: 45 },
  { name: "Electronics", sales: 18000, percentage: 35 },
];

const topSellingProducts = [
  {
    name: "Classic Cotton T-Shirt",
    category: "Clothing",
    sold: 125,
    revenue: 3125,
  },
  { name: "Leather Handbag", category: "Accessories", sold: 78, revenue: 7020 },
  { name: "Running Sneakers", category: "Footwear", sold: 96, revenue: 7680 },
  { name: "Slim Fit Jeans", category: "Clothing", sold: 105, revenue: 5250 },
  {
    name: "Stainless Steel Watch",
    category: "Accessories",
    sold: 64,
    revenue: 8320,
  },
];

const customerAcquisitionData = [
  { month: "Jan", direct: 120, organic: 80, social: 40, referral: 60 },
  { month: "Feb", direct: 140, organic: 90, social: 45, referral: 70 },
  { month: "Mar", direct: 170, organic: 110, social: 55, referral: 85 },
  { month: "Apr", direct: 190, organic: 95, social: 60, referral: 80 },
  { month: "May", direct: 210, organic: 120, social: 70, referral: 90 },
  { month: "Jun", direct: 250, organic: 140, social: 85, referral: 95 },
  { month: "Jul", direct: 280, organic: 160, social: 95, referral: 120 },
  { month: "Aug", direct: 300, organic: 170, social: 110, referral: 130 },
];

const conversionRateData = [
  { month: "Jan", rate: 2.8 },
  { month: "Feb", rate: 3.1 },
  { month: "Mar", rate: 3.5 },
  { month: "Apr", rate: 3.2 },
  { month: "May", rate: 3.7 },
  { month: "Jun", rate: 4.2 },
  { month: "Jul", rate: 4.5 },
  { month: "Aug", rate: 4.8 },
];

const deviceDistributionData = [
  { name: "Mobile", value: 45 },
  { name: "Desktop", value: 35 },
  { name: "Tablet", value: 15 },
  { name: "Other", value: 5 },
];

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884D8"];

// Order Reports Sample Data
const orderStatusData = [
  { name: "Order Placed", value: 45, color: "#f59e0b" },
  { name: "Processing", value: 32, color: "#3b82f6" },
  { name: "Shipped", value: 28, color: "#8b5cf6" },
  { name: "Delivered", value: 125, color: "#10b981" },
  { name: "Cancelled", value: 12, color: "#ef4444" },
];

const paymentStatusData = [
  { name: "Paid", value: 180, color: "#10b981" },
  { name: "Pending", value: 45, color: "#f59e0b" },
  { name: "Failed", value: 15, color: "#ef4444" },
  { name: "Refunded", value: 8, color: "#8b5cf6" },
];

const orderVolumeData = [
  { month: "Jan", orders: 125, avgValue: 75.5 },
  { month: "Feb", orders: 140, avgValue: 82.3 },
  { month: "Mar", orders: 165, avgValue: 78.9 },
  { month: "Apr", orders: 152, avgValue: 85.4 },
  { month: "May", orders: 178, avgValue: 88.7 },
  { month: "Jun", orders: 195, avgValue: 92.1 },
  { month: "Jul", orders: 210, avgValue: 86.8 },
  { month: "Aug", orders: 228, avgValue: 91.5 },
];

const fulfillmentMetrics = [
  {
    metric: "Avg Processing Time",
    value: "2.3 days",
    trend: "down",
    change: "-0.5 days",
  },
  {
    metric: "Avg Shipping Time",
    value: "4.2 days",
    trend: "up",
    change: "+0.3 days",
  },
  {
    metric: "On-time Delivery Rate",
    value: "94.5%",
    trend: "up",
    change: "+2.1%",
  },
  {
    metric: "Order Accuracy Rate",
    value: "98.2%",
    trend: "up",
    change: "+0.8%",
  },
];

const customerOrderBehavior = [
  { segment: "New Customers", orders: 85, avgValue: 65.2, percentage: 35 },
  {
    segment: "Returning Customers",
    orders: 142,
    avgValue: 89.4,
    percentage: 58,
  },
  { segment: "VIP Customers", orders: 21, avgValue: 156.8, percentage: 7 },
];

const dailyOrderTrends = [
  { day: "Mon", orders: 28, revenue: 2180 },
  { day: "Tue", orders: 35, revenue: 2890 },
  { day: "Wed", orders: 42, revenue: 3420 },
  { day: "Thu", orders: 38, revenue: 3120 },
  { day: "Fri", orders: 45, revenue: 3850 },
  { day: "Sat", orders: 52, revenue: 4260 },
  { day: "Sun", orders: 31, revenue: 2580 },
];

const Analytics: React.FC = () => {
  const [activeTab, setActiveTab] = useState("sales");
  const [timeframe, setTimeframe] = useState("monthly");
  const [viewType, setViewType] = useState<"chart" | "table">("chart");
  const { formatCurrency } = useRegional();

  // Order filter states
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState("all");
  const [customerTypeFilter, setCustomerTypeFilter] = useState("all");
  const [shippingMethodFilter, setShippingMethodFilter] = useState("all");
  const [salesChannelFilter, setSalesChannelFilter] = useState("all");

  // Order list modal states
  const [showOrderListModal, setShowOrderListModal] = useState(false);
  const [selectedOrdersData, setSelectedOrdersData] = useState<{
    title: string;
    orders: Order[];
    filterType: string;
  } | null>(null);

  // Mock order filters for the purpose of the example
  const orderFilters = {
    dateFrom: undefined,
    dateTo: undefined,
    status: orderStatusFilter,
    paymentStatus: paymentStatusFilter,
  };

  // Fetch order data for analytics
  const {
    data: orderAnalytics,
    isLoading: orderLoading,
    error: orderError,
  } = useQuery({
    queryKey: ["/api/admin/order-analytics", orderFilters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (orderFilters.dateFrom)
        params.append("dateFrom", orderFilters.dateFrom);
      if (orderFilters.dateTo) params.append("dateTo", orderFilters.dateTo);
      if (orderFilters.status && orderFilters.status !== "all")
        params.append("status", orderFilters.status);
      if (orderFilters.paymentStatus && orderFilters.paymentStatus !== "all")
        params.append("paymentStatus", orderFilters.paymentStatus);

      const response = await fetch(
        `/api/admin/order-analytics?${params.toString()}`,
      );
      if (!response.ok) throw new Error("Failed to fetch order analytics");
      return response.json();
    },
  });

  // Fetch inventory data
  const { data: inventoryData, isLoading: inventoryLoading } = useQuery({
    queryKey: ["/api/admin/inventory"],
    queryFn: async () => {
      const response = await fetch("/api/admin/inventory");
      if (!response.ok) throw new Error("Failed to fetch inventory");
      return response.json();
    },
  });

  // Fetch inventory trends
  const { data: inventoryTrends, isLoading: trendsLoading } = useQuery({
    queryKey: ["/api/admin/inventory/trends"],
    queryFn: async () => {
      const response = await fetch("/api/admin/inventory/trends");
      if (!response.ok) throw new Error("Failed to fetch inventory trends");
      return response.json();
    },
    refetchInterval: 3600000, // Refresh every hour
  });

  // Fetch inventory alerts
  const { data: inventoryAlerts, isLoading: alertsLoading } = useQuery({
    queryKey: ["/api/admin/inventory-alerts"],
    queryFn: async () => {
      const response = await fetch("/api/admin/inventory-alerts");
      if (!response.ok) throw new Error("Failed to fetch inventory alerts");
      return response.json();
    },
    refetchInterval: 300000, // Refresh every 5 minutes
  });

  // Fetch stock movements
  const { data: stockMovements, isLoading: movementsLoading } = useQuery({
    queryKey: ["/api/admin/stock-movements"],
    queryFn: async () => {
      const response = await fetch("/api/admin/stock-movements");
      if (!response.ok) throw new Error("Failed to fetch stock movements");
      return response.json();
    },
    refetchInterval: 60000, // Refresh every minute
  });

  // Fetch categories for inventory breakdown
  const { data: categories } = useQuery({
    queryKey: ["/api/categories"],
    queryFn: () => fetch("/api/categories").then((res) => res.json()),
  });

  // Fetch vendors for inventory breakdown
  const { data: vendors } = useQuery({
    queryKey: ["/api/vendors"],
    queryFn: () => fetch("/api/vendors").then((res) => res.json()),
  });

  // Fetch orders for order reports
  const { data: orders, isLoading: isOrdersLoading } = useQuery<Order[]>({
    queryKey: ["/api/admin/orders"],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  // Fetch customers data for order reports
  const { data: customers } = useQuery({
    queryKey: ["/api/admin/users"],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  

  // Format price (for use with the utils function)
  const formatPrice = (amount: number | undefined | null) => {
    if (amount === undefined || amount === null) return "$0.00";
    return `$${amount.toFixed(2)}`;
  };

  // Export functionality
  const handleExport = (reportType: string) => {
    let csvContent = "";
    let filename = "";

    switch (reportType) {
      case "monthly-sales":
        csvContent = "Month,Revenue,Orders,AOV,Growth%\n";
        monthlySalesData.forEach((item, index) => {
          const previousMonth =
            index > 0 ? monthlySalesData[index - 1].sales : item.sales;
          const growth = ((item.sales - previousMonth) / previousMonth) * 100;
          const estimatedOrders = Math.floor(item.sales / 78.5);
          const aov = estimatedOrders > 0 ? item.sales / estimatedOrders : 0;
          csvContent += `${item.month},${item.sales},${estimatedOrders},${aov.toFixed(2)},${growth.toFixed(1)}\n`;
        });
        filename = "monthly-sales-report.csv";
        break;

      case "top-products":
        csvContent =
          "Rank,Product Name,Category,Units Sold,Revenue,Avg Price\n";
        topSellingProducts.forEach((product, index) => {
          const avgPrice = product.revenue / product.sold;
          csvContent += `${index + 1},"${product.name}",${product.category},${product.sold},${product.revenue},${avgPrice.toFixed(2)}\n`;
        });
        filename = "top-products-report.csv";
        break;

      case "category-performance":
        csvContent = "Category,Revenue,Market Share %,Performance\n";
        categoryPerformanceData.forEach((category) => {
          const performance =
            category.percentage > 50
              ? "Excellent"
              : category.percentage > 30
                ? "Good"
                : "Average";
          csvContent += `${category.name},${category.sales},${category.percentage},${performance}\n`;
        });
        filename = "category-performance-report.csv";
        break;

      default:
        console.log(`Export for ${reportType} not implemented yet`);
        return;
    }

    // Create and download CSV file
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Calculate totals
  const totalSales = monthlySalesData.reduce(
    (sum, item) => sum + item.sales,
    0,
  );
  const totalSold = topSellingProducts.reduce(
    (sum, item) => sum + item.sold,
    0,
  );
  const totalRevenue = topSellingProducts.reduce(
    (sum, item) => sum + item.revenue,
    0,
  );
  const averageConversionRate =
    conversionRateData.reduce((sum, item) => sum + item.rate, 0) /
    conversionRateData.length;

  // Dynamic Order Analytics with Filters
  const orderAnalyticsData = React.useMemo(() => {
    if (!orders || !customers) return null;

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // Apply date range filter
    const getDateRange = (timeframe: string) => {
      const end = new Date();
      const start = new Date();

      switch (timeframe) {
        case "today":
          start.setHours(0, 0, 0, 0);
          break;
        case "weekly":
          start.setDate(end.getDate() - 7);
          break;
        case "monthly":
          start.setMonth(end.getMonth() - 1);
          break;
        case "quarterly":
          start.setMonth(end.getMonth() - 3);
          break;
        case "yearly":
          start.setFullYear(end.getFullYear() - 1);
          break;
        default:
          start.setMonth(end.getMonth() - 1);
      }
      return { start, end };
    };

    const { start: startDate, end: endDate } = getDateRange(timeframe);

    // Filter orders based on all criteria
    const filteredOrders = orders.filter((order) => {
      const orderDate = new Date(order.createdAt);

      // Date range filter
      if (orderDate < startDate || orderDate > endDate) return false;

      // Order status filter
      if (orderStatusFilter !== "all") {
        const statusMap = {
          new: "Order Placed",
          processing: "Processing",
          shipped: "Shipped",
          delivered: "Delivered",
          cancelled: "Cancelled",
        };
        if (
          order.status !==
          statusMap[orderStatusFilter as keyof typeof statusMap]
        )
          return false;
      }

      // Payment status filter
      if (paymentStatusFilter !== "all") {
        if (
          paymentStatusFilter === "pending" &&
          !(
            order.paymentStatus === "pending" ||
            order.paymentStatus === "unpaid" ||
            !order.paymentStatus
          )
        )
          return false;
        if (paymentStatusFilter === "paid" && order.paymentStatus !== "paid")
          return false;
        if (
          paymentStatusFilter === "failed" &&
          order.paymentStatus !== "failed"
        )
          return false;
        if (
          paymentStatusFilter === "refunded" &&
          order.paymentStatus !== "refunded"
        )
          return false;
      }

      // Customer type filter (simplified logic)
      if (customerTypeFilter !== "all") {
        const customer = customers.find((c: any) => c.id === order.userId);
        if (
          customerTypeFilter === "new" &&
          customer &&
          customer.orders &&
          customer.orders.length > 1
        ) {
          /* Comprehensive Data Tables Tab */
        }
        return false;
        if (
          customerTypeFilter === "returning" &&
          customer &&
          (!customer.orders || customer.orders.length <= 1)
        )
          return false;
        if (
          customerTypeFilter === "vip" &&
          (!customer || (customer.totalOrders || 0) < 10)
        )
          return false;
      }

      return true;
    });

    // Orders by Status (from filtered data)
    const ordersByStatus = {
      new: filteredOrders.filter((o) => o.status === "Order Placed").length,
      processing: filteredOrders.filter((o) => o.status === "Processing")
        .length,
      shipped: filteredOrders.filter((o) => o.status === "Shipped").length,
      delivered: filteredOrders.filter((o) => o.status === "Delivered").length,
      cancelled: filteredOrders.filter((o) => o.status === "Cancelled").length,
    };

    // Payment Status (from filtered data)
    const paymentByStatus = {
      pending: filteredOrders.filter(
        (o) =>
          !o.paymentStatus ||
          o.paymentStatus === "pending" ||
          o.paymentStatus === "unpaid",
      ).length,
      paid: filteredOrders.filter((o) => o.paymentStatus === "paid").length,
      failed: filteredOrders.filter((o) => o.paymentStatus === "failed").length,
      refunded: filteredOrders.filter((o) => o.paymentStatus === "refunded")
        .length,
    };

    // Calculate metrics from filtered data
    const totalOrderValue = filteredOrders.reduce(
      (sum, order) => sum + (order.total || 0),
      0,
    );
    const avgOrderValue =
      filteredOrders.length > 0 ? totalOrderValue / filteredOrders.length : 0;

    // Average Processing Time (in days)
    const processingTimes = filteredOrders
      .filter((o) => o.status !== "Order Placed" && o.status !== "Cancelled")
      .map((order) => {
        const orderDate = new Date(order.createdAt);
        const processingDate = new Date(order.updatedAt || order.createdAt);
        return (
          Math.abs(processingDate.getTime() - orderDate.getTime()) /
          (1000 * 60 * 60 * 24)
        );
      });

    const avgProcessingTime =
      processingTimes.length > 0
        ? processingTimes.reduce((a, b) => a + b, 0) / processingTimes.length
        : 0;

    // Orders Requiring Attention
    const ordersRequiringAttention = filteredOrders.filter((order) => {
      const orderDate = new Date(order.createdAt);
      const daysSinceOrder =
        (now.getTime() - orderDate.getTime()) / (1000 * 60 * 60 * 24);

      return (
        order.paymentStatus === "failed" ||
        order.paymentStatus === "pending" ||
        (order.status === "Processing" && daysSinceOrder > 3) ||
        (order.status === "Shipped" && daysSinceOrder > 7)
      );
    });

    // Today's metrics
    const todaysOrders = filteredOrders.filter((order) => {
      const orderDate = new Date(order.createdAt);
      return orderDate >= today;
    });

    const todaysRevenue = todaysOrders.reduce(
      (sum, order) => sum + (order.total || 0),
      0,
    );

    // Shipments and deliveries for today
    const todaysShipments = filteredOrders.filter((order) => {
      const orderDate = new Date(order.updatedAt || order.createdAt);
      return orderDate >= today && order.status === "Shipped";
    }).length;

    const todaysDeliveries = filteredOrders.filter((order) => {
      const orderDate = new Date(order.updatedAt || order.createdAt);
      return orderDate >= today && order.status === "Delivered";
    }).length;

    // Return/Refund requests
    const returnRequests = filteredOrders.filter(
      (order) =>
        order.paymentStatus === "refunded" || order.status === "Cancelled",
    ).length;

    // Customer behavior analysis
    const customerBehavior = {
      new: filteredOrders.filter((order) => {
        const customer = customers.find((c: any) => c.id === order.userId);
        return !customer || !customer.orders || customer.orders.length <= 1;
      }).length,
      returning: filteredOrders.filter((order) => {
        const customer = customers.find((c: any) => c.id === order.userId);
        return (
          customer &&
          customer.orders &&
          customer.orders.length > 1 &&
          customer.orders.length < 10
        );
      }).length,
      vip: filteredOrders.filter((order) => {
        const customer = customers.find((c: any) => c.id === order.userId);
        return customer && customer.orders && customer.orders.length >= 10;
      }).length,
    };

    return {
      totalOrders: filteredOrders.length,
      totalRevenue: totalOrderValue,
      avgOrderValue,
      avgProcessingTime,
      ordersByStatus,
      paymentByStatus,
      ordersRequiringAttention: ordersRequiringAttention.length,
      todaysOrders: todaysOrders.length,
      todaysRevenue,
      todaysShipments,
      todaysDeliveries,
      returnRequests,
      customerBehavior,
      filteredOrders,
    };
  }, [
    orders,
    customers,
    timeframe,
    orderStatusFilter,
    paymentStatusFilter,
    customerTypeFilter,
  ]);

  // Order List Modal Component
  const OrderListModal = () => {
    if (!selectedOrdersData) return null;

    return (
      <Dialog open={showOrderListModal} onOpenChange={setShowOrderListModal}>
        <DialogContent className="max-w-6xl max-h-[80vh] overflow-hidden">
          <div className="flex flex-col h-full">
            <div className="flex items-center justify-between p-6 border-b">
              <div>
                <h2 className="text-xl font-bold">
                  {selectedOrdersData.title}
                </h2>
                <p className="text-sm text-gray-600">
                  Showing {selectedOrdersData.orders.length} orders (
                  {selectedOrdersData.filterType})
                </p>
              </div>
              <Button
                variant="outline"
                onClick={() => setShowOrderListModal(false)}
              >
                Close
              </Button>
            </div>

            <div className="flex-1 overflow-auto p-6">
              {selectedOrdersData.orders.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order ID</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Payment Status</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {selectedOrdersData.orders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="font-medium">
                          #{order.id}
                        </TableCell>
                        <TableCell>
                          {new Date(order.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          {customers?.find((c: any) => c.id === order.userId)
                            ?.username || "Unknown"}
                        </TableCell>
                        <TableCell>
                          <Badge variant={getStatusBadgeVariant(order.status)}>
                            {order.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              order.paymentStatus === "paid"
                                ? "default"
                                : "secondary"
                            }
                          >
                            {order.paymentStatus || "pending"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(order.total || 0)}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigateToOrderDetails(order.id)}
                            className="flex items-center gap-2"
                          >
                            <Eye className="h-4 w-4" />
                            View Details
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500">
                    No orders found for this filter
                  </p>
                </div>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  };

  // Helper function to get badge variant
  const getStatusBadgeVariant = (status: string | null) => {
    switch (status) {
      case "Order Placed":
        return "secondary";
      case "Processing":
        return "default";
      case "Shipped":
        return "outline";
      case "Delivered":
        return "default";
      case "Cancelled":
        return "destructive";
      default:
        return "outline";
    }
  };

  // Function to show orders in modal
  const showOrdersInModal = (
    title: string,
    orders: Order[],
    filterType: string,
  ) => {
    setSelectedOrdersData({ title, orders, filterType });
    setShowOrderListModal(true);
  };

  // Navigation function for order details
  const navigateToOrderDetails = (orderId: string) => {
    // Using wouter's navigate function to go to the order details page
    // Assuming the route for order details is /orders/:orderId
    // You might need to adjust this based on your actual routing setup.
    navigate(`/admin/orders/${orderId}`);
  };

  return (
    <div className="space-y-6">
      {/* Order List Modal */}
      <OrderListModal />

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Reports & Analytics
          </h1>
          <p className="text-muted-foreground">
            Monitor your store's performance with detailed reports and
            analytics.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={timeframe} onValueChange={setTimeframe}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Select timeframe" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="daily">Daily</SelectItem>
              <SelectItem value="weekly">Weekly</SelectItem>
              <SelectItem value="monthly">Monthly</SelectItem>
              <SelectItem value="yearly">Yearly</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" className="flex items-center gap-1">
            <Download className="h-4 w-4" />
            Export
          </Button>
        </div>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-4 gap-8"
      >
        <TabsList className="grid w-full grid-cols-6 lg:w-[800px] justify-between">
          <TabsTrigger value="sales">Sales Performance</TabsTrigger>
          {/* <TabsTrigger value="products">Product Analysis</TabsTrigger> */}
          <TabsTrigger value="customers">Customer Insights</TabsTrigger>
          <TabsTrigger value="orders">Order Reports</TabsTrigger>
          <TabsTrigger value="inventory">Inventory Reports</TabsTrigger>
          <TabsTrigger value="tables">Data Tables</TabsTrigger>
        </TabsList>

        <div className="flex justify-end mb-4">
          <div className="flex items-center border rounded-md overflow-hidden">
            <Button
              variant={viewType === "chart" ? "secondary" : "ghost"}
              size="sm"
              className="rounded-none"
              onClick={() => setViewType("chart")}
            >
              <BarChart3 className="h-4 w-4 mr-2" />
              Chart
            </Button>
            <Button
              variant={viewType === "table" ? "secondary" : "ghost"}
              size="sm"
              className="rounded-none"
              onClick={() => setViewType("table")}
            >
              <Table2 className="h-4 w-4 mr-2" />
              Table
            </Button>
          </div>
        </div>

        <TabsContent value="sales" className="space-y-6">
          {/* Sales Summary Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Sales
                </CardTitle>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  className="h-4 w-4 text-muted-foreground"
                >
                  <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                </svg>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatCurrency(totalSales)}
                </div>
                <p className="text-xs text-muted-foreground">
                  +20.1% from last year
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Average Order Value
                </CardTitle>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  className="h-4 w-4 text-muted-foreground"
                >
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">78.5%</div>
                <p className="text-xs text-muted-foreground">
                  +12.3% from last month
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Conversion Rate
                </CardTitle>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  className="h-4 w-4 text-muted-foreground"
                >
                  <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                </svg>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {averageConversionRate.toFixed(2)}%
                </div>
                <p className="text-xs text-muted-foreground">
                  +5.4% from last month
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Active Customers
                </CardTitle>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  className="h-4 w-4 text-muted-foreground"
                >
                  <rect width="20" height="14" x="2" y="5" rx="2" />
                  <path d="M2 10h20" />
                </svg>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">+2,342</div>
                <p className="text-xs text-muted-foreground">
                  +18.2% from last month
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Sales by Channel Table */}
          <Card>
            <CardHeader>
              <CardTitle>Sales by Channel</CardTitle>
              <CardDescription>
                Revenue breakdown by sales channels
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Channel</TableHead>
                    <TableHead className="text-right">Revenue</TableHead>
                    <TableHead className="text-right">Percentage</TableHead>
                    <TableHead className="text-right">Growth</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell className="font-medium">Web Store</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(324500)}
                    </TableCell>
                    <TableCell className="text-right">65%</TableCell>
                    <TableCell className="text-right text-green-600">
                      +12.5%
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Mobile App</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(149200)}
                    </TableCell>
                    <TableCell className="text-right">30%</TableCell>
                    <TableCell className="text-right text-green-600">
                      +8.3%
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Marketplace</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(24900)}
                    </TableCell>
                    <TableCell className="text-right">5%</TableCell>
                    <TableCell className="text-right text-red-600">
                      -2.1%
                    </TableCell>
                  </TableRow>
                </TableBody>
                <TableFooter>
                  <TableRow>
                    <TableCell>Total</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(498600)}
                    </TableCell>
                    <TableCell className="text-right">100%</TableCell>
                    <TableCell className="text-right text-green-600">
                      +9.7%
                    </TableCell>
                  </TableRow>
                </TableFooter>
              </Table>
            </CardContent>
          </Card>

          {/* Monthly Sales Chart */}
          {viewType === "chart" ? (
            <Card>
              <CardHeader>
                <CardTitle>Monthly Sales</CardTitle>
                <CardDescription>
                  Your revenue performance over time
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={monthlySalesData}>
                      <defs>
                        <linearGradient
                          id="colorSales"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="#8884d8"
                            stopOpacity={0.8}
                          />
                          <stop
                            offset="95%"
                            stopColor="#8884d8"
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip
                        formatter={(value) => formatCurrency(value as number)}
                      />
                      <Area
                        type="monotone"
                        dataKey="sales"
                        stroke="#8884d8"
                        fillOpacity={1}
                        fill="url(#colorSales)"
                        name="Revenue"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Monthly Sales</CardTitle>
                <CardDescription>
                  Your revenue performance over time
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Month</TableHead>
                      <TableHead className="text-right">Revenue</TableHead>
                      <TableHead className="text-right">Growth</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {monthlySalesData.map((item, index) => {
                      const previousMonth =
                        index > 0 ? monthlySalesData[index - 1].sales : item.sales;
                      const growth =
                        ((item.sales - previousMonth) / previousMonth) * 100;
                      return (
                        <TableRow key={item.month}>
                          <TableCell>{item.month}</TableCell>
                          <TableCell className="text-right">
                            {formatCurrency(item.sales)}
                          </TableCell>
                          <TableCell className="text-right">
                            <span
                              className={
                                growth >= 0 ? "text-green-600" : "text-red-600"
                              }
                            >
                              {growth >= 0 ? "+" : ""}
                              {growth.toFixed(2)}%
                            </span>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="products" className="space-y-6">
          {/* Category Performance */}
          {viewType === "chart" ? (
            <Card>
              <CardHeader>
                <CardTitle>Category Performance</CardTitle>
                <CardDescription>Sales by product category</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {categoryPerformanceData.map((category) => (
                    <div key={category.name} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <div className="text-sm font-medium">
                          {category.name}
                        </div>
                        <div className="text-sm font-medium">
                          {formatCurrency(category.sales)}
                        </div>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-gray-200 dark:bg-gray-700">
                        <div
                          className="h-2.5 rounded-full bg-primary"
                          style={{ width: `${category.percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Category Performance</CardTitle>
                <CardDescription>Sales by product category</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Category</TableHead>
                      <TableHead className="text-right">Sales</TableHead>
                      <TableHead className="text-right">Percentage</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {categoryPerformanceData.map((category) => (
                      <TableRow key={category.name}>
                        <TableCell>{category.name}</TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(category.sales)}
                        </TableCell>
                        <TableCell className="text-right">
                          {category.percentage}%
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          {/* Top Selling Products */}
          <Card>
            <CardHeader>
              <CardTitle>Top Selling Products</CardTitle>
              <CardDescription>
                Your most popular products by sales
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-right">Units Sold</TableHead>
                    <TableHead className="text-right">Revenue</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topSellingProducts.map((product) => (
                    <TableRow key={product.name}>
                      <TableCell className="font-medium">
                        {product.name}
                      </TableCell>
                      <TableCell>{product.category}</TableCell>
                      <TableCell className="text-right">
                        {product.sold}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(product.revenue)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
                <TableFooter>
                  <TableRow>
                    <TableCell colSpan={2}>Totals</TableCell>
                    <TableCell className="text-right">{totalSold}</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(totalRevenue)}
                    </TableCell>
                  </TableRow>
                </TableFooter>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="customers" className="space-y-6">
          {/* Customer Acquisition */}
          {viewType === "chart" ? (
            <Card>
              <CardHeader>
                <CardTitle>Customer Acquisition</CardTitle>
                <CardDescription>How customers find your store</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={customerAcquisitionData}
                      margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar
                        dataKey="direct"
                        stackId="a"
                        fill="#8884d8"
                        name="Direct"
                      />
                      <Bar
                        dataKey="organic"
                        stackId="a"
                        fill="#82ca9d"
                        name="Organic Search"
                      />
                      <Bar
                        dataKey="social"
                        stackId="a"
                        fill="#ffc658"
                        name="Social Media"
                      />
                      <Bar
                        dataKey="referral"
                        stackId="a"
                        fill="#ff8042"
                        name="Referral"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Customer Acquisition</CardTitle>
                <CardDescription>How customers find your store</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Month</TableHead>
                      <TableHead className="text-right">Direct</TableHead>
                      <TableHead className="text-right">
                        Organic Search
                      </TableHead>
                      <TableHead className="text-right">Social Media</TableHead>
                      <TableHead className="text-right">Referral</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {customerAcquisitionData.map((data) => (
                      <TableRow key={data.month}>
                        <TableCell>{data.month}</TableCell>
                        <TableCell className="text-right">
                          {data.direct}
                        </TableCell>
                        <TableCell className="text-right">
                          {data.organic}
                        </TableCell>
                        <TableCell className="text-right">
                          {data.social}
                        </TableCell>
                        <TableCell className="text-right">
                          {data.referral}
                        </TableCell>
                        <TableCell className="text-right">
                          {data.direct +
                            data.organic +
                            data.social +
                            data.referral}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          {/* Device Distribution */}
          {viewType === "chart" ? (
            <Card>
              <CardHeader>
                <CardTitle>Device Distribution</CardTitle>
                <CardDescription>
                  What devices customers are using
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px] flex items-center justify-center">
                  <ResponsiveContainer width="70%" height="100%">
                    <RechartsPieChart>
                      <Pie
                        data={deviceDistributionData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                        label={({ name, percent }) =>
                          `${name}: ${(percent * 100).toFixed(0)}%`
                        }
                      >
                        {deviceDistributionData.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => `${value}%`} />
                    </RechartsPieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Device Distribution</CardTitle>
                <CardDescription>
                  What devices customers are using
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Device Type</TableHead>
                      <TableHead className="text-right">Percentage</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {deviceDistributionData.map((device) => (
                      <TableRow key={device.name}>
                        <TableCell>{device.name}</TableCell>
                        <TableCell className="text-right">
                          {device.value}%
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="conversions" className="space-y-6">
          {/* Conversion Rate Over Time */}
          {viewType === "chart" ? (
            <Card>
              <CardHeader>
                <CardTitle>Conversion Rate Trend</CardTitle>
                <CardDescription>
                  Your store's conversion rate over time
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={conversionRateData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis domain={[0, "dataMax + 1"]} />
                      <Tooltip formatter={(value) => `${value}%`} />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="rate"
                        stroke="#8884d8"
                        name="Conversion Rate (%)"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Conversion Rate Trend</CardTitle>
                <CardDescription>
                  Your store's conversion rate over time
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Month</TableHead>
                      <TableHead className="text-right">
                        Conversion Rate
                      </TableHead>
                      <TableHead className="text-right">Change</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {conversionRateData.map((data, index) => {
                      const previousMonth =
                        index > 0
                          ? conversionRateData[index - 1].rate
                          : data.rate;
                      const change = data.rate - previousMonth;
                      return (
                        <TableRow key={data.month}>
                          <TableCell>{data.month}</TableCell>
                          <TableCell className="text-right">
                            {data.rate.toFixed(2)}%
                          </TableCell>
                          <TableCell className="text-right">
                            <span
                              className={
                                change >= 0 ? "text-green-600" : "text-red-600"
                              }
                            >
                              {change >= 0 ? "+" : ""}
                              {change.toFixed(2)}%
                            </span>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          {/* Checkout Funnel */}
          <Card>
            <CardHeader>
              <CardTitle>Checkout Funnel</CardTitle>
              <CardDescription>
                Customer journey through your checkout process
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-8">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-medium">
                      Product Page Views
                    </div>
                    <div className="text-sm font-medium">10,248</div>
                  </div>
                  <div className="h-2 w-full rounded-full bg-gray-200 dark:bg-gray-700">
                    <div
                      className="h-2 rounded-full bg-primary"
                      style={{ width: "100%" }}
                    ></div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-medium">Add to Cart</div>
                    <div className="text-sm font-medium">6,532 (63.7%)</div>
                  </div>
                  <div className="h-2 w-full rounded-full bg-gray-200 dark:bg-gray-700">
                    <div
                      className="h-2 rounded-full bg-primary"
                      style={{ width: "63.7%" }}
                    ></div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-medium">Begin Checkout</div>
                    <div className="text-sm font-medium">3,845 (37.5%)</div>
                  </div>
                  <div className="h-2 w-full rounded-full bg-gray-200 dark:bg-gray-700">
                    <div
                      className="h-2 rounded-full bg-primary"
                      style={{ width: "37.5%" }}
                    ></div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-medium">Payment Info</div>
                    <div className="text-sm font-medium">1,965 (19.2%)</div>
                  </div>
                  <div className="h-2 w-full rounded-full bg-gray-200 dark:bg-gray-700">
                    <div
                      className="h-2 rounded-full bg-primary"
                      style={{ width: "19.2%" }}
                    ></div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-medium">
                      Purchase Completed
                    </div>
                    <div className="text-sm font-medium">492 (4.8%)</div>
                  </div>
                  <div className="h-2 w-full rounded-full bg-gray-200 dark:bg-gray-700">
                    <div
                      className="h-2 rounded-full bg-primary"
                      style={{ width: "4.8%" }}
                    ></div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="orders" className="space-y-6">
          {/* Order Report Filters */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Order Report Filters
                {(orderStatusFilter !== "all" ||
                  paymentStatusFilter !== "all") && (
                  <Badge variant="secondary" className="ml-2">
                    Active Filters
                  </Badge>
                )}
              </CardTitle>
              <CardDescription>
                Filter orders by date range, status, customer type and more
                {(orderStatusFilter !== "all" ||
                  paymentStatusFilter !== "all") && (
                  <button
                    onClick={() => {
                      setOrderStatusFilter("all");
                      setPaymentStatusFilter("all");
                    }}
                    className="ml-2 text-blue-600 hover:text-blue-800 underline text-sm"
                  >
                    Clear all filters
                  </button>
                )}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Date Range Filter */}
                <div className="space-y-2">
                  <Label>Date Range</Label>
                  <Select value={timeframe} onValueChange={setTimeframe}>
                    <SelectTrigger>
                      <Calendar className="h-4 w-4 mr-2" />
                      <SelectValue placeholder="Select timeframe" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="today">Today</SelectItem>
                      <SelectItem value="weekly">This Week</SelectItem>
                      <SelectItem value="monthly">This Month</SelectItem>
                      <SelectItem value="quarterly">This Quarter</SelectItem>
                      <SelectItem value="yearly">This Year</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Order Status Filter */}
                <div className="space-y-2">
                  <Label>Order Status</Label>
                  <Select
                    value={orderStatusFilter}
                    onValueChange={setOrderStatusFilter}
                  >
                    <SelectTrigger>
                      <Package className="h-4 w-4 mr-2" />
                      <SelectValue placeholder="All statuses" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Statuses</SelectItem>
                      <SelectItem value="new">New Orders</SelectItem>
                      <SelectItem value="processing">Processing</SelectItem>
                      <SelectItem value="shipped">Shipped</SelectItem>
                      <SelectItem value="delivered">Delivered</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Payment Status Filter */}
                <div className="space-y-2">
                  <Label>Payment Status</Label>
                  <Select
                    value={paymentStatusFilter}
                    onValueChange={setPaymentStatusFilter}
                  >
                    <SelectTrigger>
                      <DollarSign className="h-4 w-4 mr-2" />
                      <SelectValue placeholder="All payments" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Payments</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="paid">Paid</SelectItem>
                      <SelectItem value="failed">Failed</SelectItem>
                      <SelectItem value="refunded">Refunded</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Customer Type Filter */}
                {/* <div className="space-y-2">
                  <Label>Customer Type</Label>
                  <Select
                    value={customerTypeFilter}
                    onValueChange={setCustomerTypeFilter}
                  >
                    <SelectTrigger>
                      <Users className="h-4 w-4 mr-2" />
                      <SelectValue placeholder="All customers" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Customers</SelectItem>
                      <SelectItem value="new">New Customers</SelectItem>
                      <SelectItem value="returning">Returning</SelectItem>
                      <SelectItem value="vip">VIP Customers</SelectItem>
                    </SelectContent>
                  </Select>
                </div> */}
              </div>
            </CardContent>
          </Card>

          {/* Order Management Summary Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Orders
                </CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {isOrdersLoading
                    ? "..."
                    : orderAnalyticsData?.totalOrders || 0}
                </div>
                <p className="text-xs text-muted-foreground">
                  Filtered results
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Average Order Value
                </CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {isOrdersLoading
                    ? "..."
                    : formatCurrency(orderAnalyticsData?.avgOrderValue || 0)}
                </div>
                <p className="text-xs text-muted-foreground">
                  {timeframe} average
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Avg Processing Time
                </CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {isOrdersLoading
                    ? "..."
                    : `${(orderAnalyticsData?.avgProcessingTime || 0).toFixed(1)} days`}
                </div>
                <p className="text-xs text-muted-foreground">
                  Based on filtered orders
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Today's Shipments
                </CardTitle>
                <Truck className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {isOrdersLoading
                    ? "..."
                    : orderAnalyticsData?.todaysShipments || 0}
                </div>
                <p className="text-xs text-muted-foreground">
                  {orderAnalyticsData?.todaysDeliveries || 0} delivered today
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Needs Attention
                </CardTitle>
                <AlertTriangle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">
                  {isOrdersLoading
                    ? "..."
                    : orderAnalyticsData?.ordersRequiringAttention || 0}
                </div>
                <p className="text-xs text-muted-foreground">
                  Payment & shipping issues
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Return Requests
                </CardTitle>
                <XCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">
                  {isOrdersLoading
                    ? "..."
                    : orderAnalyticsData?.returnRequests || 0}
                </div>
                <p className="text-xs text-muted-foreground">
                  Refund & return requests
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Comprehensive Order Status Analysis */}
          <div className="grid gap-6 md:grid-cols-3">
            {/* Orders by Status - Clickable */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Orders by Status
                </CardTitle>
                <CardDescription>
                  Current order status breakdown (Click to filter orders)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <button
                    onClick={() => {
                      const newOrders =
                        orderAnalyticsData?.filteredOrders?.filter(
                          (o) => o.status === "Order Placed",
                        ) || [];
                      showOrdersInModal(
                        "New Orders",
                        newOrders,
                        "Status: Order Placed",
                      );
                      // setOrderStatusFilter("new");
                    }}
                    className="w-full flex items-center justify-between p-3 bg-yellow-50 rounded-lg hover:bg-yellow-100 transition-colors cursor-pointer border-2 border-transparent hover:border-yellow-200"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                      <span className="font-medium">New Orders</span>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-yellow-700">
                        {isOrdersLoading
                          ? "..."
                          : orderAnalyticsData?.ordersByStatus.new || 0}
                      </div>
                      <div className="text-xs text-yellow-600">
                        {timeframe} - Click to view
                      </div>
                    </div>
                  </button>
                  <button
                    onClick={() => {
                      const processingOrders =
                        orderAnalyticsData?.filteredOrders?.filter(
                          (o) => o.status === "Processing",
                        ) || [];
                      showOrdersInModal(
                        "Processing Orders",
                        processingOrders,
                        "Status: Processing",
                      );
                      // setOrderStatusFilter("processing");
                    }}
                    className="w-full flex items-center justify-between p-3 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors cursor-pointer border-2 border-transparent hover:border-blue-200"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                      <span className="font-medium">Processing</span>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-blue-700">
                        {isOrdersLoading
                          ? "..."
                          : orderAnalyticsData?.ordersByStatus.processing || 0}
                      </div>
                      <div className="text-xs text-blue-600">
                        {timeframe} - Click to view
                      </div>
                    </div>
                  </button>
                  <button
                    onClick={() => {
                      const shippedOrders =
                        orderAnalyticsData?.filteredOrders?.filter(
                          (o) => o.status === "Shipped",
                        ) || [];
                      showOrdersInModal(
                        "Shipped Orders",
                        shippedOrders,
                        "Status: Shipped",
                      );
                      // setOrderStatusFilter("shipped");
                    }}
                    className="w-full flex items-center justify-between p-3 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors cursor-pointer border-2 border-transparent hover:border-purple-200"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 rounded-full bg-purple-500"></div>
                      <span className="font-medium">Shipped</span>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-purple-700">
                        {isOrdersLoading
                          ? "..."
                          : orderAnalyticsData?.ordersByStatus.shipped || 0}
                      </div>
                      <div className="text-xs text-purple-600">
                        {timeframe} - Click to view
                      </div>
                    </div>
                  </button>
                  <button
                    onClick={() => {
                      const deliveredOrders =
                        orderAnalyticsData?.filteredOrders?.filter(
                          (o) => o.status === "Delivered",
                        ) || [];
                      showOrdersInModal(
                        "Delivered Orders",
                        deliveredOrders,
                        "Status: Delivered",
                      );
                      // setOrderStatusFilter("delivered");
                    }}
                    className="w-full flex items-center justify-between p-3 bg-green-50 rounded-lg hover:bg-green-100 transition-colors cursor-pointer border-2 border-transparent hover:border-green-200"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 rounded-full bg-green-500"></div>
                      <span className="font-medium">Delivered</span>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-green-700">
                        {isOrdersLoading
                          ? "..."
                          : orderAnalyticsData?.ordersByStatus.delivered || 0}
                      </div>
                      <div className="text-xs text-green-600">
                        {timeframe} - Click to view
                      </div>
                    </div>
                  </button>
                  <button
                    onClick={() => {
                      const cancelledOrders =
                        orderAnalyticsData?.filteredOrders?.filter(
                          (o) => o.status === "Cancelled",
                        ) || [];
                      showOrdersInModal(
                        "Cancelled Orders",
                        cancelledOrders,
                        "Status: Cancelled",
                      );
                      // setOrderStatusFilter("cancelled");
                    }}
                    className="w-full flex items-center justify-between p-3 bg-red-50 rounded-lg hover:bg-red-100 transition-colors cursor-pointer border-2 border-transparent hover:border-red-200"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 rounded-full bg-red-500"></div>
                      <span className="font-medium">Cancelled</span>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-red-700">
                        {isOrdersLoading
                          ? "..."
                          : orderAnalyticsData?.ordersByStatus.cancelled || 0}
                      </div>
                      <div className="text-xs text-red-600">
                        {timeframe} - Click to view
                      </div>
                    </div>
                  </button>
                </div>
              </CardContent>
            </Card>

            {/* Payment Status - Clickable */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Payment Status
                </CardTitle>
                <CardDescription>
                  Payment processing overview (Click to filter orders)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <button
                    onClick={() => {
                      const paidOrders =
                        orderAnalyticsData?.filteredOrders?.filter(
                          (o) => o.paymentStatus === "paid",
                        ) || [];
                      showOrdersInModal(
                        "Paid Orders",
                        paidOrders,
                        "Payment Status: Paid",
                      );
                      // setPaymentStatusFilter("paid");
                    }}
                    className="w-full flex items-center justify-between p-3 bg-green-50 rounded-lg hover:bg-green-100 transition-colors cursor-pointer border-2 border-transparent hover:border-green-200"
                  >
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="font-medium">Paid</span>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-green-700">
                        {isOrdersLoading
                          ? "..."
                          : orderAnalyticsData?.paymentByStatus.paid || 0}
                      </div>
                      <div className="text-xs text-green-600">
                        {formatCurrency(
                          orderAnalyticsData?.filteredOrders
                            ?.filter((o) => o.paymentStatus === "paid")
                            ?.reduce((sum, o) => sum + (o.total || 0), 0) || 0,
                        )}{" "}
                        - Click to view
                      </div>
                    </div>
                  </button>
                  <button
                    onClick={() => {
                      const pendingOrders =
                        orderAnalyticsData?.filteredOrders?.filter(
                          (o) =>
                            !o.paymentStatus ||
                            o.paymentStatus === "pending" ||
                            o.paymentStatus === "unpaid",
                        ) || [];
                      showOrdersInModal(
                        "Pending Payment Orders",
                        pendingOrders,
                        "Payment Status: Pending",
                      );
                      // setPaymentStatusFilter("pending");
                    }}
                    className="w-full flex items-center justify-between p-3 bg-yellow-50 rounded-lg hover:bg-yellow-100 transition-colors cursor-pointer border-2 border-transparent hover:border-yellow-200"
                  >
                    <div className="flex items-center gap-3">
                      <Clock className="w-4 h-4 text-yellow-500" />
                      <span className="font-medium">Pending</span>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-yellow-700">
                        {isOrdersLoading
                          ? "..."
                          : orderAnalyticsData?.paymentByStatus.pending || 0}
                      </div>
                      <div className="text-xs text-yellow-600">
                        {formatCurrency(
                          orderAnalyticsData?.filteredOrders
                            ?.filter(
                              (o) =>
                                !o.paymentStatus ||
                                o.paymentStatus === "pending" ||
                                o.paymentStatus === "unpaid",
                            )
                            ?.reduce((sum, o) => sum + (o.total || 0), 0) || 0,
                        )}{" "}
                        - Click to view
                      </div>
                    </div>
                  </button>
                  <button
                    onClick={() => {
                      const failedOrders =
                        orderAnalyticsData?.filteredOrders?.filter(
                          (o) => o.paymentStatus === "failed",
                        ) || [];
                      showOrdersInModal(
                        "Failed Payment Orders",
                        failedOrders,
                        "Payment Status: Failed",
                      );
                      // setPaymentStatusFilter("failed");
                    }}
                    className="w-full flex items-center justify-between p-3 bg-red-50 rounded-lg hover:bg-red-100 transition-colors cursor-pointer border-2 border-transparent hover:border-red-200"
                  >
                    <div className="flex items-center gap-3">
                      <XCircle className="w-4 h-4 text-red-500" />
                      <span className="font-medium">Failed</span>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-red-700">
                        {isOrdersLoading
                          ? "..."
                          : orderAnalyticsData?.paymentByStatus.failed || 0}
                      </div>
                      <div className="text-xs text-red-600">
                        {formatCurrency(
                          orderAnalyticsData?.filteredOrders
                            ?.filter((o) => o.paymentStatus === "failed")
                            ?.reduce((sum, o) => sum + (o.total || 0), 0) || 0,
                        )}{" "}
                        - Click to view
                      </div>
                    </div>
                  </button>
                  <button
                    onClick={() => {
                      const refundedOrders =
                        orderAnalyticsData?.filteredOrders?.filter(
                          (o) => o.paymentStatus === "refunded",
                        ) || [];
                      showOrdersInModal(
                        "Refunded Orders",
                        refundedOrders,
                        "Payment Status: Refunded",
                      );
                      // setPaymentStatusFilter("refunded");
                    }}
                    className="w-full flex items-center justify-between p-3 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors cursor-pointer border-2 border-transparent hover:border-purple-200"
                  >
                    <div className="flex items-center gap-3">
                      <RefreshCw className="w-4 h-4 text-purple-500" />
                      <span className="font-medium">Refunded</span>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-purple-700">
                        {isOrdersLoading
                          ? "..."
                          : orderAnalyticsData?.paymentByStatus.refunded || 0}
                      </div>
                      <div className="text-xs text-purple-600">
                        {formatCurrency(
                          orderAnalyticsData?.filteredOrders
                            ?.filter((o) => o.paymentStatus === "refunded")
                            ?.reduce((sum, o) => sum + (o.total || 0), 0) || 0,
                        )}{" "}
                        - Click to view
                      </div>
                    </div>
                  </button>
                </div>
              </CardContent>
            </Card>

            {/* Orders Requiring Attention */}
            <Card className="border-orange-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-orange-800">
                  <AlertTriangle className="h-5 w-5" />
                  Orders Requiring Attention
                </CardTitle>
                <CardDescription>
                  Critical issues that need immediate action
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-red-800">
                        Payment Issues
                      </span>
                      <span className="font-bold text-red-700">5</span>
                    </div>
                    <div className="text-xs text-red-600">
                      Failed payments requiring retry
                    </div>
                  </div>
                  <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-orange-800">
                        Shipping Delays
                      </span>
                      <span className="font-bold text-orange-700">3</span>
                    </div>
                    <div className="text-xs text-orange-600">
                      Orders delayed beyond expected timeframe
                    </div>
                  </div>
                  <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-yellow-800">
                        Long Processing
                      </span>
                      <span className="font-bold text-yellow-700">7</span>
                    </div>
                    <div className="text-xs text-yellow-600">
                      Orders in processing for 3 days
                    </div>
                  </div>
                  <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-purple-800">
                        Return Requests
                      </span>
                      <span className="font-bold text-purple-700">5</span>
                    </div>
                    <div className="text-xs text-purple-600">
                      Pending return authorizations
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Daily Operations Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Today's Operations Overview
              </CardTitle>
              <CardDescription>
                Real-time operational metrics for today
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <Truck className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-blue-700">18</div>
                  <div className="text-sm font-medium text-blue-600">
                    Orders Shipped
                  </div>
                  <div className="text-xs text-blue-500 mt-1">
                    vs 15 yesterday
                  </div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-green-700">12</div>
                  <div className="text-sm font-medium text-green-600">
                    Deliveries Confirmed
                  </div>
                  <div className="text-xs text-green-500 mt-1">
                    98.5% success rate
                  </div>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <RefreshCw className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-purple-700">3</div>
                  <div className="text-sm font-medium text-purple-600">
                    Return Requests
                  </div>
                  <div className="text-xs text-purple-500 mt-1">
                    2 approved today
                  </div>
                </div>
                <div className="text-center p-4 bg-orange-50 rounded-lg">
                  <DollarSign className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-orange-700">2</div>
                  <div className="text-sm font-medium text-orange-600">
                    Refund Requests
                  </div>
                  <div className="text-xs text-orange-500 mt-1">
                    {formatCurrency(247)} pending
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment Status Distribution */}
          {viewType === "chart" ? (
            <Card>
              <CardHeader>
                <CardTitle>Payment Status Distribution</CardTitle>
                <CardDescription>Payment status breakdown</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px] flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsPieChart>
                      <Pie
                        data={paymentStatusData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                        label={({ name, percent }) =>
                          `${name}: ${(percent * 100).toFixed(0)}%`
                        }
                      >
                        {paymentStatusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </RechartsPieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Payment Status Distribution</CardTitle>
                <CardDescription>Payment status breakdown</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {paymentStatusData.map((status) => (
                    <div
                      key={status.name}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: status.color }}
                        ></div>
                        <span className="text-sm font-medium">
                          {status.name}
                        </span>
                      </div>
                      <span className="text-sm font-bold">{status.value}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Order Volume & Value Trends - Dynamic */}
          {viewType === "chart" ? (
            <Card>
              <CardHeader>
                <CardTitle>Order Volume & Average Value Trends</CardTitle>
                <CardDescription>
                  {timeframe.charAt(0).toUpperCase() + timeframe.slice(1)} order
                  volume and average order value (Click on sections to filter)
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isOrdersLoading ? (
                  <div className="h-[300px] flex items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin" />
                  </div>
                ) : (
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={(() => {
                          if (!orderAnalyticsData?.filteredOrders) return [];

                          const orders = orderAnalyticsData.filteredOrders;
                          const now = new Date();
                          const trendsData = [];

                          if (timeframe === "monthly") {
                            // Generate last 8 months data
                            for (let i = 7; i >= 0; i--) {
                              const date = new Date(
                                now.getFullYear(),
                                now.getMonth() - i,
                                1,
                              );
                              const monthName = date.toLocaleDateString(
                                "en-US",
                                { month: "short" },
                              );
                              const nextMonth = new Date(
                                now.getFullYear(),
                                now.getMonth() - i + 1,
                                1,
                              );

                              const monthOrders = orders.filter((order) => {
                                const orderDate = new Date(order.createdAt);
                                return (
                                  orderDate >= date && orderDate < nextMonth
                                );
                              });

                              const totalRevenue = monthOrders.reduce(
                                (sum, order) => sum + (order.total || 0),
                                0,
                              );
                              const avgValue =
                                monthOrders.length > 0
                                  ? totalRevenue / monthOrders.length
                                  : 0;

                              trendsData.push({
                                month: monthName,
                                orders: monthOrders.length,
                                avgValue: Math.round(avgValue * 100) / 100,
                                revenue: totalRevenue,
                              });
                            }
                          } else if (timeframe === "weekly") {
                            // Generate last 8 weeks data
                            for (let i = 7; i >= 0; i--) {
                              const weekStart = new Date(now);
                              weekStart.setDate(
                                now.getDate() - i * 7 - now.getDay(),
                              );
                              const weekEnd = new Date(weekStart);
                              weekEnd.setDate(weekStart.getDate() + 6);

                              const weekOrders = orders.filter((order) => {
                                const orderDate = new Date(order.createdAt);
                                return (
                                  orderDate >= weekStart && orderDate <= weekEnd
                                );
                              });

                              const totalRevenue = weekOrders.reduce(
                                (sum, order) => sum + (order.total || 0),
                                0,
                              );
                              const avgValue =
                                weekOrders.length > 0
                                  ? totalRevenue / weekOrders.length
                                  : 0;

                              trendsData.push({
                                month: `Week ${8 - i}`,
                                orders: weekOrders.length,
                                avgValue: Math.round(avgValue * 100) / 100,
                                revenue: totalRevenue,
                              });
                            }
                          } else {
                            // Daily data for last 7 days
                            for (let i = 6; i >= 0; i--) {
                              const date = new Date(now);
                              date.setDate(now.getDate() - i);
                              date.setHours(0, 0, 0, 0);
                              const nextDay = new Date(date);
                              nextDay.setDate(date.getDate() + 1);

                              const dayOrders = orders.filter((order) => {
                                const orderDate = new Date(order.createdAt);
                                return orderDate >= date && orderDate < nextDay;
                              });

                              const totalRevenue = dayOrders.reduce(
                                (sum, order) => sum + (order.total || 0),
                                0,
                              );
                              const avgValue =
                                dayOrders.length > 0
                                  ? totalRevenue / dayOrders.length
                                  : 0;

                              trendsData.push({
                                month: date.toLocaleDateString("en-US", {
                                  weekday: "short",
                                }),
                                orders: dayOrders.length,
                                avgValue: Math.round(avgValue * 100) / 100,
                                revenue: totalRevenue,
                              });
                            }
                          }

                          return trendsData;
                        })()}
                      >
                        <defs>
                          <linearGradient
                            id="colorOrders"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="5%"
                              stopColor="#3b82f6"
                              stopOpacity={0.8}
                            />
                            <stop
                              offset="95%"
                              stopColor="#3b82f6"
                              stopOpacity={0}
                            />
                          </linearGradient>
                          <linearGradient
                            id="colorValue"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="5%"
                              stopColor="#10b981"
                              stopOpacity={0.8}
                            />
                            <stop
                              offset="95%"
                              stopColor="#10b981"
                              stopOpacity={0}
                            />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis yAxisId="left" />
                        <YAxis yAxisId="right" orientation="right" />
                        <Tooltip
                          formatter={(value, name) => {
                            if (name === "avgValue")
                              return [
                                formatCurrency(value as number),
                                "Avg Order Value",
                              ];
                            return [value, "Orders"];
                          }}
                        />
                        <Legend />
                        <Area
                          yAxisId="left"
                          type="monotone"
                          dataKey="orders"
                          stroke="#3b82f6"
                          fillOpacity={1}
                          fill="url(#colorOrders)"
                          name="Orders"
                        />
                        <Area
                          yAxisId="right"
                          type="monotone"
                          dataKey="avgValue"
                          stroke="#10b981"
                          fillOpacity={1}
                          fill="url(#colorValue)"
                          name="Avg Order Value"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Order Volume & Average Value Trends</CardTitle>
                <CardDescription>
                  {timeframe.charAt(0).toUpperCase() + timeframe.slice(1)} order
                  volume and average order value
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isOrdersLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin" />
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Period</TableHead>
                        <TableHead className="text-right">Orders</TableHead>
                        <TableHead className="text-right">Revenue</TableHead>
                        <TableHead className="text-right">
                          Avg Order Value
                        </TableHead>
                        <TableHead className="text-right">Growth</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(() => {
                        if (!orderAnalyticsData?.filteredOrders) return [];

                        const orders = orderAnalyticsData.filteredOrders;
                        const now = new Date();
                        const trendsData = [];

                        if (timeframe === "monthly") {
                          for (let i = 7; i >= 0; i--) {
                            const date = new Date(
                              now.getFullYear(),
                              now.getMonth() - i,
                              1,
                            );
                            const monthName = date.toLocaleDateString("en-US", {
                              month: "long",
                              year: "numeric",
                            });
                            const nextMonth = new Date(
                              now.getFullYear(),
                              now.getMonth() - i + 1,
                              1,
                            );

                            const monthOrders = orders.filter((order) => {
                              const orderDate = new Date(order.createdAt);
                              return orderDate >= date && orderDate < nextMonth;
                            });

                            const totalRevenue = monthOrders.reduce(
                              (sum, order) => sum + (order.total || 0),
                              0,
                            );
                            const avgValue =
                              monthOrders.length > 0
                                ? totalRevenue / monthOrders.length
                                : 0;

                            trendsData.push({
                              period: monthName,
                              orders: monthOrders.length,
                              revenue: totalRevenue,
                              avgValue: avgValue,
                            });
                          }
                        } else if (timeframe === "weekly") {
                          for (let i = 7; i >= 0; i--) {
                            const weekStart = new Date(now);
                            weekStart.setDate(
                              now.getDate() - i * 7 - now.getDay(),
                            );
                            const weekEnd = new Date(weekStart);
                            weekEnd.setDate(weekStart.getDate() + 6);

                            const weekOrders = orders.filter((order) => {
                              const orderDate = new Date(order.createdAt);
                              return (
                                orderDate >= weekStart && orderDate <= weekEnd
                              );
                            });

                            const totalRevenue = weekOrders.reduce(
                              (sum, order) => sum + (order.total || 0),
                              0,
                            );
                            const avgValue =
                              weekOrders.length > 0
                                ? totalRevenue / weekOrders.length
                                : 0;

                            trendsData.push({
                              period: `Week of ${weekStart.toLocaleDateString()}`,
                              orders: weekOrders.length,
                              revenue: totalRevenue,
                              avgValue: avgValue,
                            });
                          }
                        }

                        return trendsData;
                      })().map((item, index, array) => {
                        const previousItem =
                          index > 0 ? array[index - 1] : item;
                        const growth =
                          previousItem.orders > 0
                            ? ((item.orders - previousItem.orders) /
                                previousItem.orders) *
                              100
                            : 0;

                        return (
                          <TableRow key={item.period}>
                            <TableCell className="font-medium">
                              {item.period}
                            </TableCell>
                            <TableCell className="text-right">
                              {item.orders}
                            </TableCell>
                            <TableCell className="text-right">
                              {formatCurrency(item.revenue)}
                            </TableCell>
                            <TableCell className="text-right">
                              {formatCurrency(item.avgValue)}
                            </TableCell>
                            <TableCell className="text-right">
                              <span
                                className={
                                  growth >= 0
                                    ? "text-green-600"
                                    : "text-red-600"
                                }
                              >
                                {growth >= 0 ? "+" : ""}
                                {growth.toFixed(1)}%
                              </span>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          )}

          {/* Fulfillment Performance Metrics */}
          <Card>
            <CardHeader>
              <CardTitle>Fulfillment Performance</CardTitle>
              <CardDescription>
                Key fulfillment and operational metrics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {fulfillmentMetrics.map((metric, index) => (
                  <div key={index} className="space-y-2 p-4 border rounded-lg">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-muted-foreground">
                        {metric.metric}
                      </span>
                      {metric.trend === "up" ? (
                        <TrendingUp className="h-4 w-4 text-green-600" />
                      ) : (
                        <TrendingDown className="h-4 w-4 text-red-600" />
                      )}
                    </div>
                    <div className="text-2xl font-bold">{metric.value}</div>
                    <div
                      className={`text-xs ${metric.trend === "up" ? "text-green-600" : "text-red-600"}`}
                    >
                      {metric.change} from last month
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Customer Order Behavior */}
          <Card>
            <CardHeader>
              <CardTitle>Customer Order Behavior</CardTitle>
              <CardDescription>
                Analysis of order patterns by customer segment
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isOrdersLoading ? (
                <div className="text-center py-8">
                  Loading customer behavior data...
                </div>
              ) : (
                <div className="space-y-4">
                  {[
                    {
                      segment: "New Customers",
                      orders: orderAnalyticsData?.customerBehavior.new || 0,
                      percentage: orderAnalyticsData?.totalOrders
                        ? Math.round(
                            ((orderAnalyticsData?.customerBehavior.new || 0) /
                              orderAnalyticsData.totalOrders) *
                              100,
                          )
                        : 0,
                    },
                    {
                      segment: "Returning Customers",
                      orders:
                        orderAnalyticsData?.customerBehavior.returning || 0,
                      percentage: orderAnalyticsData?.totalOrders
                        ? Math.round(
                            ((orderAnalyticsData?.customerBehavior.returning ||
                              0) /
                              orderAnalyticsData.totalOrders) *
                              100,
                          )
                        : 0,
                    },
                    {
                      segment: "VIP Customers",
                      orders: orderAnalyticsData?.customerBehavior.vip || 0,
                      percentage: orderAnalyticsData?.totalOrders
                        ? Math.round(
                            ((orderAnalyticsData?.customerBehavior.vip || 0) /
                              orderAnalyticsData.totalOrders) *
                              100,
                          )
                        : 0,
                    },
                  ].map((segment, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <span className="font-medium">{segment.segment}</span>
                          <Badge variant="secondary">
                            {segment.percentage}% of total
                          </Badge>
                        </div>
                        <div className="text-right">
                          <div className="font-medium">
                            {segment.orders} orders
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {timeframe} period
                          </div>
                        </div>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-gray-200 dark:bg-gray-700">
                        <div
                          className="h-2.5 rounded-full bg-primary"
                          style={{ width: `${segment.percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Daily Order Trends - Dynamic */}
          {viewType === "chart" ? (
            <Card>
              <CardHeader>
                <CardTitle>Daily Order Trends (Dynamic)</CardTitle>
                <CardDescription>
                  Real-time {timeframe} order volume and revenue patterns from
                  filtered data
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isOrdersLoading ? (
                  <div className="h-[300px] flex items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin" />
                  </div>
                ) : (
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={(() => {
                          if (!orderAnalyticsData?.filteredOrders) return [];

                          const orders = orderAnalyticsData.filteredOrders;
                          const now = new Date();
                          const trendsData = [];

                          if (
                            timeframe === "monthly" ||
                            timeframe === "quarterly" ||
                            timeframe === "yearly"
                          ) {
                            // Generate last 7 days for weekly/monthly/quarterly/yearly view
                            for (let i = 6; i >= 0; i--) {
                              const date = new Date(now);
                              date.setDate(now.getDate() - i);
                              date.setHours(0, 0, 0, 0);
                              const nextDay = new Date(date);
                              nextDay.setDate(date.getDate() + 1);

                              const dayOrders = orders.filter((order) => {
                                const orderDate = new Date(order.createdAt);
                                return orderDate >= date && orderDate < nextDay;
                              });

                              const totalRevenue = dayOrders.reduce(
                                (sum, order) => sum + (order.total || 0),
                                0,
                              );

                              trendsData.push({
                                day: date.toLocaleDateString("en-US", {
                                  weekday: "short",
                                }),
                                fullDate: date.toISOString().split("T")[0],
                                orders: dayOrders.length,
                                revenue: totalRevenue,
                                ordersList: dayOrders,
                              });
                            }
                          } else {
                            // For daily/weekly view, show last 7 days
                            for (let i = 6; i >= 0; i--) {
                              const date = new Date(now);
                              date.setDate(now.getDate() - i);
                              date.setHours(0, 0, 0, 0);
                              const nextDay = new Date(date);
                              nextDay.setDate(date.getDate() + 1);

                              const dayOrders = orders.filter((order) => {
                                const orderDate = new Date(order.createdAt);
                                return orderDate >= date && orderDate < nextDay;
                              });

                              const totalRevenue = dayOrders.reduce(
                                (sum, order) => sum + (order.total || 0),
                                0,
                              );

                              trendsData.push({
                                day: date.toLocaleDateString("en-US", {
                                  weekday: "short",
                                }),
                                fullDate: date.toISOString().split("T")[0],
                                orders: dayOrders.length,
                                revenue: totalRevenue,
                                ordersList: dayOrders,
                              });
                            }
                          }

                          return trendsData;
                        })()}
                        margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="day" />
                        <YAxis yAxisId="left" />
                        <YAxis yAxisId="right" orientation="right" />
                        <Tooltip
                          formatter={(value, name) => {
                            if (name === "revenue")
                              return [
                                formatCurrency(value as number),
                                "Revenue",
                              ];
                            return [value, "Orders"];
                          }}
                          labelFormatter={(label, payload) => {
                            if (payload && payload.length > 0) {
                              const data = payload[0]?.payload;
                              return `${label} (${data?.fullDate})`;
                            }
                            return label;
                          }}
                        />
                        <Legend />
                        <Bar
                          yAxisId="left"
                          dataKey="orders"
                          fill="#3b82f6"
                          name="Orders"
                          cursor="pointer"
                        />
                        <Bar
                          yAxisId="right"
                          dataKey="revenue"
                          fill="#10b981"
                          name="Revenue"
                          cursor="pointer"
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Daily Order Trends (Dynamic)</CardTitle>
                <CardDescription>
                  Real-time {timeframe} order volume and revenue patterns from
                  filtered data
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isOrdersLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin" />
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Day</TableHead>
                        <TableHead className="text-right">Orders</TableHead>
                        <TableHead className="text-right">Revenue</TableHead>
                        <TableHead className="text-right">
                          Avg Order Value
                        </TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(() => {
                        if (!orderAnalyticsData?.filteredOrders) return [];

                        const orders = orderAnalyticsData.filteredOrders;
                        const now = new Date();
                        const trendsData = [];

                        for (let i = 6; i >= 0; i--) {
                          const date = new Date(now);
                          date.setDate(now.getDate() - i);
                          date.setHours(0, 0, 0, 0);
                          const nextDay = new Date(date);
                          nextDay.setDate(date.getDate() + 1);

                          const dayOrders = orders.filter((order) => {
                            const orderDate = new Date(order.createdAt);
                            return orderDate >= date && orderDate < nextDay;
                          });

                          const totalRevenue = dayOrders.reduce(
                            (sum, order) => sum + (order.total || 0),
                            0,
                          );
                          const avgOrderValue =
                            dayOrders.length > 0
                              ? totalRevenue / dayOrders.length
                              : 0;

                          trendsData.push({
                            day: date.toLocaleDateString("en-US", {
                              weekday: "long",
                            }),
                            fullDate: date.toLocaleDateString(),
                            orders: dayOrders.length,
                            revenue: totalRevenue,
                            avgOrderValue,
                            ordersList: dayOrders,
                          });
                        }

                        return trendsData;
                      })().map((day, index) => (
                        <TableRow key={index} className="hover:bg-gray-50">
                          <TableCell className="font-medium">
                            <div>
                              <div>{day.day}</div>
                              <div className="text-xs text-gray-500">
                                {day.fullDate}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <span
                              className={`font-medium ${day.orders > 0 ? "text-blue-600" : "text-gray-400"}`}
                            >
                              {day.orders}
                            </span>
                          </TableCell>
                          <TableCell className="text-right">
                            <span
                              className={`font-medium ${day.revenue > 0 ? "text-green-600" : "text-gray-400"}`}
                            >
                              {formatCurrency(day.revenue)}
                            </span>
                          </TableCell>
                          <TableCell className="text-right">
                            <span className="font-medium">
                              {formatCurrency(day.avgOrderValue)}
                            </span>
                          </TableCell>
                          <TableCell>
                            {day.orders > 0 ? (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  // Set date filter to show orders for this specific day
                                  const dateString = new Date(day.fullDate)
                                    .toISOString()
                                    .split("T")[0];
                                  console.log(
                                    `Showing ${day.orders} orders for ${day.fullDate}`,
                                    day.ordersList,
                                  );
                                  // Here you could open a modal or navigate to orders page with date filter
                                  alert(
                                    `Showing ${day.orders} orders for ${day.fullDate}. Check console for order details.`,
                                  );
                                }}
                                className="text-xs"
                              >
                                View Orders
                              </Button>
                            ) : (
                              <span className="text-xs text-gray-400">
                                No orders
                              </span>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Inventory Reports Tab */}
        <TabsContent value="inventory" className="space-y-6">
          {/* Inventory Status Header */}
          <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-blue-800">
                <Package className="h-6 w-6" />
                Inventory Status Reports
              </CardTitle>
              <p className="text-sm text-blue-600">
                Real-time inventory monitoring and stock level analytics | Last
                updated: {new Date().toLocaleTimeString()}
              </p>
            </CardHeader>
          </Card>

          {/* Stock Movement Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="flex items-center justify-between p-6">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Total Stock In (30 days)
                  </p>
                  <p className="text-2xl font-bold text-green-600">
                    {inventoryTrends?.summary?.totalStockIn || 0}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Avg: {inventoryTrends?.summary?.avgDailyStockIn || 0}/day
                  </p>
                </div>
                <TrendingUp className="h-8 w-8 text-green-600" />
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-center justify-between p-6">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Total Stock Out (30 days)
                  </p>
                  <p className="text-2xl font-bold text-red-600">
                    {inventoryTrends?.summary?.totalStockOut || 0}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Avg: {inventoryTrends?.summary?.avgDailyStockOut || 0}/day
                  </p>
                </div>
                <TrendingDown className="h-8 w-8 text-red-600" />
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-center justify-between p-6">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Critical Alerts
                  </p>
                  <p className="text-2xl font-bold text-orange-600">
                    {(inventoryAlerts?.criticalAlerts?.zeroStock?.length || 0) +
                      (inventoryAlerts?.criticalAlerts?.belowMinimum?.length ||
                        0)}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Needs attention
                  </p>
                </div>
                <AlertTriangle className="h-8 w-8 text-orange-600" />
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-center justify-between p-6">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Total Products
                  </p>
                  <p className="text-2xl font-bold text-blue-600">
                    {inventoryAlerts?.summary?.totalProducts || 0}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    In inventory
                  </p>
                </div>
                <Package className="h-8 w-8 text-blue-600" />
              </CardContent>
            </Card>
          </div>

          {/* Stock Movement Trends Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Stock Movement Trends (Last 30 Days)
              </CardTitle>
              <CardDescription>
                Track daily stock movements and identify patterns
              </CardDescription>
            </CardHeader>
            <CardContent>
              {trendsLoading ? (
                <div className="h-[400px] flex items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin" />
                </div>
              ) : (
                <div className="h-[400px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={inventoryTrends?.trends || []}>
                      <defs>
                        <linearGradient
                          id="stockInGradient"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="#10b981"
                            stopOpacity={0.8}
                          />
                          <stop
                            offset="95%"
                            stopColor="#10b981"
                            stopOpacity={0.1}
                          />
                        </linearGradient>
                        <linearGradient
                          id="stockOutGradient"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="#ef4444"
                            stopOpacity={0.8}
                          />
                          <stop
                            offset="95%"
                            stopColor="#ef4444"
                            stopOpacity={0.1}
                          />
                        </linearGradient>
                        <linearGradient
                          id="adjustmentsGradient"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="#f59e0b"
                            stopOpacity={0.8}
                          />
                          <stop
                            offset="95%"
                            stopColor="#f59e0b"
                            stopOpacity={0.1}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        className="opacity-30"
                      />
                      <XAxis
                        dataKey="displayDate"
                        tickFormatter={(value) =>
                          new Date(value).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                          })
                        }
                        className="text-xs"
                      />
                      <YAxis className="text-xs" />
                      <Tooltip
                        labelFormatter={(value) =>
                          new Date(value).toLocaleDateString()
                        }
                        contentStyle={{
                          backgroundColor: "white",
                          border: "1px solid #e2e8f0",
                          borderRadius: "8px",
                          boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                        }}
                      />
                      <Legend />
                      <Area
                        type="monotone"
                        dataKey="stockIn"
                        stroke="#10b981"
                        strokeWidth={2}
                        fill="url(#stockInGradient)"
                        name="Stock In"
                      />
                      <Area
                        type="monotone"
                        dataKey="stockOut"
                        stroke="#ef4444"
                        strokeWidth={2}
                        fill="url(#stockOutGradient)"
                        name="Stock Out"
                      />
                      <Area
                        type="monotone"
                        dataKey="adjustments"
                        stroke="#f59e0b"
                        strokeWidth={2}
                        fill="url(#adjustmentsGradient)"
                        name="Adjustments"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Inventory Value by Category */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Inventory Value by Category
              </CardTitle>
            </CardHeader>
            <CardContent>
              {inventoryLoading ? (
                <div className="h-80 flex items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin" />
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Bar Chart */}
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={(() => {
                          const inventoryItems = inventoryData?.data || [];
                          const categoryStats = {};

                          // Get all categories from database and process inventory data
                          if (categories && categories.length > 0) {
                            // Initialize all top-level categories first
                            categories
                              .filter((cat) => cat.level === 0)
                              .forEach((dbCategory) => {
                                categoryStats[dbCategory.name] = {
                                  name: dbCategory.name,
                                  value: 0,
                                  count: 0,
                                  totalStock: 0,
                                };
                              });
                          }

                          // Process inventory data to get category-wise values
                          inventoryItems.forEach((item) => {
                            const categoryName =
                              item.product?.category?.name || "Uncategorized";

                            if (!categoryStats[categoryName]) {
                              categoryStats[categoryName] = {
                                name: categoryName,
                                value: 0,
                                count: 0,
                                totalStock: 0,
                              };
                            }

                            categoryStats[categoryName].value +=
                              (item.unitCost || 0) * item.currentStock;
                            categoryStats[categoryName].count += 1;
                            categoryStats[categoryName].totalStock +=
                              item.currentStock;
                          });

                          // Convert to array and return all categories (not just top 6)
                          return Object.values(categoryStats).sort(
                            (a, b) => b.value - a.value,
                          );
                        })()}
                        margin={{ top: 20, right: 30, left: 40, bottom: 60 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis
                          dataKey="name"
                          angle={-45}
                          textAnchor="end"
                          height={60}
                          tick={{ fontSize: 11, fill: "#64748b" }}
                          interval={0}
                        />
                        <YAxis
                          tick={{ fontSize: 11, fill: "#64748b" }}
                          tickFormatter={(value) => {
                            if (value >= 1000000)
                              return `$${(value / 1000000).toFixed(1)}M`;
                            if (value >= 1000)
                              return `$${(value / 1000).toFixed(0)}k`;
                            return `$${value}`;
                          }}
                        />
                        <Tooltip
                          formatter={(value) => [
                            formatCurrency(value as number),
                            "Inventory Value",
                          ]}
                          labelFormatter={(label) => `${label}`}
                          contentStyle={{
                            backgroundColor: "white",
                            border: "1px solid #e2e8f0",
                            borderRadius: "8px",
                            boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                            fontSize: "12px",
                          }}
                        />
                        <Bar
                          dataKey="value"
                          fill="#2563eb"
                          radius={[2, 2, 0, 0]}
                          name="Inventory Value"
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Category Summary Cards - All Categories from Database */}
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                    {(() => {
                      const inventoryItems = inventoryData?.data || [];
                      const categoryStats = {};

                      // Process inventory data first
                      inventoryItems.forEach((item) => {
                        const categoryName =
                          item.product?.category?.name || "Uncategorized";
                        if (!categoryStats[categoryName]) {
                          categoryStats[categoryName] = {
                            name: categoryName,
                            value: 0,
                            count: 0,
                            totalStock: 0,
                          };
                        }
                        categoryStats[categoryName].value +=
                          (item.unitCost || 0) * item.currentStock;
                        categoryStats[categoryName].count += 1;
                        categoryStats[categoryName].totalStock +=
                          item.currentStock;
                      });

                      // Create comprehensive list starting with ALL categories from database
                      const allCategoryData = [];

                      // Always include ALL categories from database
                      if (categories && categories.length > 0) {
                        // Filter to only show top-level categories (level 0)
                        const topLevelCategories = categories.filter(
                          (cat) => cat.level === 0,
                        );

                        topLevelCategories.forEach((dbCategory) => {
                          const existingStats = categoryStats[dbCategory.name];
                          allCategoryData.push({
                            category: dbCategory.name,
                            value: existingStats ? existingStats.value : 0,
                            count: existingStats ? existingStats.count : 0,
                            totalStock: existingStats
                              ? existingStats.totalStock
                              : 0,
                            categoryId: dbCategory.id,
                            hasInventory: !!existingStats,
                          });
                        });
                      }

                      // Add any inventory categories not in database (like "Uncategorized")
                      Object.values(categoryStats).forEach((stats) => {
                        const existsInDb = categories?.some(
                          (cat) => cat.name === stats.category,
                        );
                        if (!existsInDb && stats.category) {
                          allCategoryData.push({
                            ...stats,
                            hasInventory: true,
                          });
                        }
                      });

                      // Define category colors matching the design
                      const categoryColorMap = {
                        "Men's Fashion": {
                          bg: "bg-blue-50",
                          border: "border-blue-200",
                          text: "text-blue-700",
                          dot: "bg-blue-500",
                        },
                        "Women's Fashion": {
                          bg: "bg-pink-50",
                          border: "border-pink-200",
                          text: "text-pink-700",
                          dot: "bg-pink-500",
                        },
                        "Beauty & Personal Care": {
                          bg: "bg-orange-50",
                          border: "border-orange-200",
                          text: "text-orange-700",
                          dot: "bg-orange-500",
                        },
                        "Home & Living": {
                          bg: "bg-green-50",
                          border: "border-green-200",
                          text: "text-green-700",
                          dot: "bg-green-500",
                        },
                        "Kids & Baby": {
                          bg: "bg-purple-50",
                          border: "border-purple-200",
                          text: "text-purple-700",
                          dot: "bg-purple-500",
                        },
                        "Sports & Fitness": {
                          bg: "bg-red-50",
                          border: "border-red-200",
                          text: "text-red-700",
                          dot: "bg-red-500",
                        },
                      };

                      return allCategoryData.map((data, index) => {
                        const colors = categoryColorMap[data.category] || {
                          bg: "bg-gray-50",
                          border: "border-gray-200",
                          text: "text-gray-700",
                          dot: "bg-gray-500",
                        };

                        return (
                          <Card
                            key={index}
                            className={`${colors.bg} ${colors.border} border`}
                          >
                            <CardContent className="p-3">
                              <div className="flex items-center gap-2 mb-2">
                                <div
                                  className={`w-2 h-2 rounded-full ${colors.dot}`}
                                ></div>
                                <h4
                                  className={`font-medium text-xs ${colors.text} truncate`}
                                >
                                  {data.category}
                                </h4>
                              </div>
                              <div
                                className={`text-lg font-bold ${colors.text} mb-1`}
                              >
                                {formatCurrency(data.value || 0)}
                              </div>
                              <div className="text-xs text-gray-600 mb-1">
                                <span className="font-medium">
                                  {data.count || 0}
                                </span>{" "}
                                products •{" "}
                                <span className="font-medium">
                                  {data.totalStock || 0}
                                </span>{" "}
                                units
                              </div>
                              {!data.hasInventory && (
                                <div className="text-xs text-orange-600 mt-1 flex items-center gap-1">
                                  <AlertTriangle className="h-3 w-3" />
                                  No products added yet
                                </div>
                              )}
                            </CardContent>
                          </Card>
                        );
                      });
                    })()}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Critical Alerts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Zero Stock Alerts */}
            <Card className="border-red-200 bg-red-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-red-800">
                  <AlertTriangle className="h-5 w-5" />
                  Zero Stock Items (
                  {inventoryAlerts?.criticalAlerts?.zeroStock?.length || 0})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {alertsLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="h-6 w-6 animate-spin" />
                    </div>
                  ) : inventoryAlerts?.criticalAlerts?.zeroStock?.length > 0 ? (
                    inventoryAlerts.criticalAlerts.zeroStock
                      .slice(0, 10)
                      .map((item, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-2 bg-white rounded border"
                        >
                          <div>
                            <p className="font-medium text-sm">
                              Product ID: {item.productId}
                            </p>
                            <p className="text-xs text-gray-600">
                              Current Stock: {item.currentStock}
                            </p>
                          </div>
                          <Badge variant="destructive">Out of Stock</Badge>
                        </div>
                      ))
                  ) : (
                    <p className="text-center text-gray-500 py-8">
                      No zero stock items
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Below Minimum Stock Alerts */}
            <Card className="border-orange-200 bg-orange-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-orange-800">
                  <AlertTriangle className="h-5 w-5" />
                  Below Minimum Stock (
                  {inventoryAlerts?.criticalAlerts?.belowMinimum?.length || 0})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {alertsLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="h-6 w-6 animate-spin" />
                    </div>
                  ) : inventoryAlerts?.criticalAlerts?.belowMinimum?.length >
                    0 ? (
                    inventoryAlerts.criticalAlerts.belowMinimum
                      .slice(0, 10)
                      .map((item, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-2 bg-white rounded border"
                        >
                          <div>
                            <p className="font-medium text-sm">
                              Product ID: {item.productId}
                            </p>
                            <p className="text-xs text-gray-600">
                              Stock: {item.currentStock} / Min:{" "}
                              {item.minimumStock}
                            </p>
                          </div>
                          <Badge
                            variant="outline"
                            className="text-orange-600 border-orange-600"
                          >
                            Low Stock
                          </Badge>
                        </div>
                      ))
                  ) : (
                    <p className="text-center text-gray-500 py-8">
                      No low stock items
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Stock Movements */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Recent Stock Movements
              </CardTitle>
            </CardHeader>
            <CardContent>
              {movementsLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin" />
                </div>
              ) : (
                <div className="space-y-3">
                  {stockMovements?.recentMovements
                    ?.slice(0, 10)
                    .map((movement, index) => {
                      const movementType =
                        movement.type || movement.movementType || "unknown";
                      const displayType = movementType
                        .replace(/_/g, " ")
                        .toUpperCase();

                      return (
                        <div
                          key={index}
                          className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-2 h-2 rounded-full ${
                                movementType === "stock_in"
                                  ? "bg-green-500"
                                  : movementType === "stock_out"
                                    ? "bg-red-500"
                                    : "bg-yellow-500"
                              }`}
                            />
                            <div>
                              <p className="font-medium text-sm">
                                {movement.productName ||
                                  movement.product?.name ||
                                  "Unknown Product"}
                              </p>
                              <p className="text-xs text-gray-600">
                                {displayType} - {movement.quantity || 0} units
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-medium">
                              {movement.vendor ||
                                movement.vendorName ||
                                "Unknown Vendor"}
                            </p>
                            <p className="text-xs text-gray-500">
                              {new Date(
                                movement.date || movement.createdAt,
                              ).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      );
                    }) || (
                    <p className="text-center text-gray-500 py-8">
                      No recent movements
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Vendor Inventory Performance */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Vendor Inventory Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {(() => {
                  const inventoryItems = inventoryData?.data || [];
                  const vendorStats = {};

                  inventoryItems.forEach((item) => {
                    const vendorName = item.vendor?.name || "Unknown";
                    if (!vendorStats[vendorName]) {
                      vendorStats[vendorName] = {
                        name: vendorName,
                        totalProducts: 0,
                        totalStock: 0,
                        totalValue: 0,
                        lowStockItems: 0,
                      };
                    }
                    vendorStats[vendorName].totalProducts += 1;
                    vendorStats[vendorName].totalStock += item.currentStock;
                    vendorStats[vendorName].totalValue +=
                      (item.unitCost || 0) * item.currentStock;
                    if (item.currentStock <= item.minimumStock) {
                      vendorStats[vendorName].lowStockItems += 1;
                    }
                  });

                  return Object.values(vendorStats).slice(0, 6);
                })().map((vendor, index) => (
                  <Card key={index} className="border-l-4 border-l-blue-500">
                    <CardContent className="p-4">
                      <h4 className="font-semibold text-sm mb-2">
                        {vendor.name}
                      </h4>
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-gray-600">Products:</span>
                          <span className="font-medium">
                            {vendor.totalProducts}
                          </span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-gray-600">Total Stock:</span>
                          <span className="font-medium">
                            {vendor.totalStock}
                          </span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-gray-600">
                            Inventory Value:
                          </span>
                          <span className="font-medium">
                            ${vendor.totalValue.toFixed(2)}
                          </span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-gray-600">Low Stock:</span>
                          <span
                            className={`font-medium ${vendor.lowStockItems > 0 ? "text-red-600" : "text-green-600"}`}
                          >
                            {vendor.lowStockItems}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tables" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Table2 className="h-5 w-5" />
                All Reports Data Tables
              </CardTitle>
              <CardDescription>
                Comprehensive data tables for all analytics reports with export
                functionality
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="sales-table" className="space-y-4">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="sales-table">Sales Data</TabsTrigger>
                  <TabsTrigger value="orders-table">Orders Data</TabsTrigger>
                  <TabsTrigger value="customers-table">
                    Customers Data
                  </TabsTrigger>
                  <TabsTrigger value="inventory-table">
                    Inventory Data
                  </TabsTrigger>
                </TabsList>

                {/* Sales Data Tables */}
                <TabsContent value="sales-table" className="space-y-6">
                  {/* Monthly Sales Performance Table */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Monthly Sales Performance</CardTitle>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleExport("monthly-sales")}
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Export CSV
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Month</TableHead>
                            <TableHead className="text-right">
                              Revenue
                            </TableHead>
                            <TableHead className="text-right">Orders</TableHead>
                            <TableHead className="text-right">AOV</TableHead>
                            <TableHead className="text-right">
                              Growth %
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {monthlySalesData.map((item, index) => {
                            const previousMonth =
                              index > 0
                                ? monthlySalesData[index - 1].sales
                                : item.sales;
                            const growth =
                              ((item.sales - previousMonth) / previousMonth) *
                              100;
                            const estimatedOrders = Math.floor(
                              item.sales / 78.5,
                            );
                            const aov =
                              estimatedOrders > 0
                                ? item.sales / estimatedOrders
                                : 0;

                            return (
                              <TableRow key={item.month}>
                                <TableCell className="font-medium">
                                  {item.month}
                                </TableCell>
                                <TableCell className="text-right">
                                  {formatCurrency(item.sales)}
                                </TableCell>
                                <TableCell className="text-right">
                                  {estimatedOrders}
                                </TableCell>
                                <TableCell className="text-right">
                                  {formatCurrency(aov)}
                                </TableCell>
                                <TableCell className="text-right">
                                  <span
                                    className={
                                      growth >= 0
                                        ? "text-green-600"
                                        : "text-red-600"
                                    }
                                  >
                                    {growth >= 0 ? "+" : ""}
                                    {growth.toFixed(1)}%
                                  </span>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>

                  {/* Top Products Performance Table */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Top Products Performance</CardTitle>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleExport("top-products")}
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Export CSV
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Rank</TableHead>
                            <TableHead>Product Name</TableHead>
                            <TableHead>Category</TableHead>
                            <TableHead className="text-right">
                              Units Sold
                            </TableHead>
                            <TableHead className="text-right">
                              Revenue
                            </TableHead>
                            <TableHead className="text-right">
                              Avg Price
                            </TableHead>
                            <TableHead className="text-right">
                              Margin %
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {topSellingProducts.map((product, index) => {
                            const avgPrice = product.revenue / product.sold;
                            const estimatedMargin = Math.random() * 30 + 15; // Simulated margin

                            return (
                              <TableRow key={product.name}>
                                <TableCell className="font-medium">
                                  #{index + 1}
                                </TableCell>
                                <TableCell>{product.name}</TableCell>
                                <TableCell>{product.category}</TableCell>
                                <TableCell className="text-right">
                                  {product.sold}
                                </TableCell>
                                <TableCell className="text-right">
                                  {formatCurrency(product.revenue)}
                                </TableCell>
                                <TableCell className="text-right">
                                  {formatCurrency(avgPrice)}
                                </TableCell>
                                <TableCell className="text-right">
                                  <span
                                    className={
                                      estimatedMargin > 20
                                        ? "text-green-600"
                                        : "text-orange-600"
                                    }
                                  >
                                    {estimatedMargin.toFixed(1)}%
                                  </span>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>

                  {/* Category Performance Table */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Category Performance Analysis</CardTitle>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleExport("category-performance")}
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Export CSV
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Category</TableHead>
                            <TableHead className="text-right">
                              Revenue
                            </TableHead>
                            <TableHead className="text-right">
                              Market Share
                            </TableHead>
                            <TableHead className="text-right">
                              Products
                            </TableHead>
                            <TableHead className="text-right">
                              Avg Revenue/Product
                            </TableHead>
                            <TableHead>Performance</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {categoryPerformanceData.map((category) => {
                            const estimatedProducts =
                              Math.floor(Math.random() * 50) + 10;
                            const avgRevenuePerProduct =
                              category.sales / estimatedProducts;

                            return (
                              <TableRow key={category.name}>
                                <TableCell className="font-medium">
                                  {category.name}
                                </TableCell>
                                <TableCell className="text-right">
                                  {formatCurrency(category.sales)}
                                </TableCell>
                                <TableCell className="text-right">
                                  {category.percentage}%
                                </TableCell>
                                <TableCell className="text-right">
                                  {estimatedProducts}
                                </TableCell>
                                <TableCell className="text-right">
                                  {formatCurrency(avgRevenuePerProduct)}
                                </TableCell>
                                <TableCell>
                                  <Badge
                                    variant={
                                      category.percentage > 50
                                        ? "default"
                                        : category.percentage > 30
                                          ? "secondary"
                                          : "outline"
                                    }
                                  >
                                    {category.percentage > 50
                                      ? "Excellent"
                                      : category.percentage > 30
                                        ? "Good"
                                        : "Average"}
                                  </Badge>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Orders Data Tables */}
                <TabsContent value="orders-table" className="space-y-6">
                  {/* Order Status Breakdown Table */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Order Status Breakdown</CardTitle>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleExport("order-status")}
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Export CSV
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Count</TableHead>
                            <TableHead className="text-right">
                              Percentage
                            </TableHead>
                            <TableHead className="text-right">
                              Total Value
                            </TableHead>
                            <TableHead className="text-right">
                              Avg Order Value
                            </TableHead>
                            <TableHead>Trend</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {orderStatusData.map((status) => {
                            const avgOrderValue = Math.random() * 100 + 50;
                            const totalValue = status.value * avgOrderValue;
                            const trend = Math.random() > 0.5 ? "up" : "down";
                            const trendValue = (Math.random() * 10 + 1).toFixed(
                              1,
                            );

                            return (
                              <TableRow key={status.name}>
                                <TableCell className="font-medium">
                                  <div className="flex items-center gap-2">
                                    <div
                                      className="w-3 h-3 rounded-full"
                                      style={{ backgroundColor: status.color }}
                                    />
                                    {status.name}
                                  </div>
                                </TableCell>
                                <TableCell className="text-right">
                                  {status.value}
                                </TableCell>
                                <TableCell className="text-right">
                                  {(
                                    (status.value /
                                      orderStatusData.reduce(
                                        (sum, s) => sum + s.value,
                                        0,
                                      )) *
                                    100
                                  ).toFixed(1)}
                                  %
                                </TableCell>
                                <TableCell className="text-right">
                                  {formatCurrency(totalValue)}
                                </TableCell>
                                <TableCell className="text-right">
                                  {formatCurrency(avgOrderValue)}
                                </TableCell>
                                <TableCell>
                                  <div className="flex items-center gap-1">
                                    {trend === "up" ? (
                                      <TrendingUp className="h-4 w-4 text-green-600" />
                                    ) : (
                                      <TrendingDown className="h-4 w-4 text-red-600" />
                                    )}
                                    <span
                                      className={
                                        trend === "up"
                                          ? "text-green-600"
                                          : "text-red-600"
                                      }
                                    >
                                      {trend === "up" ? "+" : "-"}
                                      {trendValue}%
                                    </span>
                                  </div>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>

                  {/* Daily Order Analysis Table */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Daily Order Analysis</CardTitle>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleExport("daily-orders")}
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Export CSV
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Day</TableHead>
                            <TableHead className="text-right">Orders</TableHead>
                            <TableHead className="text-right">
                              Revenue
                            </TableHead>
                            <TableHead className="text-right">AOV</TableHead>
                            <TableHead className="text-right">
                              Conversion Rate
                            </TableHead>
                            <TableHead>Performance</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {dailyOrderTrends.map((day) => {
                            const aov = day.revenue / day.orders;
                            const conversionRate = (
                              Math.random() * 3 +
                              1
                            ).toFixed(1);

                            return (
                              <TableRow key={day.day}>
                                <TableCell className="font-medium">
                                  {day.day}
                                </TableCell>
                                <TableCell className="text-right">
                                  {day.orders}
                                </TableCell>
                                <TableCell className="text-right">
                                  {formatCurrency(day.revenue)}
                                </TableCell>
                                <TableCell className="text-right">
                                  {formatCurrency(aov)}
                                </TableCell>
                                <TableCell className="text-right">
                                  {conversionRate}%
                                </TableCell>
                                <TableCell>
                                  <Badge
                                    variant={
                                      day.orders > 40
                                        ? "default"
                                        : day.orders > 30
                                          ? "secondary"
                                          : "outline"
                                    }
                                  >
                                    {day.orders > 40
                                      ? "High"
                                      : day.orders > 30
                                        ? "Medium"
                                        : "Low"}
                                  </Badge>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Customers Data Tables */}
                <TabsContent value="customers-table" className="space-y-6">
                  {/* Customer Acquisition Analysis Table */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Customer Acquisition Analysis</CardTitle>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleExport("customer-acquisition")}
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Export CSV
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Month</TableHead>
                            <TableHead className="text-right">Direct</TableHead>
                            <TableHead className="text-right">
                              Organic
                            </TableHead>
                            <TableHead className="text-right">Social</TableHead>
                            <TableHead className="text-right">
                              Referral
                            </TableHead>
                            <TableHead className="text-right">Total</TableHead>
                            <TableHead className="text-right">Growth</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {customerAcquisitionData.map((data, index) => {
                            const total =
                              data.direct +
                              data.organic +
                              data.social +
                              data.referral;
                            const previousTotal =
                              index > 0
                                ? customerAcquisitionData[index - 1].direct +
                                  customerAcquisitionData[index - 1].organic +
                                  customerAcquisitionData[index - 1].social +
                                  customerAcquisitionData[index - 1].referral
                                : total;
                            const growth =
                              ((total - previousTotal) / previousTotal) * 100;

                            return (
                              <TableRow key={data.month}>
                                <TableCell className="font-medium">
                                  {data.month}
                                </TableCell>
                                <TableCell className="text-right">
                                  {data.direct}
                                </TableCell>
                                <TableCell className="text-right">
                                  {data.organic}
                                </TableCell>
                                <TableCell className="text-right">
                                  {data.social}
                                </TableCell>
                                <TableCell className="text-right">
                                  {data.referral}
                                </TableCell>
                                <TableCell className="text-right font-medium">
                                  {total}
                                </TableCell>
                                <TableCell className="text-right">
                                  <span
                                    className={
                                      growth >= 0
                                        ? "text-green-600"
                                        : "text-red-600"
                                    }
                                  >
                                    {growth >= 0 ? "+" : ""}
                                    {growth.toFixed(1)}%
                                  </span>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>

                  {/* Customer Behavior Segments Table */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Customer Behavior Segments</CardTitle>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleExport("customer-segments")}
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Export CSV
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Segment</TableHead>
                            <TableHead className="text-right">
                              Customers
                            </TableHead>
                            <TableHead className="text-right">
                              Avg Orders
                            </TableHead>
                            <TableHead className="text-right">
                              Avg Order Value
                            </TableHead>
                            <TableHead className="text-right">
                              Total Revenue
                            </TableHead>
                            <TableHead className="text-right">
                              Lifetime Value
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {customerOrderBehavior.map((segment) => {
                            const totalRevenue =
                              segment.orders * segment.avgValue;
                            const avgOrdersPerCustomer =
                              segment.orders / (segment.percentage * 10); // Simulated
                            const lifetimeValue =
                              avgOrdersPerCustomer * segment.avgValue * 2; // Simulated

                            return (
                              <TableRow key={segment.segment}>
                                <TableCell className="font-medium">
                                  {segment.segment}
                                </TableCell>
                                <TableCell className="text-right">
                                  {segment.percentage * 10}
                                </TableCell>
                                <TableCell className="text-right">
                                  {avgOrdersPerCustomer.toFixed(1)}
                                </TableCell>
                                <TableCell className="text-right">
                                  {formatCurrency(segment.avgValue)}
                                </TableCell>
                                <TableCell className="text-right">
                                  {formatCurrency(totalRevenue)}
                                </TableCell>
                                <TableCell className="text-right">
                                  {formatCurrency(lifetimeValue)}
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Inventory Data Tables */}
                <TabsContent value="inventory-table" className="space-y-6">
                  {/* Stock Level Analysis Table */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Stock Level Analysis</CardTitle>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleExport("stock-levels")}
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Export CSV
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Product</TableHead>
                            <TableHead className="text-right">
                              Current Stock
                            </TableHead>
                            <TableHead className="text-right">
                              Min Stock
                            </TableHead>
                            <TableHead className="text-right">
                              Max Stock
                            </TableHead>
                            <TableHead className="text-right">
                              Unit Cost
                            </TableHead>
                            <TableHead className="text-right">
                              Total Value
                            </TableHead>
                            <TableHead>Status</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {[
                            {
                              name: "Classic Cotton T-Shirt",
                              currentStock: 150,
                              minStock: 20,
                              maxStock: 500,
                              unitCost: 25,
                            },
                            {
                              name: "Denim Jacket",
                              currentStock: 5,
                              minStock: 10,
                              maxStock: 100,
                              unitCost: 85,
                            },
                            {
                              name: "Summer Dress",
                              currentStock: 80,
                              minStock: 15,
                              maxStock: 200,
                              unitCost: 65,
                            },
                            {
                              name: "Running Shoes",
                              currentStock: 3,
                              minStock: 8,
                              maxStock: 150,
                              unitCost: 120,
                            },
                            {
                              name: "Casual Pants",
                              currentStock: 120,
                              minStock: 25,
                              maxStock: 300,
                              unitCost: 55,
                            },
                            {
                              name: "Leather Handbag",
                              currentStock: 45,
                              minStock: 12,
                              maxStock: 80,
                              unitCost: 95,
                            },
                            {
                              name: "Sneakers",
                              currentStock: 0,
                              minStock: 5,
                              maxStock: 100,
                              unitCost: 75,
                            },
                          ].map((item) => {
                            const totalValue =
                              item.currentStock * item.unitCost;
                            let status = "Normal";
                            let statusColor = "default";

                            if (item.currentStock === 0) {
                              status = "Out of Stock";
                              statusColor = "destructive";
                            } else if (item.currentStock <= item.minStock) {
                              status = "Low Stock";
                              statusColor = "secondary";
                            } else if (
                              item.currentStock >=
                              item.maxStock * 0.8
                            ) {
                              status = "Overstocked";
                              statusColor = "outline";
                            }

                            return (
                              <TableRow key={item.name}>
                                <TableCell className="font-medium">
                                  {item.name}
                                </TableCell>
                                <TableCell className="text-right">
                                  {item.currentStock}
                                </TableCell>
                                <TableCell className="text-right">
                                  {item.minStock}
                                </TableCell>
                                <TableCell className="text-right">
                                  {item.maxStock}
                                </TableCell>
                                <TableCell className="text-right">
                                  {formatCurrency(item.unitCost)}
                                </TableCell>
                                <TableCell className="text-right">
                                  {formatCurrency(totalValue)}
                                </TableCell>
                                <TableCell>
                                  <Badge variant={statusColor as any}>
                                    {status}
                                  </Badge>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>

                  {/* Vendor Performance Table */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Vendor Performance Analysis</CardTitle>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleExport("vendor-performance")}
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Export CSV
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Vendor</TableHead>
                            <TableHead className="text-right">
                              Products
                            </TableHead>
                            <TableHead className="text-right">
                              Total Stock
                            </TableHead>
                            <TableHead className="text-right">
                              Inventory Value
                            </TableHead>
                            <TableHead className="text-right">
                              Low Stock Items
                            </TableHead>
                            <TableHead className="text-right">
                              Turnover Rate
                            </TableHead>
                            <TableHead>Performance</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {[
                            {
                              name: "Fashion Hub",
                              products: 45,
                              totalStock: 2340,
                              inventoryValue: 145600,
                              lowStock: 3,
                              turnover: 4.2,
                            },
                            {
                              name: "Tech Solutions",
                              products: 28,
                              totalStock: 1820,
                              inventoryValue: 298400,
                              lowStock: 1,
                              turnover: 6.8,
                            },
                            {
                              name: "Home Essentials",
                              products: 62,
                              totalStock: 3450,
                              inventoryValue: 189200,
                              lowStock: 8,
                              turnover: 3.1,
                            },
                            {
                              name: "Sports Gear",
                              products: 35,
                              totalStock: 1950,
                              inventoryValue: 234800,
                              lowStock: 5,
                              turnover: 5.5,
                            },
                            {
                              name: "Beauty World",
                              products: 52,
                              totalStock: 2680,
                              inventoryValue: 167300,
                              lowStock: 2,
                              turnover: 4.9,
                            },
                          ].map((vendor) => {
                            let performanceRating = "Average";
                            let performanceColor = "secondary";

                            if (vendor.turnover > 5 && vendor.lowStock < 3) {
                              performanceRating = "Excellent";
                              performanceColor = "default";
                            } else if (
                              vendor.turnover > 4 &&
                              vendor.lowStock < 5
                            ) {
                              performanceRating = "Good";
                              performanceColor = "secondary";
                            } else if (
                              vendor.lowStock > 7 ||
                              vendor.turnover < 3
                            ) {
                              performanceRating = "Needs Attention";
                              performanceColor = "destructive";
                            }

                            return (
                              <TableRow key={vendor.name}>
                                <TableCell className="font-medium">
                                  {vendor.name}
                                </TableCell>
                                <TableCell className="text-right">
                                  {vendor.products}
                                </TableCell>
                                <TableCell className="text-right">
                                  {vendor.totalStock.toLocaleString()}
                                </TableCell>
                                <TableCell className="text-right">
                                  {formatCurrency(vendor.inventoryValue)}
                                </TableCell>
                                <TableCell className="text-right">
                                  <span
                                    className={
                                      vendor.lowStock > 5
                                        ? "text-red-600"
                                        : vendor.lowStock > 2
                                          ? "text-orange-600"
                                          : "text-green-600"
                                    }
                                  >
                                    {vendor.lowStock}
                                  </span>
                                </TableCell>
                                <TableCell className="text-right">
                                  {vendor.turnover}x
                                </TableCell>
                                <TableCell>
                                  <Badge variant={performanceColor as any}>
                                    {performanceRating}
                                  </Badge>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Analytics;