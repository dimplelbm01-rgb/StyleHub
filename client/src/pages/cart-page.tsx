import React from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { getQueryFn } from "@/lib/queryClient";
import { Cart } from "@/lib/types";

import CartItem from "@/components/cart/cart-item";
import CartSummary from "@/components/cart/cart-summary";
import { Button } from "@/components/ui/button";
import { Loader2, ShoppingBag, ArrowLeft } from "lucide-react";
import { useRegional } from "@/contexts/regional-context";

const CartPage: React.FC = () => {
  const { formatCurrency } = useRegional();
  // Fetch cart data
  const { data: cart, isLoading } = useQuery<Cart>({
    queryKey: ["/api/cart"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });

  
  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return (
    <div className="flex flex-col min-h-screen">
      {/* <Header /> */}

      <main className="flex-1 py-4 md:py-8">
        <div className="container mx-auto px-4">
          <h1 className="text-2xl md:text-3xl font-bold mb-4 md:mb-6">
            Your Shopping Cart
          </h1>

          {isLoading ? (
            <div className="flex justify-center items-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : !cart || cart?.items?.length === 0 ? (
            <div className="bg-white rounded-lg shadow-md p-6 md:p-8 text-center">
              <div className="mb-4 md:mb-6 flex justify-center">
                <ShoppingBag className="h-12 w-12 md:h-16 md:w-16 text-gray-300" />
              </div>
              <h2 className="text-lg md:text-xl font-medium mb-2">
                Your cart is empty
              </h2>
              <p className="text-gray-500 mb-4 md:mb-6 text-sm md:text-base">
                Looks like you haven't added anything to your cart yet.
              </p>
              <Button
                asChild
                className="bg-primary hover:bg-primary/90 h-10 px-6"
              >
                <Link href="/products">Start Shopping</Link>
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-8">
              {/* Cart Items */}
              <div className="lg:col-span-2">
                <div className="bg-white rounded-lg shadow-md p-4 md:p-6">
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 gap-2">
                    <h2 className="text-base md:text-lg font-medium">
                      Items (
                      {cart?.items.reduce((sum, item) => sum + item.quantity, 0)}
                      )
                    </h2>
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      className="h-10 px-3 self-start sm:self-auto"
                    >
                      <Link href="/products" className="flex items-center">
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        <span className="hidden sm:inline">
                          Continue Shopping
                        </span>
                        <span className="sm:hidden">Continue</span>
                      </Link>
                    </Button>
                  </div>

                  <div className="space-y-4">
                    {cart?.items.map((item) => (
                      <CartItem key={item.id} item={item} />
                    ))}
                  </div>
                </div>
              </div>

              {/* Order Summary */}
              <div className=" ">
                <CartSummary items={cart?.items} />
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default CartPage;