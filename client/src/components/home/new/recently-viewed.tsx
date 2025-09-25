import React, { useEffect, useState } from "react";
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
  Eye,
  ArrowRight,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useRegional } from "@/contexts/regional-context";

interface RecentlyViewedProduct {
  product: Product;
  viewedAt: string;
}

const RecentlyViewed = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [recentlyViewed, setRecentlyViewed] = useState<RecentlyViewedProduct[]>(
    [],
  );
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

  // Load recently viewed products from localStorage
  useEffect(() => {
    const stored = localStorage.getItem("recentlyViewed");
    if (stored && products) {
      try {
        const viewedIds: { id: number; viewedAt: string }[] =
          JSON.parse(stored);
        const recentProducts = viewedIds
          .map((item) => {
            const product = products.find((p) => p.id === item.id);
            return product ? { product, viewedAt: item.viewedAt } : null;
          })
          .filter(Boolean) as RecentlyViewedProduct[];

        setRecentlyViewed(recentProducts.slice(0, 8)); // Show max 8 items
      } catch (error) {
        console.error("Error parsing recently viewed:", error);
      }
    }
  }, [products]);

  // Simulate some recently viewed products if none exist (for demo purposes)
  useEffect(() => {
    if (recentlyViewed.length === 0 && products && products.length > 0) {
      // Simulate recently viewed products
      const simulatedViewed = products.slice(0, 6).map((product, index) => ({
        product,
        viewedAt: new Date(
          Date.now() - (index + 1) * 24 * 60 * 60 * 1000,
        ).toISOString(),
      }));
      setRecentlyViewed(simulatedViewed);
    }
  }, [products, recentlyViewed.length]);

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
  })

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

  const clearRecentlyViewed = () => {
    localStorage.removeItem("recentlyViewed");
    setRecentlyViewed([]);
    toast({
      title: "Cleared successfully",
      description: "Your recently viewed products have been cleared.",
    });
  };

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  if (isLoading) {
    return (
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-6 lg:px-8">
          <div className="flex items-center justify-between mb-12">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-10 w-32" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {Array(4)
              .fill(0)
              .map((_, index) => (
                <div
                  key={index}
                  className="bg-white rounded-xl overflow-hidden"
                >
                  <Skeleton className="w-full h-48" />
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

  if (recentlyViewed.length === 0) {
    return null; // Don't show section if no recently viewed products
  }

  return (
    <section className="py-20 bg-gray-50">
      <div className="container mx-auto px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
              <Eye className="w-5 h-5 text-gray-600" />
            </div>
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
                Recently Viewed
              </h2>
              <p className="text-gray-600 mt-1">Pick up where you left off</p>
            </div>
          </div>

          <Button
            onClick={clearRecentlyViewed}
            variant="outline"
            className="text-gray-600 hover:text-gray-800"
          >
            Clear All
          </Button>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-8">
          {recentlyViewed.map(({ product, viewedAt }) => (
            <div key={product.id} className="group">
              <div className="bg-white rounded-xl border border-gray-100 hover:border-gray-200 hover:shadow-lg transition-all duration-300 overflow-hidden">
                {/* Viewed Time Badge */}
                <div className="absolute top-3 left-3 z-10">
                  <div className="bg-black/70 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {getTimeAgo(viewedAt)}
                  </div>
                </div>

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

                  {/* Wishlist Button */}
                  <button
                    onClick={() => handleWishlistToggle(product.id)}
                    className={cn(
                      "absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200",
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
                </div>

                {/* Product Info */}
                <div className="p-4">
                  <Link
                    href={`/product/${product.slug}`}
                    className="block hover:text-primary transition-colors duration-200"
                  >
                    <h3 className="font-medium text-gray-900 mb-2 line-clamp-1">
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
                            "w-3 h-3",
                            i < Math.floor(product.rating || 0)
                              ? "text-yellow-400 fill-current"
                              : "text-gray-300",
                          )}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-gray-500">
                      ({product.rating?.toFixed(1) || "0.0"})
                    </span>
                  </div>

                  {/* Price */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <span className="text-lg font-bold text-primary">
                        {formatCurrency(product.price)}
                      </span>
                      {product.comparePrice &&
                        product.comparePrice > product.price && (
                          <>
                            <span className="text-sm text-gray-500 line-through">
                              {formatCurrency(product.comparePrice)}
                            </span>
                            <Badge variant="destructive" className="text-xs">
                              {Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)}% OFF
                            </Badge>
                          </>
                        )}
                    </div>
                  </div>

                  {/* View Button */}
                  <Button
                    size="sm"
                    className="w-full bg-[#F52E59] hover:bg-[#D91E4A] text-white"
                    asChild
                  >
                    <Link href={`/product/${product.slug}`}>View</Link>
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* View All Button */}
        <div className="text-center">
          <Link
            href="/products"
            className="inline-flex items-center px-6 py-3 bg-gray-900 text-white rounded-lg font-medium hover:bg-gray-800 transition-colors duration-300 group"
          >
            Continue Shopping
            <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform duration-300" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default RecentlyViewed;