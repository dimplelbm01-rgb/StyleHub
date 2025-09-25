import React from "react";
import { Link } from "wouter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { calculateCartTotal } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { CartItemWithProduct } from "@/lib/types";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { useCart } from "@/hooks/use-cart-context";
import { Lock, ShieldCheck, CreditCard } from "lucide-react";
import CouponForm from "./coupon-form";
import { useRegional } from "@/contexts/regional-context";

interface CartSummaryProps {
  items: CartItemWithProduct[];
}

const CartSummary: React.FC<CartSummaryProps> = ({ items }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { appliedCoupon, setAppliedCoupon } = useCart();
  const { formatCurrency } = useRegional();

  const subtotal = calculateCartTotal(items);

  const { data: storeData } = useQuery<storeSetting[]>({
    queryKey: ['/api/user/get_store_setting'],
    queryFn: async () => {
      const response = await fetch("/api/user/get_store_setting", {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch site configuration: ${response.status}`);
      }
      return response.json();
    },
  });

  // Calculate discount if a coupon is applied
  let discount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.discountType === "percentage") {
      // For percentage discounts
      discount = subtotal * (appliedCoupon.discountValue / 100);

      // If there's a maximum discount cap, ensure it doesn't exceed that
      if (
        appliedCoupon.maximumDiscount &&
        discount > appliedCoupon.maximumDiscount
      ) {
        discount = appliedCoupon.maximumDiscount;
      }
    } else {
      // For fixed amount discounts
      discount = Math.min(appliedCoupon.discountValue, subtotal); 
    }
  }

  const discountedSubtotal = subtotal - discount;
  const shipping = discountedSubtotal > 50 ? 0 : 5.99;
  const tax = discountedSubtotal * 0.08; // Assuming 8% tax
  const total = discountedSubtotal + shipping + tax;

  // Clear cart mutation
  const clearCartMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", "/api/cart");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({
        title: "Cart cleared",
        description: "All items have been removed from your cart.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: `Failed to clear cart: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  const handleClearCart = () => {
    if (window.confirm("Are you sure you want to clear your cart?")) {
      clearCartMutation.mutate();
    }
  };

  return (
    <div className="bg-white p-4 md:p-6 rounded-lg shadow-md sticky top-4">
      <h2 className="text-lg md:text-xl font-bold mb-4">Order Summary</h2>

      <div className="space-y-3 mb-4 md:mb-6">
        <div className="flex justify-between text-sm md:text-base">
          <span>
            Subtotal ({items.length} item{items.length !== 1 ? "s" : ""})
          </span>
          <span>{formatCurrency(subtotal)}</span>
        </div>

        {discount > 0 && appliedCoupon && (
          <div className="flex justify-between text-green-600 text-sm md:text-base">
            <span>
              Discount {appliedCoupon.code && `(${appliedCoupon.code})`}
            </span>
            <span>-{formatCurrency(discount)}</span>
          </div>
        )}

        <div className="flex justify-between text-sm md:text-base">
          <span>Shipping</span>
          <span>{shipping === 0 ? "Free" : formatCurrency(shipping)}</span>
        </div>
        <div className="flex justify-between text-sm md:text-base">
          <span>Tax</span>
          <span>{formatCurrency(tax)}</span>
        </div>
        <div className="border-t pt-3 mt-3">
          <div className="flex justify-between font-bold text-base md:text-lg">
            <span>Total</span>
            <span>{formatCurrency(total)}</span>
          </div>
        </div>

        {/* Coupon Form */}
        {!appliedCoupon && items.length > 0 && (
          <CouponForm
            cartTotal={subtotal}
            onCouponApplied={setAppliedCoupon}
            // If we want to support product-specific coupons for a single product in cart
            productId={items.length === 1 ? items[0].productId : undefined}
          />
        )}
         
        {appliedCoupon && (
          <div className="bg-green-50 p-3 rounded-md border border-green-200 mt-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div className="flex flex-col sm:flex-row sm:items-center">
                <span className="text-green-800 font-medium text-sm">
                  Applied Coupon: {appliedCoupon.code}
                </span>
                <div className="text-xs text-green-600 sm:ml-3">
                  {appliedCoupon.discountType === 'percentage'
                    ? `${appliedCoupon.discountValue}% off`
                    : `$${appliedCoupon.discountValue.toFixed(2)} off`}
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="text-red-600 hover:text-red-800 hover:bg-red-50 h-8 px-3 self-start sm:self-auto"
                onClick={() => setAppliedCoupon(null)}
              >
                Remove
              </Button>
            </div>
          </div>
        )}
      </div>

      <div className="space-y-3">
        <Button
          style={{ backgroundColor: "#f52e59" }}
          className="w-full h-12 text-base font-medium"
          disabled={items.length === 0}
          onClick={(e) => {
            if (
              storeData &&
              storeData[0]?.minimumOrderValue &&
              total < storeData[0].minimumOrderValue
            ) {
              e?.preventDefault();
              toast({
                title: "Minimum Order Value",
                description: `Minimum buy is ${formatCurrency(storeData[0].minimumOrderValue)}.`,
                variant: "destructive",
              });
            }
          }}
          asChild
        >
          <Link href={user ? "/checkout" : "/auth?redirect=checkout"}>
            Proceed to Checkout
          </Link>
        </Button>

        <Button
          variant="outline"
          className="w-full h-10"
          onClick={handleClearCart}
          disabled={items.length === 0 || clearCartMutation.isPending}
        >
          {clearCartMutation.isPending ? "Clearing..." : "Clear Cart"}
        </Button>
      </div>

      <div className="mt-4 md:mt-6 space-y-2 md:space-y-3 text-xs md:text-sm text-gray-600">
        <div className="flex items-center">
          <CreditCard className="h-4 w-4 mr-2 text-primary-foreground flex-shrink-0" />
          <span>We accept all major credit cards</span>
        </div>
        <div className="flex items-center">
          <ShieldCheck className="h-4 w-4 mr-2 text-primary-foreground flex-shrink-0" />
          <span>Secure checkout with SSL encryption</span>
        </div>
        <div className="flex items-center">
          <Lock className="h-4 w-4 mr-2 text-primary-foreground flex-shrink-0" />
          <span>Your data is protected and never shared</span>
        </div>
      </div>

      <div className="mt-4 md:mt-6 pt-4 border-t text-center text-xs text-gray-500">
        <p>Need help? Contact our customer support</p>
        <p className="mt-1">
          <a
            href="mailto:support@stylehub.com"
            className="text-primary-foreground underline"
          >
            support@stylehub.com
          </a>
        </p>
      </div>
    </div>
  );
};

export default CartSummary;`1`