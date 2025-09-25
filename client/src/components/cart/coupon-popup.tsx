import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Ticket,
  Clock,
  Info,
  X,
  CreditCard,
  DollarSign,
  Tag,
} from "lucide-react";
import { format } from "date-fns";

interface CouponPopupProps {
  productId?: number; // Optional: to filter for product-specific coupons
  onSelectCoupon: (code: string) => void;
}

interface Coupon {
  id: number;
  code: string;
  description: string | null;
  discountType: string;
  discountValue: number;
  minimumPurchase: number | null;
  maximumDiscount: number | null;
  productId: number | null;
  validFrom: string;
  validTo: string;
  usageLimit: number | null;
  usageCount: number;
  active: boolean;
  createdAt: string;
}

const CouponPopup: React.FC<CouponPopupProps> = ({
  productId,
  onSelectCoupon,
}) => {
  const [open, setOpen] = useState(false);

  // Fetch all available coupons
  const { data: coupons, isLoading } = useQuery<Coupon[]>({
    queryKey: ["/api/coupons"],
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });

  // Function to filter coupons based on current context
  const getAvailableCoupons = () => {
    if (!coupons) return [];

    const now = new Date();

    return coupons.filter((coupon) => {
      // Filter by active status
      if (!coupon.active) return false;

      // Filter by expiry date
      const validFrom = new Date(coupon.validFrom);
      const validTo = new Date(coupon.validTo);
      if (now < validFrom || now > validTo) return false;

      // Filter by usage limit
      if (coupon.usageLimit !== null && coupon.usageCount >= coupon.usageLimit)
        return false;

      // Filter by product specificity if productId is provided
      if (productId && coupon.productId && coupon.productId !== productId)
        return false;

      return true;
    });
  };

  const availableCoupons = getAvailableCoupons();

  const handleSelectCoupon = (code: string) => {
    onSelectCoupon(code);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          style={{ backgroundColor: "#dcf6e7" }}
          variant="ghost"
          size="sm"
          className="text-sm flex items-center   text-[green] "
        >
          <Ticket className="h-4 w-4 mr-1" />
          View Available Coupons
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center text-xl">
            Available Coupons
          </DialogTitle>
          <p className="text-sm text-muted-foreground mt-1">
            Click on a coupon to apply it to your cart
          </p>
        </DialogHeader>

        {isLoading ? (
          <div className="flex justify-center items-center p-8">
            <div className="animate-pulse">Loading coupons...</div>
          </div>
        ) : availableCoupons.length === 0 ? (
          <div className="text-center p-6 border rounded-md">
            <div className="flex justify-center mb-3">
              <Ticket className="h-12 w-12 text-gray-300" />
            </div>
            <h3 className="font-medium mb-1">No coupons available</h3>
            <p className="text-muted-foreground text-sm">
              {productId
                ? "There are no active coupons available for this product."
                : "There are no active coupons available at the moment."}
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {availableCoupons.map((coupon) => (
              <div
                key={coupon.id}
                className="border rounded-md p-4 border-primary cursor-pointer"
                onClick={() => handleSelectCoupon(coupon.code)}
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center">
                    {coupon.discountType === "percentage" ? (
                      <Tag className="h-5 w-5 mr-2 text-green-600" />
                    ) : (
                      <DollarSign className="h-5 w-5 mr-2 text-green-600" />
                    )}
                    <span className="font-bold">{coupon.code}</span>
                  </div>
                  <div className="text-sm font-medium text-green-600">
                    {coupon.discountType === "percentage"
                      ? `${coupon.discountValue}% OFF`
                      : `$${coupon.discountValue.toFixed(2)} OFF`}
                  </div>
                </div>

                {coupon.description && (
                  <p className="text-sm text-gray-700 mb-3">
                    {coupon.description}
                  </p>
                )}

                <div className="grid gap-2">
                  <div className="flex items-center text-xs text-gray-500">
                    <Clock className="h-3.5 w-3.5 mr-1" />
                    <span>
                      Valid until{" "}
                      {format(new Date(coupon.validTo), "MMM dd, yyyy")}
                    </span>
                  </div>

                  {coupon.minimumPurchase && (
                    <div className="flex items-center text-xs text-gray-500">
                      <CreditCard className="h-3.5 w-3.5 mr-1" />
                      <span>
                        Minimum purchase: ${coupon.minimumPurchase.toFixed(2)}
                      </span>
                    </div>
                  )}

                  {coupon.productId && (
                    <div className="flex items-center text-xs text-gray-500">
                      <Tag className="h-3.5 w-3.5 mr-1" />
                      <span>Product-specific coupon</span>
                    </div>
                  )}

                  {coupon.maximumDiscount && (
                    <div className="flex items-center text-xs text-gray-500">
                      <Info className="h-3.5 w-3.5 mr-1" />
                      <span>
                        Maximum discount: ${coupon.maximumDiscount.toFixed(2)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default CouponPopup;
