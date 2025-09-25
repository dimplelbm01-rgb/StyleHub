import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, Ticket, Check } from 'lucide-react';
import CouponPopup from './coupon-popup';

interface CouponFormProps {
  productId?: number; // Optional product ID for product-specific coupons
  cartTotal: number; // Pass the cart total for minimum purchase validation
  onCouponApplied: (coupon: any) => void; // Callback when a coupon is successfully applied
}

const CouponForm: React.FC<CouponFormProps> = ({ productId, cartTotal, onCouponApplied }) => {
  const [couponCode, setCouponCode] = useState('');
  const [validCoupon, setValidCoupon] = useState<any>(null);
  const { toast } = useToast();

  // Mutation to validate the coupon
  const validateCouponMutation = useMutation({
    mutationFn: async (code: string) => {
      const queryParams = new URLSearchParams();
      queryParams.append('code', code);
      
      // Add product ID if it exists (for product-specific coupons)
      if (productId) {
        queryParams.append('productId', productId.toString());
      }
      
      // Include the cart total for minimum purchase validation
      queryParams.append('total', cartTotal.toString());
      
      const res = await fetch(`/api/coupons/validate?${queryParams.toString()}`);
      
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Failed to validate coupon');
      }
      
      return res.json();
    },
    onSuccess: (data) => {
      setValidCoupon(data);
      toast({
        title: 'Coupon validated',
        description: `Coupon "${data.code}" is valid and can be applied to your order.`,
      });
    },
    onError: (error: Error) => {
      setValidCoupon(null);
      toast({
        title: 'Invalid coupon',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Mutation to apply the coupon
  const applyCouponMutation = useMutation({
    mutationFn: async (couponId: number) => {
      const res = await apiRequest('POST', '/api/coupons/apply', { couponId });
      return res.json();
    },
    onSuccess: () => {
      if (validCoupon) {
        onCouponApplied(validCoupon);
        toast({
          title: 'Coupon applied',
          description: `Coupon "${validCoupon.code}" has been applied to your order.`,
        });
      }
    },
    onError: (error: Error) => {
      toast({
        title: 'Error applying coupon',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const handleValidateCoupon = () => {
    if (!couponCode.trim()) {
      toast({
        title: 'Empty coupon code',
        description: 'Please enter a coupon code.',
        variant: 'destructive',
      });
      return;
    }
    
    validateCouponMutation.mutate(couponCode.trim());
  };

  const handleApplyCoupon = () => {
    if (validCoupon) {
      applyCouponMutation.mutate(validCoupon.id);
    }
  };

  const isValidating = validateCouponMutation.isPending;
  const isApplying = applyCouponMutation.isPending;

  return (
    <div className="mt-4 pt-4 border-t">
      <div className="flex items-center mb-3">
        <Ticket className="h-4 w-4 mr-2 text-primary-foreground" />
        <h3 className="font-medium">Apply Coupon</h3>
      </div>
      
      {!validCoupon ? (
        <>
          <div className="flex space-x-2 mb-2">
            <Input
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder="Enter coupon code"
              className="flex-1"
              disabled={isValidating}
            />
            <Button 
              onClick={handleValidateCoupon} 
              disabled={isValidating}
              variant="outline"
            >
              {isValidating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                'Validate'
              )}
            </Button>
          </div>
          <CouponPopup productId={productId} onSelectCoupon={(code) => {
            setCouponCode(code);
            validateCouponMutation.mutate(code);
          }} />
        </>
      ) : (
        <div className="bg-green-50 p-3 rounded-md border border-green-200">
          <div className="flex items-center mb-2">
            <Check className="h-4 w-4 text-green-600 mr-2" />
            <span className="text-green-800 font-medium">{validCoupon.code}</span>
          </div>
          <p className="text-sm text-green-700 mb-3">
            {validCoupon.discountType === 'percentage' 
              ? `${validCoupon.discountValue}% off` 
              : `$${validCoupon.discountValue.toFixed(2)} off`}
            {validCoupon.productId && ' on specific product'}
          </p>
          <Button 
            onClick={handleApplyCoupon} 
            disabled={isApplying} 
            size="sm" 
            className="w-full"
          >
            {isApplying ? (
              <>
                <Loader2 className="h-3 w-3 animate-spin mr-2" />
                Applying...
              </>
            ) : (
              'Apply Coupon'
            )}
          </Button>
        </div>
      )}
    </div>
  );
};

export default CouponForm;
