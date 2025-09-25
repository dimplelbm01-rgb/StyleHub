import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getQueryFn } from "@/lib/queryClient";
import { Order, Product, User } from "@shared/schema";
import { Link } from "wouter";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Area,
  AreaChart,
} from "recharts";
import { formatPrice } from "@/lib/utils";
import {
  Loader2,
  Package,
  Users,
  TrendingUp,
  ShoppingBag,
  BarChart3,
  Table2,
  MoreHorizontal,
  Search,
  Bell,
  Moon,
  Grid3X3,
  User as UserIcon,
  Settings,
  DollarSign,
  Eye,
  ShoppingCart,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  MapPin,
  Star,
  ChevronRight,
  Filter,
  Truck,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useThemeColors } from "@/hooks/use-theme-colors";
import { ModeToggle } from "@/components/mode-toggle";
import { navigate } from "wouter/use-browser-location";
import { GlobalSearch } from "@/components/admin/global-search";
import { AdminThemeSettings } from "@/components/admin/theme-settings";
import { NotificationsDropdown } from "@/components/admin/notifications-dropdown";
import { useRegional } from "@/contexts/regional-context";

const AdminDashboard: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryTimePeriod, setCategoryTimePeriod] = useState("week");
  const [revenueTimePeriod, setRevenueTimePeriod] = useState("last_week");
  const [earningsChartType, setEarningsChartType] = useState("area");
  const { primaryColor, getColorHsl } = useThemeColors();
  const { formatCurrency } = useRegional();

  // Fetch data from APIs
  const { data: orders, isLoading: ordersLoading } = useQuery<Order[]>({
    queryKey: ["/api/admin/orders"],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  const { data: products, isLoading: productsLoading } = useQuery<Product[]>({
    queryKey: ["/api/admin/dashboard/products"],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  const { data: customers, isLoading: customersLoading } = useQuery<User[]>({
    queryKey: ["/api/admin/users"],
    queryFn: getQueryFn({ on401: "throw" }),
  });


  // Fetch categories data (existing)
  const { data: categories, isLoading: categoriesLoading } = useQuery<any[]>({
    queryKey: ["/api/categories"],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  // Fetch real-time activity data
  const { data: activityData } = useQuery<any[]>({
    queryKey: ["/api/admin/activity"],
    queryFn: getQueryFn({ on401: "throw" }),
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Fetch traffic data
  const { data: trafficData } = useQuery<any>({
    queryKey: ["/api/admin/traffic"],
    queryFn: getQueryFn({ on401: "throw" }),
    refetchInterval: 60000, // Refresh every minute
  });

  // Fetch critical alerts
  const { data: alertsData } = useQuery<any[]>({
    queryKey: ["/api/admin/alerts"],
    queryFn: getQueryFn({ on401: "throw" }),
    refetchInterval: 15000, // Refresh every 15 seconds
  });

  // Fetch active customers
  const { data: activeCustomers } = useQuery<any>({
    queryKey: ["/api/admin/active-customers"],
    queryFn: getQueryFn({ on401: "throw" }),
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Fetch revenue chart data
  const { data: revenueChartApiData, isLoading: revenueDataLoading } =
    useQuery<any>({
      queryKey: ["/api/admin/revenue-chart", revenueTimePeriod],
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: 60000, // Refresh every minute
    });

  const isLoading =
    ordersLoading || productsLoading || customersLoading || categoriesLoading;

  // Process revenue chart data
  const revenueChartData = React.useMemo(() => {
    // If API data is available, use it
    if (revenueChartApiData) {
      return {
        currentRevenue: revenueChartApiData.currentRevenue || 0,
        previousRevenue: revenueChartApiData.previousRevenue || 0,
        revenueChange: revenueChartApiData.revenueChange || 0,
        chartData: revenueChartApiData.chartData || [],
      };
    }

    // Fallback: calculate from orders data
    if (!orders || orders.length === 0) {
      return {
        currentRevenue: 0,
        previousRevenue: 0,
        revenueChange: 0,
        chartData: [{ period: "No Data", revenue: 0 }],
      };
    }

    const now = new Date();
    let currentStartDate = new Date();
    let previousStartDate = new Date();
    let previousEndDate = new Date();

    // Set date ranges based on selected period
    switch (revenueTimePeriod) {
      case "today":
        currentStartDate.setHours(0, 0, 0, 0);
        previousStartDate.setDate(now.getDate() - 1);
        previousStartDate.setHours(0, 0, 0, 0);
        previousEndDate.setDate(now.getDate() - 1);
        previousEndDate.setHours(23, 59, 59, 999);
        break;
      case "yesterday":
        currentStartDate.setDate(now.getDate() - 1);
        currentStartDate.setHours(0, 0, 0, 0);
        previousStartDate.setDate(now.getDate() - 2);
        previousStartDate.setHours(0, 0, 0, 0);
        previousEndDate.setDate(now.getDate() - 2);
        previousEndDate.setHours(23, 59, 59, 999);
        break;
      case "last_week":
        currentStartDate.setDate(now.getDate() - 7);
        previousStartDate.setDate(now.getDate() - 14);
        previousEndDate.setDate(now.getDate() - 7);
        break;
      case "last_month":
        currentStartDate.setMonth(now.getMonth() - 1);
        previousStartDate.setMonth(now.getMonth() - 2);
        previousEndDate.setMonth(now.getMonth() - 1);
        break;
      case "last_quarter":
        currentStartDate.setMonth(now.getMonth() - 3);
        previousStartDate.setMonth(now.getMonth() - 6);
        previousEndDate.setMonth(now.getMonth() - 3);
        break;
      case "last_year":
        currentStartDate.setFullYear(now.getFullYear() - 1);
        previousStartDate.setFullYear(now.getFullYear() - 2);
        previousEndDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        currentStartDate.setDate(now.getDate() - 7);
        previousStartDate.setDate(now.getDate() - 14);
        previousEndDate.setDate(now.getDate() - 7);
    }

    // Filter orders for current and previous periods
    const currentPeriodOrders = orders.filter((order) => {
      const orderDate = new Date(order.createdAt || "");
      return orderDate >= currentStartDate && orderDate <= now;
    });

    const previousPeriodOrders = orders.filter((order) => {
      const orderDate = new Date(order.createdAt || "");
      return orderDate >= previousStartDate && orderDate <= previousEndDate;
    });

    // Calculate revenue totals
    const currentRevenue = currentPeriodOrders.reduce(
      (sum, order) => sum + (order.total || 0),
      0,
    );
    const previousRevenue = previousPeriodOrders.reduce(
      (sum, order) => sum + (order.total || 0),
      0,
    );

    // Calculate percentage change
    const revenueChange =
      previousRevenue > 0
        ? ((currentRevenue - previousRevenue) / previousRevenue) * 100
        : 0;

    // Generate chart data based on period
    let chartData = [];
    const formatPeriod = (date: Date) => {
      switch (revenueTimePeriod) {
        case "today":
        case "yesterday":
          return date.toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          });
        case "last_week":
          return date.toLocaleDateString("en-US", { weekday: "short" });
        case "last_month":
          return date.toLocaleDateString("en-US", { day: "2-digit" });
        case "last_quarter":
        case "last_year":
          return date.toLocaleDateString("en-US", { month: "short" });
        default:
          return date.toLocaleDateString("en-US", {
            month: "short",
            day: "2-digit",
          });
      }
    };

    // Create time-based chart data
    if (revenueTimePeriod === "today" || revenueTimePeriod === "yesterday") {
      // Hourly breakdown
      for (let hour = 0; hour < 24; hour += 4) {
        const periodStart = new Date(currentStartDate);
        periodStart.setHours(hour, 0, 0, 0);
        const periodEnd = new Date(periodStart);
        periodEnd.setHours(hour + 3, 59, 59, 999);

        const periodOrders = currentPeriodOrders.filter((order) => {
          const orderDate = new Date(order.createdAt || "");
          return orderDate >= periodStart && orderDate <= periodEnd;
        });

        const periodRevenue = periodOrders.reduce(
          (sum, order) => sum + (order.total || 0),
          0,
        );

       

        chartData.push({
          period: formatPeriod(periodStart),
          revenue: periodRevenue,
        });
      }
    } else if (revenueTimePeriod === "last_week") {
      // Daily breakdown for last week
      for (let day = 6; day >= 0; day--) {
        const periodDate = new Date(now);
        periodDate.setDate(now.getDate() - day);
        periodDate.setHours(0, 0, 0, 0);
        const periodEnd = new Date(periodDate);
        periodEnd.setHours(23, 59, 59, 999);

        const periodOrders = orders.filter((order) => {
          const orderDate = new Date(order.createdAt || "");
          return orderDate >= periodDate && orderDate <= periodEnd;
        });

        const periodRevenue = periodOrders.reduce(
          (sum, order) => sum + (order.total || 0),
          0,
        );

        chartData.push({
          period: formatPeriod(periodDate),
          revenue: periodRevenue,
        });
      }
    } else {
      // Weekly/Monthly breakdown for longer periods
      const periods =
        revenueTimePeriod === "last_month"
          ? 4
          : revenueTimePeriod === "last_quarter"
            ? 3
            : 12;

      for (let i = periods - 1; i >= 0; i--) {
        const periodStart = new Date(currentStartDate);
        const periodEnd = new Date(now);

        if (revenueTimePeriod === "last_month") {
          periodStart.setDate(currentStartDate.getDate() + i * 7);
          periodEnd.setDate(periodStart.getDate() + 6);
        } else if (revenueTimePeriod === "last_quarter") {
          periodStart.setMonth(currentStartDate.getMonth() + i);
          periodEnd.setMonth(periodStart.getMonth() + 1);
          periodEnd.setDate(0);
        } else {
          // last_year
          periodStart.setMonth(currentStartDate.getMonth() + i);
          periodEnd.setMonth(periodStart.getMonth() + 1);
          periodEnd.setDate(0);
        }

        const periodOrders = orders.filter((order) => {
          const orderDate = new Date(order.createdAt || "");
          return orderDate >= periodStart && orderDate <= periodEnd;
        });

        const periodRevenue = periodOrders.reduce(
          (sum, order) => sum + (order.total || 0),
          0,
        );

        chartData.push({
          period: formatPeriod(periodStart),
          revenue: periodRevenue,
        });
      }
    }

    // If no chart data, show current vs previous comparison
    if (chartData.length === 0 || chartData.every((d) => d.revenue === 0)) {
      chartData = [
        { period: "Previous", revenue: previousRevenue },
        { period: "Current", revenue: currentRevenue },
      ];
    }

    return {
      currentRevenue,
      previousRevenue,
      revenueChange: Number(revenueChange.toFixed(2)),
      chartData,
    };
  }, [orders, revenueTimePeriod, revenueChartApiData]);

  // Helper function to format dates
  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "2-digit",
    });
  };

  // Calculate dynamic stats from API data
  const calculateDynamicStats = React.useMemo(() => {
    if (!orders || !customers || !products) {
      return {
        totalSales: 0,
        totalIncome: 0,
        ordersPaid: 0,
        totalVisitors: 0,
        salesChange: 0,
        incomeChange: 0,
        ordersChange: 0,
        visitorsChange: 0,
        pendingOrders: 0,
        processingOrders: 0,
        shippedOrders: 0,
        conversionRate: 0,
      };
    }


    // Total Sales - sum of all order totals
    const totalSales = orders.reduce(
      (sum, order) => sum + (order.total || 0),
      0,
    );

    // Total Income - same as total sales for now (could be adjusted for commission/fees)
    const totalIncome = orders[0].total_Income || 0;

    // Orders Paid - count of orders with payment status 'paid'
    const ordersPaid = orders.filter(
      (order) => order.paymentStatus === "paid",
    ).length;

    // Total Visitors - total number of customers/users
    const totalVisitors = customers.length;

    // Calculate percentage changes based on time periods
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

    // Current period (last 30 days)
    const currentPeriodOrders = orders.filter((order) => {
      const orderDate = new Date(order.createdAt || "");
      return orderDate >= thirtyDaysAgo;
    });

    // Previous period (30-60 days ago)
    const previousPeriodOrders = orders.filter((order) => {
      const orderDate = new Date(order.createdAt || "");
      return orderDate >= sixtyDaysAgo && orderDate < thirtyDaysAgo;
    });

    const currentSales = currentPeriodOrders.reduce(
      (sum, order) => sum + (order.total || 0),
      0,
    );
    const previousSales = previousPeriodOrders.reduce(
      (sum, order) => sum + (order.total || 0),
      0,
    );

    const currentPaidOrders = currentPeriodOrders.filter(
      (order) => order.paymentStatus === "paid",
    ).length;
    const previousPaidOrders = previousPeriodOrders.filter(
      (order) => order.paymentStatus === "paid",
    ).length;

    // Calculate percentage changes
    const salesChange =
      previousSales > 0
        ? ((currentSales - previousSales) / previousSales) * 100
        : 0;
    const incomeChange = salesChange; // Same as sales for now
    const ordersChange =
      previousPaidOrders > 0
        ? ((currentPaidOrders - previousPaidOrders) / previousPaidOrders) * 100
        : 0;

    // Visitors change - new customers in last 30 days vs previous 30 days
    const currentPeriodCustomers = customers.filter((customer) => {
      const joinDate = new Date(customer.createdAt || "");
      return joinDate >= thirtyDaysAgo;
    }).length;

    const previousPeriodCustomers = customers.filter((customer) => {
      const joinDate = new Date(customer.createdAt || "");
      return joinDate >= sixtyDaysAgo && joinDate < thirtyDaysAgo;
    }).length;

    const visitorsChange =
      previousPeriodCustomers > 0
        ? ((currentPeriodCustomers - previousPeriodCustomers) /
            previousPeriodCustomers) *
          100
        : 0;

    // Order Status Counts - Fix case sensitivity and status matching
    const pendingOrders = orders.filter(
      (order) =>
        order.status?.toLowerCase() === "pending" ||
        order.status?.toLowerCase() === "order placed",
    ).length;
    const processingOrders = orders.filter(
      (order) => order.status?.toLowerCase() === "processing",
    ).length;
    const shippedOrders = orders.filter(
      (order) =>
        order.status?.toLowerCase() === "shipped" ||
        order.status?.toLowerCase() === "out for delivery" ||
        order.status?.toLowerCase() === "delivered",
    ).length;

    // Conversion Rate (example: Paid Orders / Total Visitors in a period)
    const conversionRate =
      totalVisitors > 0 ? (ordersPaid / totalVisitors) * 100 : 0;

    return {
      totalSales,
      totalIncome,
      ordersPaid,
      totalVisitors,
      salesChange: Number(salesChange.toFixed(2)),
      incomeChange: Number(incomeChange.toFixed(2)),
      ordersChange: Number(ordersChange.toFixed(2)),
      visitorsChange: Number(visitorsChange.toFixed(2)),
      pendingOrders,
      processingOrders,
      shippedOrders,
      conversionRate: Number(conversionRate.toFixed(2)),
    };
  }, [orders, customers, products]);

  const {
    totalSales,
    totalIncome,
    ordersPaid,
    totalVisitors,
    salesChange,
    incomeChange,
    ordersChange,
    visitorsChange,
    pendingOrders,
    processingOrders,
    shippedOrders,
    conversionRate,
  } = calculateDynamicStats;

  // Process recent orders data for chart
  const recentOrdersData = React.useMemo(() => {
    if (!orders) return [];

    const last12Months = [];
    const monthNames = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    for (let i = 11; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthName = monthNames[date.getMonth()];

      const monthOrders = orders.filter((order) => {
        const orderDate = new Date(order.createdAt || "");
        return (
          orderDate.getMonth() === date.getMonth() &&
          orderDate.getFullYear() === date.getFullYear()
        );
      });

      last12Months.push({
        month: monthName,
        orders: monthOrders.length,
      });
    }

    return last12Months;
  }, [orders]);

  // Process earnings chart data
  const earningsChartData = React.useMemo(() => {
    if (!orders) return [];

    const last12Months = [];
    const monthNames = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    for (let i = 11; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthName = monthNames[date.getMonth()];

      const monthOrders = orders.filter((order) => {
        const orderDate = new Date(order.createdAt || "");
        return (
          orderDate.getMonth() === date.getMonth() &&
          orderDate.getFullYear() === date.getFullYear()
        );
      });

      const monthRevenue = monthOrders.reduce(
        (sum, order) => sum + (order.total || 0),
        0,
      );
      const monthProfit = monthRevenue * 0.75; // Assuming 75% profit margin ms-e

      last12Months.push({
        month: monthName,
        revenue: monthRevenue,
        profit: monthProfit,
      });
    }

    return last12Months;
  }, [orders]);

  // Process earnings pie chart data
  const earningsPieData = React.useMemo(() => {
    const totalRevenue = totalIncome;
    const totalProfit = totalRevenue * 0.75;
    const totalExpenses = totalRevenue - totalProfit;

    return [
      {
        name: "Revenue",
        value: totalRevenue,
        color: `hsl(${primaryColor})`,
      },
      {
        name: "Profit",
        value: totalProfit,
        color: `hsl(${primaryColor} / 0.7)`,
      },
      {
        name: "Expenses",
        value: totalExpenses,
        color: `hsl(${primaryColor} / 0.4)`,
      },
    ];
  }, [totalIncome, primaryColor]);

  // Helper function to generate consistent colors using theme colors
  const getColorForCategory = (index: number) => {
    const themeColors = [
      getColorHsl("red"), // Primary theme color variations
      getColorHsl("blue"),
      getColorHsl("green"),
      getColorHsl("purple"),
      getColorHsl("orange"),
      getColorHsl("teal"),
      // Additional colors with different opacity/variations
      `hsl(${primaryColor} / 0.8)`,
      `hsl(${primaryColor} / 0.6)`,
      `hsl(${primaryColor} / 0.4)`,
    ];
    return themeColors[index % themeColors.length];
  };

  // Process sales by category data for the donut chart with time period filtering
  const saleByCategoryData = React.useMemo(() => {
    if (!products || !orders || orders.length === 0) {
      // Return mock data with theme colors if no real data exists
      return [
        { name: "Men's Fashion", value: 15000, color: getColorForCategory(0) },
        {
          name: "Women's Fashion",
          value: 12000,
          color: getColorForCategory(1),
        },
        { name: "Kids & Baby", value: 8000, color: getColorForCategory(2) },
        {
          name: "Sports & Fitness",
          value: 6000,
          color: getColorForCategory(3),
        },
        {
          name: "Beauty & Personal Care",
          value: 4000,
          color: getColorForCategory(4),
        },
      ];
    }

    // Filter orders based on selected time period
    const now = new Date();
    let startDate = new Date();

    switch (categoryTimePeriod) {
      case "week":
        startDate.setDate(now.getDate() - 7);
        break;
      case "month":
        startDate.setMonth(now.getMonth() - 1);
        break;
      case "quarter":
        startDate.setMonth(now.getMonth() - 3);
        break;
      case "year":
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        startDate.setDate(now.getDate() - 7);
    }

    const filteredOrders = orders.filter((order) => {
      const orderDate = new Date(order.createdAt || "");
      return orderDate >= startDate && orderDate <= now;
    });

    const categorySales = new Map();

    // Aggregate sales by category for the filtered time period
    filteredOrders.forEach((order) => {
      if (order.items && Array.isArray(order.items)) {
        order.items.forEach((item) => {
          const product = products.find((p) => p.id === item.productId);
          if (product && product.category?.name) {
            const categoryName = product.category.name;
            const saleAmount = (item.price || 0) * (item.quantity || 0);
            const current = categorySales.get(categoryName) || 0;
            categorySales.set(categoryName, current + saleAmount);
          }
        });
      }
    });

    // Convert Map to array and sort
    const sortedCategories = Array.from(categorySales.entries())
      .map(([name, value], index) => ({
        name,
        value,
        color: getColorForCategory(index),
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6); // Limit to top 6 categories

    // If no categories found, return mock data with theme colors
    if (sortedCategories.length === 0) {
      return [
        { name: "Men's Fashion", value: 15000, color: getColorForCategory(0) },
        {
          name: "Women's Fashion",
          value: 12000,
          color: getColorForCategory(1),
        },
        { name: "Kids & Baby", value: 8000, color: getColorForCategory(2) },
        {
          name: "Sports & Fitness",
          value: 6000,
          color: getColorForCategory(3),
        },
        {
          name: "Beauty & Personal Care",
          value: 4000,
          color: getColorForCategory(4),
        },
      ];
    }

    return sortedCategories;
  }, [products, orders, categoryTimePeriod, primaryColor]);

  // Helper function to get product image with fallback
  const getProductImage = (product: any) => {
    // First check product images
    if (
      product.images &&
      Array.isArray(product.images) &&
      product.images.length > 0
    ) {
      return product.images[0];
    }

    // Then check variant images
    if (
      product.variants &&
      Array.isArray(product.variants) &&
      product.variants.length > 0
    ) {
      for (const variant of product.variants) {
        if (
          variant.images &&
          Array.isArray(variant.images) &&
          variant.images.length > 0
        ) {
          return variant.images[0];
        }
      }
    }

    // Fallback to default image
    return "https://images.pexels.com/photos/45201/kitty-cat-kitten-pet-45201.jpeg?auto=compress&cs=tinysrgb&w=100";
  };

  // Process top products data
  const topProductsData = React.useMemo(() => {
    if (!products) return [];

    const productSales = new Map();

    // Only process orders if they exist
    if (orders && orders.length > 0) {
      orders.forEach((order) => {
        order.items?.forEach((item) => {
          const current = productSales.get(item.productId) || {
            quantity: 0,
            revenue: 0,
          };
          productSales.set(item.productId, {
            quantity: current.quantity + item.quantity,
            revenue: current.revenue + item.price * item.quantity,
          });
        });
      });
    }

    const processedProducts = products.map((product) => {
      const sales = productSales.get(product.id) || {
        quantity: 0,
        revenue: 0,
      };
      return {
        id: product.id,
        name: product.name,
        image: getProductImage(product),
        code: "PROD" + product.id.toString().padStart(4, "0"),
        price: product.price,
        quantity: sales.quantity,
        revenue: sales.revenue,
        stock: product.stock,
        category: product.category,
        status: product.stock > 0 ? "Available" : "Out of Stock",
      };
    });

    // If there are products with sales, show only those, otherwise show all products
    const productsWithSales = processedProducts.filter(
      (product) => product.quantity > 0,
    );

    if (productsWithSales.length > 0) {
      return productsWithSales
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 8);
    } else {
      // Show all products sorted by stock level if no sales yet
      return processedProducts
        .sort((a, b) => (b.stock || 0) - (a.stock || 0))
        .slice(0, 8);
    }
  }, [products, orders]);

  // Top countries data (mock data since we don't have country info)

  // Best shop sellers (mock data based on customers)
  const bestShopSellers = React.useMemo(() => {
    if (!customers || !orders) return [];

    const customerPurchases = new Map();

    orders.forEach((order) => {
      const current = customerPurchases.get(order.userId) || {
        purchases: 0,
        total: 0,
      };
      customerPurchases.set(order.userId, {
        purchases: current.purchases + 1,
        total: current.total + order.total,
      });
    });

    return customers
      .map((customer) => {
        const purchases = customerPurchases.get(customer.id) || {
          purchases: 0,
          total: 0,
        };
        return {
          name: customer.firstName || customer.username,
          avatar: customer.firstName?.[0] || customer.username[0],
          purchases: `${purchases.purchases} Purchases`,
          category: "General",
          total: purchases.total,
          progress: 100,
          color: [
            "bg-green-500",
            "bg-red-500",
            "bg-blue-500",
            "bg-yellow-500",
            "bg-purple-500",
          ][Math.floor(Math.random() * 5)],
        };
      })
      .sort((a, b) => b.total - a.total)
      .slice(0, 7);
  }, [customers, orders]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-dashboardbackground rounded-lg">
      {/* Fixed Header */}
      <div className="bg-card pl-0 pb-4 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="relative flex-1 max-w-md">
            {/* Search functionality is now handled by GlobalSearch */}
            <GlobalSearch className="hidden md:block" />
            <div className="flex items-center gap-4 md:hidden">
              <GlobalSearch className="flex-1" />
            </div>
          </div>

          <div className="flex items-center gap-6">
            <ModeToggle />
            <NotificationsDropdown />
            <div className="flex items-center gap-2 text-sm">
              <Avatar className="h-8 w-8">
                <AvatarImage src="/avatars/admin.jpg" />
                <AvatarFallback>AU</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium">Admin User</p>
                <p className="text-gray-500 text-xs">Admin</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/admin/settings/branding")}
              title="Go to Branding Settings"
            >
              <Settings className="h-10 w-10 animate-spin hover:animate-none transition-all duration-12000 setting_icon" />
            </Button>
          </div>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-6 space-y-6">
          {/* Stats Cards - Expanded for New Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Total Sales */}
            <Card className="bg-card border border-border shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Total Sales</p>
                    <p className="text-2xl font-bold">
                      {formatCurrency(totalSales)}
                    </p>
                    <div className="flex items-center mt-2">
                      {salesChange >= 0 ? (
                        <ArrowUpRight className="h-4 w-4 text-green-500 mr-1" />
                      ) : (
                        <ArrowDownRight className="h-4 w-4 text-red-500 mr-1" />
                      )}
                      <span
                        className={`text-sm font-medium ${salesChange >= 0 ? "text-green-500" : "text-red-500"}`}
                      >
                        {Math.abs(salesChange)}%
                      </span>
                    </div>
                  </div>
                  <div className="w-12 h-12 bg-green-50 rounded-lg flex items-center justify-center">
                    <TrendingUp className="h-6 w-6 text-green-500" />
                  </div>
                </div>
                <div className="mt-4 h-16">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={recentOrdersData.slice(-7)}>
                      <defs>
                        <linearGradient
                          id="salesGradient"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="#10B981"
                            stopOpacity={0.3}
                          />
                          <stop
                            offset="95%"
                            stopColor="#10B981"
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>
                      <Area
                        type="monotone"
                        dataKey="orders"
                        stroke="#10B981"
                        strokeWidth={2}
                        fill="url(#salesGradient)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Total Income */}
            <Card className="bg-card border border-border shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Total Income</p>
                    <p className="text-2xl font-bold">
                      {formatCurrency(totalIncome)}
                    </p>
                    <div className="flex items-center mt-2">
                      {incomeChange >= 0 ? (
                        <ArrowUpRight className="h-4 w-4 text-green-500 mr-1" />
                      ) : (
                        <ArrowDownRight className="h-4 w-4 text-red-500 mr-1" />
                      )}
                      <span
                        className={`text-sm font-medium ${incomeChange >= 0 ? "text-green-500" : "text-red-500"}`}
                      >
                        {Math.abs(incomeChange)}%
                      </span>
                    </div>
                  </div>
                  <div className="w-12 h-12 bg-orange-50 rounded-lg flex items-center justify-center">
                    <DollarSign className="h-6 w-6 text-orange-500" />
                  </div>
                </div>
                <div className="mt-4 h-16">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={recentOrdersData.slice(-7)}>
                      <defs>
                        <linearGradient
                          id="incomeGradient"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="#F97316"
                            stopOpacity={0.3}
                          />
                          <stop
                            offset="95%"
                            stopColor="#F97316"
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>
                      <Area
                        type="monotone"
                        dataKey="orders"
                        stroke="#F97316"
                        strokeWidth={2}
                        fill="url(#incomeGradient)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Orders Paid */}
            <Card className="bg-card border border-border shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Orders Paid</p>
                    <p className="text-2xl font-bold">
                      {ordersPaid.toLocaleString()}
                    </p>
                    <div className="flex items-center mt-2">
                      {ordersChange >= 0 ? (
                        <ArrowUpRight className="h-4 w-4 text-green-500 mr-1" />
                      ) : (
                        <ArrowDownRight className="h-4 w-4 text-red-500 mr-1" />
                      )}
                      <span
                        className={`text-sm font-medium ${ordersChange >= 0 ? "text-green-500" : "text-red-500"}`}
                      >
                        {Math.abs(ordersChange)}%
                      </span>
                    </div>
                  </div>
                  <div className="w-12 h-12 bg-gray-50 rounded-lg flex items-center justify-center">
                    <Package className="h-6 w-6 text-gray-400" />
                  </div>
                </div>
                <div className="mt-4 h-16">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={recentOrdersData.slice(-7)}>
                      <defs>
                        <linearGradient
                          id="ordersGradient"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="#6B7280"
                            stopOpacity={0.3}
                          />
                          <stop
                            offset="95%"
                            stopColor="#6B7280"
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>
                      <Area
                        type="monotone"
                        dataKey="orders"
                        stroke="#6B7280"
                        strokeWidth={2}
                        fill="url(#ordersGradient)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Total Visitors */}
            <Card className="bg-card border border-border shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Total Visitors</p>
                    <p className="text-2xl font-bold">
                      {totalVisitors.toLocaleString()}
                    </p>
                    <div className="flex items-center mt-2">
                      {visitorsChange >= 0 ? (
                        <ArrowUpRight className="h-4 w-4 text-blue-500 mr-1" />
                      ) : (
                        <ArrowDownRight className="h-4 w-4 text-red-500 mr-1" />
                      )}
                      <span
                        className={`text-sm font-medium ${visitorsChange >= 0 ? "text-blue-500" : "text-red-500"}`}
                      >
                        {Math.abs(visitorsChange)}%
                      </span>
                    </div>
                  </div>
                  <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center">
                    <Users className="h-6 w-6 text-blue-500" />
                  </div>
                </div>
                <div className="mt-4 h-16">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={recentOrdersData.slice(-7)}>
                      <defs>
                        <linearGradient
                          id="visitorsGradient"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="#3B82F6"
                            stopOpacity={0.3}
                          />
                          <stop
                            offset="95%"
                            stopColor="#3B82F6"
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>
                      <Area
                        type="monotone"
                        dataKey="orders"
                        stroke="#3B82F6"
                        strokeWidth={2}
                        fill="url(#visitorsGradient)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Orders Section */}
            <Card className="bg-card border border-border shadow-sm">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-semibold">
                    Orders
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-1">
                  <div className="grid grid-cols-5 gap-3 text-xs font-medium text-gray-600 pb-2 border-b">
                    <span>Customer</span>
                    <span>Price</span>
                    <span>Fulfillment</span>
                    <span>Payment</span>
                    <span>Date</span>
                  </div>
                  <div className="space-y-3 max-h-80 overflow-y-auto">
                    {orders && orders.length > 0 ? (
                      orders.slice(0, 10).map((order) => {
                        // Get fulfillment progress based on order status
                        const getStatusProgress = (status: string) => {
                          switch (status.toLowerCase()) {
                            case "delivered":
                              return {
                                progress: 100,
                                color: "bg-green-600", // success
                                label: "Delivered",
                              };
                            case "out for delivery":
                              return {
                                progress: 80,
                                color: "bg-amber-500", // attention but positive
                                label: "Out for Delivery",
                              };
                            case "shipped":
                              return {
                                progress: 75,
                                color: "bg-primary", // neutral progress
                                label: "Shipped",
                              };
                            case "processing":
                              return {
                                progress: 50,
                                color: "bg-indigo-400", // working in progress
                                label: "Processing",
                              };
                            case "pending":
                              return {
                                progress: 25,
                                color: "bg-gray-400", // inactive
                                label: "Pending",
                              };
                            case "confirmed":
                              return {
                                progress: 10,
                                color: "bg-cyan-400", // just started
                                label: "Order Placed",
                              };
                            case "cancelled":
                              return {
                                progress: 0,
                                color: "bg-red-400", // error/stop
                                label: "Cancelled",
                              };
                            default:
                              return {
                                progress: 0,
                                color: "bg-gray-300",
                                label: "Unknown",
                              };
                          }
                        };

                        const statusInfo = getStatusProgress(order.status);
                        const customer = customers?.find(
                          (c) => c.id === order.userId,
                        );

                        return (
                          <div
                            key={order.id}
                            className="grid grid-cols-5 gap-3 py-3 text-sm items-center cursor-pointer hover:bg-gray-50 rounded-lg px-2 transition-colors"
                            onClick={() =>
                              navigate(`/admin/orders/${order.id}`)
                            }
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                                <UserIcon className="h-4 w-4 text-blue-600" />
                              </div>
                              <span className="truncate text-xs font-medium">
                                {customer?.firstName
                                  ? `${customer.firstName} ${customer.lastName || ""}`.trim()
                                  : customer?.username ||
                                    `Customer #${order.userId}`}
                              </span>
                            </div>
                            <span className="font-medium text-xs">
                              {formatCurrency(order.total)}
                            </span>
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 bg-purple-100 rounded flex items-center justify-center flex-shrink-0">
                                <Truck className="h-3 w-3 text-purple-600" />
                              </div>
                              <div className="flex-1 space-y-1">
                                <div className="text-xs font-medium text-gray-900">
                                  {statusInfo.label}
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-1.5">
                                  <div
                                    className={`h-1.5 rounded-full transition-all duration-300 ${statusInfo.color}`}
                                    style={{ width: `${statusInfo.progress}%` }}
                                  />
                                </div>
                              </div>
                            </div>
                            <div>
                              <Badge
                                variant="outline"
                                className={`text-xs px-2 py-1 border ${
                                  order.paymentStatus === "paid"
                                    ? "bg-green-50 text-green-700 border-green-200"
                                    : order.paymentStatus === "pending"
                                      ? "bg-yellow-50 text-yellow-700 border-yellow-200"
                                      : order.paymentStatus === "refunded"
                                        ? "bg-purple-50 text-purple-700 border-purple-200"
                                        : "bg-red-50 text-red-700 border-red-200"
                                }`}
                              >
                                {order.paymentStatus === "paid"
                                  ? "Paid"
                                  : order.paymentStatus === "pending"
                                    ? "Pending"
                                    : order.paymentStatus === "refunded"
                                      ? "Refunded"
                                      : "Failed"}
                              </Badge>
                            </div>
                            <span className="text-gray-600 text-xs">
                              {formatDate(order.createdAt)}
                            </span>
                          </div>
                        );
                      })
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        <Package className="h-8 w-8 mx-auto mb-2 opacity-50" />
                        <p>No orders found</p>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Earnings Section */}
            <Card className="bg-card border border-border shadow-sm">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-semibold">
                    Earnings
                  </CardTitle>
                  <Select
                    value={earningsChartType}
                    onValueChange={setEarningsChartType}
                  >
                    <SelectTrigger className="w-[140px] text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bar">Bar Chart</SelectItem>
                      <SelectItem value="line">Line Chart</SelectItem>
                      <SelectItem value="area">Area Chart</SelectItem>
                      <SelectItem value="pie">Pie Chart</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Revenue and Profit Stats */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: `hsl(${primaryColor})` }}
                        ></div>
                        <span className="text-sm text-gray-600">Revenue</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{
                            backgroundColor: `hsl(${primaryColor} / 0.6)`,
                          }}
                        ></div>
                        <span className="text-sm text-gray-600">Profit</span>
                      </div>
                    </div>
                  </div>

                  {/* Revenue and Profit Values */}
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-2xl font-bold">
                        {formatCurrency(totalIncome)}
                      </p>
                      <div className="flex items-center gap-1">
                        <ArrowUpRight className="h-3 w-3 text-green-500" />
                        <span className="text-xs text-green-500 font-medium">
                          {incomeChange >= 0 ? "+" : ""}{incomeChange}%
                        </span>
                      </div>
                    </div>
                    <div>
                      <p className="text-2xl font-bold">
                        {formatCurrency(totalIncome * 0.75)}
                      </p>
                      <div className="flex items-center gap-1">
                        <ArrowUpRight className="h-3 w-3 text-green-500" />
                        <span className="text-xs text-green-500 font-medium">
                          {Math.floor(incomeChange * 0.8) >= 0 ? "+" : ""}{Math.floor(incomeChange * 0.8)}%
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Dynamic Earnings Chart */}
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      {earningsChartType === "bar" && (
                        <BarChart data={earningsChartData}>
                          <defs>
                            <linearGradient
                              id="earningsBar"
                              x1="0"
                              y1="0"
                              x2="0"
                              y2="1"
                            >
                              <stop
                                offset="5%"
                                stopColor={`hsl(${primaryColor})`}
                                stopOpacity={0.8}
                              />
                              <stop
                                offset="95%"
                                stopColor={`hsl(${primaryColor})`}
                                stopOpacity={0.3}
                              />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                          <XAxis
                            dataKey="month"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fontSize: 11, fill: "#6B7280" }}
                          />
                          <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fontSize: 11, fill: "#6B7280" }}
                            tickFormatter={(value) => formatCurrency(value)}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "#fff",
                              border: "1px solid #E5E7EB",
                              borderRadius: "8px",
                              boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                            }}
                            formatter={(value, name) => [formatCurrency(value), "Revenue"]}
                          />
                          <Bar
                            dataKey="revenue"
                            fill="url(#earningsBar)"
                            radius={[4, 4, 0, 0]}
                            maxBarSize={40}
                          />
                          <Bar
                            dataKey="profit"
                            fill={`hsl(${primaryColor} / 0.6)`}
                            radius={[4, 4, 0, 0]}
                            maxBarSize={40}
                          />
                        </BarChart>
                      )}

                      {earningsChartType === "line" && (
                        <LineChart data={earningsChartData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                          <XAxis
                            dataKey="month"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fontSize: 11, fill: "#6B7280" }}
                          />
                          <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fontSize: 11, fill: "#6B7280" }}
                            tickFormatter={(value) => formatCurrency(value)}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "#fff",
                              border: "1px solid #E5E7EB",
                              borderRadius: "8px",
                              boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                            }}
                            formatter={(value, name) => [
                              formatCurrency(value),
                              name === "revenue" ? "Revenue" : "Profit"
                            ]}
                          />
                          <Line
                            type="monotone"
                            dataKey="revenue"
                            stroke={`hsl(${primaryColor})`}
                            strokeWidth={3}
                            dot={{ fill: `hsl(${primaryColor})`, strokeWidth: 2, r: 4 }}
                          />
                          <Line
                            type="monotone"
                            dataKey="profit"
                            stroke={`hsl(${primaryColor} / 0.6)`}
                            strokeWidth={3}
                            dot={{ fill: `hsl(${primaryColor} / 0.6)`, strokeWidth: 2, r: 4 }}
                          />
                        </LineChart>
                      )}

                      {earningsChartType === "area" && (
                        <AreaChart data={earningsChartData}>
                          <defs>
                            <linearGradient id="earningsAreaRevenue" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor={`hsl(${primaryColor})`} stopOpacity={0.8}/>
                              <stop offset="95%" stopColor={`hsl(${primaryColor})`} stopOpacity={0.1}/>
                            </linearGradient>
                            <linearGradient id="earningsAreaProfit" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor={`hsl(${primaryColor} / 0.6)`} stopOpacity={0.8}/>
                              <stop offset="95%" stopColor={`hsl(${primaryColor} / 0.6)`} stopOpacity={0.1}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                          <XAxis
                            dataKey="month"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fontSize: 11, fill: "#6B7280" }}
                          />
                          <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fontSize: 11, fill: "#6B7280" }}
                            tickFormatter={(value) => formatCurrency(value)}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "#fff",
                              border: "1px solid #E5E7EB",
                              borderRadius: "8px",
                              boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                            }}
                            formatter={(value, name) => [
                              formatCurrency(value),
                              name === "revenue" ? "Revenue" : "Profit"
                            ]}
                          />
                          <Area
                            type="monotone"
                            dataKey="revenue"
                            stackId="1"
                            stroke={`hsl(${primaryColor})`}
                            fill="url(#earningsAreaRevenue)"
                          />
                          <Area
                            type="monotone"
                            dataKey="profit"
                            stackId="2"
                            stroke={`hsl(${primaryColor} / 0.6)`}
                            fill="url(#earningsAreaProfit)"
                          />
                        </AreaChart>
                      )}

                      {earningsChartType === "pie" && (
                        <PieChart>
                          <Pie
                            data={earningsPieData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={100}
                            paddingAngle={2}
                            dataKey="value"
                          >
                            {earningsPieData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip
                            formatter={(value) => [formatCurrency(value), ""]}
                          />
                        </PieChart>
                      )}
                    </ResponsiveContainer>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Secondary Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Sale by Category Chart */}
            <Card className="bg-card border border-border shadow-sm">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg font-semibold">
                      Sale by category
                    </CardTitle>
                    <p className="text-sm text-gray-500 mt-1">
                      Total{" "}
                      {categoryTimePeriod === "week"
                        ? "Last 7 days"
                        : categoryTimePeriod === "month"
                          ? "Last 30 days"
                          : categoryTimePeriod === "quarter"
                            ? "Last 3 months"
                            : "Last year"}{" "}
                      <span className="font-semibold text-gray-900">
                        {formatCurrency(
                          saleByCategoryData.reduce((sum, cat) => sum + cat.value, 0),
                        )}
                      </span>{" "}
                      <span className="inline-flex items-center text-green-600">
                        <ArrowUpRight className="h-3 w-3 mr-1" />
                        0.56%
                      </span>
                    </p>
                  </div>
                  <Select
                    value={categoryTimePeriod}
                    onValueChange={setCategoryTimePeriod}
                  >
                    <SelectTrigger className="w-[120px] text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="week">Week</SelectItem>
                      <SelectItem value="month">Month</SelectItem>
                      <SelectItem value="quarter">Quarter</SelectItem>
                      <SelectItem value="year">Year</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col items-center">
                  {/* Donut Chart */}
                  <div className="h-64 w-64 relative mb-6">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={saleByCategoryData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          paddingAngle={2}
                          dataKey="value"
                        >
                          {saleByCategoryData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Legend */}
                  <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
                    {saleByCategoryData.map((category, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: category.color }}
                        />
                        <span className="text-gray-600 text-xs">
                          {category.name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Top Products */}
            <Card className="bg-card border border-border shadow-sm col-span-2">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg font-semibold">
                      {topProductsData.some((p) => p.quantity > 0)
                        ? "Top Performing Products"
                        : "Product Overview"}
                    </CardTitle>
                    <p className="text-sm text-gray-500 mt-1">
                      {topProductsData.some((p) => p.quantity > 0)
                        ? "Best selling products by revenue"
                        : "All products ordered by stock level"}
                    </p>
                  </div>
                  <Link href="/admin/products">
                    <Button
                      variant="ghost"
                      className="text-sm text-blue-600 hover:text-blue-700"
                    >
                      View all <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-1">
                  {/* Header */}
                  <div className="grid grid-cols-6 gap-4 text-xs font-medium text-gray-600 pb-3 border-b border-gray-100">
                    <span className="col-span-2">Product</span>
                    <span>Category</span>
                    <span>Stock</span>
                    <span>Sales</span>
                    <span className="text-right">Revenue</span>
                  </div>

                  {/* Product List */}
                  <div className="space-y-2 max-h-80 overflow-y-auto">
                    {topProductsData.map((product, index) => {
                      // Get the actual product from API data to get category
                      const fullProduct = products?.find(
                        (p) => p.id === product.id,
                      );
                      const categoryName =
                        fullProduct?.category?.name || "General";

                      // Calculate stock status
                      const stockLevel = fullProduct?.stock || 0;
                      const getStockStatus = (stock: number) => {
                        if (stock === 0)
                          return {
                            label: "Out of Stock",
                            color: "bg-red-100 text-red-700 border-red-200",
                          };
                        if (stock < 10)
                          return {
                            label: "Low Stock",
                            color:
                              "bg-yellow-100 text-yellow-700 border-yellow-200",
                          };
                        if (stock < 50)
                          return {
                            label: "Medium",
                            color: "bg-blue-100 text-blue-700 border-blue-200",
                          };
                        return {
                          label: "In Stock",
                          color: "bg-green-100 text-green-700 border-green-200",
                        };
                      };

                      const stockStatus = getStockStatus(stockLevel);

                      return (
                        <div
                          key={product.id}
                          className="grid grid-cols-6 gap-4 py-3 items-center hover:bg-gray-50 rounded-lg px-2 transition-colors"
                        >
                          {/* Product Info */}
                          <div className="col-span-2 flex items-center gap-3 min-w-0">
                            <div className="relative">
                              <img
                                src={product.image}
                                alt={product.name}
                                className="w-10 h-10 rounded-lg object-cover border border-gray-200"
                              />
                              {index < 3 && (
                                <div className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-amber-400 to-orange-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                                  {index + 1}
                                </div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="font-medium text-sm truncate text-gray-900">
                                {product.name}
                              </h4>
                              <p className="text-xs text-gray-500 truncate">
                                SKU: {product.code}
                              </p>
                            </div>
                          </div>

                          {/* Category */}
                          <div className="flex items-center">
                            <Badge
                              variant="outline"
                              className="text-xs px-2 py-1 bg-purple-50 text-purple-700 border-purple-200"
                            >
                              {categoryName}
                            </Badge>
                          </div>

                          {/* Stock Status */}
                          <div className="flex flex-col gap-1">
                            <Badge
                              variant="outline"
                              className={`text-xs px-2  w-fit py-1 border ${stockStatus.color}`}
                            >
                              {stockStatus.label}
                            </Badge>
                            <span className="text-xs text-gray-600">
                              {stockLevel} units
                            </span>
                          </div>

                          {/* Sales Quantity */}
                          <div className="text-center">
                            <div className="flex items-center gap-1">
                              <Package className="h-3 w-3 text-gray-400" />
                              <span className="font-medium text-sm text-gray-900">
                                {product.quantity}
                              </span>
                            </div>
                            <p className="text-xs text-gray-500">
                              {product.quantity > 0 ? "sold" : "no sales"}
                            </p>
                          </div>

                          {/* Revenue */}
                          <div className="text-right">
                            <div className="font-semibold text-sm text-gray-900">
                              {formatCurrency(product.revenue)}
                            </div>
                            {product.revenue > 0 && totalIncome > 0 ? (
                              <div className="flex items-center justify-end gap-1 mt-1">
                                <TrendingUp className="h-3 w-3 text-green-500" />
                                <span className="text-xs text-green-600 font-medium">
                                  +
                                  {(
                                    (product.revenue / totalIncome) *
                                    100
                                  ).toFixed(1)}
                                  %
                                </span>
                              </div>
                            ) : (
                              <div className="flex items-center justify-end gap-1 mt-1">
                                <span className="text-xs text-gray-400">
                                  No revenue yet
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {topProductsData.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      <Package className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No products found</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Additional Sections for New Features */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Dynamic Revenue Chart */}
            <Card className="bg-card border border-border shadow-sm col-span-2">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg font-semibold">Revenue</CardTitle>
                <Select
                  value={revenueTimePeriod}
                  onValueChange={setRevenueTimePeriod}
                >
                  <SelectTrigger className="w-[140px] text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="today">Today</SelectItem>
                    <SelectItem value="yesterday">Yesterday</SelectItem>
                    <SelectItem value="last_week">Last Week</SelectItem>
                    <SelectItem value="last_month">Last Month</SelectItem>
                    <SelectItem value="last_quarter">Last Quarter</SelectItem>
                    <SelectItem value="last_year">Last Year</SelectItem>
                  </SelectContent>
                </Select>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Revenue Summary */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">
                        Current Period
                      </p>
                      <p className="text-2xl font-bold">
                        {formatCurrency(revenueChartData.currentRevenue || 0)}
                      </p>
                      <div className="flex items-center mt-1">
                        {(revenueChartData.revenueChange || 0) >= 0 ? (
                          <ArrowUpRight className="h-3 w-3 text-green-500 mr-1" />
                        ) : (
                          <ArrowDownRight className="h-3 w-3 text-red-500 mr-1" />
                        )}
                        <span
                          className={`text-xs font-medium ${
                            (revenueChartData.revenueChange || 0) >= 0
                              ? "text-green-500"
                              : "text-red-500"
                          }`}
                        >
                          {Math.abs(
                            revenueChartData.revenueChange || 0,
                          ).toFixed(1)}
                          %
                        </span>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">
                        Previous Period
                      </p>
                      <p className="text-lg font-semibold text-gray-700">
                        {formatCurrency(revenueChartData.previousRevenue || 0)}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        Comparison baseline
                      </p>
                    </div>
                  </div>

                  {/* Revenue Chart */}
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={revenueChartData.chartData || []}
                        margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                      >
                        <defs>
                          <linearGradient
                            id="revenueLineGradient"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="5%"
                              stopColor={`hsl(${primaryColor})`}
                              stopOpacity={0.8}
                            />
                            <stop
                              offset="95%"
                              stopColor={`hsl(${primaryColor})`}
                              stopOpacity={0.1}
                            />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis
                          dataKey="period"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fontSize: 11, fill: "#6B7280" }}
                        />
                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          tick={{ fontSize: 11, fill: "#6B7280" }}
                          tickFormatter={(value) =>
                            formatCurrency(value)
                          }
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#fff",
                            border: "1px solid #E5E7EB",
                            borderRadius: "8px",
                            boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                          }}
                          formatter={(value) => [
                            formatCurrency(value),
                            "Revenue",
                          ]}
                        />
                        <Line
                          type="monotone"
                          dataKey="revenue"
                          stroke={`hsl(${primaryColor})`}
                          strokeWidth={3}
                          dot={{
                            fill: `hsl(${primaryColor})`,
                            strokeWidth: 2,
                            r: 4,
                          }}
                          activeDot={{ r: 6, strokeWidth: 0 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </CardContent>
            </Card>
            {/* Traffic Overview */}
            <Card className="bg-card border border-border shadow-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg font-semibold">
                  Traffic Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                {trafficData ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Visitors</p>
                        <p className="text-2xl font-bold">
                          {trafficData.visitors?.toLocaleString() || "N/A"}
                        </p>
                        <div className="flex items-center mt-2">
                          {trafficData.visitorsChange >= 0 ? (
                            <ArrowUpRight className="h-4 w-4 text-green-500 mr-1" />
                          ) : (
                            <ArrowDownRight className="h-4 w-4 text-red-500 mr-1" />
                          )}
                          <span
                            className={`text-sm font-medium ${trafficData.visitorsChange >= 0 ? "text-green-500" : "text-red-500"}`}
                          >
                            {Math.abs(trafficData.visitorsChange || 0).toFixed(
                              2,
                            )}
                            %
                          </span>
                        </div>
                      </div>
                      <div className="w-12 h-12 bg-purple-50 rounded-lg flex items-center justify-center">
                        <Users className="h-6 w-6 text-purple-500" />
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Page Views</p>
                        <p className="text-xl font-semibold">
                          {trafficData.pageViews?.toLocaleString() || "N/A"}
                        </p>
                      </div>
                      <div className="w-12 h-12 bg-teal-50 rounded-lg flex items-center justify-center">
                        <BarChart3 className="h-6 w-6 text-teal-500" />
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600 mb-1">
                          Bounce Rate
                        </p>
                        <p className="text-xl font-semibold">
                          {trafficData.bounceRate
                            ? `${(trafficData.bounceRate * 100).toFixed(1)}%`
                            : "N/A"}
                        </p>
                      </div>
                      <div className="w-12 h-12 bg-yellow-50 rounded-lg flex items-center justify-center">
                        <TrendingUp className="h-6 w-6 text-yellow-500" />{" "}
                        {/* Using TrendingUp as placeholder for rate */}
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-center text-gray-500">
                    Loading traffic data...
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Real-time Activity Feed and Active Customers */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Real-time Activity Feed */}
            <Card className="bg-card border border-border shadow-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg font-semibold">
                  Real-time Activity Feed
                </CardTitle>
              </CardHeader>
              <CardContent>
                {activityData && activityData.length > 0 ? (
                  <div className="space-y-4 ">
                    {activityData.slice(0, 8).map((activity, index) => (
                      <div key={index} className="flex items-center gap-5">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                          <Activity className="h-5 w-5 text-blue-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm">
                            {activity.user || "Anonymous User"}{" "}
                            {activity.action}
                          </p>
                          <p className="text-xs text-gray-500 truncate">
                            {activity.details || "Performed an action."}
                          </p>
                        </div>
                        <span className="text-xs text-gray-500 whitespace-nowrap">
                          {formatDate(activity.timestamp)}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Activity className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>No recent activity.</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Product Overview */}
            <Card className="bg-card border border-border shadow-sm">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-semibold">
                    Product overview
                  </CardTitle>
                  <Link href="/admin/products">
                    <Button variant="ghost" className="text-sm text-blue-600">
                      View all <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {products && products.length > 0 ? (
                    products.slice(0, 7).map((product) => (
                      <div
                        key={product.id}
                        className="flex items-center gap-3 text-sm"
                      >
                        <img
                          src={getProductImage(product)}
                          alt={product.name}
                          className="w-8 h-8 rounded object-cover"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{product.name}</p>
                        </div>
                        <div className="text-right space-y-1">
                          <p className="font-medium">#{product.id}</p>
                          <p className="text-xs text-gray-500">
                            {formatCurrency(product.price || 0)}
                          </p>
                        </div>
                        <div className="text-right space-y-1">
                          <p className="text-sm">{product.stock || 0}</p>
                          <p className="text-xs text-gray-500">Stock</p>
                        </div>
                        <div className="text-right space-y-1">
                          <p className="font-medium">
                            {formatCurrency(
                              (product.price || 0) * (product.stock || 0),
                            )}
                          </p>
                          <Badge
                            variant={
                              (product.stock || 0) > 0
                                ? "default"
                                : "destructive"
                            }
                            className="text-xs "
                          >
                            {(product.stock || 0) > 0
                              ? "In Stock"
                              : "Out of Stock"}
                          </Badge>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <Package className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No products found</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Order Status Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-card border border-border shadow-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg font-semibold">
                  Order Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col items-center">
                  {/* Donut Chart */}
                  <div className="h-64 w-64 relative mb-6">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={(() => {
                            if (!orders || orders.length === 0) {
                              return [
                                {
                                  name: "No Orders",
                                  value: 1,
                                  color: "#E5E7EB",
                                },
                              ];
                            }

                            // Calculate actual order status counts with exact matching
                            const statusCounts = {
                              pending: orders.filter((order) => {
                                const status = order.status?.toLowerCase();
                                return (
                                  status === "pending" ||
                                  status === "order placed" ||
                                  status === "confirmed"
                                );
                              }).length,
                              processing: orders.filter(
                                (order) =>
                                  order.status?.toLowerCase() === "processing",
                              ).length,
                              shipped: orders.filter(
                                (order) =>
                                  order.status?.toLowerCase() === "shipped",
                              ).length,
                              delivered: orders.filter(
                                (order) =>
                                  order.status?.toLowerCase() === "delivered",
                              ).length,
                              cancelled: orders.filter(
                                (order) =>
                                  order.status?.toLowerCase() === "cancelled",
                              ).length,
                              outForDelivery: orders.filter(
                                (order) =>
                                  order.status?.toLowerCase() ===
                                  "out for delivery",
                              ).length,
                            };

                            const chartData = [
                              {
                                name: "Pending",
                                value: statusCounts.pending,
                                color: "#EF4444", // Red
                              },
                              {
                                name: "Processing",
                                value: statusCounts.processing,
                                color: "#3B82F6", // Blue
                              },
                              {
                                name: "Shipped",
                                value: statusCounts.shipped,
                                color: "#10B981", // Green
                              },
                              {
                                name: "Out for Delivery",
                                value: statusCounts.outForDelivery,
                                color: "#F59E0B", // Amber
                              },
                              {
                                name: "Delivered",
                                value: statusCounts.delivered,
                                color: "#8B5CF6", // Purple
                              },
                              {
                                name: "Cancelled",
                                value: statusCounts.cancelled,
                                color: "#F97316", // Orange
                              },
                            ].filter((item) => item.value > 0); // Only show segments with data

                            return chartData.length > 0
                              ? chartData
                              : [
                                  {
                                    name: "No Orders",
                                    value: 1,
                                    color: "#E5E7EB",
                                  },
                                ];
                          })()}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          paddingAngle={2}
                          dataKey="value"
                        >
                          {(() => {
                            if (!orders || orders.length === 0) {
                              return [<Cell key="no-orders" fill="#E5E7EB" />];
                            }

                            const statusCounts = {
                              pending: orders.filter((order) => {
                                const status = order.status?.toLowerCase();
                                return (
                                  status === "pending" ||
                                  status === "order placed" ||
                                  status === "confirmed"
                                );
                              }).length,
                              processing: orders.filter(
                                (order) =>
                                  order.status?.toLowerCase() === "processing",
                              ).length,
                              shipped: orders.filter(
                                (order) =>
                                  order.status?.toLowerCase() === "shipped",
                              ).length,
                              delivered: orders.filter(
                                (order) =>
                                  order.status?.toLowerCase() === "delivered",
                              ).length,
                              cancelled: orders.filter(
                                (order) =>
                                  order.status?.toLowerCase() === "cancelled",
                              ).length,
                              outForDelivery: orders.filter(
                                (order) =>
                                  order.status?.toLowerCase() ===
                                  "out for delivery",
                              ).length,
                            };

                            const validStatuses = [
                              { count: statusCounts.pending, color: "#EF4444" },
                              {
                                count: statusCounts.processing,
                                color: "#3B82F6",
                              },
                              { count: statusCounts.shipped, color: "#10B981" },
                              {
                                count: statusCounts.outForDelivery,
                                color: "#F59E0B",
                              },
                              {
                                count: statusCounts.delivered,
                                color: "#8B5CF6",
                              },
                              {
                                count: statusCounts.cancelled,
                                color: "#F97316",
                              },
                            ].filter((status) => status.count > 0);

                            if (validStatuses.length === 0) {
                              return [<Cell key="no-orders" fill="#E5E7EB" />];
                            }

                            return validStatuses.map((status, index) => (
                              <Cell key={`cell-${index}`} fill={status.color} />
                            ));
                          })()}
                        </Pie>
                        <Tooltip
                          formatter={(value, name) => [value, name]}
                          labelStyle={{ color: "#374151" }}
                          contentStyle={{
                            backgroundColor: "#fff",
                            border: "1px solid #E5E7EB",
                            borderRadius: "8px",
                            boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Legend */}
                  <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm w-full max-w-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 rounded-full bg-red-500" />
                      <span className="text-gray-700 font-medium">Pending</span>
                      <span className="text-gray-500 ml-auto">
                        {orders?.filter((order) => {
                          const status = order.status?.toLowerCase();
                          return (
                            status === "pending" ||
                            status === "order placed" ||
                            status === "confirmed"
                          );
                        }).length || 0}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 rounded-full bg-blue-500" />
                      <span className="text-gray-700 font-medium">
                        Processing
                      </span>
                      <span className="text-gray-500 ml-auto">
                        {orders?.filter(
                          (order) =>
                            order.status?.toLowerCase() === "processing",
                        ).length || 0}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 rounded-full bg-green-500" />
                      <span className="text-gray-700 font-medium">Shipped</span>
                      <span className="text-gray-500 ml-auto">
                        {orders?.filter(
                          (order) => order.status?.toLowerCase() === "shipped",
                        ).length || 0}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 rounded-full bg-amber-500" />
                      <span className="text-gray-700 font-medium">
                        Out for Delivery
                      </span>
                      <span className="text-gray-500 ml-auto">
                        {orders?.filter(
                          (order) =>
                            order.status?.toLowerCase() === "out for delivery",
                        ).length || 0}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 rounded-full bg-purple-500" />
                      <span className="text-gray-700 font-medium">
                        Delivered
                      </span>
                      <span className="text-gray-500 ml-auto">
                        {orders?.filter(
                          (order) =>
                            order.status?.toLowerCase() === "delivered",
                        ).length || 0}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 rounded-full bg-orange-500" />
                      <span className="text-gray-700 font-medium">
                        Cancelled
                      </span>
                      <span className="text-gray-500 ml-auto">
                        {orders?.filter(
                          (order) =>
                            order.status?.toLowerCase() === "cancelled",
                        ).length || 0}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Earnings */}

            {/* Active Customers */}
            <Card className="bg-card border border-border shadow-sm col-span-2">
              <CardHeader className="pb-4 flex flex-row items-center justify-between">
                <CardTitle className="text-lg font-semibold">
                  Active Customers
                </CardTitle>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>View Details</DropdownMenuItem>
                    <DropdownMenuItem>Export Data</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Current Active Stats */}
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div className="bg-blue-50 rounded-lg p-3">
                      <div className="text-2xl font-bold text-blue-600">
                        {activeCustomers?.browsing || 0}
                      </div>
                      <div className="text-xs text-blue-600 font-medium">
                        Browsing Now
                      </div>
                    </div>
                    <div className="bg-orange-50 rounded-lg p-3">
                      <div className="text-2xl font-bold text-orange-600">
                        {activeCustomers?.shopping || 0}
                      </div>
                      <div className="text-xs text-orange-600 font-medium">
                        Shopping
                      </div>
                    </div>
                    <div className="bg-green-50 rounded-lg p-3">
                      <div className="text-2xl font-bold text-green-600">
                        {activeCustomers?.checking_out || 0}
                      </div>
                      <div className="text-xs text-green-600 font-medium">
                        Checkout
                      </div>
                    </div>
                  </div>

                  {/* Monthly Browsing Chart */}
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={(() => {
                          // Generate month-wise active customer browsing data
                          const months = [
                            "Jan",
                            "Feb",
                            "Mar",
                            "Apr",
                            "May",
                            "Jun",
                            "Jul",
                            "Aug",
                            "Sep",
                            "Oct",
                            "Nov",
                            "Dec",
                          ];
                          const currentMonth = new Date().getMonth();

                          return months
                            .slice(0, currentMonth + 1)
                            .map((month, index) => {
                              // Calculate browsing data based on orders and customers for each month
                              const baseCustomers = Math.max(
                                customers?.length || 0,
                                50,
                              );
                              const orderMultiplier = orders
                                ? orders.filter((order) => {
                                    const orderDate = new Date(
                                      order.createdAt || "",
                                    );
                                    return orderDate.getMonth() === index;
                                  }).length / Math.max(orders.length, 1)
                                : 0.1;

                              // Simulate seasonal trends and growth
                              const seasonalMultiplier =
                                0.8 + Math.sin(index * 0.5) * 0.3;
                              const growthTrend = 1 + index * 0.05; // 5% growth per month

                              const browsing = Math.floor(
                                baseCustomers *
                                  0.6 *
                                  seasonalMultiplier *
                                  growthTrend *
                                  (1 + orderMultiplier),
                              );
                              const shopping = Math.floor(browsing * 0.3);
                              const checkout = Math.floor(browsing * 0.1);

                              return {
                                month,
                                browsing,
                                shopping,
                                checkout,
                                total: browsing + shopping + checkout,
                              };
                            });
                        })()}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis
                          dataKey="month"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fontSize: 11, fill: "#6B7280" }}
                        />
                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          tick={{ fontSize: 11, fill: "#6B7280" }}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#fff",
                            border: "1px solid #E5E7EB",
                            borderRadius: "8px",
                            boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                          }}
                          formatter={(value, name) => {
                            const displayName =
                              name === "browsing"
                                ? "Browsing"
                                : name === "shopping"
                                  ? "Shopping"
                                  : name === "checkout"
                                    ? "Checkout"
                                    : name;
                            return [`${value} customers`, displayName];
                          }}
                        />
                        <Bar
                          dataKey="browsing"
                          stackId="a"
                          fill="#3B82F6"
                          radius={[0, 0, 0, 0]}
                          name="browsing"
                        />
                        <Bar
                          dataKey="shopping"
                          stackId="a"
                          fill="#F97316"
                          radius={[0, 0, 0, 0]}
                          name="shopping"
                        />
                        <Bar
                          dataKey="checkout"
                          stackId="a"
                          fill="#10B981"
                          radius={[2, 2, 0, 0]}
                          name="checkout"
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Monthly Stats Summary */}
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                        <span className="text-gray-600">
                          Monthly Avg Browsing:
                        </span>
                        <span className="font-semibold">
                          {(() => {
                            const avgBrowsing = Math.floor(
                              (activeCustomers?.browsing || 0) * 30 * 0.8,
                            );
                            return avgBrowsing.toLocaleString();
                          })()}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                        <span className="text-gray-600">Monthly Shoppers:</span>
                        <span className="font-semibold">
                          {(() => {
                            const avgShopping = Math.floor(
                              (activeCustomers?.shopping || 0) * 30 * 0.5,
                            );
                            return avgShopping.toLocaleString();
                          })()}
                        </span>
                      </div>
                    </div>
                    <div className="text-right space-y-2">
                      <div className="flex items-center justify-end gap-1">
                        <ArrowUpRight className="h-3 w-3 text-green-500" />
                        <span className="text-xs font-medium text-green-500">
                          +18.3%
                        </span>
                        <span className="text-xs text-gray-500">
                          vs last month
                        </span>
                      </div>
                      <div className="flex items-center justify-end gap-2">
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                        <span className="text-gray-600">Conversion Rate:</span>
                        <span className="font-semibold">
                          {conversionRate.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;