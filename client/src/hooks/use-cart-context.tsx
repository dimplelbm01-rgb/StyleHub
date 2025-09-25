import React, { createContext, useContext, useState, useEffect } from 'react';

// Type for the coupon
export interface AppliedCoupon {
  id: number;
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  maximumDiscount: number | null;
  productId: number | null;
}

// Context type
interface CartContextType {
  appliedCoupon: AppliedCoupon | null;
  setAppliedCoupon: (coupon: AppliedCoupon | null) => void;
}

// Create the context
const CartContext = createContext<CartContextType | undefined>(undefined);

// Provider component
export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [appliedCoupon, setAppliedCouponState] = useState<AppliedCoupon | null>(null);

  // Load coupon from sessionStorage on initial render
  useEffect(() => {
    const savedCoupon = sessionStorage.getItem('appliedCoupon');
    if (savedCoupon) {
      try {
        setAppliedCouponState(JSON.parse(savedCoupon));
      } catch (error) {
        console.error('Error parsing saved coupon:', error);
        sessionStorage.removeItem('appliedCoupon');
      }
    }
  }, []);

  // Set coupon and save to sessionStorage
  const setAppliedCoupon = (coupon: AppliedCoupon | null) => {
    setAppliedCouponState(coupon);
    if (coupon) {
      sessionStorage.setItem('appliedCoupon', JSON.stringify(coupon));
    } else {
      sessionStorage.removeItem('appliedCoupon');
    }
  };

  return (
    <CartContext.Provider value={{ appliedCoupon, setAppliedCoupon }}>
      {children}
    </CartContext.Provider>
  );
};

// Hook to use the cart context
export const useCart = (): CartContextType => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};