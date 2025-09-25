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
import { Heart, ShoppingCart, Star, Brain, ArrowRight, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useRegional } from "@/contexts/regional-context";

const RecommendedProducts = () => {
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

  // AI-driven recommendations (simulate based on user behavior)
  const getRecommendedProducts = () => {
    if (!products) return [];

    // Simulate AI recommendations based on various factors
    const userPreferences = {
      priceRange: [20, 100], // User's typical price range
      categories: ['fashion', 'clothing'], // User's preferred categories
      ratings: 4.0 // Minimum rating preference
    };

    // Filter and score products based on user preferences
    return products
      .filter(product => 
        product.price >= userPreferences.priceRange[0] && 
        product.price <= userPreferences.priceRange[1] &&
        (product.rating || 0) >= userPreferences.ratings
      )
      .map(product => ({
        ...product,
        // Simulate recommendation score
        score: Math.random() * 100,
        reason: getRecommendationReason(product)
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 8);
  };

  const getRecommendationReason = (product: Product) => {
    const reasons = [
      'Based on your recent views',
      'Similar to items you liked',
      'Trending in your area',
      'Perfect for your style',
      'Customers like you bought this',
      'Recommended for you',
      'Matches your preferences',
      'Popular in your category'
    ];
    return reasons[Math.floor(Math.random() * reasons.length)];
  };

  const recommendedProducts = getRecommendedProducts();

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
      <section className="py-20 bg-gradient-to-br from-blue-50 to-indigo-50">
        <div className="container mx-auto px-6 lg:px-8">
          <div className="text-center mb-16">
            <Skeleton className="h-8 w-64 mx-auto mb-4" />
            <Skeleton className="h-6 w-96 mx-auto" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array(8).fill(0).map((_, index) => (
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

  if (recommendedProducts.length === 0) {
    return null; // Don't show section if no recommendations
  }

  return (
    <section className="py-20 bg-gradient-to-br from-blue-50 to-indigo-50">
      <div className="container mx-auto px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900">
              Recommended for You
            </h2>
          </div>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Personalized picks based on your preferences and shopping behavior
          </p>

          {/* AI Badge */}
          <div className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-gradient-to-r from-blue-100 to-indigo-100 rounded-full">
            <Zap className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-medium text-blue-800">AI-Powered Recommendations</span>
          </div>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {recommendedProducts.map((product: any, index) => (
            <div key={product.id} className="group">
              <div className="bg-white rounded-2xl border border-blue-100 hover:border-blue-200 hover:shadow-xl transition-all duration-300 overflow-hidden">
                {/* Recommendation Badge */}
                <div className="absolute top-4 left-4 z-10">
                  <Badge className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white border-0 text-xs">
                    <Brain className="w-3 h-3 mr-1" />
                    {index + 1}% Match
                  </Badge>
                </div>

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

                  {/* Quick Add Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-blue-600/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-end">
                    <div className="w-full p-4">
                      <Link
                        href={`/product/${product.slug}`}
                        className="w-full bg-white text-black py-2 px-4 rounded-lg font-medium hover:bg-gray-100 transition-colors duration-200 text-center block"
                      >
                        View Product
                      </Link>
                    </div>
                  </div>
                </div>

                {/* Product Info */}
                <div className="p-4">
                  {/* Recommendation Reason */}
                  <div className="text-xs text-blue-600 font-medium mb-2 flex items-center gap-1">
                    <Brain className="w-3 h-3" />
                    {product.reason}
                  </div>

                  <Link 
                    href={`/product/${product.slug}`}
                    className="block hover:text-blue-600 transition-colors duration-200"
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
                      {product.comparePrice && product.comparePrice > product.price && (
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

                  {/* Add to Cart Button */}
                  <Button 
                    className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white rounded-lg"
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
            href="/products?recommended=true" 
            className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-semibold hover:from-blue-600 hover:to-indigo-700 transition-all duration-300 group"
          >
            View All Recommendations
            <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform duration-300" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default RecommendedProducts;