import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getQueryFn } from "@/lib/queryClient";
import VendorLayout from "./layout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  BarChart3,
  DollarSign,
  Package,
  ShoppingCart,
  TrendingUp,
  ExternalLink,
  Eye,
  Calendar,
  Clock,
  CreditCard,
  Users,
  Activity,
  PieChart,
  ChevronRight,
  ShoppingBag,
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart as RePieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { formatDate, formatPrice } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { useRegional } from "@/contexts/regional-context";

// Updated color scheme
const colors = {
  primary: "#F52E59", // Main red color as requested
  secondary: "#ff5e9a", // Pink
  accent1: "#58cc02", // Green - for success states
  accent2: "#1cb0f6", // Blue - for info states
  accent3: "#ff9600", // Orange - for warning states
  accent4: "#ff5252", // Red - for error states
  neutral: "#f8f9fa", // Light background
  cardBg: "#ffffff", // Card background
  text: "#ffffff", // White text for use on dark backgrounds
};

// Dashboard stats type
type DashboardStats = {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  recentOrders: any[];
};

const VendorDashboard: React.FC = () => {
  const [revenueView, setRevenueView] = useState<"chart" | "table">("chart");
  const { formatCurrency } = useRegional();

  // Fetch vendor profile
  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ["/api/vendor/profile"],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  // Fetch vendor products
  const { data: products, isLoading: productsLoading } = useQuery({
    queryKey: ["/api/vendor/products"],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  // Fetch vendor orders
  const { data: orders, isLoading: ordersLoading } = useQuery({
    queryKey: ["/api/vendor/orders"],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  const isLoading = profileLoading || productsLoading || ordersLoading;

  // Calculate dashboard stats from fetched data
  const calculateStats = (): DashboardStats => {
    const totalProducts = products ? products.length : 0;

    // If orders data is available
    if (orders) {
      const totalOrders = orders.length;

      // Calculate revenue from orders
      const totalRevenue = orders.reduce((sum, order) => {
        // For each order, sum up the items related to this vendor
        const orderTotal = order.items
          ? order.items.reduce((itemSum, item) => {
              return itemSum + item.price * item.quantity;
            }, 0)
          : 0;

        return sum + orderTotal;
      }, 0);

      // Get recent orders (last 5)
      const recentOrders = [...orders]
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        )
        .slice(0, 5);

      return {
        totalRevenue,
        totalOrders,
        totalProducts,
        recentOrders,
      };
    }

    // Default return if data is not available
    return {
      totalRevenue: 0,
      totalOrders: 0,
      totalProducts,
      recentOrders: [],
    };
  };

  const stats = calculateStats();

  // Modern gradient card component with rounded corners like the reference image
  const GradientCard = ({
    title,
    value,
    icon,
    description,
    startColor,
    endColor,
    iconColor = "rgba(255, 255, 255, 0.8)",
  }) => (
    <Card className="border-0 shadow-sm overflow-hidden">
      <div
        className="relative p-4 sm:p-5"
        style={{
          background: `linear-gradient(135deg, ${startColor} 0%, ${endColor} 100%)`,
          borderRadius: "1rem",
        }}
      >
        <div className="flex justify-between items-start sm:items-center">
          <div className="min-w-0 flex-1">
            <h3 className="text-white text-xs sm:text-sm font-medium mb-1 truncate">
              {title}
            </h3>
            <p className="text-white text-lg sm:text-2xl font-bold break-words">
              {value}
            </p>
            {description && (
              <p className="text-white/90 text-xs mt-1 line-clamp-2 sm:line-clamp-1">
                {description}
              </p>
            )}
          </div>
          <div
            className="h-8 w-8 sm:h-10 sm:w-10 rounded-full flex items-center justify-center flex-shrink-0 ml-2"
            style={{ backgroundColor: "white" }}
          >
            {icon}
          </div>
        </div>
      </div>
    </Card>
  );

  return (
    <VendorLayout>
      <div className="p-4 sm:p-6 mb-4 bg-white shadow-sm rounded-xl border border-gray-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1
              className="text-2xl sm:text-3xl font-bold"
              style={{ color: "#333" }}
            >
              Vendor Dashboard
            </h1>
            {profile && (
              <p className="text-gray-600 flex flex-col sm:flex-row sm:items-center mt-1 gap-1">
                <span>{profile.name || "Your Store"}</span>
                <span className="hidden sm:inline">•</span>
                {profile.verificationStatus === "verified" && (
                  <span className="flex items-center text-green-600">
                    <Activity className="h-4 w-4 mr-1" /> Verified Vendor
                  </span>
                )}
                {profile.verificationStatus === "pending" && (
                  <span className="flex items-center ml-1 text-amber-600">
                    <Activity className="h-4 w-4 mr-1" /> Verification Pending
                  </span>
                )}
                {(!profile.verificationStatus || (profile.verificationStatus !== "verified" && profile.verificationStatus !== "pending")) && (
                  <span className="flex items-center ml-1 text-gray-500">
                    <Activity className="h-4 w-4 mr-1" /> Not Verified
                  </span>
                )}
              </p>
            )}
          </div>
          {/* <div className="flex flex-col sm:flex-row gap-2">
            <Button
              variant="outline"
              size="sm"
              className="border-gray-200 w-full sm:w-auto"
            >
              <Calendar className="h-4 w-4 mr-2 text-gray-700" />
              <span className="hidden sm:inline">Last 30 Days</span>
              <span className="sm:hidden">30 Days</span>
            </Button>
            <Button
              size="sm"
              style={{
                backgroundColor: "#2196f3",
                color: "white",
                borderColor: "transparent",
              }}
              className="hover:bg-opacity-90 w-full sm:w-auto"
            >
              <BarChart3 className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">View Analytics</span>
              <span className="sm:hidden">Analytics</span>
            </Button>
          </div> */}
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="border-0 shadow-md overflow-hidden">
              <div className="relative p-4 sm:p-6 bg-gray-100">
                <div className="flex justify-between">
                  <div>
                    <Skeleton className="h-4 w-[100px] mb-2" />
                    <Skeleton className="h-7 w-[80px] mb-1" />
                    <Skeleton className="h-3 w-[120px]" />
                  </div>
                  <Skeleton className="h-10 w-10 sm:h-12 sm:w-12 rounded-full" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <>
          {/* Stats Overview with modern gradient cards - using the beautiful gradients from the reference image */}
          <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 mb-6">
            <GradientCard
              title="Total Revenue"
              value={formatCurrency(stats.totalRevenue)}
              icon={
                <DollarSign className="h-5 w-5" style={{ color: "#1877f2" }} />
              }
              description="Lifetime revenue from your products"
              startColor="#2196f3"
              endColor="#0d47a1"
            />

            <GradientCard
              title="Orders"
              value={stats.totalOrders.toString()}
              icon={
                <ShoppingCart
                  className="h-5 w-5"
                  style={{ color: "#673ab7" }}
                />
              }
              description="Total orders for your products"
              startColor="#9c27b0"
              endColor="#4527a0"
            />

            <GradientCard
              title="Products"
              value={stats.totalProducts.toString()}
              icon={
                <Package className="h-5 w-5" style={{ color: "#f50057" }} />
              }
              description="Active products in your store"
              startColor="#ff4081"
              endColor="#c51162"
            />

            <GradientCard
              title="Conversion Rate"
              value="24%"
              icon={
                <TrendingUp className="h-5 w-5" style={{ color: "#ff6d00" }} />
              }
              description="+4.5% from last month"
              startColor="#ff9100"
              endColor="#dd2c00"
            />
          </div>

          {/* Analytical Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
            {/* Sales Trend Chart */}
            <Card className="border border-gray-100 shadow-sm overflow-hidden">
              <CardHeader className="border-b p-3 sm:p-4 bg-white">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle
                      className="text-lg sm:text-xl"
                      style={{ color: "#333" }}
                    >
                      Revenue Trend
                    </CardTitle>
                    <CardDescription className="text-sm">
                      Monthly revenue for last 6 months
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-3 sm:p-4 h-64 sm:h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={[
                      { month: "Jan", revenue: 4000 },
                      { month: "Feb", revenue: 3000 },
                      { month: "Mar", revenue: 5000 },
                      { month: "Apr", revenue: 7000 },
                      { month: "May", revenue: 6000 },
                      { month: "Jun", revenue: 8000 },
                    ]}
                    margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#f0f0f0"
                    />
                    <XAxis
                      dataKey="month"
                      stroke="#888"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="#888"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) => formatCurrency(value)}
                    />
                    <Tooltip formatter={(value) => [formatCurrency(value), "Revenue"]} />
                    <defs>
                      <linearGradient
                        id="colorRevenue"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#2196f3"
                          stopOpacity={0.8}
                        />
                        <stop
                          offset="95%"
                          stopColor="#2196f3"
                          stopOpacity={0.1}
                        />
                      </linearGradient>
                    </defs>
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="#2196f3"
                      fillOpacity={1}
                      fill="url(#colorRevenue)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Sales Overview Chart */}
            <Card className="border border-gray-100 shadow-sm overflow-hidden">
              <CardHeader className="border-b p-3 sm:p-4 bg-white">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle
                      className="text-lg sm:text-xl"
                      style={{ color: "#333" }}
                    >
                      Sales Overview
                    </CardTitle>
                    <CardDescription className="text-sm">
                      Weekly sales performance
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-3 sm:p-4 h-64 sm:h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={[
                      { day: "Mon", sales: 1200, target: 1000 },
                      { day: "Tue", sales: 1800, target: 1000 },
                      { day: "Wed", sales: 1400, target: 1000 },
                      { day: "Thu", sales: 2200, target: 1000 },
                      { day: "Fri", sales: 1900, target: 1000 },
                      { day: "Sat", sales: 2800, target: 1000 },
                      { day: "Sun", sales: 2100, target: 1000 },
                    ]}
                    margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#f0f0f0"
                    />
                    <XAxis
                      dataKey="day"
                      stroke="#888"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="#888"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) => formatCurrency(value)}
                    />
                    <Tooltip
                      formatter={(value, name) => {
                        return [
                          formatCurrency(value),
                          name === "sales" ? "Sales" : "Target",
                        ];
                      }}
                    />
                    <Legend />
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
                          stopColor="#9c27b0"
                          stopOpacity={0.8}
                        />
                        <stop
                          offset="95%"
                          stopColor="#9c27b0"
                          stopOpacity={0.2}
                        />
                      </linearGradient>
                    </defs>
                    <Bar
                      dataKey="sales"
                      fill="#017BEC"
                      radius={[4, 4, 0, 0]}
                      name="Sales"
                    />
                    <Bar
                      dataKey="target"
                      fill="#ffca28" // Change to your desired color for target
                      radius={[4, 4, 0, 0]}
                      name="Target"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
            {/* Recent Orders */}
            <Card className="lg:col-span-2 border border-gray-100 shadow-sm overflow-hidden">
              <CardHeader className="border-b p-3 sm:p-4 bg-white">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <CardTitle
                      className="text-lg sm:text-xl"
                      style={{ color: "#333" }}
                    >
                      Recent Orders
                    </CardTitle>
                    <CardDescription className="text-sm">
                      Most recent orders for your products
                    </CardDescription>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-gray-200"
                  >
                    <Clock className="h-4 w-4 mr-2 text-gray-600" />
                    Last 7 Days
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-3 sm:p-4">
                {stats.recentOrders.length > 0 ? (
                  <div className="space-y-3">
                    {stats.recentOrders.map((order) => {
                      // Calculate total for this vendor in this order
                      const orderTotal = order.items
                        ? order.items.reduce((sum, item) => {
                            return sum + item.price * item.quantity;
                          }, 0)
                        : 0;

                      return (
                        <div
                          key={order.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors gap-2"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="font-medium text-sm sm:text-base">
                              Order #{order.id}
                            </div>
                            <div className="text-xs sm:text-sm text-muted-foreground">
                              {order.createdAt
                                ? formatDate(order.createdAt)
                                : "N/A"}
                              {" • "}
                              {order.items ? order.items.length : 0} items
                            </div>
                          </div>
                          <div className="flex items-center justify-between sm:justify-end gap-3 flex-shrink-0">
                            <div className="text-right">
                              <div className="font-medium">
                                {formatCurrency(orderTotal)}
                              </div>
                              <span
                                className="inline-flex px-2 py-1 text-xs font-medium rounded-full"
                                style={{
                                  backgroundColor:
                                    order.status === "completed"
                                      ? "#10b981"
                                      : order.status === "processing"
                                        ? "#3b82f6"
                                        : order.status === "pending"
                                          ? "#f59e0b"
                                          : order.status === "cancelled"
                                            ? "#ef4444"
                                            : colors.primary,
                                  color: "white",
                                }}
                              >
                                {order.status.charAt(0).toUpperCase() +
                                  order.status.slice(1)}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex justify-center items-center h-24 text-muted-foreground">
                    No orders found
                  </div>
                )}
              </CardContent>
              <div className="border-t px-4 py-3">
                {/* <Button
                  asChild
                  className="w-full"
                  style={{
                    backgroundColor: colors.primary,
                    color: "white"
                  }}
                >
                  <Link href="/vendor/orders">
                    <span className="flex items-center justify-center">
                      View All Orders
                      <ChevronRight className="ml-2 h-4 w-4" />
                    </span>
                  </Link>
                </Button> */}
                <Button
                  asChild
                  className="w-full"
                  style={{
                    backgroundColor: "#F2F2F2", // White background
                    color: "#F52E59", // Pink text color
                  }}
                >
                  <Link href="/vendor/orders">
                    <span className="flex items-center justify-center">
                      View All Orders
                      <ChevronRight className="ml-2 h-4 w-4" />
                    </span>
                  </Link>
                </Button>
              </div>
            </Card>

            {/* Popular Products */}
            <Card className="border border-gray-100 shadow-sm overflow-hidden">
              <CardHeader className="border-b p-4 bg-white">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle style={{ color: "#333" }}>
                      Popular Products
                    </CardTitle>
                    <CardDescription>Top selling products</CardDescription>
                  </div>
                  <PieChart className="h-5 w-5 text-blue-500" />
                </div>
              </CardHeader>
              <CardContent className="p-4">
                {products && products.length > 0 ? (
                  <div className="space-y-4">
                    {products
                      .sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0))
                      .slice(0, 5)
                      .map((product) => (
                        <div
                          key={product.id}
                          className="flex items-center gap-3 hover:bg-gray-50 p-2 rounded-lg transition-colors"
                        >
                          <div className="h-12 w-12 rounded bg-gray-100 flex items-center justify-center overflow-hidden">
                            {product.images && product.images[0] ? (
                              <img
                                src={product.images[0]}
                                alt={product.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <Package className="h-6 w-6 text-gray-400" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-medium truncate">
                              {product.name}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {formatCurrency(product.price)} • Stock:{" "}
                              {product.stock}
                            </div>
                          </div>
                          <Button
                            asChild
                            size="icon"
                            variant="ghost"
                            style={{ color: colors.primary }}
                          >
                            <Link href={`/vendor/products/${product.id}/edit`}>
                              <ChevronRight className="h-4 w-4" />
                            </Link>
                          </Button>
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="flex justify-center items-center h-24 text-muted-foreground">
                    No products found
                  </div>
                )}
              </CardContent>
              <div className="border-t px-4 py-3">
                {/* <Button
                  asChild
                  className="w-full"
                  style={{
                    backgroundColor: colors.primary,
                    color: "white"
                  }}
                >
                  <Link href="/vendor/products">
                    <span className="flex items-center justify-center">
                      Manage Products
                      <ChevronRight className="ml-2 h-4 w-4" />
                    </span>
                  </Link>
                </Button> */}
                <Button
                  asChild
                  className="w-full"
                  style={{
                    backgroundColor: "#F2F2F2", // White background
                    color: "#F52E59", // Pink text color
                  }}
                >
                  <Link href="/vendor/products">
                    <span className="flex items-center justify-center">
                      Manage Products
                      <ChevronRight className="ml-2 h-4 w-4" />
                    </span>
                  </Link>
                </Button>
              </div>
            </Card>
          </div>
        </>
      )}
    </VendorLayout>
  );
};

export default VendorDashboard;