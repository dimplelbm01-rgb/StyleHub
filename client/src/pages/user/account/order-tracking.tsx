import React from "react";
import { Link, useRoute } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { getQueryFn } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2 } from "lucide-react";
import OrderTracking from "@/components/tracking/order-tracking";

const OrderTrackingPage: React.FC = () => {
  const { user } = useAuth();
  const [match, params] = useRoute("/account/orders/:orderId/tracking");
  const orderId = params?.orderId ? parseInt(params.orderId) : null;

  const { data: order, isLoading } = useQuery({
    queryKey: [`/api/orders/${orderId}`],
    queryFn: getQueryFn({ on401: "throw" }),
    enabled: !!orderId,
  });

  if (!user) return null;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8">
          <div className="flex justify-center items-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center py-12">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Order Not Found</h1>
            <p className="text-gray-600 mb-6">The order you're looking for doesn't exist or you don't have permission to view it.</p>
            <Link href="/account/orders">
              <Button>Back to Orders</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-6">
          <Link href="/account/orders">
            <Button variant="ghost" className="text-gray-600 hover:text-gray-900 p-0 mb-4">
              <ArrowLeft className="mr-2 h-5 w-5" />
              Back to Orders
            </Button>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Track Order #{order.id}</h1>
          <p className="text-gray-600 mt-2">Track your order in real-time with detailed shipping updates</p>
        </div>

        {/* Order Tracking Component */}
        <OrderTracking orderId={order.id} orderStatus={order.status || "pending"} />
      </div>
    </div>
  );
};

export default OrderTrackingPage;