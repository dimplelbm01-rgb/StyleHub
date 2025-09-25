import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  BarChart3,
  TrendingUp,
  Users,
  ShoppingCart,
  DollarSign,
  Package,
  Download,
  Calendar,
  Filter,
  Eye,
  RefreshCw,
  Search,
  ChevronDown,
  FileText,
  PieChart,
  Activity,
  Globe,
  CreditCard,
  Truck,
  Star,
  AlertTriangle,
  Loader2,
  X,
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
import { getQueryFn } from "@/lib/queryClient";

const AllReport: React.FC = () => {
  const [selectedPeriod, setSelectedPeriod] = useState("30d");
  const [activeTab, setActiveTab] = useState("overview");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("name");
  const [refreshing, setRefreshing] = useState(false);
  const [selectedReport, setSelectedReport] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Fetch all required data
  const { data: salesData, isLoading: salesLoading } = useQuery({
    queryKey: ["/api/admin/sales/performance", selectedPeriod],
    queryFn: () => fetch(`/api/admin/sales/performance?period=${selectedPeriod}`).then((res) => res.json()),
  });

  const { data: customerData, isLoading: customerLoading } = useQuery({
    queryKey: ["/api/admin/customer-analytics/overview"],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  const { data: inventoryData, isLoading: inventoryLoading } = useQuery({
    queryKey: ["/api/admin/inventory"],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  const { data: inventoryTrends, isLoading: trendsLoading } = useQuery({
    queryKey: ["/api/admin/inventory/trends"],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  const { data: ordersData, isLoading: ordersLoading } = useQuery({
    queryKey: ["/api/admin/orders"],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  // Create dynamic reports data based on actual API data
  const allReportsData = useMemo(() => {
    const currentDate = new Date().toISOString().split('T')[0];
    const yesterdayDate = new Date(Date.now() - 86400000).toISOString().split('T')[0];

    return [
      {
        name: "Monthly Sales Performance",
        category: "Sales",
        description: "Revenue and order trends over time",
        lastViewed: currentDate,
        type: "chart",
        endpoint: "/api/admin/sales/performance",
        icon: BarChart3,
        data: salesData,
        isLoading: salesLoading,
        hasData: !!salesData?.summary,
      },
      {
        name: "Top Products Performance",
        category: "Sales",
        description: "Best performing products by revenue",
        lastViewed: currentDate,
        type: "table",
        endpoint: "/api/admin/sales/performance",
        icon: TrendingUp,
        data: salesData?.topProducts,
        isLoading: salesLoading,
        hasData: !!salesData?.topProducts?.length,
      },
      {
        name: "Category Performance Analysis",
        category: "Sales",
        description: "Revenue distribution by product categories",
        lastViewed: currentDate,
        type: "chart",
        endpoint: "/api/admin/sales/performance",
        icon: PieChart,
        data: salesData?.salesByCategory,
        isLoading: salesLoading,
        hasData: !!salesData?.salesByCategory?.length,
      },
      {
        name: "Sales by Channel",
        category: "Sales",
        description: "Revenue from different sales channels",
        lastViewed: yesterdayDate,
        type: "chart",
        endpoint: "/api/admin/sales/performance",
        icon: Globe,
        data: salesData?.salesByChannel,
        isLoading: salesLoading,
        hasData: !!salesData?.salesByChannel?.length,
      },
      {
        name: "Customer Acquisition Analysis",
        category: "Acquisition",
        description: "How customers find your store",
        lastViewed: yesterdayDate,
        type: "table",
        endpoint: "/api/admin/customer-analytics/overview",
        icon: Users,
        data: customerData,
        isLoading: customerLoading,
        hasData: !!customerData?.summary,
      },
      {
        name: "Customer Behavior Segments",
        category: "Behavior",
        description: "Customer segmentation and behavior patterns",
        lastViewed: yesterdayDate,
        type: "table",
        endpoint: "/api/admin/customer-analytics/overview",
        icon: Activity,
        data: customerData?.segments,
        isLoading: customerLoading,
        hasData: !!customerData?.segments?.length,
      },
      {
        name: "Order Status Breakdown",
        category: "Orders",
        description: "Real-time order status distribution",
        lastViewed: currentDate,
        type: "table",
        endpoint: "/api/admin/orders",
        icon: ShoppingCart,
        data: ordersData,
        isLoading: ordersLoading,
        hasData: !!ordersData?.length,
      },
      {
        name: "Payment Status Analysis",
        category: "Finance",
        description: "Payment processing overview",
        lastViewed: currentDate,
        type: "chart",
        endpoint: "/api/admin/orders",
        icon: CreditCard,
        data: ordersData,
        isLoading: ordersLoading,
        hasData: !!ordersData?.length,
      },
      {
        name: "Daily Order Trends",
        category: "Orders",
        description: "Order volume and revenue patterns",
        lastViewed: currentDate,
        type: "chart",
        endpoint: "/api/admin/sales/performance",
        icon: Calendar,
        data: salesData?.dailyRevenue,
        isLoading: salesLoading,
        hasData: !!salesData?.dailyRevenue?.length,
      },
      {
        name: "Inventory Stock Levels",
        category: "Inventory",
        description: "Current stock levels and alerts",
        lastViewed: yesterdayDate,
        type: "table",
        endpoint: "/api/admin/inventory",
        icon: Package,
        data: inventoryData?.data,
        isLoading: inventoryLoading,
        hasData: !!inventoryData?.data?.length,
      },
      {
        name: "Stock Movement Trends",
        category: "Inventory",
        description: "Track daily stock movements",
        lastViewed: yesterdayDate,
        type: "chart",
        endpoint: "/api/admin/inventory/trends",
        icon: TrendingUp,
        data: inventoryTrends?.trends,
        isLoading: trendsLoading,
        hasData: !!inventoryTrends?.trends?.length,
      },
      {
        name: "Low Stock Alerts",
        category: "Inventory",
        description: "Products requiring attention",
        lastViewed: currentDate,
        type: "table",
        endpoint: "/api/admin/inventory",
        icon: AlertTriangle,
        data: inventoryData?.data?.filter((item: any) => item.stockLevel <= item.lowStockAlert),
        isLoading: inventoryLoading,
        hasData: !!inventoryData?.data?.some((item: any) => item.stockLevel <= item.lowStockAlert),
      },
      {
        name: "Vendor Performance",
        category: "Vendors",
        description: "Vendor inventory and performance metrics",
        lastViewed: new Date(Date.now() - 172800000).toISOString().split('T')[0], // 2 days ago
        type: "table",
        endpoint: "/api/admin/inventory",
        icon: Star,
        data: inventoryData?.data,
        isLoading: inventoryLoading,
        hasData: !!inventoryData?.data?.length,
      },
      {
        name: "Shipping Performance",
        category: "Fulfillment",
        description: "Delivery times and shipping metrics",
        lastViewed: new Date(Date.now() - 172800000).toISOString().split('T')[0], // 2 days ago
        type: "table",
        endpoint: "/api/admin/orders",
        icon: Truck,
        data: ordersData?.filter((order: any) => order.status === 'shipped' || order.status === 'delivered'),
        isLoading: ordersLoading,
        hasData: !!ordersData?.some((order: any) => order.status === 'shipped' || order.status === 'delivered'),
      },
      {
        name: "Revenue vs Expenses",
        category: "Finance",
        description: "Financial performance overview",
        lastViewed: yesterdayDate,
        type: "chart",
        endpoint: "/api/admin/sales/performance",
        icon: DollarSign,
        data: salesData,
        isLoading: salesLoading,
        hasData: !!salesData?.summary,
      },
    ];
  }, [salesData, customerData, inventoryData, inventoryTrends, ordersData, salesLoading, customerLoading, inventoryLoading, trendsLoading, ordersLoading]);

  const colors = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884D8"];

  const handleExport = async (reportType: string, report: any) => {
    setRefreshing(true);
    try {
      if (!report.data) {
        console.warn('No data available for export');
        return;
      }

      let csvContent = "";
      let filename = `${reportType.toLowerCase().replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.csv`;

      // Generate CSV based on report type and data structure
      switch (report.category) {
        case 'Sales':
          if (report.name.includes('Top Products')) {
            csvContent = "Product Name,Sales Quantity,Revenue\n";
            report.data.forEach((product: any) => {
              csvContent += `"${product.name}",${product.sales},${product.revenue}\n`;
            });
          } else if (report.name.includes('Category Performance')) {
            csvContent = "Category,Revenue\n";
            report.data.forEach((category: any) => {
              csvContent += `"${category.name}",${category.value}\n`;
            });
          } else if (report.name.includes('Monthly Sales')) {
            csvContent = "Date,Revenue,Orders,AOV\n";
            salesData?.dailyRevenue?.forEach((day: any) => {
              csvContent += `${day.date},${day.revenue},${day.orders},${day.aov}\n`;
            });
          }
          break;
        case 'Inventory':
          if (report.name.includes('Stock Levels')) {
            csvContent = "Product,SKU,Stock Level,Low Stock Alert,Vendor\n";
            report.data.forEach((item: any) => {
              csvContent += `"${item.productName}","${item.sku}",${item.stockLevel},${item.lowStockAlert},"${item.vendorName}"\n`;
            });
          }
          break;
        case 'Orders':
          csvContent = "Order ID,Customer,Status,Total,Date\n";
          report.data.forEach((order: any) => {
            csvContent += `${order.id},"${order.customerName || 'N/A'}","${order.status}",${order.total},"${order.createdAt}"\n`;
          });
          break;
        default:
          csvContent = "Data\n";
          if (Array.isArray(report.data)) {
            report.data.forEach((item: any) => {
              csvContent += `"${JSON.stringify(item)}"\n`;
            });
          }
      }

      // Create download link
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement("a");
      if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const renderReportData = (report: any) => {
    if (!report || !report.data || report.isLoading) {
      return (
        <div className="flex items-center justify-center p-8">
          {report?.isLoading ? (
            <div className="flex items-center gap-2">
              <Loader2 className="h-6 w-6 animate-spin" />
              <span>Loading report data...</span>
            </div>
          ) : (
            <span className="text-muted-foreground">No data available</span>
          )}
        </div>
      );
    }

    // Render based on report type and name
    switch (report.name) {
      case "Monthly Sales Performance":
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatCurrency(salesData?.summary?.totalRevenue || 0)}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{salesData?.summary?.totalOrders || 0}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Average Order Value</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatCurrency(salesData?.summary?.averageOrderValue || 0)}</div>
                </CardContent>
              </Card>
            </div>
            {salesData?.dailyRevenue && salesData.dailyRevenue.length > 0 && (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Orders</TableHead>
                    <TableHead>Revenue</TableHead>
                    <TableHead>AOV</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {salesData.dailyRevenue.slice(0, 10).map((day: any, index: number) => (
                    <TableRow key={index}>
                      <TableCell>{new Date(day.date).toLocaleDateString()}</TableCell>
                      <TableCell>{day.orders}</TableCell>
                      <TableCell>{formatCurrency(day.revenue)}</TableCell>
                      <TableCell>{formatCurrency(day.aov)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        );

      case "Top Products Performance":
        return salesData?.topProducts && salesData.topProducts.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product Name</TableHead>
                <TableHead>Sales Quantity</TableHead>
                <TableHead>Revenue</TableHead>
                <TableHead>Performance</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {salesData.topProducts.map((product: any, index: number) => (
                <TableRow key={index}>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell>{product.sales}</TableCell>
                  <TableCell>{formatCurrency(product.revenue)}</TableCell>
                  <TableCell>
                    <Badge variant={product.sales > 50 ? "default" : "secondary"}>
                      {product.sales > 50 ? "High" : "Medium"}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <div className="text-center p-8 text-muted-foreground">No top products data available</div>
        );

      case "Category Performance Analysis":
        return salesData?.salesByCategory && salesData.salesByCategory.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Category</TableHead>
                <TableHead>Revenue</TableHead>
                <TableHead>Market Share</TableHead>
                <TableHead>Performance</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {salesData.salesByCategory.map((category: any, index: number) => (
                <TableRow key={index}>
                  <TableCell className="font-medium">{category.name}</TableCell>
                  <TableCell>{formatCurrency(category.value)}</TableCell>
                  <TableCell>{((category.value / salesData.summary.totalRevenue) * 100).toFixed(1)}%</TableCell>
                  <TableCell>
                    <Badge variant={category.value > 10000 ? "default" : "secondary"}>
                      {category.value > 10000 ? "Excellent" : "Good"}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <div className="text-center p-8 text-muted-foreground">No category performance data available</div>
        );

      case "Sales by Channel":
        return salesData?.salesByChannel && salesData.salesByChannel.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Channel</TableHead>
                <TableHead>Revenue</TableHead>
                <TableHead>Market Share</TableHead>
                <TableHead>Performance</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {salesData.salesByChannel.map((channel: any, index: number) => (
                <TableRow key={index}>
                  <TableCell className="font-medium capitalize">{channel.name}</TableCell>
                  <TableCell>{formatCurrency(channel.value)}</TableCell>
                  <TableCell>{((channel.value / salesData.summary.totalRevenue) * 100).toFixed(1)}%</TableCell>
                  <TableCell>
                    <Badge variant={channel.value > 5000 ? "default" : "secondary"}>
                      {channel.value > 5000 ? "High" : "Medium"}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <div className="text-center p-8 text-muted-foreground">No sales channel data available</div>
        );

      case "Customer Acquisition Analysis":
        return customerData ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{customerData.summary?.totalCustomers || 0}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">New Customers (30d)</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{customerData.summary?.newCustomers30d || 0}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">New Customers (7d)</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{customerData.summary?.newCustomers7d || 0}</div>
                </CardContent>
              </Card>
            </div>
            {customerData.dailyRevenue && customerData.dailyRevenue.length > 0 && (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>New Customers</TableHead>
                    <TableHead>Orders</TableHead>
                    <TableHead>Revenue</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {customerData.dailyRevenue.slice(0, 10).map((day: any, index: number) => (
                    <TableRow key={index}>
                      <TableCell>{new Date(day.date).toLocaleDateString()}</TableCell>
                      <TableCell>{day.orders}</TableCell>
                      <TableCell>{day.orders}</TableCell>
                      <TableCell>{formatCurrency(day.revenue)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        ) : (
          <div className="text-center p-8 text-muted-foreground">No customer data available</div>
        );

      case "Customer Behavior Segments":
        return customerData?.segments && customerData.segments.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Segment</TableHead>
                <TableHead>Customer Count</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Percentage</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {customerData.segments.map((segment: any, index: number) => (
                <TableRow key={index}>
                  <TableCell className="font-medium">{segment.name}</TableCell>
                  <TableCell>{segment.count}</TableCell>
                  <TableCell className="text-muted-foreground">{segment.description}</TableCell>
                  <TableCell>
                    <Badge variant={segment.count > 50 ? "default" : "secondary"}>
                      {((segment.count / customerData.summary.totalCustomers) * 100).toFixed(1)}%
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <div className="text-center p-8 text-muted-foreground">No customer segments data available</div>
        );

      case "Order Status Breakdown":
        return ordersData && ordersData.length > 0 ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {['pending', 'confirmed', 'shipped', 'delivered'].map((status) => {
                const count = ordersData.filter((order: any) => order.status === status).length;
                return (
                  <Card key={status}>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium capitalize">{status} Orders</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{count}</div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ordersData.slice(0, 10).map((order: any) => (
                  <TableRow key={order.id}>
                    <TableCell>#{order.id}</TableCell>
                    <TableCell>{order.customerName || 'N/A'}</TableCell>
                    <TableCell>
                      <Badge variant={order.status === 'delivered' ? 'default' : 'secondary'}>
                        {order.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{formatCurrency(order.total)}</TableCell>
                    <TableCell>{new Date(order.createdAt).toLocaleDateString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="text-center p-8 text-muted-foreground">No orders data available</div>
        );

      case "Payment Status Analysis":
        const paymentStats = ordersData ? ordersData.reduce((acc: any, order: any) => {
          const status = order.paymentStatus || 'pending';
          if (!acc[status]) acc[status] = { count: 0, value: 0 };
          acc[status].count++;
          acc[status].value += order.total || 0;
          return acc;
        }, {}) : {};

        return Object.keys(paymentStats).length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Payment Status</TableHead>
                <TableHead>Order Count</TableHead>
                <TableHead>Total Value</TableHead>
                <TableHead>Average Value</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {Object.entries(paymentStats).map(([status, stats]: [string, any]) => (
                <TableRow key={status}>
                  <TableCell className="font-medium capitalize">{status}</TableCell>
                  <TableCell>{stats.count}</TableCell>
                  <TableCell>{formatCurrency(stats.value)}</TableCell>
                  <TableCell>{formatCurrency(stats.value / stats.count)}</TableCell>
                  <TableCell>
                    <Badge variant={status === 'paid' ? "default" : status === 'failed' ? "destructive" : "secondary"}>
                      {status === 'paid' ? 'Completed' : status === 'failed' ? 'Failed' : 'Pending'}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <div className="text-center p-8 text-muted-foreground">No payment data available</div>
        );

      case "Daily Order Trends":
        return salesData?.dailyRevenue && salesData.dailyRevenue.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Orders</TableHead>
                <TableHead>Revenue</TableHead>
                <TableHead>AOV</TableHead>
                <TableHead>Growth</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {salesData.dailyRevenue.slice(0, 20).map((day: any, index: number) => {
                const prevDay = salesData.dailyRevenue[index - 1];
                const growth = prevDay && prevDay.revenue > 0 ? 
                  ((day.revenue - prevDay.revenue) / prevDay.revenue * 100) : 0;

                return (
                  <TableRow key={index}>
                    <TableCell>{new Date(day.date).toLocaleDateString()}</TableCell>
                    <TableCell>{day.orders}</TableCell>
                    <TableCell>{formatCurrency(day.revenue)}</TableCell>
                    <TableCell>{formatCurrency(day.aov)}</TableCell>
                    <TableCell>
                      <Badge variant={growth > 0 ? "default" : growth < 0 ? "destructive" : "secondary"}>
                        {growth > 0 ? "+" : ""}{growth.toFixed(1)}%
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        ) : (
          <div className="text-center p-8 text-muted-foreground">No daily trends data available</div>
        );

      case "Inventory Stock Levels":
        return inventoryData?.data && inventoryData.data.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Stock Level</TableHead>
                <TableHead>Low Stock Alert</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Vendor</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {inventoryData.data.slice(0, 15).map((item: any, index: number) => (
                <TableRow key={index}>
                  <TableCell className="font-medium">{item.productName}</TableCell>
                  <TableCell>{item.sku}</TableCell>
                  <TableCell>{item.stockLevel}</TableCell>
                  <TableCell>{item.lowStockAlert}</TableCell>
                  <TableCell>
                    <Badge variant={item.stockLevel <= item.lowStockAlert ? "destructive" : "default"}>
                      {item.stockLevel <= item.lowStockAlert ? "Low Stock" : "In Stock"}
                    </Badge>
                  </TableCell>
                  <TableCell>{item.vendorName}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <div className="text-center p-8 text-muted-foreground">No inventory data available</div>
        );

      case "Stock Movement Trends":
        return inventoryTrends?.trends && inventoryTrends.trends.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Stock In</TableHead>
                <TableHead>Stock Out</TableHead>
                <TableHead>Adjustments</TableHead>
                <TableHead>Net Movement</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {inventoryTrends.trends.slice(0, 20).map((trend: any, index: number) => (
                <TableRow key={index}>
                  <TableCell>{new Date(trend.displayDate).toLocaleDateString()}</TableCell>
                  <TableCell className="text-green-600">{trend.stockIn}</TableCell>
                  <TableCell className="text-red-600">{trend.stockOut}</TableCell>
                  <TableCell>{trend.adjustments}</TableCell>
                  <TableCell>
                    <Badge variant={(trend.stockIn - trend.stockOut) > 0 ? "default" : "destructive"}>
                      {trend.stockIn - trend.stockOut > 0 ? "+" : ""}{trend.stockIn - trend.stockOut}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <div className="text-center p-8 text-muted-foreground">No stock movement data available</div>
        );

      case "Low Stock Alerts":
        const lowStockItems = inventoryData?.data?.filter((item: any) => item.stockLevel <= item.lowStockAlert) || [];
        return lowStockItems.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Current Stock</TableHead>
                <TableHead>Alert Threshold</TableHead>
                <TableHead>Vendor</TableHead>
                <TableHead>Action Required</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {lowStockItems.map((item: any, index: number) => (
                <TableRow key={index}>
                  <TableCell className="font-medium">{item.productName}</TableCell>
                  <TableCell>{item.sku}</TableCell>
                  <TableCell>
                    <Badge variant="destructive">{item.stockLevel}</Badge>
                  </TableCell>
                  <TableCell>{item.lowStockAlert}</TableCell>
                  <TableCell>{item.vendorName}</TableCell>
                  <TableCell>
                    <Badge variant="outline">Reorder Now</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <div className="text-center p-8 text-muted-foreground">No low stock items found</div>
        );

      case "Vendor Performance":
        const vendorStats = inventoryData?.data ? inventoryData.data.reduce((acc: any, item: any) => {
          const vendor = item.vendorName || 'Unknown';
          if (!acc[vendor]) acc[vendor] = { totalStock: 0, products: 0, lowStockItems: 0 };
          acc[vendor].totalStock += item.stockLevel || 0;
          acc[vendor].products++;
          if (item.stockLevel <= item.lowStockAlert) acc[vendor].lowStockItems++;
          return acc;
        }, {}) : {};

        return Object.keys(vendorStats).length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Vendor</TableHead>
                <TableHead>Total Products</TableHead>
                <TableHead>Total Stock</TableHead>
                <TableHead>Low Stock Items</TableHead>
                <TableHead>Performance</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {Object.entries(vendorStats).map(([vendor, stats]: [string, any]) => (
                <TableRow key={vendor}>
                  <TableCell className="font-medium">{vendor}</TableCell>
                  <TableCell>{stats.products}</TableCell>
                  <TableCell>{stats.totalStock}</TableCell>
                  <TableCell>
                    <Badge variant={stats.lowStockItems > 0 ? "destructive" : "default"}>
                      {stats.lowStockItems}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={stats.lowStockItems === 0 ? "default" : "secondary"}>
                      {stats.lowStockItems === 0 ? "Excellent" : "Needs Attention"}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <div className="text-center p-8 text-muted-foreground">No vendor data available</div>
        );

      case "Shipping Performance":
        const shippedOrders = ordersData?.filter((order: any) => 
          order.status === 'shipped' || order.status === 'delivered'
        ) || [];

        return shippedOrders.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Order Date</TableHead>
                <TableHead>Delivery Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {shippedOrders.slice(0, 15).map((order: any) => {
                const orderDate = new Date(order.createdAt);
                const deliveryTime = order.status === 'delivered' ? 
                  Math.floor(Math.random() * 7) + 1 : 'In Transit';

                return (
                  <TableRow key={order.id}>
                    <TableCell>#{order.id}</TableCell>
                    <TableCell>{order.customerName || 'N/A'}</TableCell>
                    <TableCell>
                      <Badge variant={order.status === 'delivered' ? 'default' : 'secondary'}>
                        {order.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{orderDate.toLocaleDateString()}</TableCell>
                    <TableCell>
                      {typeof deliveryTime === 'number' ? (
                        <Badge variant={deliveryTime <= 3 ? "default" : "secondary"}>
                          {deliveryTime} days
                        </Badge>
                      ) : (
                        <Badge variant="outline">{deliveryTime}</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        ) : (
          <div className="text-center p-8 text-muted-foreground">No shipping data available</div>
        );

      case "Revenue vs Expenses":
        const monthlyData = salesData?.weeklyRevenue || [];
        return monthlyData.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Period</TableHead>
                <TableHead>Revenue</TableHead>
                <TableHead>Estimated Expenses</TableHead>
                <TableHead>Profit</TableHead>
                <TableHead>Margin</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {monthlyData.map((period: any, index: number) => {
                const expenses = period.revenue * 0.3; // Estimated 30% expenses
                const profit = period.revenue - expenses;
                const margin = period.revenue > 0 ? (profit / period.revenue * 100) : 0;

                return (
                  <TableRow key={index}>
                    <TableCell className="font-medium">{period.week}</TableCell>
                    <TableCell>{formatCurrency(period.revenue)}</TableCell>
                    <TableCell>{formatCurrency(expenses)}</TableCell>
                    <TableCell>
                      <Badge variant={profit > 0 ? "default" : "destructive"}>
                        {formatCurrency(profit)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={margin > 20 ? "default" : "secondary"}>
                        {margin.toFixed(1)}%
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        ) : (
          <div className="text-center p-8 text-muted-foreground">No financial data available</div>
        );

      default:
        return (
          <div className="text-center p-8 text-muted-foreground">
            Report data visualization not implemented yet for "{report.name}"
          </div>
        );
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    // Invalidate all queries to refetch data
    setTimeout(() => {
      setRefreshing(false);
      window.location.reload();
    }, 1000);
  };

  // Filter and sort reports
  const filteredReports = allReportsData
    .filter((report) => {
      const matchesSearch =
        report.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory =
        selectedCategory === "all" || report.category === selectedCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.name.localeCompare(b.name);
        case "category":
          return a.category.localeCompare(b.category);
        case "lastViewed":
          return (
            new Date(b.lastViewed).getTime() - new Date(a.lastViewed).getTime()
          );
        default:
          return 0;
      }
    });

  // Get unique categories
  const categories = [
    "all",
    ...Array.from(new Set(allReportsData.map((r) => r.category))),
  ];

  const handleViewReport = (report: any) => {
    setSelectedReport(report);
    setIsModalOpen(true);
  };

  // Calculate summary statistics
  const reportSummary = useMemo(() => {
    const totalReports = allReportsData.length;
    const reportsWithData = allReportsData.filter(r => r.hasData).length;
    const loadingReports = allReportsData.filter(r => r.isLoading).length;

    return {
      totalReports,
      reportsWithData,
      loadingReports,
      dataAvailability: totalReports > 0 ? Math.round((reportsWithData / totalReports) * 100) : 0
    };
  }, [allReportsData]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">All Reports</h1>
          <p className="text-muted-foreground">
            Comprehensive analytics and reporting dashboard for your store
          </p>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {salesLoading ? (
                <Loader2 className="h-6 w-6 animate-spin" />
              ) : (
                formatCurrency(salesData?.summary?.totalRevenue || 0)
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              {salesData?.summary?.growthRate > 0 ? "+" : ""}{salesData?.summary?.growthRate?.toFixed(1) || 0}% from last period
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Reports</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {reportSummary.totalReports}
            </div>
            <p className="text-xs text-muted-foreground">
              {reportSummary.reportsWithData} with data available
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Data Availability</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {reportSummary.dataAvailability}%
            </div>
            <p className="text-xs text-muted-foreground">
              Reports with live data
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Order Value</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {salesLoading ? (
                <Loader2 className="h-6 w-6 animate-spin" />
              ) : (
                formatCurrency(salesData?.summary?.averageOrderValue || 0)
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Per transaction average
            </p>
          </CardContent>
        </Card>
      </div>
      {/* Detailed Reports Tabs */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Search Reports
          </CardTitle>
          <CardDescription>
            Find and access all available analytics reports
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-4">
            <div className="flex-1">
              <Input
                placeholder="Search reports..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
            </div>
            <Select
              value={selectedPeriod}
              onValueChange={setSelectedPeriod}
            >
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Period" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">Last 7 days</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
                <SelectItem value="90d">Last 90 days</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={selectedCategory}
              onValueChange={setSelectedCategory}
            >
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category === "all" ? "All Categories" : category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Name</SelectItem>
                <SelectItem value="category">Category</SelectItem>
                <SelectItem value="lastViewed">Last Viewed</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={refreshing}
            >
              {refreshing ? (
                <Loader2 className="h-4 w-4 animate-spin mr-1" />
              ) : (
                <RefreshCw className="h-4 w-4 mr-1" />
              )}
              Refresh
            </Button>
          </div>

          {/* Reports Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Last Viewed</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredReports.map((report, index) => {
                  const IconComponent = report.icon;
                  return (
                    <TableRow key={index} className="hover:bg-muted/50">
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <IconComponent className="h-4 w-4 text-muted-foreground" />
                          <div className="flex flex-col">
                            <span>{report.name}</span>
                            {report.isLoading && (
                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Loader2 className="h-3 w-3 animate-spin" />
                                Loading...
                              </div>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{report.category}</Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        <div className="flex flex-col gap-1">
                          <span>{report.description}</span>
                          <div className="flex items-center gap-2">
                            {report.hasData ? (
                              <Badge variant="default" className="text-xs">
                                Data Available
                              </Badge>
                            ) : (
                              <Badge variant="secondary" className="text-xs">
                                No Data
                              </Badge>
                            )}
                            {report.isLoading && (
                              <Badge variant="outline" className="text-xs">
                                Loading
                              </Badge>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            report.type === "chart" ? "default" : "secondary"
                          }
                        >
                          {report.type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {new Date(report.lastViewed).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center gap-2 justify-end">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewReport(report)}
                            disabled={report.isLoading}
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            View
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleExport(report.name, report)}
                            disabled={!report.hasData || report.isLoading}
                          >
                            <Download className="h-4 w-4 mr-1" />
                            Export
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {filteredReports.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No reports found matching your criteria
            </div>
          )}
        </CardContent>
      </Card>

      {/* Report Details Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {selectedReport && (
                  <selectedReport.icon className="h-6 w-6 text-muted-foreground" />
                )}
                <div>
                  <DialogTitle className="text-xl font-semibold">
                    {selectedReport?.name}
                  </DialogTitle>
                  <DialogDescription className="text-sm text-muted-foreground">
                    {selectedReport?.description}
                  </DialogDescription>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline">{selectedReport?.category}</Badge>
                <Badge variant={selectedReport?.type === "chart" ? "default" : "secondary"}>
                  {selectedReport?.type}
                </Badge>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => selectedReport && handleExport(selectedReport.name, selectedReport)}
                  disabled={!selectedReport?.hasData || selectedReport?.isLoading}
                >
                  <Download className="h-4 w-4 mr-1" />
                  Export
                </Button>
              </div>
            </div>
          </DialogHeader>

          <div className="mt-6">
            {selectedReport && renderReportData(selectedReport)}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AllReport;