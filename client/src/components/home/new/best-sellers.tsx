import React from 'react';
import { Link } from 'wouter';
import { useQuery, useMutation } from '@tanstack/react-query';
import { getQueryFn, apiRequest, queryClient } from '@/lib/queryClient';
import { Product } from '@shared/schema';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import { Heart, ShoppingCart, Star, Crown, TrendingUp, Eye } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useRegional } from "@/contexts/regional-context";

const BestSellers = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { formatCurrency } = useRegional();

  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: ['/api/products'],
    queryFn: getQueryFn({ on401: 'returnNull' }),
  });

  const { data: wishlistProducts } = useQuery<Product[]>({
    queryKey: ['/api/wishlist'],
    queryFn: getQueryFn({ on401: 'returnNull' }),
  });

  const wishlistProductIds = wishlistProducts?.map(product => product.id) || [];

  // Get best selling products (simulate with highest rated products)
  const bestSellerProducts = products
    ?.filter(product => product.rating && product.rating >= 4.0)
    .sort((a, b) => (b.rating || 0) - (a.rating || 0))
    .slice(0, 16) || [];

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

  if (isLoading) {
    return (
      <section className="py-20 bg-gradient-to-br from-amber-50 to-orange-50">
        <div className="container mx-auto px-6 lg:px-8">
          <div className="text-center mb-16">
            <Skeleton className="h-8 w-48 mx-auto mb-4" />
            <Skeleton className="h-6 w-96 mx-auto" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array(16).fill(0).map((_, index) => (
              <div key={index} className="bg-white rounded-2xl overflow-hidden">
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
    <section className="py-20 bg-gradient-to-br from-amber-50 to-orange-50">
      <div className="container mx-auto px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 flex items-center justify-center">
              <Crown className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900">
              Best Sellers
            </h2>
          </div>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Discover our most loved products that customers can't stop buying
          </p>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {bestSellerProducts.map((product, index) => (
            <div key={product.id} className="group relative">
              <div className="bg-white rounded-2xl border border-amber-100 hover:border-amber-200 hover:shadow-xl transition-all duration-300 overflow-hidden">
                {/* Best Seller Badge */}
                {index < 3 && (
                  <div className="absolute top-4 left-4 z-10">
                    <Badge className="bg-gradient-to-r from-amber-400 to-orange-500 text-white border-0">
                      <Crown className="w-3 h-3 mr-1" />
                      #{index + 1} Best Seller
                    </Badge>
                  </div>
                )}

                {/* Product Image */}
                <div className="relative aspect-square overflow-hidden">
                  <img
                    src={product.images?.[0] || "https://images.pexels.com/photos/1043474/pexels-photo-1043474.jpeg?auto=compress&cs=tinysrgb&w=600"}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />

                  {/* Wishlist Button */}
                  <button
                    onClick={() => handleWishlistToggle(product.id)}
                    className={cn(
                      "absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200",
                      wishlistProductIds.includes(product.id)
                        ? "bg-red-500 text-white"
                        : "bg-white/90 backdrop-blur-sm text-gray-600 hover:bg-white hover:text-red-500"
                    )}
                  >
                    <Heart
                      className={cn(
                        "w-4 h-4",
                        wishlistProductIds.includes(product.id) && "fill-current"
                      )}
                    />
                  </button>

                  {/* Quick View Overlay */}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <Link
                      href={`/product/${product.slug}`}
                      className="bg-white text-black px-4 py-2 rounded-lg font-medium hover:bg-gray-100 transition-colors duration-200 flex items-center gap-2"
                    >
                      <Eye className="w-4 h-4" />
                      Quick View
                    </Link>
                  </div>
                </div>

                {/* Product Info */}
                <div className="p-4">
                  <Link
                    href={`/product/${product.slug}`}
                    className="block hover:text-primary transition-colors duration-200"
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
                              ? "text-amber-400 fill-current"
                              : "text-gray-300"
                          )}
                        />
                      ))}
                    </div>
                    <span className="text-sm text-gray-500">
                      ({product.rating?.toFixed(1) || "0.0"})
                    </span>
                  </div>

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

                  {/* Add to Cart Button */}
                  <Button
                    className="w-full bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-white rounded-lg"
                    asChild
                  >
                    <Link href={`/product/${product.slug}`}>
                      <ShoppingCart className="w-4 h-4 mr-2" />
                      Add to Cart
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* View All Button */}
        <div className="text-center">
          <Link
            href="/products?sort=bestselling"
            className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-amber-400 to-orange-500 text-white rounded-xl font-semibold hover:from-amber-500 hover:to-orange-600 transition-all duration-300 group"
          >
            View All Best Sellers
            <TrendingUp className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform duration-300" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default BestSellers;