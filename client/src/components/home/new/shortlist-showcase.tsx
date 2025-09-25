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
import { Heart, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

const ShortlistShowcase = () => {
  const { user } = useAuth();
  const { toast } = useToast();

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

  // Get featured products for the showcase
  const getShortlistProducts = () => {
    if (!products) return [];

    // Filter and select products that would work well for this showcase
    return products
      .filter((product) => product.images && product.images.length > 0)
      .sort((a, b) => (b.rating || 0) - (a.rating || 0))
      .slice(0, 4)
      .map((product, index) => ({
        ...product,
        // Add discount percentages for the showcase
        discountPercent: [70, 75, 70, 78][index],
        // Assign colors for the background cards
        cardColor: [
          "bg-purple-200",
          "bg-orange-100",
          "bg-blue-200",
          "bg-orange-200",
        ][index],
      }));
  };

  const shortlistProducts = getShortlistProducts();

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
        description: "Product has been added to your Wishlist.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add to Wishlist. Please try again.",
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
        description: "Please login to add products to your Wishlist.",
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
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 h-[600px]">
            <Skeleton className="w-full h-full rounded-l-3xl" />
            <div className="grid grid-cols-2 gap-4 p-8">
              {Array(4)
                .fill(0)
                .map((_, index) => (
                  <Skeleton
                    key={index}
                    className="w-full h-[280px] rounded-2xl"
                  />
                ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (shortlistProducts.length === 0) {
    return null;
  }

  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 h-auto rounded-3xl overflow-hidden shadow-2xl">
          {/* Left Side - Hero Image with Text */}
          <div className="relative bg-gradient-to-br from-pink-50 to-purple-100 flex items-center justify-center">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-20 left-20 w-32 h-32 bg-pink-300 rounded-full"></div>
              <div className="absolute bottom-32 right-16 w-24 h-24 bg-purple-300 rounded-full"></div>
              <div className="absolute top-1/2 left-1/4 w-16 h-16 bg-blue-300 rounded-full"></div>
            </div>

            {/* Model Image */}
            <div className="absolute left-8 top-0 bottom-0 w-80 bg-gradient-to-b from-pink-200/30 to-purple-200/30 rounded-r-full">
              <img
                src="https://images.pexels.com/photos/1043474/pexels-photo-1043474.jpeg?auto=compress&cs=tinysrgb&w=600"
                alt="Fashion Model"
                className="w-full h-full object-cover rounded-r-full opacity-80"
              />
            </div>

            {/* Text Overlay */}
            <div className="relative z-10 text-center px-8 ml-auto mr-8">
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight">
                Recent Additions
                <br />
                <span className="text-purple-600">To Your Wishlist</span>
              </h2>

              <Button
                className="bg-white text-gray-900 hover:bg-gray-100 rounded-full px-8 py-3 font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
                asChild
              >
                <Link href="/wishlist">SHOP NOW</Link>
              </Button>
            </div>

            {/* Decorative Wave */}
            <div className="absolute right-0 top-0 bottom-0 w-16">
              <svg
                viewBox="0 0 100 600"
                className="w-full h-full text-white fill-current"
                preserveAspectRatio="none"
              >
                <path d="M0,0 Q50,300 0,600 L100,600 L100,0 Z" />
              </svg>
            </div>
          </div>

          {/* Right Side - Product Grid */}
          <div className="bg-white p-8">
            <div className="grid grid-cols-2 gap-6 h-full">
              {shortlistProducts.map((product: any, index) => (
                <div key={product.id} className="group relative">
                  <div
                    className={cn(
                      "rounded-2xl p-4 h-full flex flex-col justify-between transition-all duration-300 hover:shadow-lg transform hover:-translate-y-1",
                      product.cardColor,
                    )}
                  >
                    {/* Discount Badge */}
                    <div className="absolute top-2 left-2 z-10">
                      <Badge className="bg-white text-gray-900 border-0 px-3 py-1 rounded-full text-sm font-bold">
                        Up to {product.discountPercent}% Off
                      </Badge>
                    </div>

                    {/* Wishlist Heart */}
                    <button
                      onClick={() => handleWishlistToggle(product.id)}
                      className={cn(
                        "absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 z-10",
                        wishlistProductIds.includes(product.id)
                          ? "bg-red-500 text-white"
                          : "bg-white/90 text-gray-600 hover:bg-white hover:text-red-500",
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

                    {/* Product Image */}
                    <div className="flex-1 flex items-center justify-center mb-4 mt-8 max-h-[292px] overflow-hidden rounded-2xl">
                      <img
                        src={
                          product.images?.[0] ||
                          "https://images.pexels.com/photos/1043474/pexels-photo-1043474.jpeg?auto=compress&cs=tinysrgb&w=600"
                        }
                        alt={product.name}
                        className="w-full h-full object-cover rounded-lg group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>

                    {/* Product Info */}
                    <div className="text-center">
                      <h3 className="font-semibold text-gray-900 text-sm mb-2 line-clamp-1">
                        {product.name}
                      </h3>

                      <div className="flex items-center justify-center gap-2">
                        <span className="text-lg font-bold text-gray-900">
                          ₹{product.price}
                        </span>
                        {product.comparePrice &&
                          product.comparePrice > product.price && (
                            <span className="text-sm text-gray-500 line-through">
                              ₹{product.comparePrice}
                            </span>
                          )}
                      </div>
                    </div>

                    {/* Hover Overlay */}
                    <Link
                      href={`/product/${product.slug}`}
                      className="absolute inset-0 rounded-2xl bg-black/0 hover:bg-black/10 transition-all duration-300 flex items-end justify-center pb-4 opacity-0 hover:opacity-100"
                    >
                      <Button
                        size="sm"
                        className="bg-white text-gray-900 hover:bg-gray-100 rounded-full font-medium shadow-lg"
                      >
                        View Product
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="text-center mt-12">
          <Link
            href="/wishlist"
            className="inline-flex items-center px-8 py-4 bg-[#F52E59] text-white rounded-2xl font-bold text-lg hover:from-purple-600 hover:to-pink-600 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1 group"
          >
            View Your Complete Wishlist
            <ArrowRight className="w-6 h-6 ml-3 group-hover:translate-x-2 transition-transform duration-300" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default ShortlistShowcase;
