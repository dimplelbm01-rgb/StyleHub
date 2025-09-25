import React, { useState, useEffect } from "react";
import { useRoute } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { getQueryFn, apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Order, OrderItem } from "@shared/schema";
import { formatPrice, formatDate } from "@/lib/utils";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Loader2,
  ChevronLeft,
  FileText,
  Package,
  User,
  MapPin,
  Calendar,
  CreditCard,
  Truck,
  Printer,
  X,
  Edit,
  Mail,
} from "lucide-react";
import { Link } from "wouter";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import InvoiceModal from "@/components/admin/invoice-modal";
import EmailDialog from "@/components/ui/email-dialog";

const OrderDetailPage: React.FC = () => {
  const [, params] = useRoute("/admin/orders/:id");
  const orderId = params?.id ? parseInt(params.id) : null;
  const { toast } = useToast();
  const [status, setStatus] = useState<string>("");
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [isEmailDialogOpen, setIsEmailDialogOpen] = useState(false);
  const [productDetails, setProductDetails] = useState<Record<number, any>>({});
  const [productsLoading, setProductsLoading] = useState(false);
  const [userDetails, setUserDetails] = useState<any>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
     const [reason, setReason] = useState("");

  // Fetch order details
  const { data: order, isLoading: orderLoading } = useQuery<Order>({
    queryKey: [`/api/admin/orders/${orderId}`],
    queryFn: getQueryFn({ on401: "throw" }),
    enabled: !!orderId,
  });

  // Fetch order items
  const { data: orderItems = [], isLoading: itemsLoading } = useQuery<
    OrderItem[]
  >({
    queryKey: [`/api/admin/orders/${orderId}/items`],
    queryFn: getQueryFn({ on401: "throw" }),
    enabled: !!orderId,
  });

  // Update order status mutation
  const updateStatusMutation = useMutation({
    mutationFn: async (newStatus: string) => {
      if (!orderId) throw new Error("Order ID is required");
      return apiRequest("PATCH", `/api/admin/orders/${orderId}`, {
        status: newStatus,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/orders"] });
      queryClient.invalidateQueries({
        queryKey: [`/api/admin/orders/${orderId}`],
      });
      toast({
        title: "Order status updated",
        description: `Order #${orderId} status has been updated to ${status}`,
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

  // Cancel order mutation
  // const cancelOrderMutation = useMutation({
  //   mutationFn: async () => {
  //     if (!orderId) throw new Error("Order ID is required");
  //     return apiRequest("POST", `/api/admin/orders/${orderId}/cancel`, {});
  //   },
  //   onSuccess: () => {
  //     queryClient.invalidateQueries({ queryKey: ["/api/admin/orders"] });
  //     queryClient.invalidateQueries({
  //       queryKey: [`/api/admin/orders/${orderId}`],
  //     });
  //     toast({
  //       title: "Order cancelled",
  //       description: `Order #${orderId} has been cancelled successfully`,
  //     });
  //   },
  //   onError: (error: Error) => {
  //     toast({
  //       title: "Error",
  //       description: `Failed to cancel order: ${error.message}`,
  //       variant: "destructive",
  //     });
  //   },
  // });

   const cancelOrderMutation = useMutation({
    mutationFn: async () => {
      if (!orderId) throw new Error("Order ID is required");
      return apiRequest("PATCH", `/api/admin/orders/${orderId}/cancel`, {
        reason, // send reason to API
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/orders"] });
      queryClient.invalidateQueries({
        queryKey: [`/api/admin/orders/${orderId}`],
      });
      toast({
        title: "Order cancelled",
        description: `Order #${orderId} has been cancelled successfully`,
      });
      setIsModalOpen(false);
      setReason("");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: `Failed to cancel order: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  // Send invoice mutation
  const sendInvoiceMutation = useMutation({
    mutationFn: async (emailAddress: string) => {
      if (!orderId) throw new Error("Order ID is required");
      return apiRequest("POST", `/api/admin/orders/${orderId}/send-invoice`, {
        email: emailAddress,
      });
    },
    onSuccess: () => {
      toast({
        title: "Invoice sent",
        description: `Invoice for order #${orderId} has been sent successfully`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: `Failed to send invoice: ${error.message}`,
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

  // Fetch user details when order is loaded
  useEffect(() => {
    if (order?.userId) {
      const fetchUserDetails = async () => {
        try {
          const response = await fetch(`/api/admin/users/${order.userId}`, {
            credentials: "include",
          });
          if (response.ok) {
            const userData = await response.json();
            setUserDetails(userData);
          }
        } catch (error) {
          console.error("Error fetching user details:", error);
        }
      };

      fetchUserDetails();
    }
  }, [order?.userId]);

  // Fetch product details for order items
  useEffect(() => {
    if (orderItems?.length) {
      setProductsLoading(true);
      const fetchProductDetails = async () => {
        try {
          const productMap: Record<number, any> = {};

          for (const item of orderItems) {
            try {
              const response = await fetch(
                `/api/products/id/${item.productId}`,
              );
              if (response.ok) {
                const product = await response.json();
                productMap[item.productId] = product;
              }
            } catch (error) {
              console.error(`Error fetching product ${item.productId}:`, error);
              // Fallback to basic info
              productMap[item.productId] = {
                id: item.productId,
                name: `Product #${item.productId}`,
                images: [],
              };
            }
          }

          setProductDetails(productMap);
        } catch (error) {
          console.error("Error fetching product details:", error);
        } finally {
          setProductsLoading(false);
        }
      };

      fetchProductDetails();
    }
  }, [orderItems]);


  // when status changes
const handleSelectChange = (value: string) => {
  if (value === "Cancelled") {
    // open modal instead of directly setting status
    setIsModalOpen(true);
  } else {
    setStatus(value);
  }
};
  // Handle status change
  const handleStatusChange = () => {
    if (status && order?.status !== status) {
      updateStatusMutation.mutate(status);
    }
  };

  

  // Generate packing slip HTML
  const generatePackingSlipHTML = (order: Order, orderItems: OrderItem[]) => {
    const itemsHTML = orderItems
      .map((item) => {
        const product = productDetails[item.productId];
        return `
        <tr>
          <td style="padding: 8px; border-bottom: 1px solid #ddd;">${product?.name || `Product #${item.productId}`}</td>
          <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: center;">${item.variantSize || "N/A"}</td>
          <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: center;">${item.variantColor || "N/A"}</td>
          <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: center;">${item.quantity}</td>
          <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: right;">${formatPrice(item.price)}</td>
        </tr>`;
      })
      .join("");

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Packing-Slip-Order-${order.id}</title>
          <style>
            @media print {
              body { margin: 0; }
              @page { margin: 0.5in; size: A4; }
            }
            body { 
              font-family: Arial, sans-serif; 
              margin: 0; 
              padding: 20px;
              color: #000;
              background: white;
              font-size: 12px;
            }
            .header {
              border-bottom: 2px solid #000;
              padding-bottom: 20px;
              margin-bottom: 20px;
            }
            .company-info {
              text-align: center;
              margin-bottom: 20px;
            }
            .company-name {
              font-size: 24px;
              font-weight: bold;
              margin-bottom: 5px;
            }
            .order-info {
              display: flex;
              justify-content: space-between;
              margin-bottom: 20px;
            }
            .order-details, .shipping-info {
              width: 48%;
            }
            .section-title {
              font-weight: bold;
              font-size: 14px;
              margin-bottom: 10px;
              color: #333;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 20px;
            }
            th {
              background-color: #f5f5f5;
              padding: 12px 8px;
              text-align: left;
              border-bottom: 2px solid #ddd;
              font-weight: bold;
            }
            .total-section {
              margin-top: 20px;
              text-align: right;
            }
            .total-row {
              margin: 5px 0;
            }
            .grand-total {
              font-size: 16px;
              font-weight: bold;
              border-top: 2px solid #000;
              padding-top: 10px;
              margin-top: 10px;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="company-info">
              <div class="company-name">PACKING SLIP</div>
              <div>Order #${order.id}</div>
            </div>
          </div>

          <div class="order-info" style="display: flex; justify-content: space-between;">
            <div class="order-details">
              <div class="section-title">Order Information</div>
              <div><strong>Order ID:</strong> #${order.id}</div>
              <div><strong>Order Date:</strong> ${formatDate(order.createdAt)}</div>
              <div><strong>Status:</strong> ${order.status}</div>
              <div><strong>Payment Method:</strong> ${order.paymentMethod}</div>
            </div>

            <div class="shipping-info">
              <div class="section-title">Shipping Address</div>
              <div style="white-space: pre-line;">${order.shippingAddress}</div>
            </div>
          </div>

          <div class="section-title">Items to Pack</div>
          <table>
            <thead>
              <tr>
                <th>Product Name</th>
                <th style="text-align: center;">Size</th>
                <th style="text-align: center;">Color</th>
                <th style="text-align: center;">Quantity</th>
                <th style="text-align: right;">Price</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHTML}
            </tbody>
          </table>

          <div class="total-section">
            <div class="total-row">Subtotal: ${formatPrice(order?.subtotal)}</div>
            <div class="total-row">Tax: ${formatPrice(order?.tax)}</div>
            <div class="grand-total">Total: ${formatPrice(order?.total)}</div>
          </div>

          <div style="margin-top: 40px; text-align: center; font-size: 10px; color: #666;">
            <p>This is a computer generated packing slip.</p>
            <p>Please verify all items before shipping.</p>
          </div>
        </body>
      </html>
    `;
  };

  // Handle print packing slip
  const handlePrintPackingSlip = () => {
    if (!order || !orderItems) return;

    try {
      const packingSlipHTML = generatePackingSlipHTML(order, orderItems);

      // Create a print window with the packing slip
      const printWindow = window.open("", "_blank");
      if (printWindow) {
        printWindow.document.write(packingSlipHTML);
        printWindow.document.close();

        // Wait for content to load then print
        printWindow.onload = () => {
          printWindow.focus();
          printWindow.print();
        };

        toast({
          title: "Packing slip generated",
          description: `Generated packing slip for order #${order.id}`,
        });
      }
    } catch (error) {
      console.error("Error generating packing slip:", error);
      toast({
        title: "Print failed",
        description: "Failed to generate packing slip. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Handle cancel order
  const handleCancelOrder = () => {
    if (!order) return;

    if (order.status === "Delivered" || order.status === "Cancelled") {
      toast({
        title: "Cannot cancel",
        description:
          "This order cannot be cancelled as it's already delivered or cancelled.",
        variant: "destructive",
      });
      return;
    }

    if (
      window.confirm(
        `Are you sure you want to cancel order #${order.id}? This action cannot be undone.`,
      )
    ) {
      cancelOrderMutation.mutate();
    }
  };

  // Handle send invoice
  const handleSendInvoice = () => {
    if (!order) return;
    setIsEmailDialogOpen(true);
  };

  // Handle email dialog send
  const handleEmailSend = (email: string) => {
    sendInvoiceMutation.mutate(email);
    setIsEmailDialogOpen(false);
  };

  const getStatusBadge = (status: string) => {
    const statusColors: Record<string, string> = {
      "Order Placed": "bg-blue-100 text-blue-700 border-blue-200",
      Processing: "bg-orange-100 text-orange-700 border-orange-200",
      Shipped: "bg-purple-100 text-purple-700 border-purple-200",
      "Out for Delivery": "bg-yellow-100 text-yellow-700 border-yellow-200",
      Delivered: "bg-green-100 text-green-700 border-green-200",
      Cancelled: "bg-red-100 text-red-700 border-red-200",
    };

    return (
      <Badge
        className={`${
          statusColors[status] || "bg-gray-100 text-gray-700 border-gray-200"
        } px-3 py-1 text-sm font-medium border`}
        variant="outline"
      >
        {status}
      </Badge>
    );
  };

  const getPaymentStatusBadge = (status: string) => {
    const paymentStatusColors: Record<string, string> = {
      paid: "bg-green-100 text-green-700 border-green-200",
      pending: "bg-yellow-100 text-yellow-700 border-yellow-200",
      unpaid: "bg-red-100 text-red-700 border-red-200",
      refunded: "bg-purple-100 text-purple-700 border-purple-200",
    };

    return (
      <Badge
        className={`${
          paymentStatusColors[status.toLowerCase()] ||
          "bg-gray-100 text-gray-700 border-gray-200"
        } px-3 py-1 text-sm font-medium border`}
        variant="outline"
      >
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const isLoading = orderLoading || itemsLoading || productsLoading;

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold mb-2">Order Not Found</h2>
        <p className="text-muted-foreground mb-6">
          The order you're looking for doesn't exist or you don't have
          permission to view it.
        </p>
        <Link href="/admin/orders">
          <Button variant="outline">
            <ChevronLeft className="mr-2 h-4 w-4" />
            Back to Orders
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7.5xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-3xl font-semibold text-gray-900 flex items-center">
              {" "}
              <Link href="/admin/orders">
                <Button className="bg-transpant border-0 h-unset p-unset">
                  <ChevronLeft className="text-[50px] text-black" />
                </Button>
              </Link>{" "}
              Order Details
            </h1>
            <p className="text-lg text-gray-600 mt-1">
              Order ID: <span className="font-semibold">#{order.id}</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button
            onClick={() => setIsInvoiceModalOpen(true)}
            variant="outline"
            className="flex items-center gap-2"
          >
            <FileText className="h-4 w-4" />
            View Invoice
          </Button>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="bg-white rounded-lg border p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Edit className="h-5 w-5" />
          Order Actions
        </h3>
        <div className="flex flex-wrap items-center gap-3">
          {/* Print Packing Slip */}
          <Button
            onClick={handlePrintPackingSlip}
            variant="outline"
            className="flex items-center gap-2 border-blue-200 text-blue-600 hover:bg-blue-50"
            disabled={!orderItems?.length}
          >
            <Printer className="h-4 w-4" />
            Print Packing Slip
          </Button>

          {/* Send Invoice */}
          <Button
            onClick={handleSendInvoice}
            variant="outline"
            className="flex items-center gap-2 border-green-200 text-green-600 hover:bg-green-50"
            disabled={sendInvoiceMutation.isPending}
          >
            {sendInvoiceMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Mail className="h-4 w-4" />
            )}
            {sendInvoiceMutation.isPending ? "Sending..." : "Send Invoice"}
          </Button>

          {/* Cancel Order */}
          {/* {order.status !== "Delivered" && order.status !== "Cancelled" && (
            <Button
              onClick={handleCancelOrder}
              variant="outline"
              className="flex items-center gap-2 border-red-200 text-red-600 hover:bg-red-50"
              disabled={cancelOrderMutation.isPending}
            >
              {cancelOrderMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <X className="h-4 w-4" />
              )}
              {cancelOrderMutation.isPending ? "Cancelling..." : "Cancel Order"}
            </Button>
          )} */}

                {/* Cancel Button */}
      {order.status !== "Delivered" && order.status !== "Cancelled" && (
        <Button
          onClick={() => setIsModalOpen(true)}
          variant="outline"
          className="flex items-center gap-2 border-red-200 text-red-600 hover:bg-red-50"
        >
          <X className="h-4 w-4" />
          Cancel Order
        </Button>
      )}

          {/* Quick Status Updates */}
          <div className="flex items-center gap-2 pl-4 border-l border-gray-200">
            <span className="text-sm text-gray-600">Quick Actions:</span>
            {order.status === "Order Placed" && (
              <Button
                onClick={() => {
                  setStatus("Processing");
                  updateStatusMutation.mutate("Processing");
                }}
                size="sm"
                className="bg-orange-600 hover:bg-orange-700 text-white"
                disabled={updateStatusMutation.isPending}
              >
                Mark Processing
              </Button>
            )}
            {(order.status === "Order Placed" ||
              order.status === "Processing") && (
              <Button
                onClick={() => {
                  setStatus("Shipped");
                  updateStatusMutation.mutate("Shipped");
                }}
                size="sm"
                className="bg-purple-600 hover:bg-purple-700 text-white"
                disabled={updateStatusMutation.isPending}
              >
                Mark Shipped
              </Button>
            )}
            {order.status === "Shipped" && (
              <Button
                onClick={() => {
                  setStatus("Out for Delivery");
                  updateStatusMutation.mutate("Out for Delivery");
                }}
                size="sm"
                className="bg-yellow-600 hover:bg-yellow-700 text-white"
                disabled={updateStatusMutation.isPending}
              >
                Out for Delivery
              </Button>
            )}
            {(order.status === "Shipped" ||
              order.status === "Out for Delivery") && (
              <Button
                onClick={() => {
                  setStatus("Delivered");
                  updateStatusMutation.mutate("Delivered");
                }}
                size="sm"
                className="bg-green-600 hover:bg-green-700 text-white"
                disabled={updateStatusMutation.isPending}
              >
                Mark Delivered
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Status and Thank You Message */}
      <div className="bg-white rounded-lg border p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <span className="text-lg font-medium text-gray-700">Status:</span>
            {getStatusBadge(order.status)}
          </div>
          <div className="text-sm text-gray-500">
            {formatDate(order.createdAt)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content - Order Items */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Items */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 font-[600]">
                <Package className="h-5 w-5" />
                Order Items
              </CardTitle>
            </CardHeader>
            <CardContent>
              {orderItems.length > 0 ? (
                <div className="space-y-4">
                  {orderItems.map((item) => {
                    const product = productDetails[item.productId];
                    const productImage = product?.images?.[0] || null;
                    const productName =
                      product?.name || `Product #${item.productId}`;

                    return (
                      <div
                        key={item.id}
                        className="flex items-start gap-4 p-4 border rounded-lg bg-gray-50"
                      >
                        <div className="w-20 h-20 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                          {productImage ? (
                            <img
                              src={productImage}
                              alt={productName}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gray-200">
                              <Package className="h-8 w-8 text-gray-400" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-gray-900 text-lg leading-tight mb-2">
                            {productName}
                          </h3>
                          {product?.description && (
                            <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                              {product.description}
                            </p>
                          )}
                          <div className="flex flex-wrap gap-2 mb-3">
                            {item.variantColor && (
                              <span className="inline-flex items-center px-2 py-1 rounded-md bg-blue-50 text-blue-700 text-xs font-medium">
                                Color: {item.variantColor}
                              </span>
                            )}
                            {item.variantSize && (
                              <span className="inline-flex items-center px-2 py-1 rounded-md bg-gray-100 text-gray-700 text-xs font-medium">
                                Size: {item.variantSize}
                              </span>
                            )}
                            <span className="inline-flex items-center px-2 py-1 rounded-md bg-green-50 text-green-700 text-xs font-medium">
                              Qty: {item.quantity}
                            </span>
                          </div>
                          {product?.brand && (
                            <div className="text-xs text-gray-500">
                              Brand: {product.brand}
                            </div>
                          )}
                        </div>
                        <div className="text-right">
                          <div className="font-semibold text-xl text-gray-900">
                            {formatPrice(item.price)}
                          </div>
                          <div className="text-sm text-gray-500 mt-1">
                            per item
                          </div>
                          <div className="font-semibold text-lg text-blue-600 mt-2">
                            Total: {formatPrice(item.price * item.quantity)}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-center py-6 text-muted-foreground">
                  No items found for this order
                </p>
              )}
            </CardContent>
          </Card>

          {/* Order Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>{formatPrice(order?.subtotal)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Shipping Charge</span>
                  <span>₹0.00</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Taxes</span>
                  <span>{formatPrice(order?.tax)}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-lg font-bold text-gray-900">
                  <span>Total</span>
                  <span>{formatPrice(order?.total)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Status Update Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Truck className="h-5 w-5" />
                Update Order Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <Select value={status} onValueChange={handleSelectChange}>
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Order Placed">Order Placed</SelectItem>
                    <SelectItem value="Processing">Processing</SelectItem>
                    <SelectItem value="Shipped">Shipped</SelectItem>
                    <SelectItem value="Out for Delivery">
                      Out for Delivery
                    </SelectItem>
                    <SelectItem value="Delivered">Delivered</SelectItem>
                    <SelectItem value="Cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  onClick={handleStatusChange}
                  disabled={
                    updateStatusMutation.isPending || status === order.status
                  }
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {updateStatusMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Updating...
                    </>
                  ) : (
                    "Update Status"
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar - Order Information */}
        <div className="space-y-6">
          {/* Order Information */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Calendar className="h-5 w-5" />
                Order Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="text-sm text-gray-600 font-medium mb-1">
                  Order Date:
                </div>
                <div className="text-gray-900 font-semibold">
                  {formatDate(order.createdAt)}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-600 font-medium mb-1">
                  Status:
                </div>
                <div>{getStatusBadge(order.status)}</div>
              </div>
              <div>
                <div className="text-sm text-gray-600 font-medium mb-1">
                  Payment Method:
                </div>
                <div className="text-gray-900 font-semibold">
                  {order.paymentMethod}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-600 font-medium mb-1">
                  Payment Status:
                </div>
                <div>{getPaymentStatusBadge(order.paymentStatus)}</div>
              </div>
              <Separator />
              <div>
                <div className="text-sm text-gray-600 font-medium mb-1">
                  Total Amount:
                </div>
                <div className="text-2xl font-semibold text-gray-900">
                  {formatPrice(order.total)}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Customer Information */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-lg">
                <User className="h-5 w-5" />
                Customer
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-sm text-gray-600">
                Order placed by customer
              </div>

              {/* Customer Information */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-3">
                  Customer Information
                </h4>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <User className="h-4 w-4 text-gray-400" />
                    <span className="text-gray-600">
                      {order.userId
                        ? `Customer ID: #${order.userId}`
                        : "Guest Customer"}
                    </span>
                  </div>
                  <div className="flex items-start gap-2 text-sm">
                    <MapPin className="h-4 w-4 text-gray-400 mt-0.5" />
                    <div>
                      <div className="font-medium text-gray-700 mb-1">
                        Shipping Address:
                      </div>
                      <div className="text-gray-600 whitespace-pre-line">
                        {order.shippingAddress}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Invoice Modal */}
      {order && orderItems && (
        <InvoiceModal
          isOpen={isInvoiceModalOpen}
          onClose={() => setIsInvoiceModalOpen(false)}
          order={order}
          orderItems={orderItems}
        />
      )}

      {/* Email Dialog */}
      <EmailDialog
        isOpen={isEmailDialogOpen}
        onClose={() => setIsEmailDialogOpen(false)}
        onSend={handleEmailSend}
        defaultEmail={userDetails?.email || ""}
        isLoading={sendInvoiceMutation.isPending}
        title="Send Invoice"
        description={`Send invoice for Order #${order?.id} to customer's email address:`}
      />

      {/* modal cancelled order */}
      {isModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
          <div className="bg-white rounded-2xl shadow-lg p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Cancel Order</h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Label + Textarea */}
            <label className="block text-sm font-medium mb-2">
              Enter your reason for cancellation
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full border rounded-lg p-2 text-sm focus:ring-2 focus:ring-red-400 focus:outline-none"
              rows={4}
              placeholder="Write your reason..."
            />

            {/* Actions */}
            <div className="flex justify-end gap-3 mt-6">
              <Button
                variant="outline"
                onClick={() => setIsModalOpen(false)}
                disabled={cancelOrderMutation.isPending}
              >
                Close
              </Button>
              <Button
                onClick={() => cancelOrderMutation.mutate()}
                disabled={cancelOrderMutation.isPending || !reason.trim()}
                className="bg-red-600 text-white hover:bg-red-700"
              >
                {cancelOrderMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Cancel Order"
                )}
              </Button>
            </div>
          </div>
        </div>
      )}

    </div>
    
  );
};

export default OrderDetailPage;
