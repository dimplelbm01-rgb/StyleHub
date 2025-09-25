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
  Sparkles,
  ArrowRight,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useRegional } from "@/contexts/regional-context";

const NewArrivals: React.FC = () => {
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

  // Get new arrival products (most recent 12 products)
  const newArrivalProducts =
    products
      ?.sort((a, b) => {
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateB - dateA;
      })
      .slice(0, 12) || [];

  // Check if product is truly new (within last 7 days)
  const isNewProduct = (createdAt: Date | null | string) => {
    if (!createdAt) return false;
    const productDate = new Date(createdAt);
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    return productDate > weekAgo;
  };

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

  if (isLoading) {
    return (
      <section className="py-20 bg-white">
        <div className="container mx-auto px-6 lg:px-8">
          <div className="text-center mb-16">
            <Skeleton className="h-8 w-48 mx-auto mb-4" />
            <Skeleton className="h-6 w-96 mx-auto" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {Array(12)
              .fill(0)
              .map((_, index) => (
                <div
                  key={index}
                  className="bg-white rounded-2xl border overflow-hidden"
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

  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900">
              New Arrivals
            </h2>
          </div>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Be the first to discover our latest additions to the collection
          </p>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-12">
          {newArrivalProducts.map((product, index) => (
            <div key={product.id} className="group">
              <div className="bg-white rounded-2xl border border-gray-100 hover:border-purple-200 hover:shadow-xl transition-all duration-300 overflow-hidden">
                {/* New Badge */}
                <div className="absolute top-4 left-4 z-10">
                  <Badge
                    className={cn(
                      "border-0 text-white",
                      isNewProduct(product.createdAt)
                        ? "bg-gradient-to-r from-purple-500 to-pink-500"
                        : "bg-gradient-to-r from-gray-400 to-gray-500",
                    )}
                  >
                    <Sparkles className="w-3 h-3 mr-1" />
                    {isNewProduct(product.createdAt) ? "Just In" : "New"}
                  </Badge>
                </div>

                {/* Time Badge for very new products */}
                {isNewProduct(product.createdAt) && (
                  <div className="absolute top-4 right-4 z-10">
                    <Badge
                      variant="outline"
                      className="bg-white/90 backdrop-blur-sm border-purple-200 text-purple-700"
                    >
                      <Clock className="w-3 h-3 mr-1" />
                      New
                    </Badge>
                  </div>
                )}

                {/* Product Image */}
                <div className="relative aspect-[5/6] overflow-hidden">
                  <Link
                    href={`/product/${product.slug}`}
                  >
                    <img
                      src={
                        product.images?.[0] ||
                        "https://images.pexels.com/photos/1043474/pexels-photo-1043474.jpeg?auto=compress&cs=tinysrgb&w=600"
                      }
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />

                  </Link>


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
                </div>

                {/* Product Info */}
                <div className="p-4">
                  <Link
                    href={`/product/${product.slug}`}
                    className="block hover:text-purple-600 transition-colors duration-200"
                  >
                    <h3 className="font-semibold text-gray-900 mb-2 line-clamp-1">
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
                      ({product.rating?.toFixed(1) || "New"})
                    </span>
                  </div> */}

                  {/* Price */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <span className="text-lg font-bold text-primary">
                        {formatCurrency(product.price)}
                      </span>
                      {product.originalPrice && (
                        <>
                          <span className="text-sm text-gray-500 line-through">
                            {formatCurrency(product.originalPrice)}
                          </span>
                          <Badge variant="destructive" className="text-xs">
                            {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF
                          </Badge>
                        </>
                      )}
                    </div>
                  </div>

                  {/* View Button */}
                  {/* <Button
                    size="sm"
                    className="w-full bg-[#F52E59] hover:bg-[#D91E4A] text-white rounded-lg"
                    asChild
                  >
                    <Link href={`/product/${product.slug}`}>View Product</Link>
                  </Button> */}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* View All Button */}
        <div className="text-center">
          <Link
            href="/products?sort=newest"
            className="inline-flex items-center px-8 py-4 bg-[#F52E59] to-pink-500 text-white rounded-xl font-semibold hover:from-purple-600 hover:to-pink-600 transition-all duration-300 group"
          >
            View All New Arrivals
            <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform duration-300" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default NewArrivals;