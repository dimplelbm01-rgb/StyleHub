import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { getQueryFn, apiRequest, queryClient } from '@/lib/queryClient';
import { Order, OrderItem } from '@shared/schema';
import { useToast } from '@/hooks/use-toast';
import { formatPrice } from '@/lib/utils';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Truck, Package } from 'lucide-react';

interface OrderDetailProps {
  orderId: number;
  open: boolean;
  onClose: () => void;
}

const OrderDetail: React.FC<OrderDetailProps> = ({ orderId, open, onClose }) => {
  const { toast } = useToast();
  const [status, setStatus] = useState<string>('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [carrierSlug, setCarrierSlug] = useState('');
  const [showTrackingForm, setShowTrackingForm] = useState(false);

  // Fetch order details
  const { data: order, isLoading: orderLoading } = useQuery<Order>({
    queryKey: [`/api/admin/orders/${orderId}`],
    queryFn: getQueryFn({ on401: 'throw' }),
    enabled: !!orderId && open,
  });

  // Fetch order items
  const { data: orderItems = [], isLoading: itemsLoading } = useQuery<OrderItem[]>({
    queryKey: [`/api/admin/orders/${orderId}/items`],
    queryFn: getQueryFn({ on401: 'throw' }),
    enabled: !!orderId && open,
  });

  // Update order status mutation
  const updateStatusMutation = useMutation({
    mutationFn: async (status: string) => {
      const res = await apiRequest(
        'PATCH', 
        `/api/admin/orders/${orderId}`, 
        { status }
      );
      return res.json();
    },
    onSuccess: () => {
      // Invalidate all order-related caches across all interfaces
      queryClient.invalidateQueries({ queryKey: ['/api/admin/orders'] });
      queryClient.invalidateQueries({ queryKey: [`/api/admin/orders/${orderId}`] });
      queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
      queryClient.invalidateQueries({ queryKey: [`/api/orders/${orderId}`] });
      queryClient.invalidateQueries({ queryKey: ['/api/vendor/orders'] });
      queryClient.invalidateQueries({ queryKey: [`/api/vendor/orders/${orderId}`] });
      toast({
        title: 'Order updated',
        description: 'Order status has been updated successfully',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: `Failed to update order: ${error.message}`,
        variant: 'destructive',
      });
    },
  });

  // Create tracking mutation
  const createTrackingMutation = useMutation({
    mutationFn: async (trackingData: { trackingNumber: string; carrierSlug: string }) => {
      const res = await apiRequest(
        'POST', 
        '/api/tracking/create', 
        {
          orderId,
          trackingNumber: trackingData.trackingNumber,
          slug: trackingData.carrierSlug,
        }
      );
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Tracking Created",
        description: "Tracking information has been created successfully.",
      });
      setShowTrackingForm(false);
      setTrackingNumber('');
      setCarrierSlug('');
      queryClient.invalidateQueries({ queryKey: [`/api/admin/orders/${orderId}`] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create tracking information.",
        variant: "destructive",
      });
    },
  });

  // Handle status change
  const handleStatusChange = () => {
    if (status) {
      updateStatusMutation.mutate(status);
    }
  };

  // Handle tracking creation
  const handleCreateTracking = () => {
    if (trackingNumber && carrierSlug) {
      createTrackingMutation.mutate({ trackingNumber, carrierSlug });
    }
  };

  React.useEffect(() => {
    if (order && order.status) {
      setStatus(order.status);
    }
  }, [order]);

  const isLoading = orderLoading || itemsLoading;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Order Details</DialogTitle>
          <DialogDescription>
            View and manage order #{orderId}
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="py-12 flex justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : !order ? (
          <div className="py-8 text-center">
            <p>Order not found or you don't have permission to view it.</p>
            <Button onClick={onClose} className="mt-4">Close</Button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Order Information</CardTitle>
                </CardHeader>
                <CardContent>
                  <dl className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <dt className="font-medium">Order ID:</dt>
                      <dd>{order.id}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium">Date:</dt>
                      <dd>{new Date(order.createdAt).toLocaleDateString()}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium">Total:</dt>
                      <dd className="font-bold">{formatPrice(order.total)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium">Payment Method:</dt>
                      <dd>{order.paymentMethod}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="font-medium">Payment Status:</dt>
                      <dd className={order.paymentStatus === 'paid' ? 'text-green-600' : 'text-red-600'}>
                        {order.paymentStatus || 'Unknown'}
                      </dd>
                    </div>
                  </dl>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Shipping Details</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    <p className="font-medium">Shipping Address:</p>
                    <p className="whitespace-pre-line">{order.shippingAddress}</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Order Items</CardTitle>
                <CardDescription>Products in this order</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="border rounded-md divide-y">
                  {orderItems.length > 0 ? (
                    orderItems.map((item) => (
                      <div key={item.id} className="p-4 flex justify-between items-center">
                        <div className="flex-1">
                          <p className="font-medium">Product #{item.productId}</p>
                          <div className="text-sm text-muted-foreground">
                            {item.variantColor && <span>Color: {item.variantColor}, </span>}
                            {item.variantSize && <span>Size: {item.variantSize}, </span>}
                            <span>Qty: {item.quantity}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">{formatPrice(item.price)}</p>
                          <p className="text-sm text-muted-foreground">
                            Total: {formatPrice(item.price * item.quantity)}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="p-4 text-center text-muted-foreground">No items found for this order</p>
                  )}
                </div>
              </CardContent>
              <CardFooter className="flex justify-between border-t pt-6">
                <div className="flex items-center gap-4">
                  <div className="font-medium">Status:</div>
                  <Select value={status} onValueChange={setStatus}>
                    <SelectTrigger className="w-[180px]">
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
                  <Button 
                    variant="outline" 
                    onClick={handleStatusChange}
                    disabled={updateStatusMutation.isPending || status === order.status}
                  >
                    {updateStatusMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Updating...
                      </>
                    ) : (
                      'Update Status'
                    )}
                  </Button>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Order Total</p>
                  <p className="text-2xl font-bold">{formatPrice(order.total)}</p>
                </div>
              </CardFooter>
            </Card>

            {/* Tracking Management Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Truck className="h-5 w-5" />
                  Tracking Management
                </CardTitle>
                <CardDescription>
                  Assign delivery agent and create tracking information
                </CardDescription>
              </CardHeader>
              <CardContent>
                {!showTrackingForm ? (
                  <div className="text-center py-6">
                    <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground mb-4">
                      No tracking information assigned to this order
                    </p>
                    <Button onClick={() => setShowTrackingForm(true)}>
                      <Truck className="h-4 w-4 mr-2" />
                      Assign Delivery Agent
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="trackingNumber">Tracking Number</Label>
                        <Input
                          id="trackingNumber"
                          value={trackingNumber}
                          onChange={(e) => setTrackingNumber(e.target.value)}
                          placeholder="Enter tracking number"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="carrier">Delivery Agent</Label>
                        <Select value={carrierSlug} onValueChange={setCarrierSlug}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select delivery agent" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              <SelectLabel>Popular Carriers</SelectLabel>
                              <SelectItem value="dhl">DHL Express</SelectItem>
                              <SelectItem value="fedex">FedEx</SelectItem>
                              <SelectItem value="ups">UPS</SelectItem>
                              <SelectItem value="usps">USPS</SelectItem>
                              <SelectItem value="aramex">Aramex</SelectItem>
                              <SelectItem value="tnt">TNT</SelectItem>
                              <SelectItem value="dpd">DPD</SelectItem>
                              <SelectItem value="gls">GLS</SelectItem>
                              <SelectItem value="hermes">Hermes</SelectItem>
                              <SelectItem value="chronopost">Chronopost</SelectItem>
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        onClick={handleCreateTracking}
                        disabled={!trackingNumber || !carrierSlug || createTrackingMutation.isPending}
                      >
                        {createTrackingMutation.isPending ? (
                          <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        ) : (
                          <Truck className="h-4 w-4 mr-2" />
                        )}
                        Create Tracking
                      </Button>
                      <Button 
                        variant="outline" 
                        onClick={() => {
                          setShowTrackingForm(false);
                          setTrackingNumber('');
                          setCarrierSlug('');
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default OrderDetail;