import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest, getQueryFn } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import {
  Truck,
  Package,
  MapPin,
  Clock,
  CheckCircle,
  AlertCircle,
  Loader2,
  RefreshCw,
  Plus,
  Eye,
} from "lucide-react";
import { formatDate } from "@/lib/utils";

interface TrackingInfo {
  id: number;
  orderId: number;
  trackingNumber: string;
  carrierName: string;
  tag: string;
  title: string;
  expected_delivery: string | null;
  delivered_at: string | null;
  last_updated_at: string | null;
  checkpoints: TrackingCheckpoint[];
}

interface TrackingCheckpoint {
  slug: string;
  city: string;
  created_at: string;
  location: string;
  country_name: string;
  message: string;
  country_iso3: string;
  tag: string;
  subtag: string;
  subtag_message: string;
  checkpoint_time: string;
  coordinates: number[];
  state: string;
  zip: string;
}

interface OrderTrackingProps {
  orderId: number;
  orderStatus: string;
}

const getStatusColor = (tag: string) => {
  switch (tag?.toLowerCase()) {
    case "delivered":
      return "bg-green-100 text-green-800 border-green-200";
    case "outfordelivery":
      return "bg-blue-100 text-blue-800 border-blue-200";
    case "intransit":
      return "bg-yellow-100 text-yellow-800 border-yellow-200";
    case "exception":
      return "bg-red-100 text-red-800 border-red-200";
    case "pending":
      return "bg-gray-100 text-gray-800 border-gray-200";
    default:
      return "bg-gray-100 text-gray-800 border-gray-200";
  }
};

const getStatusIcon = (tag: string) => {
  switch (tag?.toLowerCase()) {
    case "delivered":
      return <CheckCircle className="w-5 h-5 text-green-600" />;
    case "outfordelivery":
      return <Truck className="w-5 h-5 text-blue-600" />;
    case "intransit":
      return <Package className="w-5 h-5 text-yellow-600" />;
    case "exception":
      return <AlertCircle className="w-5 h-5 text-red-600" />;
    default:
      return <Clock className="w-5 h-5 text-gray-600" />;
  }
};

const formatTrackingStatus = (tag: string) => {
  switch (tag?.toLowerCase()) {
    case "delivered":
      return "Delivered";
    case "outfordelivery":
      return "Out for Delivery";
    case "intransit":
      return "In Transit";
    case "exception":
      return "Exception";
    case "inforeceived":
      return "Label Created";
    case "pending":
      return "Pending";
    default:
      return tag || "Unknown";
  }
};

const OrderTracking: React.FC<OrderTrackingProps> = ({ orderId, orderStatus }) => {
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showTrackingDetails, setShowTrackingDetails] = useState(false);
  const [trackingNumber, setTrackingNumber] = useState("");
  const [carrierSlug, setCarrierSlug] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch tracking information
  const { data: tracking, isLoading, error } = useQuery({
    queryKey: [`/api/tracking/${orderId}`],
    queryFn: getQueryFn({ on401: "throw" }),
    enabled: true,
  });

  // Create tracking mutation
  const createTrackingMutation = useMutation({
    mutationFn: async (data: { orderId: number; trackingNumber: string; carrierSlug: string }) => {
      return apiRequest({
        method: "POST",
        endpoint: "/api/tracking/create",
        body: data,
      });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Tracking created successfully",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/tracking/${orderId}`] });
      setShowCreateDialog(false);
      setTrackingNumber("");
      setCarrierSlug("");
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create tracking",
        variant: "destructive",
      });
    },
  });

  // Sync tracking mutation
  const syncTrackingMutation = useMutation({
    mutationFn: async (orderId: number) => {
      return apiRequest({
        method: "POST",
        endpoint: `/api/tracking/sync/${orderId}`,
      });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Tracking updated successfully",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/tracking/${orderId}`] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to sync tracking",
        variant: "destructive",
      });
    },
  });

  const handleCreateTracking = () => {
    if (!trackingNumber || !carrierSlug) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    createTrackingMutation.mutate({
      orderId,
      trackingNumber,
      carrierSlug,
    });
  };

  const handleSyncTracking = () => {
    syncTrackingMutation.mutate(orderId);
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin mr-2" />
            <span>Loading tracking information...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error && !tracking) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="w-5 h-5" />
            Order Tracking
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-6">
            <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-4">No tracking information available for this order.</p>
            <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
              <DialogTrigger asChild>
                <Button variant="outline">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Tracking
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Tracking Information</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="trackingNumber">Tracking Number</Label>
                    <Input
                      id="trackingNumber"
                      value={trackingNumber}
                      onChange={(e) => setTrackingNumber(e.target.value)}
                      placeholder="Enter tracking number"
                    />
                  </div>
                  <div>
                    <Label htmlFor="carrier">Carrier</Label>
                    <Select value={carrierSlug} onValueChange={setCarrierSlug}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select carrier" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ups">UPS</SelectItem>
                        <SelectItem value="fedex">FedEx</SelectItem>
                        <SelectItem value="usps">USPS</SelectItem>
                        <SelectItem value="dhl">DHL</SelectItem>
                        <SelectItem value="amazon">Amazon</SelectItem>
                        <SelectItem value="aramex">Aramex</SelectItem>
                        <SelectItem value="tnt">TNT</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={handleCreateTracking}
                      disabled={createTrackingMutation.isPending}
                    >
                      {createTrackingMutation.isPending ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Creating...
                        </>
                      ) : (
                        "Create Tracking"
                      )}
                    </Button>
                    <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                      Cancel
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!tracking) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5" />
            Order Tracking
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleSyncTracking}
              disabled={syncTrackingMutation.isPending}
            >
              {syncTrackingMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
            </Button>
            <Dialog open={showTrackingDetails} onOpenChange={setShowTrackingDetails}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <Eye className="w-4 h-4 mr-2" />
                  View Details
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Tracking Details</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm font-medium text-gray-600">Tracking Number</Label>
                      <p className="text-sm font-mono">{tracking.trackingNumber}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-gray-600">Carrier</Label>
                      <p className="text-sm">{tracking.carrierName}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-gray-600">Status</Label>
                      <Badge className={`${getStatusColor(tracking.tag)} text-xs`}>
                        {formatTrackingStatus(tracking.tag)}
                      </Badge>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-gray-600">Last Updated</Label>
                      <p className="text-sm">
                        {tracking.last_updated_at ? formatDate(tracking.last_updated_at) : "N/A"}
                      </p>
                    </div>
                  </div>
                  
                  {tracking.expected_delivery && (
                    <div>
                      <Label className="text-sm font-medium text-gray-600">Expected Delivery</Label>
                      <p className="text-sm">{formatDate(tracking.expected_delivery)}</p>
                    </div>
                  )}

                  {tracking.checkpoints && tracking.checkpoints.length > 0 && (
                    <div>
                      <Label className="text-sm font-medium text-gray-600 mb-2 block">
                        Tracking History
                      </Label>
                      <div className="space-y-3">
                        {tracking.checkpoints.map((checkpoint: TrackingCheckpoint, index: number) => (
                          <div key={index} className="flex gap-3 p-3 bg-gray-50 rounded-lg">
                            <div className="flex-shrink-0">
                              {getStatusIcon(checkpoint.tag)}
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-sm font-medium">
                                  {formatTrackingStatus(checkpoint.tag)}
                                </span>
                                <span className="text-xs text-gray-500">
                                  {formatDate(checkpoint.checkpoint_time)}
                                </span>
                              </div>
                              <p className="text-sm text-gray-600 mb-1">
                                {checkpoint.message}
                              </p>
                              {checkpoint.location && (
                                <div className="flex items-center gap-1 text-xs text-gray-500">
                                  <MapPin className="w-3 h-3" />
                                  {checkpoint.location}
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              {getStatusIcon(tracking.tag)}
              <div>
                <p className="font-medium">{formatTrackingStatus(tracking.tag)}</p>
                <p className="text-sm text-gray-600">Tracking: {tracking.trackingNumber}</p>
                <p className="text-sm text-gray-600">Carrier: {tracking.carrierName}</p>
              </div>
            </div>
            <Badge className={`${getStatusColor(tracking.tag)} text-xs`}>
              {formatTrackingStatus(tracking.tag)}
            </Badge>
          </div>

          {tracking.expected_delivery && (
            <div className="flex items-center gap-2 text-sm">
              <Clock className="w-4 h-4 text-gray-500" />
              <span className="text-gray-600">Expected delivery:</span>
              <span className="font-medium">{formatDate(tracking.expected_delivery)}</span>
            </div>
          )}

          {tracking.delivered_at && (
            <div className="flex items-center gap-2 text-sm text-green-600">
              <CheckCircle className="w-4 h-4" />
              <span>Delivered on {formatDate(tracking.delivered_at)}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default OrderTracking;