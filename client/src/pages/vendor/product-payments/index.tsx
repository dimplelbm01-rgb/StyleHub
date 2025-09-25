import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  DollarSign,
  Package,
  Eye,
  Calendar,
  CreditCard,
  TrendingUp,
  Clock,
  CheckCircle,
  Info,
  Filter,
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import VendorLayout from "../layout";

interface DetailedVendorEarning {
  id: number;
  orderId: number;
  productId: number;
  productName: string;
  productImage: string;
  grossAmount: number;
  commissionRate: number;
  commissionAmount: number;
  netAmount: number;
  status: string;
  earnedAt: string;
  orderStatus: string;
  orderDate: string;
  orderTotal: number;
  paymentStatus: string;
  quantity: number;
  unitPrice: number;
  paymentMethod: string;
  transactionId: string;
  adminCut: number;
  vendorEarning: number;
  deliveredAt: string | null;
}

export default function VendorProductPayments() {
  const [statusFilter, setStatusFilter] = useState("all");
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");

  // Fetch detailed vendor earnings with order and product information
  const { data: detailedEarnings = [], isLoading: detailedEarningsLoading } =
    useQuery({
      queryKey: [
        "/api/vendor/earnings/detailed",
        statusFilter,
        orderStatusFilter,
      ],
      queryFn: () => {
        let url = "/api/vendor/earnings/detailed?limit=50";
        if (statusFilter !== "all") url += `&status=${statusFilter}`;
        if (orderStatusFilter !== "all")
          url += `&orderStatus=${orderStatusFilter}`;
        return apiRequest("GET", url).then((res) => res.json());
      },
    });

  // Calculate summary statistics
  const totalEarnings = detailedEarnings.reduce(
    (sum: number, earning: DetailedVendorEarning) =>
      sum + earning.vendorEarning,
    0,
  );
  const totalCommission = detailedEarnings.reduce(
    (sum: number, earning: DetailedVendorEarning) => sum + earning.adminCut,
    0,
  );
  const deliveredOrders = detailedEarnings.filter(
    (earning: DetailedVendorEarning) =>
      earning.orderStatus.toLowerCase() === "delivered",
  );
  const pendingOrders = detailedEarnings.filter(
    (earning: DetailedVendorEarning) =>
      earning.orderStatus.toLowerCase() !== "delivered",
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "delivered":
        return (
          <Badge variant="default" className="bg-green-100 text-green-800">
            <CheckCircle className="w-3 h-3 mr-1" />
            Delivered
          </Badge>
        );
      case "shipped":
        return (
          <Badge variant="secondary" className="bg-blue-100 text-blue-800">
            <Package className="w-3 h-3 mr-1" />
            Shipped
          </Badge>
        );
      case "processing":
        return (
          <Badge variant="secondary">
            <Clock className="w-3 h-3 mr-1" />
            Processing
          </Badge>
        );
      case "pending":
        return (
          <Badge variant="outline">
            <Clock className="w-3 h-3 mr-1" />
            Pending
          </Badge>
        );
      case "available":
        return (
          <Badge variant="default" className="bg-blue-100 text-blue-800">
            Available
          </Badge>
        );
      case "paid":
        return (
          <Badge variant="default" className="bg-green-100 text-green-800">
            Paid
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  return (
    <VendorLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Product Payments
            </h1>
            <p className="text-muted-foreground">
              Detailed commission breakdown and payment information for your
              products
            </p>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Earnings
              </CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(totalEarnings)}
              </div>
              <p className="text-xs text-muted-foreground">All product sales</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Admin Commission
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {formatCurrency(totalCommission)}
              </div>
              <p className="text-xs text-muted-foreground">
                Platform commission
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Delivered Orders
              </CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {deliveredOrders.length}
              </div>
              <p className="text-xs text-muted-foreground">
                Eligible for payout
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Pending Orders
              </CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">
                {pendingOrders.length}
              </div>
              <p className="text-xs text-muted-foreground">Awaiting delivery</p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Filter className="h-5 w-5" />
                  Filter Products
                </CardTitle>
                <CardDescription>
                  Filter by payment status and order status
                </CardDescription>
              </div>
              <div className="flex gap-4">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Payment Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Payment Status</SelectItem>
                    <SelectItem value="available">Available</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="paid">Paid Out</SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={orderStatusFilter}
                  onValueChange={setOrderStatusFilter}
                >
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Order Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Order Status</SelectItem>
                    <SelectItem value="delivered">Delivered</SelectItem>
                    <SelectItem value="shipped">Shipped</SelectItem>
                    <SelectItem value="processing">Processing</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Important Notice */}
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            <strong>Payment Information:</strong> Only delivered orders are
            eligible for payout. Orders that are pending, processing, or shipped
            will show commission details but cannot be withdrawn until delivery
            is confirmed.
          </AlertDescription>
        </Alert>

        {/* Detailed Product Payment Information */}
        <Card>
          <CardHeader>
            <CardTitle>Product Payment Details</CardTitle>
            <CardDescription>
              Complete commission breakdown for each product sale
            </CardDescription>
          </CardHeader>
          <CardContent>
            {detailedEarningsLoading ? (
              <div className="flex items-center justify-center h-32">
                <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full" />
              </div>
            ) : detailedEarnings.length > 0 ? (
              <div className="space-y-6">
                {detailedEarnings.map((earning: DetailedVendorEarning) => (
                  <div
                    key={earning.id}
                    className={`border rounded-lg p-6 ${earning.orderStatus === "delivered" ? "border-l-4 border-l-green-500 bg-green-50/30" : "border-l-4 border-l-gray-300"}`}
                  >
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                      {/* Product Information */}
                      <div className="space-y-4">
                        <div className="flex items-start space-x-3">
                          <Package className="w-5 h-5 text-blue-500 mt-1 flex-shrink-0" />
                          <div className="space-y-2 min-w-0">
                            <h4 className="font-semibold text-lg truncate">
                              {earning.productName}
                            </h4>
                            <div className="space-y-1 text-sm text-muted-foreground">
                              <div>Order #{earning.orderId}</div>
                              <div>Quantity: {earning.quantity}</div>
                              <div>
                                Unit Price: {formatCurrency(earning.unitPrice)}
                              </div>
                            </div>
                            <div className="flex flex-col space-y-2">
                              {getStatusBadge(earning.orderStatus)}
                              {earning.deliveredAt && (
                                <Badge
                                  variant="outline"
                                  className="bg-green-50 text-green-700 w-fit"
                                >
                                  <Calendar className="w-3 h-3 mr-1" />
                                  Delivered{" "}
                                  {new Date(
                                    earning.deliveredAt,
                                  ).toLocaleDateString()}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Financial Breakdown */}
                      <div className="space-y-4">
                        <div className="flex items-start space-x-3">
                          <DollarSign className="w-5 h-5 text-green-500 mt-1 flex-shrink-0" />
                          <div className="space-y-3 w-full">
                            <h5 className="font-semibold">
                              Commission Breakdown
                            </h5>
                            <div className="space-y-2 text-sm">
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">
                                  Gross Amount:
                                </span>
                                <span className="font-semibold">
                                  {formatCurrency(earning.grossAmount)}
                                </span>
                              </div>
                              <div className="flex justify-between text-red-600">
                                <span>
                                  Admin Cut ({earning.commissionRate}%):
                                </span>
                                <span className="font-medium">
                                  -{formatCurrency(earning.adminCut)}
                                </span>
                              </div>
                              <div className="flex justify-between border-t pt-2 text-green-600">
                                <span className="font-semibold">
                                  Your Earnings:
                                </span>
                                <span className="font-bold">
                                  {formatCurrency(earning.vendorEarning)}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Payment Information */}
                      <div className="space-y-4">
                        <div className="flex items-start space-x-3">
                          <CreditCard className="w-5 h-5 text-purple-500 mt-1 flex-shrink-0" />
                          <div className="space-y-3 w-full">
                            <h5 className="font-semibold">Payment Info</h5>
                            <div className="space-y-2 text-sm">
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">
                                  Method:
                                </span>
                                <span className="font-medium capitalize">
                                  {earning.paymentMethod}
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">
                                  Status:
                                </span>
                                <Badge
                                  variant={
                                    earning.paymentStatus === "paid"
                                      ? "default"
                                      : "secondary"
                                  }
                                >
                                  {earning.paymentStatus}
                                </Badge>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">
                                  Transaction:
                                </span>
                                <span
                                  className="font-mono text-xs truncate max-w-24"
                                  title={earning.transactionId}
                                >
                                  {earning.transactionId}
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">
                                  Order Date:
                                </span>
                                <span>
                                  {new Date(
                                    earning.orderDate,
                                  ).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Status & Actions */}
                      <div className="space-y-4">
                        <div className="space-y-3">
                          <h5 className="font-semibold">Status</h5>
                          <div className="space-y-2">
                            {getStatusBadge(earning.status)}
                            <div className="text-sm text-muted-foreground">
                              {earning.orderStatus.toLowerCase() ===
                              "delivered" ? (
                                <span className="text-green-600 font-medium">
                                  ✓ Eligible for payout
                                </span>
                              ) : (
                                <span className="text-orange-600">
                                  ⏳ Awaiting delivery
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <Button variant="outline" size="sm" className="w-full">
                          <Eye className="w-4 h-4 mr-2" />
                          View Details
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <Package className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
                <h3 className="text-xl font-medium mb-2">
                  No Product Sales Yet
                </h3>
                <p className="text-lg">
                  Start selling products to see detailed payment information
                  here.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </VendorLayout>
  );
}
