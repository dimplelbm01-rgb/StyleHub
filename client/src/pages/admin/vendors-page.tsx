import React, { useState } from 'react';
import { VendorList } from '@/components/admin/vendor-list';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PlusCircle, Download, Users, TrendingUp, Clock, Star, DollarSign, RefreshCw, AlertTriangle, CreditCard, FileX, AlertCircle } from 'lucide-react';
import { Link } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { getQueryFn } from '@/lib/queryClient';

interface VendorAnalytics {
  id: number;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  location?: string;
  totalOrders: number;
  totalRevenue: number;
  averageOrderValue: number;
  onTimeDeliveryRate: number;
  qualityScore: number;
  isActive: boolean;
  verificationStatus?: string;
  joinedAt: string;
  lastOrderDate: string | null;
}

interface VendorStats {
  totalVendors: number;
  activeVendors: number;
  averageOnTimeDelivery: number;
  averageQualityScore: number;
  topPerformers: VendorAnalytics[];
}

interface VendorPerformanceMetrics {
  totalVendors: number;
  activeVendors: number;
  averageOnTimeDelivery: number;
  averageQualityScore: number;
  totalCostSavings: number;
  contractRenewals: number;
  performanceAlerts: number;
  outstandingPayments: number;
  expiringContracts: number;
  complianceIssues: number;
}

export default function VendorsPage() {
  const [timeRange, setTimeRange] = useState("30d");
  const [isExporting, setIsExporting] = useState(false);

  // Fetch vendor analytics data
  const { data: vendorStats, isLoading: isVendorStatsLoading, isError: isVendorStatsError } = useQuery<VendorStats>({
    queryKey: ["/api/admin/vendor-analytics", timeRange],
    queryFn: getQueryFn(),
  });

  // Fetch detailed vendor list for export
  const { data: vendorList = [], isLoading: isVendorListLoading, isError: isVendorListError } = useQuery<VendorAnalytics[]>({
    queryKey: ["/api/admin/vendors/detailed", timeRange],
    queryFn: getQueryFn(),
  });

  // Fetch comprehensive performance metrics
  const { data: performanceMetrics, isLoading: isPerformanceMetricsLoading, isError: isPerformanceMetricsError } = useQuery<VendorPerformanceMetrics>({
    queryKey: ["/api/admin/vendor-performance-metrics", timeRange],
    queryFn: getQueryFn(),
  });

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString();
  };

  const exportToCSV = async () => {
    setIsExporting(true);

    try {
      // Prepare comprehensive CSV data with all vendor information
      const csvHeaders = [
        "Vendor ID",
        "Vendor Name", 
        "Email",
        "Phone",
        "Address",
        "City",
        "State", 
        "Location",
        "Verification Status",
        "Account Status",
        "Total Orders",
        "Total Revenue ($)",
        "Average Order Value ($)",
        "On-Time Delivery Rate (%)",
        "Quality Score (out of 5)",
        "Registration Date",
        "Last Order Date",
        "Performance Category",
        "Revenue Tier"
      ];

      const csvData = vendorList.map(vendor => {
        // Calculate performance category
        const performanceCategory = vendor.qualityScore >= 4.5 && vendor.onTimeDeliveryRate >= 0.9 
          ? "Excellent" 
          : vendor.qualityScore >= 4.0 && vendor.onTimeDeliveryRate >= 0.8 
          ? "Good" 
          : vendor.qualityScore >= 3.5 && vendor.onTimeDeliveryRate >= 0.7 
          ? "Average" 
          : "Needs Improvement";

        // Calculate revenue tier
        const revenueTier = vendor.totalRevenue >= 10000 
          ? "High Value" 
          : vendor.totalRevenue >= 5000 
          ? "Medium Value" 
          : vendor.totalRevenue >= 1000 
          ? "Low Value" 
          : "New/Minimal";

        return [
          vendor.id,
          vendor.name,
          vendor.email,
          vendor.phone || "N/A",
          vendor.address || "N/A",
          vendor.city || "N/A",
          vendor.state || "N/A",
          vendor.location || "N/A",
          vendor.verificationStatus || "unverified",
          vendor.isActive ? "Active" : "Inactive",
          vendor.totalOrders || 0,
          (vendor.totalRevenue || 0).toFixed(2),
          (vendor.averageOrderValue || 0).toFixed(2),
          ((vendor.onTimeDeliveryRate || 0) * 100).toFixed(1),
          (vendor.qualityScore || 4.0).toFixed(1),
          formatDate(vendor.joinedAt),
          vendor.lastOrderDate ? formatDate(vendor.lastOrderDate) : "N/A",
          performanceCategory,
          revenueTier
        ];
      });

      // Add summary row at the beginning
      const summaryData = [
        "SUMMARY",
        `Total Vendors: ${vendorList.length}`,
        `Active: ${vendorList.filter(v => v.isActive).length}`,
        `Inactive: ${vendorList.filter(v => !v.isActive).length}`,
        `Verified: ${vendorList.filter(v => v.verificationStatus === 'verified').length}`,
        `Avg Revenue: $${(vendorList.reduce((acc, v) => acc + (v.totalRevenue || 0), 0) / vendorList.length).toFixed(2)}`,
        `Avg Orders: ${(vendorList.reduce((acc, v) => acc + (v.totalOrders || 0), 0) / vendorList.length).toFixed(1)}`,
        `Avg Quality: ${(vendorList.reduce((acc, v) => acc + (v.qualityScore || 4.0), 0) / vendorList.length).toFixed(1)}`,
        `Avg On-Time: ${(vendorList.reduce((acc, v) => acc + (v.onTimeDeliveryRate || 0), 0) / vendorList.length * 100).toFixed(1)}%`,
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        `Report Generated: ${new Date().toLocaleString()}`,
        `Time Range: ${timeRange}`,
        ""
      ];

      // Create CSV content with summary and data
      const csvContent = [
        csvHeaders.join(","),
        summaryData.map(cell => `"${cell}"`).join(","),
        "", // Empty row separator
        ...csvData.map(row => row.map(cell => `"${cell}"`).join(","))
      ].join("\n");

      // Download CSV
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", `vendor-data-export-${timeRange}-${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Show success message
      console.log(`Successfully exported ${vendorList.length} vendor records to CSV`);
    } catch (error) {
      console.error("Error exporting vendor data:", error);
      alert("Failed to export vendor data. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">Vendor Management</h1>
          <p className="text-muted-foreground">
            Manage vendors and export performance reports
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
            variant="outline"
            className="flex items-center gap-2"
            title={`Export ${vendorList.length} vendor records with performance data`}
          >
            <Download className="h-4 w-4" />
            {isExporting ? "Exporting..." : `Export Vendor Data (${vendorList.length})`}
          </Button>
          <Link href="/admin/vendors/new">
            <Button className="flex items-center gap-2">
              <PlusCircle size={18} />
              <span>Add Vendor</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Key Performance Metrics */}
      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-semibold mb-4">Key Performance Metrics</h2>
          {isPerformanceMetricsLoading ? (
            <p>Loading performance metrics...</p>
          ) : isPerformanceMetricsError ? (
            <p>Error loading performance metrics.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Vendors</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{performanceMetrics?.totalVendors || 0}</div>
                  <p className="text-xs text-muted-foreground">
                    {performanceMetrics?.activeVendors || 0} active vendors
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Top Performers</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">
                    {vendorStats?.topPerformers?.length || 0}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Best performing vendors
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">On-Time Delivery</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-600">
                    {((performanceMetrics?.averageOnTimeDelivery || 0.85) * 100).toFixed(1)}%
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Delivery performance average
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Quality Score</CardTitle>
                  <Star className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-yellow-600">
                    {(performanceMetrics?.averageQualityScore || 4.5).toFixed(1)}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Average quality rating
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Cost Savings</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-emerald-600">
                    ${(performanceMetrics?.totalCostSavings || 0).toFixed(0)}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Total savings achieved
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Contract Renewals</CardTitle>
                  <RefreshCw className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-orange-600">
                    {performanceMetrics?.contractRenewals || 0}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Upcoming renewals
                  </p>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        {/* Vendor Health Indicators */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Vendor Health Indicators</h2>
          {isPerformanceMetricsLoading ? (
            <p>Loading vendor health indicators...</p>
          ) : isPerformanceMetricsError ? (
            <p>Error loading vendor health indicators.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Performance Alerts</CardTitle>
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-600">
                    {performanceMetrics?.performanceAlerts || 0}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Vendors needing attention
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Payment Status</CardTitle>
                  <CreditCard className="h-4 w-4 text-amber-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-amber-600">
                    {performanceMetrics?.outstandingPayments || 0}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Outstanding payments
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Contract Expiry</CardTitle>
                  <FileX className="h-4 w-4 text-purple-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-purple-600">
                    {performanceMetrics?.expiringContracts || 0}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Expiring contracts
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Compliance Issues</CardTitle>
                  <AlertCircle className="h-4 w-4 text-red-700" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-700">
                    {performanceMetrics?.complianceIssues || 0}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Regulatory concerns
                  </p>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>

      <VendorList 
          isLoading={isVendorListLoading}
          isError={isVendorListError}
          vendors={vendorList}
      />
    </div>
  );
}