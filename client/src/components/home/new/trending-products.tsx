import React, { useRef } from "react";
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
  ChevronLeft,
  ChevronRight,
  Heart,
  ShoppingCart,
  Star,
  Zap,
  TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useRegional } from "@/contexts/regional-context";

const TrendingProducts = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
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

  // Get trending products (first 20 products)
  const trendingProducts = products?.slice(0, 20) || [];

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
      await apiRequest("DELETE", `/api/wishlist/${productId}`);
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

  const scroll = (direction: "left" | "right") => {
    if (scrollContainerRef.current) {
      const scrollAmount = 320;
      const newScrollLeft =
        scrollContainerRef.current.scrollLeft +
        (direction === "right" ? scrollAmount : -scrollAmount);

      scrollContainerRef.current.scrollTo({
        left: newScrollLeft,
        behavior: "smooth",
      });
    }
  };

  if (isLoading) {
    return (
      <section className="py-20 bg-white">
        <div className="container mx-auto px-6 lg:px-8">
          <div className="flex items-center justify-between mb-12">
            <div>
              <Skeleton className="h-8 w-48 mb-4" />
              <Skeleton className="h-6 w-96" />
            </div>
          </div>

          <div className="flex space-x-6 overflow-hidden">
            {Array(6)
              .fill(0)
              .map((_, index) => (
                <div key={index} className="flex-shrink-0 w-80">
                  <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                    <Skeleton className="w-full h-64" />
                    <div className="p-6">
                      <Skeleton className="h-6 w-48 mb-2" />
                      <Skeleton className="h-5 w-24 mb-4" />
                      <Skeleton className="h-10 w-full" />
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex items-center justify-between mb-12">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-orange-400 to-red-500 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900">
                Trending Now
              </h2>
            </div>
            <p className="text-xl text-gray-600">
              Discover what's popular and in-demand right now
            </p>
          </div>

          {/* Navigation Buttons */}
          <div className="hidden md:flex items-center gap-2">
            <button
              onClick={() => scroll("left")}
              className="w-12 h-12 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors duration-200"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => scroll("right")}
              className="w-12 h-12 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors duration-200"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Products Scroll Container */}
        <div className="relative">
          <div
            ref={scrollContainerRef}
            className="flex space-x-6 overflow-x-auto scrollbar-hide pb-4"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {trendingProducts.map((product) => (
              <div key={product.id} className="flex-shrink-0 w-80 group">
                <div className="bg-white rounded-2xl border border-gray-100 hover:border-gray-200 hover:shadow-xl transition-all duration-300 overflow-hidden">
                  {/* Product Image */}
                  <div className="relat ive aspect-[5/5] overflow-hidden">
                    <img
                      src={
                        Array.isArray(product.variants) && product.variants[0]?.image
                          ? product.variants[0].image
                          : product.images?.[0] ||
                            "https://images.pexels.com/photos/1043474/pexels-photo-1043474.jpeg?auto=compress&cs=tinysrgb&w=600"
                      }
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />

                    {/* Trending Badge */}
                    <div className="absolute top-4 left-4">
                      <Badge className="bg-gradient-to-r from-orange-400 to-red-500 text-white border-0">
                        <Zap className="w-3 h-3 mr-1" />
                        Trending
                      </Badge>
                    </div>

                    {/* Wishlist Button */}
                    <button
                      onClick={() => handleWishlistToggle(product.id)}
                      className={cn(
                        "absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200",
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

                    {/* Quick Actions Overlay */}
                    {/* <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
                      <Link
                        href={`/product/${product.slug}`}
                        className="bg-white text-black px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors duration-200"
                      >
                        Quick View
                      </Link>
                    </div> */}
                  </div>

                  {/* Product Info */}
                  <div className="p-6">
                    <Link
                      href={`/product/${product.slug}`}
                      className="block hover:text-primary transition-colors duration-200"
                    >
                      <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-1 min-h-[1.75rem]">
                        {product.name}
                      </h3>
                    </Link>

                    {/* Rating */}
                    {/* <div className="flex items-center gap-2 mb-3">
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
                    </div> */}

                    {/* Price */}
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl font-bold text-gray-900">
                          {formatCurrency(product.price)}
                        </span>
                        {product.comparePrice &&
                          product.comparePrice > product.price && (
                            <span className="text-sm text-gray-500 line-through">
                              {formatCurrency(product.comparePrice)}
                            </span>
                          )}
                      </div>

                      {product.comparePrice &&
                        product.comparePrice > product.price && (
                          <Badge variant="destructive" className="text-xs">
                            {Math.round(
                              ((product.comparePrice - product.price) /
                                product.comparePrice) *
                              100,
                            )}
                            % OFF
                          </Badge>
                        )}
                    </div>

                    {/* Add to Cart Button */}
                    {/* <Button
                      className="w-full bg-black hover:bg-gray-800 text-white rounded-lg"
                      asChild
                    >
                      <Link href={`/product/${product.slug}`}>
                        <ShoppingCart className="w-4 h-4 mr-2" />
                        Add to Cart
                      </Link>
                    </Button> */}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* View All Button */}
        <div className="text-center mt-12">
          <Link
            href="/products"
            className="inline-flex items-center px-8 py-4 bg-[#F52E59] text-white rounded-xl font-semibold hover:from-orange-500 hover:to-red-600 transition-all duration-300 group"
          >
            View All Trending Products
            <TrendingUp className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform duration-300" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default TrendingProducts;