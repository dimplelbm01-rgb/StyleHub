import React, { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { getQueryFn, apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Order, OrderItem } from "@shared/schema";
import { formatPrice, formatDate } from "@/lib/utils";
import VendorLayout from "../layout";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { 
  Loader2, 
  ChevronLeft, 
  Package, 
  Truck, 
  CheckCircle, 
  XCircle, 
  Clock,
  User,
  MapPin,
  CreditCard,
  Calendar
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const VendorOrderDetailPage: React.FC = () => {
  const [, navigate] = useLocation();
  const [, params] = useRoute("/vendor/orders/:id");
  const orderId = params?.id ? parseInt(params.id) : null;
  const { toast } = useToast();
  const [status, setStatus] = useState<string>("");

  // Fetch order details
  const { data: order, isLoading: orderLoading } = useQuery<Order>({
    queryKey: [`/api/vendor/orders/${orderId}`],
    queryFn: getQueryFn({ on401: "throw" }),
    enabled: !!orderId,
  });

  // Fetch order items
  const { data: orderItems = [], isLoading: itemsLoading } = useQuery<
    OrderItem[]
  >({
    queryKey: [`/api/vendor/orders/${orderId}/items`],
    queryFn: getQueryFn({ on401: "throw" }),
    enabled: !!orderId,
  });

  // Update order status mutation
  const updateStatusMutation = useMutation({
    mutationFn: async (newStatus: string) => {
      if (!orderId) throw new Error("Order ID is required");
      return apiRequest("PATCH", `/api/vendor/orders/${orderId}`, {
        status: newStatus,
      });
    },
    onSuccess: (data, variables) => {
      // Invalidate all order-related caches across all interfaces
      queryClient.invalidateQueries({ queryKey: ["/api/vendor/orders"] });
      queryClient.invalidateQueries({ queryKey: [`/api/vendor/orders/${orderId}`] });
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      queryClient.invalidateQueries({ queryKey: [`/api/orders/${orderId}`] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/orders"] });
      queryClient.invalidateQueries({ queryKey: [`/api/admin/orders/${orderId}`] });
      toast({
        title: "Order status updated",
        description: `Order #${orderId} status has been updated to ${variables}`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: `Failed to update order status: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  // Set initial status when order is loaded
  useEffect(() => {
    if (order?.status) {
      setStatus(order.status);
    }
  }, [order]);

  // Handle status change
  const handleStatusChange = () => {
    if (status && order?.status !== status) {
      console.log('Updating order status from', order.status, 'to', status);
      updateStatusMutation.mutate(status);
    } else {
      console.log('Status update skipped - no change detected', { currentStatus: order?.status, newStatus: status });
    }
  };

  const getStatusBadge = (status: string) => {
    const statusColors: Record<string, string> = {
      "Order Placed": "bg-blue-100 text-blue-800",
      "Processing": "bg-orange-100 text-orange-800",
      "Shipped": "bg-purple-100 text-purple-800",
      "Out for Delivery": "bg-yellow-100 text-yellow-800",
      "Delivered": "bg-green-100 text-green-800",
    };

    const statusIcons: Record<string, React.ReactNode> = {
      "Order Placed": <Clock className="h-3 w-3 mr-1" />,
      "Processing": <Package className="h-3 w-3 mr-1" />,
      "Shipped": <Truck className="h-3 w-3 mr-1" />,
      "Out for Delivery": <Truck className="h-3 w-3 mr-1" />,
      "Delivered": <CheckCircle className="h-3 w-3 mr-1" />,
    };

    return (
      <Badge
        className={
          statusColors[status] || "bg-gray-100 text-gray-800"
        }
        variant="outline"
      >
        <div className="flex items-center">
          {statusIcons[status]}
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </div>
      </Badge>
    );
  };

  const getPaymentStatusBadge = (status: string) => {
    const paymentStatusColors: Record<string, string> = {
      paid: "bg-green-100 text-green-800",
      unpaid: "bg-red-100 text-red-800",
      refunded: "bg-purple-100 text-purple-800",
      pending: "bg-yellow-100 text-yellow-800",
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

  if (orderLoading || itemsLoading) {
    return (
      <VendorLayout>
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </VendorLayout>
    );
  }

  if (!order) {
    return (
      <VendorLayout>
        <div className="text-center py-8">
          <h2 className="text-2xl font-bold mb-4">Order not found</h2>
          <p className="text-muted-foreground mb-4">
            The order you're looking for doesn't exist or you don't have permission to view it.
          </p>
          <Button onClick={() => navigate("/vendor/orders")}>
            <ChevronLeft className="mr-2 h-4 w-4" />
            Back to Orders
          </Button>
        </div>
      </VendorLayout>
    );
  }

  const subtotal = orderItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  return (
    <VendorLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={() => navigate("/vendor/orders")}
              className="flex items-center gap-2"
            >
              <ChevronLeft className="h-4 w-4" />
              Back to Orders
            </Button>
            <div>
              <h1 className="text-2xl font-bold">Order #{order.id}</h1>
              <p className="text-muted-foreground">
                Created on {formatDate(order.createdAt)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {getStatusBadge(order.status)}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Order Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Items */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Order Items
                </CardTitle>
                <CardDescription>
                  {orderItems.length} item{orderItems.length !== 1 ? 's' : ''} in this order
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {orderItems.map((item, index) => (
                    <div key={index}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="w-16 h-16 bg-gray-100 rounded-md flex items-center justify-center">
                            {item.product?.images?.[0] ? (
                              <img
                                src={item.product.images[0]}
                                alt={item.product.name}
                                className="w-full h-full object-cover rounded-md"
                              />
                            ) : (
                              <Package className="h-6 w-6 text-gray-400" />
                            )}
                          </div>
                          <div>
                            <h3 className="font-medium">{item.product?.name || 'Product'}</h3>
                            <p className="text-sm text-muted-foreground">
                              SKU: {item.product?.sku || 'N/A'}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Quantity: {item.quantity}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">{formatPrice(item.price)}</p>
                          <p className="text-sm text-muted-foreground">
                            Total: {formatPrice(item.price * item.quantity)}
                          </p>
                        </div>
                      </div>
                      {index < orderItems.length - 1 && <Separator className="mt-4" />}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Order Status Management */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Truck className="h-5 w-5" />
                  Order Status
                </CardTitle>
                <CardDescription>
                  Update the fulfillment status of this order
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <Select value={status} onValueChange={setStatus}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Order Placed">Order Placed</SelectItem>
                        <SelectItem value="Processing">Processing</SelectItem>
                        <SelectItem value="Shipped">Shipped</SelectItem>
                        <SelectItem value="Out for Delivery">Out for Delivery</SelectItem>
                        <SelectItem value="Delivered">Delivered</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    onClick={handleStatusChange}
                    disabled={
                      updateStatusMutation.isPending || order.status === status
                    }
                  >
                    {updateStatusMutation.isPending && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    Update Status
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  Current status: {getStatusBadge(order.status)}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div className="space-y-6">
            {/* Customer Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Customer
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="font-medium">{order.customerName || 'N/A'}</p>
                  <p className="text-sm text-muted-foreground">{order.customerEmail || 'N/A'}</p>
                </div>
                <Separator />
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <MapPin className="h-4 w-4" />
                    <span className="font-medium">Shipping Address</span>
                  </div>
                  <p className="text-sm">{order.shippingAddress}</p>
                </div>
              </CardContent>
            </Card>

            {/* Payment Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Payment
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span>Status:</span>
                  {getPaymentStatusBadge(order.paymentStatus || 'pending')}
                </div>
                <Separator />
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Shipping:</span>
                    <span>{formatPrice(order.shippingCost || 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tax:</span>
                    <span>{formatPrice(order.tax || 0)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-bold">
                    <span>Total:</span>
                    <span>{formatPrice(order.total)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Order Timeline */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Timeline
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <div>
                      <p className="text-sm font-medium">Order placed</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                  </div>
                  {order.status !== 'pending' && (
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <div>
                        <p className="text-sm font-medium">Status updated</p>
                        <p className="text-xs text-muted-foreground">
                          Current: {order.status}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </VendorLayout>
  );
};

export default VendorOrderDetailPage;