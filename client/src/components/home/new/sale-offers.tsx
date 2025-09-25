import React from "react";
import { Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { getQueryFn, apiRequest, queryClient } from "@/lib/queryClient";
import { Product } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import {
  Heart,
  ShoppingCart,
  Star,
  Zap,
  Percent,
  ArrowRight,
  Timer,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useRegional } from "@/contexts/regional-context";

const SaleOffers = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { formatCurrency } = useRegional();

  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });

  const { data: wishlistProducts } = useQuery<Product[]>({
    queryKey: ["/api/wishlist"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });

  const wishlistProductIds =
    wishlistProducts?.map((product) => product.id) || [];

  // Get products on sale (with comparePrice higher than price)
  const saleProducts =
    products
      ?.filter(
        (product) =>
          product.comparePrice && product.comparePrice > product.price,
      )
      .sort((a, b) => {
        const discountA = a.comparePrice
          ? ((a.comparePrice - a.price) / a.comparePrice) * 100
          : 0;
        const discountB = b.comparePrice
          ? ((b.comparePrice - b.price) / b.comparePrice) * 100
          : 0;
        return discountB - discountA;
      })
      .slice(0, 8) || [];

  // Wishlist mutations
  const addToWishlistMutation = useMutation({
    mutationFn: async (productId: number) => {
      const res = await apiRequest("POST", "/api/wishlist", { productId });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wishlist"] });
      toast({
        title: "Added to wishlist",
        description: "Product has been added to your wishlist.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add to wishlist. Please try again.",
        variant: "destructive",
      });
    },
  });

  const removeFromWishlistMutation = useMutation({
    mutationFn: async (productId: number) => {
      const res = await apiRequest("DELETE", `/api/wishlist/${productId}`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wishlist"] });
      toast({
        title: "Removed from wishlist",
        description: "Product has been removed from your wishlist.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to remove from wishlist. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleWishlistToggle = (productId: number) => {
    if (!user) {
      toast({
        title: "Login required",
        description: "Please login to add products to your wishlist.",
        variant: "destructive",
      });
      return;
    }

    if (wishlistProductIds.includes(productId)) {
      removeFromWishlistMutation.mutate(productId);
    } else {
      addToWishlistMutation.mutate(productId);
    }
  };

  const getDiscountPercentage = (price: number, comparePrice: number) => {
    return Math.round(((comparePrice - price) / comparePrice) * 100);
  };

  if (isLoading) {
    return (
      <section className="py-20 bg-gradient-to-br from-red-50 to-pink-50">
        <div className="container mx-auto px-6 lg:px-8">
          <div className="text-center mb-16">
            <Skeleton className="h-8 w-48 mx-auto mb-4" />
            <Skeleton className="h-6 w-96 mx-auto" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array(8)
              .fill(0)
              .map((_, index) => (
                <div
                  key={index}
                  className="bg-white rounded-2xl overflow-hidden"
                >
                  <Skeleton className="w-full h-64" />
                  <div className="p-4">
                    <Skeleton className="h-5 w-32 mb-2" />
                    <Skeleton className="h-4 w-24 mb-3" />
                    <Skeleton className="h-8 w-full" />
                  </div>
                </div>
              ))}
          </div>
        </div>
      </section>
    );
  }

  if (saleProducts.length === 0) {
    return null; // Don't show section if no sales
  }

  return (
    <section className="py-20 bg-gradient-to-br from-red-50 to-pink-50">
      <div className="container mx-auto px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-full bg-gradient-to-r from-red-500 to-pink-500 flex items-center justify-center animate-pulse">
              <Percent className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900">
              Flash Sale
            </h2>
          </div>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Limited time offers on your favorite products - grab them before
            they're gone!
          </p>

          {/* Countdown Timer */}
          <div className="flex items-center justify-center gap-2 mt-6">
            <Timer className="w-5 h-5 text-red-500" />
            <span className="text-lg font-semibold text-red-600">
              Ends in: 2 days 14 hours 23 minutes
            </span>
          </div>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {saleProducts.map((product, index) => {
            const discountPercentage = product.comparePrice
              ? getDiscountPercentage(product.price, product.comparePrice)
              : 0;

            return (
              <div key={product.id} className="group relative">
                <div className="bg-white rounded-2xl border border-red-100 hover:border-red-200 hover:shadow-xl transition-all duration-300 overflow-hidden">
                  {/* Sale Badge */}
                  <div className="absolute top-4 left-4 z-10">
                    <Badge className="bg-gradient-to-r from-red-500 to-pink-500 text-white border-0 text-sm">
                      <Zap className="w-3 h-3 mr-1" />
                      {discountPercentage}% OFF
                    </Badge>
                  </div>

                  {/* Hot Deal Badge for high discounts */}
                  {discountPercentage >= 50 && (
                    <div className="absolute top-4 right-4 z-10">
                      <Badge className="bg-gradient-to-r from-orange-500 to-red-600 text-white border-0 animate-pulse">
                        🔥 HOT
                      </Badge>
                    </div>
                  )}

                  {/* Product Image */}
                  <div className="relative aspect-square overflow-hidden">
                    <img
                      src={
                        product.images?.[0] ||
                        "https://images.pexels.com/photos/1043474/pexels-photo-1043474.jpeg?auto=compress&cs=tinysrgb&w=600"
                      }
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />

                    {/* Discount Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-red-600/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                    {/* Wishlist Button */}
                    <button
                      onClick={() => handleWishlistToggle(product.id)}
                      className={cn(
                        "absolute bottom-4 right-4 w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200",
                        wishlistProductIds.includes(product.id)
                          ? "bg-red-500 text-white"
                          : "bg-white/90 backdrop-blur-sm text-gray-600 hover:bg-white hover:text-red-500",
                      )}
                    >
                      <Heart
                        className={cn(
                          "w-4 h-4",
                          wishlistProductIds.includes(product.id) &&
                            "fill-current",
                        )}
                      />
                    </button>

                    {/* Quick Buy Overlay */}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
                      <Link
                        href={`/product/${product.slug}`}
                        className="bg-white text-black px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors duration-200"
                      >
                        Quick Buy
                      </Link>
                    </div>
                  </div>

                  {/* Product Info */}
                  <div className="p-4">
                    <Link
                      href={`/product/${product.slug}`}
                      className="block hover:text-red-600 transition-colors duration-200"
                    >
                      <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-1 min-h-[1.75rem]">
                        {product.name}
                      </h3>
                    </Link>

                    {/* Rating */}
                    <div className="flex items-center gap-2 mb-3">
                      <div className="flex items-center">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={cn(
                              "w-4 h-4",
                              i < Math.floor(product.rating || 0)
                                ? "text-yellow-400 fill-current"
                                : "text-gray-300",
                            )}
                          />
                        ))}
                      </div>
                      <span className="text-sm text-gray-500">
                        ({product.rating?.toFixed(1) || "0.0"})
                      </span>
                    </div>

                    {/* Price with prominent discount */}
                    <div className="mb-4">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-2xl font-bold text-red-600">
                          {formatCurrency(product.price)}
                        </span>
                        {product.comparePrice && (
                          <span className="text-lg text-gray-500 line-through">
                            {formatCurrency(product.comparePrice)}
                          </span>
                        )}
                      </div>
                      <div className="text-sm text-green-600 font-semibold">
                        You save{" "}
                        {formatCurrency(product.comparePrice! - product.price)}
                      </div>
                    </div>

                    {/* Add to Cart Button */}
                    <Button
                      className="w-full bg-[#F52E59] hover:from-red-600 hover:to-pink-600 text-white rounded-lg"
                      asChild
                    >
                      <Link href={`/product/${product.slug}`}>
                        <ShoppingCart className="w-4 h-4 mr-2" />
                        Grab Deal
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* View All Sales Button */}
        <div className="text-center">
          <Link
            href="/products?sale=true"
            className="inline-flex items-center px-8 py-4 bg-[#F52E59] text-white rounded-xl font-semibold hover:from-red-600 hover:to-pink-600 transition-all duration-300 group"
          >
            View All Sale Items
            <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform duration-300" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default SaleOffers;