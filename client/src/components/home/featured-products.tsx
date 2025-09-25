import React from 'react';
import { Link } from 'wouter';
import { ArrowRight, Heart, ShoppingBag } from 'lucide-react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { getQueryFn, apiRequest, queryClient } from '@/lib/queryClient';
import { Product } from '@shared/schema';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';

const FeaturedProducts = () => {
  const { user } = useAuth();
  const { toast } = useToast();

  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: ['/api/products/featured'],
    queryFn: getQueryFn({ on401: 'returnNull' }),
  });

  const { data: wishlistProducts } = useQuery<Product[]>({
    queryKey: ['/api/wishlist'],
    queryFn: getQueryFn({ on401: 'returnNull' }),
  });

  const wishlistProductIds = wishlistProducts?.map(product => product.id) || [];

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
    onError: (error: Error) => {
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
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: "Failed to remove from wishlist. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleWishlistToggle = (productId: number, isInWishlist: boolean) => {
    if (!user) {
      toast({
        title: "Login Required",
        description: "Please login to add items to your wishlist.",
        variant: "destructive",
      });
      return;
    }

    if (isInWishlist) {
      removeFromWishlistMutation.mutate(productId);
    } else {
      addToWishlistMutation.mutate(productId);
    }
  };

  const renderSkeletons = () => {
    return Array(4).fill(0).map((_, index) => (
      <div key={index} className="group">
        <div className="relative bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100">
          <Skeleton className="w-full aspect-square" />
          <div className="p-6">
            <Skeleton className="h-5 w-3/4 mb-3" />
            <Skeleton className="h-4 w-1/2 mb-4" />
            <div className="flex items-center justify-between">
              <Skeleton className="h-6 w-1/3" />
              <Skeleton className="h-8 w-20" />
            </div>
          </div>
        </div>
      </div>
    ));
  };

  const ProductCard = ({ product, isInWishlist }: { product: Product; isInWishlist: boolean }) => (
    <div className="group">
      <div className="relative bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
        {/* Product Image */}
        <div className="relative aspect-square overflow-hidden bg-gray-50">
          <img
            src={
              product.images && product.images.length > 0
                ? product.images[0]
                : "https://images.pexels.com/photos/1043474/pexels-photo-1043474.jpeg?auto=compress&cs=tinysrgb&w=400"
            }
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          
          {/* Badges */}
          <div className="absolute top-4 left-4 flex flex-col gap-2">
            {product.isNew && (
              <Badge className="bg-emerald-500 hover:bg-emerald-600 text-white">
                New
              </Badge>
            )}
            {product.comparePrice && product.comparePrice > product.price && (
              <Badge variant="destructive">
                Sale
              </Badge>
            )}
          </div>

          {/* Quick Actions */}
          <div className="absolute top-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <Button
              variant="secondary"
              size="sm"
              className="w-10 h-10 rounded-full p-0 bg-white/90 hover:bg-white shadow-sm"
              onClick={() => handleWishlistToggle(product.id, isInWishlist)}
              disabled={addToWishlistMutation.isPending || removeFromWishlistMutation.isPending}
            >
              <Heart className={`w-4 h-4 ${isInWishlist ? 'fill-red-500 text-red-500' : 'text-gray-600'}`} />
            </Button>
            <Button
              variant="secondary"
              size="sm"
              className="w-10 h-10 rounded-full p-0 bg-white/90 hover:bg-white shadow-sm"
            >
              <ShoppingBag className="w-4 h-4 text-gray-600" />
            </Button>
          </div>
        </div>

        {/* Product Info */}
        <div className="p-6">
          <h3 className="font-semibold text-gray-900 mb-2 group-hover:text-primary transition-colors">
            {product.name}
          </h3>
          
          <p className="text-gray-600 text-sm mb-4 line-clamp-2">
            {product.description}
          </p>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-xl font-bold text-gray-900">
                ${product.price}
              </span>
              {product.comparePrice && product.comparePrice > product.price && (
                <span className="text-sm text-gray-500 line-through">
                  ${product.comparePrice}
                </span>
              )}
            </div>
            
            <Button 
              size="sm" 
              variant="outline"
              className="opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              asChild
            >
              <Link href={`/product/${product.slug}`}>
                View
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Featured Products
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Discover our hand-picked selection of trending items that combine style, quality, and value.
          </p>
        </div>
        
        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {isLoading ? (
            renderSkeletons()
          ) : products && products.length > 0 ? (
            products.slice(0, 8).map(product => (
              <ProductCard 
                key={product.id} 
                product={product} 
                isInWishlist={wishlistProductIds.includes(product.id)}
              />
            ))
          ) : (
            <div className="col-span-4 text-center py-16">
              <div className="text-gray-400 mb-4">
                <ShoppingBag className="w-16 h-16 mx-auto" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No Featured Products</h3>
              <p className="text-gray-600">Check back soon for our latest featured items.</p>
            </div>
          )}
        </div>

        {/* View All Button */}
        {products && products.length > 0 && (
          <div className="text-center mt-12">
            <Button 
              size="lg" 
              variant="outline"
              className="px-8 py-3 font-medium group"
              asChild
            >
              <Link href="/products">
                View All Products
                <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
          </div>
        )}
      </div>
    </section>
  );
};

export default FeaturedProducts;
