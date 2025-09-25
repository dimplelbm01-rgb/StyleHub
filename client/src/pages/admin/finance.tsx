import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import MakeIntegrationSystem from "@/components/admin/MakeIntegrationSystem";
import {
  DollarSign,
  FileText,
  Download,
  ArrowDown,
  ArrowUp,
  Percent,
  Calendar,
  CreditCard,
  TrendingUp,
  BarChart3,
  ShoppingCart,
  Users,
  Target,
  Calculator,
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
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Area,
  AreaChart,
} from "recharts";
import { useRegional } from "@/contexts/regional-context";

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884D8"];

interface FinancialTransaction {
  id: string;
  date: string;
  customer: string;
  type: "Payment" | "Refund" | "Subscription";
  amount: number;
  status: "Completed" | "Pending" | "Failed";
}

interface Invoice {
  id: string;
  date: string;
  dueDate: string;
  customer: string;
  amount: number;
  status: "Paid" | "Pending" | "Overdue";
}

const AdminFinance: React.FC = () => {
  const [selectedPeriod, setSelectedPeriod] = useState("30d");
  const { formatCurrency } = useRegional();

  // Fetch sales performance data
  const { data: salesData, isLoading: salesLoading } = useQuery({
    queryKey: ["salesPerformance", selectedPeriod],
    queryFn: async () => {
      const response = await fetch(
        `/api/admin/sales/performance?period=${selectedPeriod}`,
        {
          credentials: "include",
        },
      );
      if (!response.ok) throw new Error("Failed to fetch sales data");
      return response.json();
    },
    refetchInterval: 300000, // Refresh every 5 minutes
  });

  // Sample data for demonstration
  const revenueData = [
    { month: "Jan", revenue: 45000, expenses: 32000 },
    { month: "Feb", revenue: 52000, expenses: 35000 },
    { month: "Mar", revenue: 48000, expenses: 33000 },
    { month: "Apr", revenue: 61000, expenses: 38000 },
    { month: "May", revenue: 55000, expenses: 36000 },
    { month: "Jun", revenue: 67000, expenses: 41000 },
  ];

  const paymentMethodData = [
    { name: "Credit Card", value: 65, color: "#0088FE" },
    { name: "PayPal", value: 20, color: "#00C49F" },
    { name: "Bank Transfer", value: 10, color: "#FFBB28" },
    { name: "Other", value: 5, color: "#FF8042" },
  ];

  // Mock transaction data
  const transactions: FinancialTransaction[] = [
    {
      id: "TXN001",
      date: "2024-01-15",
      customer: "John Doe",
      type: "Payment",
      amount: 299.99,
      status: "Completed",
    },
    {
      id: "TXN002",
      date: "2024-01-14",
      customer: "Jane Smith",
      type: "Payment",
      amount: 149.5,
      status: "Completed",
    },
    {
      id: "TXN003",
      date: "2024-01-14",
      customer: "Bob Johnson",
      type: "Refund",
      amount: -89.99,
      status: "Pending",
    },
    {
      id: "TXN004",
      date: "2024-01-13",
      customer: "Alice Brown",
      type: "Subscription",
      amount: 29.99,
      status: "Completed",
    },
    {
      id: "TXN005",
      date: "2024-01-12",
      customer: "Charlie Wilson",
      type: "Payment",
      amount: 199.99,
      status: "Failed",
    },
  ];

  // Mock invoice data
  const invoices: Invoice[] = [
    {
      id: "INV001",
      date: "2024-01-15",
      dueDate: "2024-02-14",
      customer: "John Doe",
      amount: 299.99,
      status: "Paid",
    },
    {
      id: "INV002",
      date: "2024-01-10",
      dueDate: "2024-02-09",
      customer: "Jane Smith",
      amount: 149.5,
      status: "Pending",
    },
    {
      id: "INV003",
      date: "2024-01-08",
      dueDate: "2024-02-07",
      customer: "Bob Johnson",
      amount: 89.99,
      status: "Overdue",
    },
    {
      id: "INV004",
      date: "2024-01-05",
      dueDate: "2024-02-04",
      customer: "Alice Brown",
      amount: 29.99,
      status: "Paid",
    },
  ];

  // Calculate totals
  const totalRevenue = revenueData.reduce((sum, item) => sum + item.revenue, 0);
  const totalExpenses = revenueData.reduce(
    (sum, item) => sum + item.expenses,
    0,
  );
  const netProfit = totalRevenue - totalExpenses;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Finance Dashboard</h2>
        <p className="text-muted-foreground">
          Monitor revenue, expenses, and financial performance across your
          platform.
        </p>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="revenue">Revenue</TabsTrigger>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
          <TabsTrigger value="invoices">Invoices</TabsTrigger>
          <TabsTrigger value="make-automation">Automation</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Sales Performance Report Header */}
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-bold">Sales Performance Report</h3>
              <p className="text-muted-foreground">
                Track revenue and sales metrics with real-time data
              </p>
            </div>
            <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select period" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">Last 7 days</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
                <SelectItem value="90d">Last 90 days</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {salesLoading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {[...Array(4)].map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <div className="animate-pulse space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                      <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <>
              {/* Key Performance Metrics */}
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-blue-100">
                      Total Revenue
                    </CardTitle>
                    <DollarSign className="h-4 w-4 text-blue-200" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {formatCurrency(salesData?.summary?.totalRevenue || 0)}
                    </div>
                    <p className="text-xs text-blue-100">
                      <span
                        className={`flex items-center ${salesData?.summary?.growthRate >= 0 ? "text-green-200" : "text-red-200"}`}
                      >
                        {salesData?.summary?.growthRate >= 0 ? (
                          <ArrowUp className="h-3 w-3 mr-1" />
                        ) : (
                          <ArrowDown className="h-3 w-3 mr-1" />
                        )}
                        {Math.abs(salesData?.summary?.growthRate || 0)}% vs
                        previous period
                      </span>
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-green-100">
                      Average Order Value
                    </CardTitle>
                    <ShoppingCart className="h-4 w-4 text-green-200" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {formatCurrency(
                        salesData?.summary?.averageOrderValue || 0,
                      )}
                    </div>
                    <p className="text-xs text-green-100">
                      <span className="flex items-center">
                        <Target className="h-3 w-3 mr-1" />
                        {salesData?.summary?.totalOrders || 0} total orders
                      </span>
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-r from-purple-500 to-purple-600 text-white">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-purple-100">
                      Total Orders
                    </CardTitle>
                    <BarChart3 className="h-4 w-4 text-purple-200" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {salesData?.summary?.totalOrders || 0}
                    </div>
                    <p className="text-xs text-purple-100">
                      <span className="flex items-center">
                        <TrendingUp className="h-3 w-3 mr-1" />
                        {salesData?.summary?.conversionRate || 0}% conversion
                        rate
                      </span>
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-r from-orange-500 to-orange-600 text-white">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-orange-100">
                      Growth Rate
                    </CardTitle>
                    <TrendingUp className="h-4 w-4 text-orange-200" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {salesData?.summary?.growthRate || 0}%
                    </div>
                    <p className="text-xs text-orange-100">
                      <span className="flex items-center">
                        <Percent className="h-3 w-3 mr-1" />
                        Period comparison
                      </span>
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-r from-teal-500 to-teal-600 text-white">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-teal-100">
                      Conversion Rate
                    </CardTitle>
                    <Users className="h-4 w-4 text-teal-200" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {salesData?.summary?.conversionRate || 0}%
                    </div>
                    <p className="text-xs text-teal-100">
                      <span className="flex items-center">
                        <ArrowUp className="h-3 w-3 mr-1" />
                        Customer conversion
                      </span>
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Revenue Trend Analysis */}
              <div className="grid gap-6 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Daily Revenue Trend</CardTitle>
                    <CardDescription>
                      Revenue performance over the selected period
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={350}>
                      <AreaChart data={salesData?.dailyRevenue || []}>
                        <defs>
                          <linearGradient
                            id="revenueGradient"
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
                              stopOpacity={0.1}
                            />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip
                          formatter={(value, name) => [
                            name === "revenue"
                              ? formatCurrency(Number(value))
                              : value,
                            name === "revenue" ? "Revenue" : "Orders",
                          ]}
                        />
                        <Area
                          type="monotone"
                          dataKey="revenue"
                          stroke="#8884d8"
                          fillOpacity={1}
                          fill="url(#revenueGradient)"
                        />
                        <Line
                          type="monotone"
                          dataKey="orders"
                          stroke="#82ca9d"
                          strokeWidth={2}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Sales by Category</CardTitle>
                    <CardDescription>
                      Revenue distribution across product categories
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-col items-center space-y-6">
                      {/* Circular Progress Chart */}
                      <div className="relative w-80 h-80 flex items-center justify-center">
                        {/* Background circles */}
                        <svg width="320" height="320" className="absolute">
                          {(salesData?.salesByCategory || []).map(
                            (category, index) => {
                              const radius = 120 - index * 20;
                              const circumference = 2 * Math.PI * radius;
                              const totalRevenue = (
                                salesData?.salesByCategory || []
                              ).reduce((sum, cat) => sum + cat.value, 0);
                              const percentage =
                                totalRevenue > 0
                                  ? (category.value / totalRevenue) * 100
                                  : 0;
                              const strokeDasharray = `${(percentage / 100) * circumference} ${circumference}`;
                              const color = COLORS[index % COLORS.length];

                              return (
                                <g key={index}>
                                  {/* Background circle */}
                                  <circle
                                    cx="160"
                                    cy="160"
                                    r={radius}
                                    fill="none"
                                    stroke="#f0f0f0"
                                    strokeWidth="12"
                                  />
                                  {/* Progress circle */}
                                  <circle
                                    cx="160"
                                    cy="160"
                                    r={radius}
                                    fill="none"
                                    stroke={color}
                                    strokeWidth="12"
                                    strokeLinecap="round"
                                    strokeDasharray={strokeDasharray}
                                    strokeDashoffset={circumference / 4}
                                    transform={`rotate(-90 160 160)`}
                                    className="transition-all duration-1000 ease-in-out"
                                    style={{
                                      filter: `drop-shadow(0 0 8px ${color}30)`,
                                    }}
                                  />
                                </g>
                              );
                            },
                          )}
                        </svg>

                        {/* Center content */}
                        <div className="text-center z-10">
                          <h3 className="text-2xl font-bold text-gray-900">
                            Total Sales
                          </h3>
                          <p className="text-lg text-gray-600">
                            {formatCurrency(
                              (salesData?.salesByCategory || []).reduce(
                                (sum, cat) => sum + cat.value,
                                0,
                              ),
                            )}
                          </p>
                        </div>
                      </div>

                      {/* Category Legend */}
                      <div className="grid grid-cols-2 gap-4 w-full max-w-md">
                        {(salesData?.salesByCategory || []).map(
                          (category, index) => {
                            const totalRevenue = (
                              salesData?.salesByCategory || []
                            ).reduce((sum, cat) => sum + cat.value, 0);
                            const percentage =
                              totalRevenue > 0
                                ? (category.value / totalRevenue) * 100
                                : 0;
                            const color = COLORS[index % COLORS.length];

                            return (
                              <div
                                key={index}
                                className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg"
                              >
                                <div className="flex items-center space-x-2">
                                  <div
                                    className="w-4 h-4 rounded-full"
                                    style={{ backgroundColor: color }}
                                  />
                                  <div className="text-sm font-medium text-gray-700">
                                    {category.name}
                                  </div>
                                </div>
                                <div className="ml-auto text-right">
                                  <div className="text-sm font-bold text-gray-900">
                                    {percentage.toFixed(1)}%
                                  </div>
                                  <div className="text-xs text-gray-600">
                                    {formatCurrency(category.value)}
                                  </div>
                                </div>
                              </div>
                            );
                          },
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Sales Channels and Top Products */}
              <div className="grid gap-6 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Revenue by Sales Channel</CardTitle>
                    <CardDescription>
                      Performance across different sales channels
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={salesData?.salesByChannel || []}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip
                          formatter={(value) => formatCurrency(Number(value))}
                        />
                        <Bar dataKey="value" fill="#8884d8" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Top 10 Best-Selling Products</CardTitle>
                    <CardDescription>
                      Highest revenue generating products
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4 max-h-[300px] overflow-y-auto">
                      {(salesData?.topProducts || []).map((product, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                        >
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold">
                              #{index + 1}
                            </div>
                            <div>
                              <p className="font-medium text-sm">
                                {product.name}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {product.sales} units sold
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold">
                              {formatCurrency(product.revenue)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Trend Analysis */}
              <Card>
                <CardHeader>
                  <CardTitle>7-Day Revenue Trend & Seasonal Patterns</CardTitle>
                  <CardDescription>
                    Recent performance and seasonal analysis
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-6 md:grid-cols-1">
                    <div>
                      <h4 className="font-semibold mb-3">
                        Last 7 Days Performance
                      </h4>
                      <ResponsiveContainer width="100%" height={400}>
                        <LineChart data={salesData?.trends?.sevenDay || []}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="date" />
                          <YAxis />
                          <Tooltip
                            formatter={(value) => formatCurrency(Number(value))}
                          />
                          <Line
                            type="monotone"
                            dataKey="revenue"
                            stroke="#8884d8"
                            strokeWidth={3}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        <TabsContent value="revenue" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Revenue Analysis</CardTitle>
              <CardDescription>
                Detailed breakdown of revenue streams
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip
                    formatter={(value) => formatCurrency(Number(value))}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="#8884d8"
                    strokeWidth={3}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transactions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Transactions</CardTitle>
              <CardDescription>
                Latest transactions from your orders
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell className="font-medium">
                        #{transaction.id}
                      </TableCell>
                      <TableCell>{transaction.date}</TableCell>
                      <TableCell>{transaction.customer}</TableCell>
                      <TableCell>{transaction.type}</TableCell>
                      <TableCell
                        className={`text-right ${transaction.amount < 0 ? "text-red-600" : ""}`}
                      >
                        {formatCurrency(transaction.amount)}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            transaction.status === "Completed"
                              ? "default"
                              : transaction.status === "Pending"
                                ? "outline"
                                : "destructive"
                          }
                        >
                          {transaction.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="invoices" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Invoices</CardTitle>
              <CardDescription>Generated from your orders</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice #</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invoices.map((invoice) => (
                    <TableRow key={invoice.id}>
                      <TableCell className="font-medium">
                        {invoice.id}
                      </TableCell>
                      <TableCell>{invoice.date}</TableCell>
                      <TableCell>{invoice.dueDate}</TableCell>
                      <TableCell>{invoice.customer}</TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(invoice.amount)}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            invoice.status === "Paid"
                              ? "default"
                              : invoice.status === "Pending"
                                ? "outline"
                                : "destructive"
                          }
                        >
                          {invoice.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon">
                          <Download className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Make.com Integration Tab */}
        <TabsContent value="make-automation" className="space-y-6">
          <MakeIntegrationSystem />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminFinance;