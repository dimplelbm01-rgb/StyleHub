import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { X, CheckCircle, Package, Truck, MapPin, Clock } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface TrackingCheckpoint {
  id: string;
  timestamp: string;
  status: string;
  location: string;
  description: string;
  isCompleted: boolean;
  isActive: boolean;
}

interface OrderTrackingModalProps {
  isOpen: boolean;
  onClose: () => void;
  trackingNumber: string;
  orderNumber: string;
  checkpoints: TrackingCheckpoint[];
  currentStatus: string;
}

const OrderTrackingModal: React.FC<OrderTrackingModalProps> = ({
  isOpen,
  onClose,
  trackingNumber,
  orderNumber,
  checkpoints,
  currentStatus,

}) => {
  const getStatusIcon = (checkpoint: TrackingCheckpoint) => {
    if (checkpoint.isCompleted) {
      return <CheckCircle className="h-4 w-4 text-green-600" />;
    }
    if (checkpoint.isActive) {
      return <div className="h-4 w-4 rounded-full bg-blue-600 border-2 border-white shadow-sm" />;
    }
    return <div className="h-4 w-4 rounded-full bg-gray-300" />;
  };

  console.log("checkpoints",checkpoints)
   console.log("checkpoints",trackingNumber)
    console.log("checkpoints",orderNumber)
     console.log("checkpoints",currentStatus)
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'delivered':
        return 'bg-green-100 text-green-800';
      case 'shipped':
      case 'out for delivery':
        return 'bg-blue-100 text-blue-800';
      case 'processing':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const formatTrackingDate = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', { 
      weekday: 'long',
      day: '2-digit',
      month: 'short'
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md mx-auto bg-white">
        {/* Header */}
        <DialogHeader className="border-b pb-4">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg font-semibold text-gray-900">
              Track Item
            </DialogTitle>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="text-sm text-gray-600 mt-2">
            Tracking no: {trackingNumber}
          </div>
        </DialogHeader>

        {/* Current Status */}
        <div className="py-4">
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle className="h-5 w-5 text-green-600" />
            <span className="font-medium text-gray-900">
              {currentStatus}
            </span>
            <span className="text-sm text-gray-600">
              on {formatTrackingDate(checkpoints[0]?.timestamp || new Date().toISOString())}
            </span>
          </div>
        </div>

        {/* Timeline */}
        <div className="space-y-0">
          {checkpoints.map((checkpoint, index) => (
            <div key={checkpoint.id} className="relative">
              {/* Timeline Line */}
              {index < checkpoints.length - 1 && (
                <div className="absolute left-2 top-6 bottom-0 w-0.5 bg-gray-200"></div>
              )}
              
              {/* Checkpoint */}
              <div className="flex items-start gap-3 pb-4">
                {/* Status Icon */}
                <div className="relative z-10 flex-shrink-0 mt-1">
                  {getStatusIcon(checkpoint)}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  {/* Date Header */}
                  <div className="text-sm font-medium text-gray-900 mb-1">
                    {formatTrackingDate(checkpoint.timestamp)}
                  </div>

                  {/* Time and Status */}
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium text-gray-900">
                      {formatTime(checkpoint.timestamp)}
                    </span>
                    <Badge 
                      variant="secondary" 
                      className={`text-xs ${getStatusColor(checkpoint.status)}`}
                    >
                      {checkpoint.status}
                    </Badge>
                  </div>

                  {/* Location and Description */}
                  <div className="text-sm text-gray-600">
                    <div className="flex items-center gap-1 mb-1">
                      <MapPin className="h-3 w-3" />
                      <span>{checkpoint.location}</span>
                    </div>
                    <div>{checkpoint.description}</div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="pt-4 border-t">
          <div className="text-xs text-gray-500 text-center">
            Order #{orderNumber} • Last updated: {formatDate(new Date().toISOString())}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default OrderTrackingModal;