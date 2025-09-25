import React from 'react';
import { CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLocation } from 'wouter';
import { queryClient } from '@/lib/queryClient';

interface OrderSuccessPopupProps {
  onClose: () => void;
  orderId: number | null;
}

const OrderSuccessPopup: React.FC<OrderSuccessPopupProps> = ({ onClose, orderId }) => {
  const [, navigate] = useLocation();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-md mx-4 animate-in zoom-in-90">
        <div className="flex flex-col items-center text-center">
          <div className="rounded-full bg-green-100 p-4 mb-4">
            <CheckCircle className="h-12 w-12 text-green-600" />
          </div>

          <h2 className="text-2xl font-bold text-gray-900 mb-2">Order Successful!</h2>

          <p className="text-gray-600 mb-6">
            Thank you for your purchase! Your order has been successfully processed.
            {orderId && (
              <span className="block mt-2 font-medium">
                Order ID: #{orderId}
              </span>
            )}
          </p>

          <div className="flex flex-col sm:flex-row gap-3 w-full">
            <Button
              className="flex-1 bg-primary hover:bg-primary-foreground"
              onClick={() => {
                onClose();
                queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
                navigate('/');
              }}
            >
              Continue Shopping
            </Button>

            {orderId && (
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => {
                  onClose();
                  queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
                  navigate(`/account/orders/${orderId}`);
                }}
              >
                View Order
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccessPopup;
