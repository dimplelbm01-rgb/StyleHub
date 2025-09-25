import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getQueryFn } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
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
import { 
  Download, 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Star, 
  Clock, 
  Award,
  BarChart3
} from "lucide-react";
import { formatDate, formatPrice } from "@/lib/utils";
import { useRegional } from "@/contexts/regional-context";

interface VendorAnalytics {
  id: number;
  name: string;
  email: string;
  totalOrders: number;
  totalRevenue: number;
  averageOrderValue: number;
  onTimeDeliveryRate: number;
  qualityScore: number;
  isActive: boolean;
  joinedAt: string;
  lastOrderDate: string;
}

interface VendorStats {
  totalVendors: number;
  activeVendors: number;
  averageOnTimeDelivery: number;
  averageQualityScore: number;
  topPerformers: VendorAnalytics[];
}

export default function VendorAnalyticsPage() {
  const [timeRange, setTimeRange] = useState("30d");
  const [isExporting, setIsExporting] = useState(false);
  const { formatCurrency } = useRegional();

  // Fetch vendor analytics data
  const { data: vendorStats, isLoading } = useQuery<VendorStats>({
    queryKey: ["/api/admin/vendor-analytics", timeRange],
    queryFn: getQueryFn(),
  });

  // Fetch detailed vendor list
  const { data: vendorList = [], isLoading: isLoadingList } = useQuery<VendorAnalytics[]>({
    queryKey: ["/api/admin/vendors/detailed", timeRange],
    queryFn: getQueryFn(),
  });

  const exportToCSV = () => {
    setIsExporting(true);

    try {
      // Prepare CSV data
      const csvHeaders = [
        "Vendor ID",
        "Vendor Name", 
        "Email",
        "Status",
        "Total Orders",
        "Total Revenue",
        "Average Order Value",
        "On-Time Delivery Rate (%)",
        "Quality Score",
        "Joined Date",
        "Last Order Date"
      ];

      const csvData = vendorList.map(vendor => [
        vendor.id,
        vendor.name,
        vendor.email,
        vendor.isActive ? "Active" : "Inactive",
        vendor.totalOrders,
        formatCurrency(vendor.totalRevenue),
        formatCurrency(vendor.averageOrderValue),
        (vendor.onTimeDeliveryRate * 100).toFixed(1),
        vendor.qualityScore.toFixed(1),
        formatDate(vendor.joinedAt),
        vendor.lastOrderDate ? formatDate(vendor.lastOrderDate) : "N/A"
      ]);

      // Create CSV content
      const csvContent = [
        csvHeaders.join(","),
        ...csvData.map(row => row.map(cell => `"${cell}"`).join(","))
      ].join("\n");

      // Download CSV
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", `vendor-performance-report-${timeRange}-${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Error exporting CSV:", error);
    } finally {
      setIsExporting(false);
    }
  };

  const getPerformanceColor = (score: number, type: "delivery" | "quality") => {
    if (type === "delivery") {
      if (score >= 0.9) return "text-green-600";
      if (score >= 0.8) return "text-yellow-600";
      return "text-red-600";
    } else {
      if (score >= 4.5) return "text-green-600";
      if (score >= 4.0) return "text-yellow-600";
      return "text-red-600";
    }
  };

  if (isLoading || isLoadingList) {
    return (
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="pb-2">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-gray-200 rounded w-1/2"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Vendor Performance Analytics</h1>
          <p className="text-muted-foreground">
            Comprehensive vendor performance reporting and analytics
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select time range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="1y">Last year</SelectItem>
            </SelectContent>
          </Select>
          <Button 
            onClick={exportToCSV}
            disabled={isExporting || vendorList.length === 0}
            className="flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            {isExporting ? "Exporting..." : "Export CSV"}
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Vendors</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{vendorStats?.totalVendors || 0}</div>
            <p className="text-xs text-muted-foreground">
              {vendorStats?.activeVendors || 0} active vendors
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Vendor Count</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {vendorStats?.activeVendors || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              {vendorStats?.totalVendors ? 
                ((vendorStats.activeVendors / vendorStats.totalVendors) * 100).toFixed(1) : 0}% of total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">On-Time Delivery</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getPerformanceColor(vendorStats?.averageOnTimeDelivery || 0, "delivery")}`}>
              {((vendorStats?.averageOnTimeDelivery || 0) * 100).toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground">
              Average delivery performance
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Quality Score</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getPerformanceColor(vendorStats?.averageQualityScore || 0, "quality")}`}>
              {(vendorStats?.averageQualityScore || 0).toFixed(1)}
            </div>
            <p className="text-xs text-muted-foreground">
              Average quality rating
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Top Performers */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5" />
            Top Performing Vendors
          </CardTitle>
        </CardHeader>
        <CardContent>
          {vendorStats?.topPerformers && vendorStats.topPerformers.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {vendorStats.topPerformers.slice(0, 3).map((vendor, index) => (
                <div key={vendor.id} className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant={index === 0 ? "default" : "secondary"}>
                      #{index + 1}
                    </Badge>
                    <Badge variant={vendor.isActive ? "default" : "secondary"}>
                      {vendor.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  <h3 className="font-semibold">{vendor.name}</h3>
                  <p className="text-sm text-muted-foreground mb-2">{vendor.email}</p>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">Revenue:</span>
                      <br />
                      <span className="font-medium">{formatCurrency(vendor.totalRevenue)}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Orders:</span>
                      <br />
                      <span className="font-medium">{vendor.totalOrders}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">On-Time:</span>
                      <br />
                      <span className={`font-medium ${getPerformanceColor(vendor.onTimeDeliveryRate, "delivery")}`}>
                        {(vendor.onTimeDeliveryRate * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Quality:</span>
                      <br />
                      <span className={`font-medium ${getPerformanceColor(vendor.qualityScore, "quality")}`}>
                        {vendor.qualityScore.toFixed(1)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">
              No vendor performance data available for the selected period
            </p>
          )}
        </CardContent>
      </Card>

      {/* Detailed Vendor List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            All Vendors Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          {vendorList.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Vendor</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Orders</TableHead>
                  <TableHead className="text-right">Revenue</TableHead>
                  <TableHead className="text-right">AOV</TableHead>
                  <TableHead className="text-right">On-Time</TableHead>
                  <TableHead className="text-right">Quality</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {vendorList.map((vendor) => (
                  <TableRow key={vendor.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{vendor.name}</div>
                        <div className="text-sm text-muted-foreground">{vendor.email}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={vendor.isActive ? "default" : "secondary"}>
                        {vendor.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">{vendor.totalOrders}</TableCell>
                    <TableCell className="text-right">{formatCurrency(vendor.totalRevenue)}</TableCell>
                    <TableCell className="text-right">{formatCurrency(vendor.averageOrderValue)}</TableCell>
                    <TableCell className={`text-right ${getPerformanceColor(vendor.onTimeDeliveryRate, "delivery")}`}>
                      {(vendor.onTimeDeliveryRate * 100).toFixed(1)}%
                    </TableCell>
                    <TableCell className={`text-right ${getPerformanceColor(vendor.qualityScore, "quality")}`}>
                      {vendor.qualityScore.toFixed(1)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-center text-muted-foreground py-8">
              No vendor data available
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}