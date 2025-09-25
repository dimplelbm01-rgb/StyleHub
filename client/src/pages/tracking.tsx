import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { 
  Package, 
  Truck, 
  MapPin, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  Search,
  ExternalLink
} from "lucide-react";
import { format } from "date-fns";

interface TrackingEvent {
  id: number;
  status: string;
  description: string;
  eventDate: string;
  location?: string;
  isPublic: boolean;
}

interface TrackingInfo {
  shipment: {
    id: number;
    orderId: number;
    trackingNumber: string;
    status: string;
    shippedAt: string;
    estimatedDeliveryAt: string;
    deliveredAt: string;
    carrier: {
      name: string;
      trackingUrlTemplate: string;
    };
    method: {
      name: string;
      estimatedDays: number;
    };
  };
  events: TrackingEvent[];
}

export default function TrackingPage() {
  const [trackingNumber, setTrackingNumber] = useState("");
  const [match, params] = useRoute("/track/:trackingNumber");
  
  // Set tracking number from URL parameter on load
  useEffect(() => {
    if (params?.trackingNumber) {
      setTrackingNumber(params.trackingNumber);
    }
  }, [params]);
  const [searchedTrackingNumber, setSearchedTrackingNumber] = useState("");

  const { data: trackingInfo, isLoading, error } = useQuery({
    queryKey: ['/api/tracking', searchedTrackingNumber],
    queryFn: async () => {
      if (!searchedTrackingNumber) return null;
      
      const response = await fetch(`/api/tracking/${searchedTrackingNumber}`);
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Tracking number not found');
        }
        throw new Error('Failed to fetch tracking information');
      }
      return response.json();
    },
    enabled: !!searchedTrackingNumber,
  });

  const handleSearch = () => {
    if (trackingNumber.trim()) {
      setSearchedTrackingNumber(trackingNumber.trim());
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
      case 'processing':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'shipped':
      case 'in_transit':
        return <Truck className="h-4 w-4 text-blue-500" />;
      case 'delivered':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'cancelled':
      case 'returned':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Package className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      pending: "outline",
      processing: "outline",
      shipped: "default",
      in_transit: "default",
      delivered: "secondary",
      cancelled: "destructive",
      returned: "destructive",
    };
    
    return (
      <Badge variant={variants[status.toLowerCase()] || "outline"} className="flex items-center gap-1">
        {getStatusIcon(status)}
        {status.replace('_', ' ').toUpperCase()}
      </Badge>
    );
  };

  const getCarrierTrackingUrl = (trackingNumber: string, template: string) => {
    return template.replace('{tracking_number}', trackingNumber);
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold">Track Your Package</h1>
          <p className="text-gray-600 mt-2">Enter your tracking number to get real-time updates</p>
        </div>

        {/* Search Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              Track Package
            </CardTitle>
            <CardDescription>
              Enter your tracking number to view the current status and history
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <Label htmlFor="tracking">Tracking Number</Label>
                <Input
                  id="tracking"
                  placeholder="Enter tracking number (e.g., TRK123456789)"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>
              <div className="flex items-end">
                <Button onClick={handleSearch} disabled={!trackingNumber.trim() || isLoading}>
                  {isLoading ? (
                    <>
                      <Clock className="mr-2 h-4 w-4 animate-spin" />
                      Searching...
                    </>
                  ) : (
                    <>
                      <Search className="mr-2 h-4 w-4" />
                      Track Package
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Error State */}
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {error.message}
            </AlertDescription>
          </Alert>
        )}

        {/* Tracking Results */}
        {trackingInfo && (
          <div className="space-y-6">
            {/* Package Overview */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Package className="h-5 w-5" />
                      Order #{trackingInfo.shipment.orderId}
                    </CardTitle>
                    <CardDescription>
                      Tracking Number: {trackingInfo.shipment.trackingNumber}
                    </CardDescription>
                  </div>
                  {getStatusBadge(trackingInfo.shipment.status)}
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Carrier</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="font-medium">{trackingInfo.shipment.carrier.name}</p>
                      {trackingInfo.shipment.carrier.trackingUrlTemplate && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => window.open(
                            getCarrierTrackingUrl(
                              trackingInfo.shipment.trackingNumber,
                              trackingInfo.shipment.carrier.trackingUrlTemplate
                            ),
                            '_blank'
                          )}
                        >
                          <ExternalLink className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                  
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Shipping Method</Label>
                    <p className="font-medium mt-1">{trackingInfo.shipment.method.name}</p>
                    <p className="text-sm text-gray-500">
                      {trackingInfo.shipment.method.estimatedDays} business days
                    </p>
                  </div>
                  
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Estimated Delivery</Label>
                    <p className="font-medium mt-1">
                      {trackingInfo.shipment.estimatedDeliveryAt
                        ? format(new Date(trackingInfo.shipment.estimatedDeliveryAt), "MMM dd, yyyy")
                        : "Not available"
                      }
                    </p>
                    {trackingInfo.shipment.deliveredAt && (
                      <p className="text-sm text-green-600">
                        Delivered: {format(new Date(trackingInfo.shipment.deliveredAt), "MMM dd, yyyy 'at' h:mm a")}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Tracking Timeline */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Tracking History
                </CardTitle>
                <CardDescription>
                  Follow your package journey from shipment to delivery
                </CardDescription>
              </CardHeader>
              <CardContent>
                {trackingInfo.events.length > 0 ? (
                  <div className="space-y-4">
                    {trackingInfo.events.map((event, index) => (
                      <div key={event.id} className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10">
                            {getStatusIcon(event.status)}
                          </div>
                          {index < trackingInfo.events.length - 1 && (
                            <div className="w-px h-12 bg-gray-200 mt-2" />
                          )}
                        </div>
                        <div className="flex-1 pb-4">
                          <div className="flex items-center gap-2 mb-1">
                            {getStatusBadge(event.status)}
                            <span className="text-sm text-gray-500">
                              {format(new Date(event.eventDate), "MMM dd, yyyy 'at' h:mm a")}
                            </span>
                          </div>
                          <p className="text-gray-700">{event.description}</p>
                          {event.location && (
                            <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                              <MapPin className="h-3 w-3" />
                              {event.location}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No tracking events available yet</p>
                    <p className="text-sm text-gray-400 mt-1">
                      Check back later for updates on your shipment
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Additional Information */}
            <Card>
              <CardHeader>
                <CardTitle>Need Help?</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Contact Information</h4>
                    <p className="text-sm text-gray-600 mb-2">
                      If you have questions about your shipment, please contact our support team:
                    </p>
                    <div className="flex flex-col md:flex-row gap-2">
                      <Button variant="outline" size="sm">
                        Contact Support
                      </Button>
                      <Button variant="outline" size="sm">
                        Report Issue
                      </Button>
                    </div>
                  </div>
                  
                  <Separator />
                  
                  <div>
                    <h4 className="font-medium mb-2">Tracking Tips</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• Tracking information may take 24-48 hours to appear after shipment</li>
                      <li>• Updates occur at major transit points and delivery</li>
                      <li>• Contact the carrier directly for the most up-to-date information</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* No Search Results */}
        {searchedTrackingNumber && !trackingInfo && !isLoading && !error && (
          <Card>
            <CardContent className="text-center py-8">
              <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No tracking information found</h3>
              <p className="text-gray-500 mb-4">
                We couldn't find any shipment with tracking number: {searchedTrackingNumber}
              </p>
              <Button variant="outline" onClick={() => {
                setSearchedTrackingNumber("");
                setTrackingNumber("");
              }}>
                Try Another Number
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}