import React from "react";
import { Link, useRoute } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { getQueryFn } from "@/lib/queryClient";
import { Order, OrderItem, Product } from "@shared/schema";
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
import { Separator } from "@/components/ui/separator";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  ArrowLeft,
  Loader2,
  ChevronDown,
  ChevronUp,
  User,
  MapPin,
  CreditCard,
  Edit,
  Trash2,
} from "lucide-react";
import Invoice from "@/components/invoice";

const OrderDetailsPage: React.FC = () => {
  // Extract the order ID from the URL
  const [match, params] = useRoute("/account/orders/:id");
  const orderId = match ? params.id : "";
  // State for collapsible sections
  const [customerOpen, setCustomerOpen] = React.useState(true);
  const [customerInfoOpen, setCustomerInfoOpen] = React.useState(true);
  const [shippingOpen, setShippingOpen] = React.useState(true);
  const [billingOpen, setBillingOpen] = React.useState(true);

  // State for invoice view
  const [showInvoice, setShowInvoice] = React.useState(true);

  // Fetch the order details
  const { data: order, isLoading: orderLoading } = useQuery<Order>({
    queryKey: [`/api/orders/${orderId}`],
    queryFn: getQueryFn({ on401: "throw" }),
    enabled: !!orderId,
  });

  // Fetch the order items
  const { data: orderItems, isLoading: itemsLoading } = useQuery<OrderItem[]>({
    queryKey: [`/api/orders/${orderId}/items`],
    queryFn: getQueryFn({ on401: "throw" }),
    enabled: !!orderId,
  });

  // Fetch user details
  const { data: user, isLoading: userLoading } = useQuery<any>({
    queryKey: ["/api/user"],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  // Get product details and images
  const [productDetails, setProductDetails] = React.useState<
    Record<number, any>
  >({});
  const [productsLoading, setProductsLoading] = React.useState(false);
  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  React.useEffect(() => {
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

  const isLoading =
    orderLoading || itemsLoading || productsLoading || userLoading;

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-12">
              <h2 className="text-xl font-semibold mb-2">Order Not Found</h2>
              <p className="text-muted-foreground mb-6">
                The order you're looking for doesn't exist or you don't have
                permission to view it.
              </p>
              <Link href="/account/orders">
                <Button>Back to Orders</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">

          <Button type="button" variant="ghost" className="text-gray-600 hover:text-gray-900 p-0"  onClick={() => window.history.back(1)}>
            <ArrowLeft className="mr-2 h-5 w-5" />
            Back to Account
          </Button>

          <h1 className="text-2xl font-bold text-gray-900 mb-2">Your Order</h1>
          <div className="space-y-2">
            <p className="text-sm text-gray-600">
              <strong>Order ID:</strong> {order.id}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">
                  <strong>Status:</strong>
                </span>
                <Badge
                  variant={
                    order.status === "Delivered"
                      ? "default"
                      : order.status === "Shipped" ||
                        order.status === "Out for Delivery"
                        ? "secondary"
                        : order.status === "Processing"
                          ? "outline"
                          : "destructive"
                  }
                  className={
                    order.status === "Delivered"
                      ? "bg-green-100 text-green-800 border-green-200"
                      : order.status === "Shipped"
                        ? "bg-blue-100 text-blue-800 border-blue-200"
                        : order.status === "Out for Delivery"
                          ? "bg-yellow-100 text-yellow-800 border-yellow-200"
                          : order.status === "Processing"
                            ? "bg-orange-100 text-orange-800 border-orange-200"
                            : "bg-gray-100 text-gray-800 border-gray-200"
                  }
                >
                  {order.status || "Order Placed"}
                </Badge>
              </div>
            </div>
            <p
              className={`text-sm ${order?.status === "Cancelled" ? "text-red-600" : "text-green-600"
                }`}
            >
              {order?.status === "Cancelled"
                ? order?.reason
                : `Thank you. Your order has been ${order?.status}`}
            </p>

          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Product and Order Summary */}
          <div className="lg:col-span-2 space-y-6">
            {/* Product Items */}
            {orderItems && orderItems.length > 0 && (
              <Card className="border-gray-200">
                <CardContent className="p-6">
                  <div className="space-y-6">
                    {orderItems.map((item) => {
                      const product = productDetails[item.productId];
                      const productImage = product?.images?.[0] || null;
                      const productName =
                        product?.name || `Product #${item.productId}`;

                      return (
                        <div
                          key={item.id}
                          className="flex items-start space-x-4"
                        >
                          {/* Product Image */}
                          <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                            {productImage ? (
                              <img
                                src={productImage}
                                alt={productName}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-gray-200">
                                <span className="text-gray-400 text-xs">
                                  No Image
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Product Details */}
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start">
                              <div>
                                <h3 className="font-medium text-gray-900 mb-1">
                                  {productName}
                                </h3>
                                {item.variantColor && (
                                  <p className="text-sm text-gray-600 mb-1">
                                    <span className="font-medium">Color:</span>{" "}
                                    {item.variantColor}
                                    <span
                                      className="inline-block w-3 h-3 rounded-full ml-2 border border-gray-300"
                                      style={{
                                        backgroundColor:
                                          item.variantColor.toLowerCase(),
                                      }}
                                    ></span>
                                  </p>
                                )}
                                {item.variantSize && (
                                  <p className="text-sm text-gray-600">
                                    <span className="font-medium">Size:</span>{" "}
                                    {item.variantSize}
                                  </p>
                                )}
                              </div>
                              <div className="text-right">
                                <p className="font-semibold text-gray-900">
                                  {formatPrice(item.price)}
                                </p>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="text-red-500 hover:text-red-700 p-0 h-auto"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Order Summary */}
            <Collapsible defaultOpen={true}>
              <CollapsibleTrigger className="w-full">
                <Card className="border-gray-200">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-gray-900">
                        Order Summary
                      </h3>
                      <ChevronDown className="h-5 w-5 text-gray-500" />
                    </div>
                  </CardContent>
                </Card>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <Card className="border-gray-200 mt-2">
                  <CardContent className="p-6">
                    <div className="space-y-3">
                      {(() => {
                        const calculatedSubtotal =
                          orderItems?.reduce(
                            (sum, item) => sum + item.price * item.quantity,
                            0,
                          ) || 0;
                        const subtotal = order.subtotal || calculatedSubtotal;
                        const discount = order.discount || 0;
                        const shipping =
                          order.shipping !== undefined &&
                            order.shipping !== null
                            ? order.shipping
                            : subtotal > 50
                              ? 0
                              : 60.0;
                        const tax =
                          order.tax !== undefined && order.tax !== null
                            ? order.tax
                            : subtotal * 0.08;

                        return (
                          <>
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600">Subtotal</span>
                              <span className="text-gray-900">
                                {formatPrice(subtotal)}
                              </span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600">
                                Shipping Charge
                              </span>
                              <span className="text-gray-900">
                                {formatPrice(shipping)}
                              </span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600">Taxes</span>
                              <span className="text-gray-900">
                                {formatPrice(tax)}
                              </span>
                            </div>
                            {discount > 0 && (
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Discount</span>
                                <span className="text-green-600">
                                  -{formatPrice(discount)}
                                </span>
                              </div>
                            )}
                            <Separator className="my-2" />
                            <div className="flex justify-between font-semibold">
                              <span className="text-gray-900">Total</span>
                              <span className="text-gray-900">
                                {formatPrice(order.total)}
                              </span>
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  </CardContent>
                </Card>
              </CollapsibleContent>
            </Collapsible>
          </div>

          {/* Right Column - Customer Information */}
          <div className="space-y-4">
            {/* Order Information */}
            <Card className="border-gray-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-gray-500" />
                  Order Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-1 gap-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Order Date:</span>
                    <span className="text-sm font-medium">
                      {formatDate(order.createdAt)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Status:</span>
                    <Badge
                      variant="outline"
                      className={
                        order.status === "Delivered"
                          ? "bg-green-100 text-green-800 border-green-200"
                          : order.status === "Shipped"
                            ? "bg-blue-100 text-blue-800 border-blue-200"
                            : order.status === "Out for Delivery"
                              ? "bg-yellow-100 text-yellow-800 border-yellow-200"
                              : order.status === "Processing"
                                ? "bg-orange-100 text-orange-800 border-orange-200"
                                : "bg-gray-100 text-gray-800 border-gray-200"
                      }
                    >
                      {order.status || "Order Placed"}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">
                      Payment Method:
                    </span>
                    <Badge
                      variant="outline"
                      className="bg-blue-50 text-blue-700 border-blue-200"
                    >
                      {order.paymentMethod || "Credit Card"}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">
                      Payment Status:
                    </span>
                    <Badge
                      variant="outline"
                      className={
                        order.paymentStatus === "paid"
                          ? "bg-green-100 text-green-800 border-green-200"
                          : order.paymentStatus === "pending"
                            ? "bg-yellow-100 text-yellow-800 border-yellow-200"
                            : "bg-red-100 text-red-800 border-red-200"
                      }
                    >
                      {order.paymentStatus === "paid"
                        ? "Paid"
                        : order.paymentStatus === "pending"
                          ? "Pending"
                          : "Failed"}
                    </Badge>
                  </div>
                  <Separator className="my-2" />
                  <div className="flex justify-between items-center font-semibold">
                    <span className="text-sm text-gray-900">Total Amount:</span>
                    <span className="text-lg text-gray-900">
                      {formatPrice(order.total)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Customer */}
            <Collapsible open={customerOpen} onOpenChange={setCustomerOpen}>
              <CollapsibleTrigger className="w-full">
                <Card className="border-gray-200">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <User className="h-5 w-5 text-gray-500" />
                        <span className="font-medium text-gray-900">
                          Customer
                        </span>
                      </div>
                      {customerOpen ? (
                        <ChevronUp className="h-5 w-5 text-gray-500" />
                      ) : (
                        <ChevronDown className="h-5 w-5 text-gray-500" />
                      )}
                    </div>
                    {!customerOpen && user && (
                      <div className="mt-2 pl-8">
                        <p className="text-sm text-gray-600 flex items-center">
                          <User className="h-4 w-4 mr-1" />
                          {user.name || user.username || "John Smith"}
                        </p>
                        <p className="text-sm text-gray-500">1 Order</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <Card className="border-gray-200 mt-2">
                  <CardContent className="p-4">
                    <p className="text-sm text-gray-600">
                      Order placed by customer
                    </p>
                  </CardContent>
                </Card>
              </CollapsibleContent>
            </Collapsible>

            {/* Customer Information */}
            <Collapsible
              open={customerInfoOpen}
              onOpenChange={setCustomerInfoOpen}
            >
              <CollapsibleTrigger className="w-full">
                <Card className="border-gray-200">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-gray-900">
                        Customer Information
                      </span>
                      <div className="flex items-center space-x-2">
                        <Edit className="h-4 w-4 text-gray-500" />
                        {customerInfoOpen ? (
                          <ChevronUp className="h-5 w-5 text-gray-500" />
                        ) : (
                          <ChevronDown className="h-5 w-5 text-gray-500" />
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <Card className="border-gray-200 mt-2">
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-center space-x-2">
                      <User className="h-4 w-4 text-gray-500" />
                      <span className="text-sm text-gray-600">
                        {user?.email || "john.smith@gmail.com"}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-500">📞</span>
                      <span className="text-sm text-gray-600">
                        +91 94756 32098
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </CollapsibleContent>
            </Collapsible>

            {/* Shipping Address */}
            <Collapsible open={shippingOpen} onOpenChange={setShippingOpen}>
              <CollapsibleTrigger className="w-full">
                <Card className="border-gray-200">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-gray-900">
                        Shipping Address
                      </span>
                      <div className="flex items-center space-x-2">
                        <Edit className="h-4 w-4 text-gray-500" />
                        {shippingOpen ? (
                          <ChevronUp className="h-5 w-5 text-gray-500" />
                        ) : (
                          <ChevronDown className="h-5 w-5 text-gray-500" />
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <Card className="border-gray-200 mt-2">
                  <CardContent className="p-4 space-y-2">
                    <div className="flex items-center space-x-2">
                      <User className="h-4 w-4 text-gray-500" />
                      <span className="text-sm text-gray-600">John Smith</span>
                    </div>
                    <div className="text-sm text-gray-600 pl-6">
                      {order.shippingAddress ||
                        "123 Elm Street\nAnytown, USA 12345\nUnited States"}
                    </div>
                    <button className="text-sm text-blue-600 hover:text-blue-800 pl-6">
                      select on map
                    </button>
                  </CardContent>
                </Card>
              </CollapsibleContent>
            </Collapsible>

            {/* Billing Address */}
            <Collapsible open={billingOpen} onOpenChange={setBillingOpen}>
              <CollapsibleTrigger className="w-full">
                <Card className="border-gray-200">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-gray-900">
                        Billing Address
                      </span>
                      <div className="flex items-center space-x-2">
                        {billingOpen ? (
                          <ChevronUp className="h-5 w-5 text-gray-500" />
                        ) : (
                          <ChevronDown className="h-5 w-5 text-gray-500" />
                        )}
                      </div>
                    </div>
                    {!billingOpen && (
                      <p className="text-sm text-gray-500 mt-1">
                        Same as shipping address
                      </p>
                    )}
                  </CardContent>
                </Card>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <Card className="border-gray-200 mt-2">
                  <CardContent className="p-4">
                    <p className="text-sm text-gray-600">
                      Same as shipping address
                    </p>
                  </CardContent>
                </Card>
              </CollapsibleContent>
            </Collapsible>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailsPage;
