import React, { useState } from "react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { getQueryFn } from "@/lib/queryClient";
import { Order } from "@shared/schema";
import { formatDate, formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  ArrowLeft,
  Loader2,
  ChevronLeft,
  ChevronRight,
  PackageSearch,
  Eye,
  Truck,
  Search,
  Filter,
  Calendar,
  Package,
  CheckCircle,
  Clock,
  XCircle,
  RefreshCw,
  Star,
  RotateCcw,
  FileText
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import OrderTracking from "@/components/tracking/order-tracking";
import OrderTrackingModal from "@/components/tracking/order-tracking-modal";
import InvoiceModal from "@/components/user/invoice-modal";



// OrderCard component that matches Myntra's design
const OrderCard: React.FC<{
  order: Order;
  onViewInvoice: (order: Order, orderItems: any[]) => void;
  onTrackOrder: (order: Order) => void;
}> = ({ order, onViewInvoice, onTrackOrder }) => {
  const { data: orderItems } = useQuery({
    queryKey: [`/api/orders/${order.id}/items`],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  const getDeliveryStatus = (status: string) => {
    switch (status) {
      case "Delivered":
        return {
          text: "Delivered",
          subtext: `Your item has been delivered`,
          color: "text-green-600",
          bgColor: "bg-green-50"
        };
      case "Out for Delivery":
        return {
          text: "Out for Delivery",
          subtext: "Your item is out for delivery",
          color: "text-yellow-600",
          bgColor: "bg-yellow-50"
        };
      case "Shipped":
        return {
          text: "Shipped",
          subtext: "Your item has been shipped",
          color: "text-blue-600",
          bgColor: "bg-blue-50"
        };
      case "Processing":
        return {
          text: "Processing",
          subtext: "Your item is being processed",
          color: "text-orange-600",
          bgColor: "bg-orange-50"
        };
      case "Order Placed":
        return {
          text: "Order Placed",
          subtext: "Your order has been confirmed",
          color: "text-purple-600",
          bgColor: "bg-purple-50"
        };
      default:
        return {
          text: "Order Placed",
          subtext: "Your order is being processed",
          color: "text-gray-600",
          bgColor: "bg-gray-50"
        };
    }
  };

  const deliveryInfo = getDeliveryStatus(order.status || "");

  return (
    <Card className="bg-white shadow-sm border rounded-lg overflow-hidden" data-order-id={order.id}>
      <CardContent className="p-6">



        {/* Order Header */}
        <div className="flex justify-between items-center mb-4 pb-4 border-b border-gray-100">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-gray-900">Order #{order.id}</h3>
              <span className="text-sm text-gray-500">•</span>
              <span className="text-sm text-gray-500">{formatDate(order.createdAt || "")}</span>
            </div>
            <div className={`text-sm font-medium ${deliveryInfo.color}`}>
              {deliveryInfo.text}
            </div>
            <div className="text-xs text-gray-500 mt-1">
              {deliveryInfo.subtext}
            </div>
          </div>
          <div className="text-right">
            <div className="text-lg font-semibold text-gray-900">
              {formatPrice(order.total || 0)}
            </div>
            <div className="text-sm text-gray-500">Total Amount</div>
          </div>
        </div>

        {/* Order Items */}
        {orderItems && orderItems.length > 0 && (
          <div className="space-y-4">
            {orderItems.slice(0, 2).map((item: any, index: number) => (
              <div key={item.id} className="flex gap-4">
                {/* Product Image */}
                <div className="w-16 h-16 bg-gray-100 rounded-lg flex-shrink-0 overflow-hidden">
                  {item.product?.images && item.product.images.length > 0 ? (
                    <img
                      src={item.product.images[0]}
                      alt={item.product?.name || "Product"}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-200">
                      <Package className="h-6 w-6 text-gray-400" />
                    </div>
                  )}
                </div>

                {/* Product Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-medium text-gray-900 truncate">
                        {item.product?.name || "Product"}
                      </h4>
                      <div className="text-sm text-gray-500 mt-1">
                        Qty: {item.quantity} • Size: {item.variant?.options?.[0] || "One Size"}
                      </div>
                      <div className="text-sm font-medium text-gray-900 mt-1">
                        {formatPrice(item.price || 0)}
                      </div>
                    </div>
                  </div>

                  {/* Delivery Status Bar */}
                  <div className={`mt-3 p-2 rounded-md ${deliveryInfo.bgColor}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${deliveryInfo.color.replace('text-', 'bg-')}`}></div>
                        <span className={`text-sm font-medium ${deliveryInfo.color}`}>
                          {deliveryInfo.text}
                        </span>
                      </div>
                      {order.status === "delivered" && (
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star key={star} className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {orderItems.length > 2 && (
              <div className="text-sm text-gray-500 pt-2 border-t border-gray-100">
                +{orderItems.length - 2} more item{orderItems.length - 2 > 1 ? 's' : ''}
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-6 pt-4 border-t border-gray-100 flex flex-col sm:flex-row flex-wrap gap-2">
          <Link href={`/account/orders/${order.id}`}>
            <Button variant="outline" size="sm" className="text-pink-600 border-pink-600 hover:bg-pink-50">
              View Details
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </Link>
        
          {(order.status === "Processing" || order.status === "Shipped" || order.status === "Out for Delivery" || order.status === "Delivered") && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onTrackOrder(order)}
              className="text-green-600 border-green-600 hover:bg-green-50"
            >
              <Truck className="h-4 w-4 mr-1" />
              Track Order
            </Button>
          )}

          {order.status === "Delivered" && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onViewInvoice(order, orderItems || [])}
                className="text-blue-600 border-blue-600 hover:bg-blue-50"
              >
                <FileText className="h-4 w-4 mr-1" />
                View Invoice
              </Button>
              <Button variant="outline" size="sm">
                <RotateCcw className="h-4 w-4 mr-1" />
                Return/Exchange
              </Button>
              {orderItems && orderItems.length > 0 && (
                <Link href={`/product/${orderItems[0].product?.slug || orderItems[0].product?.id}`}>
                  <Button variant="outline" size="sm">
                    <RefreshCw className="h-4 w-4 mr-1" />
                    Buy Again
                  </Button>
                </Link>
              )}
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

const OrdersPage: React.FC = () => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [selectedOrderItems, setSelectedOrderItems] = useState<any[]>([]);
  const [isTrackingModalOpen, setIsTrackingModalOpen] = useState(false);
  const [trackingOrder, setTrackingOrder] = useState<Order | null>(null);


  const { data: orders, isLoading } = useQuery<Order[]>({
    queryKey: ["/api/orders"],
    queryFn: getQueryFn({ on401: "throw" }),
  });


  const handleViewInvoice = (order: Order, orderItems: any[]) => {
    setSelectedOrder(order);
    setSelectedOrderItems(orderItems);
    setIsInvoiceModalOpen(true);
  };

  const handleTrackOrder = (order: Order) => {
    setTrackingOrder(order);
    setIsTrackingModalOpen(true);
  };

  if (!user) return null;

  // Filter and sort orders
  const filteredOrders = React.useMemo(() => {
    if (!orders) return [];

    let filtered = orders.filter(order => {
      const matchesSearch = order.id.toString().includes(searchQuery) ||
        order.total.toString().includes(searchQuery);
      const matchesStatus = statusFilter === "all" || order.status === statusFilter;
      return matchesSearch && matchesStatus;
    });

    // Sort orders
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "newest":
          return new Date(b.createdAt || "").getTime() - new Date(a.createdAt || "").getTime();
        case "oldest":
          return new Date(a.createdAt || "").getTime() - new Date(b.createdAt || "").getTime();
        case "highest":
          return (b.total || 0) - (a.total || 0);
        case "lowest":
          return (a.total || 0) - (b.total || 0);
        default:
          return 0;
      }
    });

    return filtered;
  }, [orders, searchQuery, statusFilter, sortBy]);

  // Pagination logic
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedOrders = filteredOrders.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const getStatusIcon = (status: string) => {
    const icons = {
      "Order Placed": <Clock className="h-4 w-4" />,
      "Processing": <RefreshCw className="h-4 w-4" />,
      "Shipped": <Truck className="h-4 w-4" />,
      "Out for Delivery": <Truck className="h-4 w-4" />,
      "Delivered": <CheckCircle className="h-4 w-4" />,
    };
    return icons[status as keyof typeof icons] || <Package className="h-4 w-4" />;
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      "Order Placed": { color: "bg-blue-50 text-blue-700 border-blue-200", label: "Order Placed" },
      "Processing": { color: "bg-orange-50 text-orange-700 border-orange-200", label: "Processing" },
      "Shipped": { color: "bg-purple-50 text-purple-700 border-purple-200", label: "Shipped" },
      "Out for Delivery": { color: "bg-yellow-50 text-yellow-700 border-yellow-200", label: "Out for Delivery" },
      "Delivered": { color: "bg-green-50 text-green-700 border-green-200", label: "Delivered" },
    };

    const config = statusConfig[status as keyof typeof statusConfig] ||
      { color: "bg-gray-50 text-gray-700 border-gray-200", label: status };

    return (
      <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${config.color}`}>
        {getStatusIcon(status)}
        {config.label}
      </div>
    );
  };

  const orderStats = React.useMemo(() => {
    if (!orders) return { total: 0, delivered: 0, processing: 0, cancelled: 0 };

    return {
      total: orders.length,
      delivered: orders.filter(o => o.status === "delivered").length,
      processing: orders.filter(o => o.status === "processing" || o.status === "shipped").length,
      cancelled: orders.filter(o => o.status === "cancelled").length,
    };
  }, [orders]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <Link href="/account">
            <Button variant="ghost" className="text-gray-600 hover:text-gray-900 p-0">
              <ArrowLeft className="mr-2 h-5 w-5" />
              Back to Account
            </Button>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-2">My Orders</h1>

          {/* Order Stats */}
          {/* <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">{orderStats.total}</div>
                <div className="text-sm text-gray-500">Total Orders</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{orderStats.delivered}</div>
                <div className="text-sm text-gray-500">Delivered</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{orderStats.processing}</div>
                <div className="text-sm text-gray-500">In Progress</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">{orderStats.cancelled}</div>
                <div className="text-sm text-gray-500">Cancelled</div>
              </div>
            </div> */}
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        {/* Search and Filters */}
        <div className="bg-white rounded-lg border p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search by order number or amount..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Orders</SelectItem>
                <SelectItem value="Order Placed">Order Placed</SelectItem>
                <SelectItem value="Processing">Processing</SelectItem>
                <SelectItem value="Shipped">Shipped</SelectItem>
                <SelectItem value="Out for Delivery">Out for Delivery</SelectItem>
                <SelectItem value="Delivered">Delivered</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="oldest">Oldest First</SelectItem>
                <SelectItem value="highest">Highest Amount</SelectItem>
                <SelectItem value="lowest">Lowest Amount</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Orders List */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : filteredOrders.length > 0 ? (
          <>
            <div className="space-y-6">
              {paginatedOrders.map((order) => (
                <OrderCard key={order.id} order={order} onViewInvoice={handleViewInvoice} onTrackOrder={handleTrackOrder} />
              ))}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="bg-white rounded-lg border p-4 mt-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center text-sm text-gray-700">
                    <span>
                      Showing {startIndex + 1} to {Math.min(endIndex, filteredOrders.length)} of {filteredOrders.length} orders
                    </span>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Previous
                    </Button>

                    <div className="flex space-x-1">
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                        <Button
                          key={page}
                          variant={currentPage === page ? "default" : "outline"}
                          size="sm"
                          className="min-w-[40px]"
                          onClick={() => handlePageChange(page)}
                        >
                          {page}
                        </Button>
                      ))}
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                    >
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="bg-white rounded-lg border">
            <div className="flex flex-col items-center py-12">
              <PackageSearch className="h-16 w-16 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {searchQuery || statusFilter !== "all" ? "No matching orders found" : "No orders yet"}
              </h3>
              <p className="text-gray-600 mb-6 text-center max-w-md">
                {searchQuery || statusFilter !== "all"
                  ? "Try adjusting your search or filters to find what you're looking for."
                  : "Start shopping to see your orders here. We'll keep track of everything for you."}
              </p>
              {(!searchQuery && statusFilter === "all") && (
                <Link href="/products">
                  <Button className="bg-pink-600 hover:bg-pink-700">
                    Start Shopping
                  </Button>
                </Link>
              )}
              {(searchQuery || statusFilter !== "all") && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearchQuery("");
                    setStatusFilter("all");
                  }}
                >
                  Clear Filters
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Invoice Modal */}
        {selectedOrder && selectedOrderItems && (
          <InvoiceModal
            isOpen={isInvoiceModalOpen}
            onClose={() => {
              setIsInvoiceModalOpen(false);
              setSelectedOrder(null);
              setSelectedOrderItems([]);
            }}
            order={selectedOrder}
            orderItems={selectedOrderItems}
          />
        )}

        {/* Tracking Modal */}
        {trackingOrder && (
          <OrderTrackingModal
            isOpen={isTrackingModalOpen}
            onClose={() => {
              setIsTrackingModalOpen(false);
              setTrackingOrder(null);
            }}
            trackingNumber={`MYT${trackingOrder.id}903306`}
            orderNumber={trackingOrder.id.toString()}
            currentStatus={trackingOrder.status || "Order Placed"}
            checkpoints={(() => {
              const orderDate = trackingOrder.createdAt ? new Date(trackingOrder.createdAt) : new Date();
             
              const checkpoints = [];

              const statusFlow = [
                "Order Placed",
                "Processing",
                "Shipped",
                "Out for Delivery",
                "Delivered"
              ];

              const currentIndex = statusFlow.indexOf(trackingOrder.status || "Order Placed");

              // Only show statuses up to the current status (inclusive)
              const relevantStatuses = statusFlow.slice(0, currentIndex + 1);

              relevantStatuses.forEach((statusName, index) => {
                const isCompleted = index < currentIndex;
                const isActive = index === currentIndex;

                // Calculate timestamps based on order creation date
                // const hoursOffset = index * 24; // 24 hours between each status
                // // const timestamp = new Date(orderDate.getTime() + (hoursOffset * 60 * 60 * 1000));
                // const timestamp = new Date(orderDate.getTime() + (hoursOffset * 60 * 60 * 1000));

               

                const descriptions = {
                  "Order Placed": "Order confirmed and received",
                  "Processing": "Order is being prepared",
                  "Shipped": "Package dispatched from warehouse",
                  "Out for Delivery": "Package out for delivery",
                  "Delivered": "Package delivered successfully"
                };
                const allDetails = JSON.parse(trackingOrder.orderStatusDetails);
               
                checkpoints.push({
                  id: (index + 1).toString(),
                  timestamp: allDetails[statusName]
                    ? new Date(allDetails[statusName]).toISOString()
                    : new Date(trackingOrder.createdAt).toISOString(),
                  status: statusName,
                  location: index >= 2 ? "Distribution Center" : "Warehouse",
                  description: descriptions[statusName as keyof typeof descriptions],
                  isCompleted,
                  isActive,
                  orderPlaced:trackingOrder.createdAt
                });
              });

              return checkpoints.reverse();
            })()}
          />
        )}






        {/* adding this code to make this dynamic */}
        {/* end making dynamci code */}
      </div>
    </div>
  );
};

export default OrdersPage;
