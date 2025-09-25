import React from "react";
import { Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { getQueryFn, apiRequest, queryClient } from "@/lib/queryClient";
import { Product, Category } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight, Heart, ShoppingBag } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";

const CategoryProducts = () => {
  const { user } = useAuth();
  const { toast } = useToast();

  const { data: categories } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });

  const { data: allProducts } = useQuery<Product[]>({
    queryKey: ["/api/products"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });

  const { data: wishlistProducts } = useQuery<Product[]>({
    queryKey: ["/api/wishlist"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });

  const wishlistProductIds =
    wishlistProducts?.map((product) => product.id) || [];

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

  // Define target categories with their identifiers
  const targetCategories = [
    {
      name: "Men's Clothing",
      slug: "mens-clothing",
      icon: "👔",
      color: "from-blue-500 to-blue-600",
    },
    {
      name: "Women's Clothing",
      slug: "womens-clothing",
      icon: "👗",
      color: "from-pink-500 to-pink-600",
    },
    {
      name: "Accessories",
      slug: "accessories",
      icon: "👜",
      color: "from-purple-500 to-purple-600",
    },
    {
      name: "Shoes",
      slug: "shoes",
      icon: "👟",
      color: "from-green-500 to-green-600",
    },
  ];

  const getCategoryProducts = (categoryName: string) => {
    if (!categories || !allProducts) return [];

    // Find category by exact name match
    const category = categories.find(
      (cat) => cat.name.toLowerCase() === categoryName.toLowerCase(),
    );

    if (!category) return [];

    // Get products from this category (limit to 4)
    return allProducts
      .filter((product) => product.categoryId === category.id)
      .slice(0, 4);
  };

  const ProductCard = ({
    product,
    isInWishlist,
  }: {
    product: Product;
    isInWishlist: boolean;
  }) => (
    <div className="group cursor-pointer">
      <div className="relative bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 hover:-translate-y-1">
        {/* Product Image */}
        <div className="relative aspect-square overflow-hidden bg-gray-50">
          <img
            src={
              product.images?.[0] ||
              "https://images.pexels.com/photos/1043474/pexels-photo-1043474.jpeg?auto=compress&cs=tinysrgb&w=400"
            }
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-2">
            {product.isNew && (
              <Badge className="bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-medium">
                New
              </Badge>
            )}
            {product.comparePrice && product.comparePrice > product.price && (
              <Badge variant="destructive" className="text-xs font-medium">
                Sale
              </Badge>
            )}
          </div>

          {/* Quick Actions */}
          <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <Button
              variant="secondary"
              size="sm"
              className="w-8 h-8 rounded-full p-0 bg-white/95 hover:bg-white shadow-sm border-0"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleWishlistToggle(product.id, isInWishlist);
              }}
              disabled={
                addToWishlistMutation.isPending ||
                removeFromWishlistMutation.isPending
              }
            >
              <Heart
                className={`w-3.5 h-3.5 ${isInWishlist ? "fill-red-500 text-red-500" : "text-gray-600"}`}
              />
            </Button>
            <Button
              variant="secondary"
              size="sm"
              className="w-8 h-8 rounded-full p-0 bg-white/95 hover:bg-white shadow-sm border-0"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
            >
              <ShoppingBag className="w-3.5 h-3.5 text-gray-600" />
            </Button>
          </div>
        </div>

        {/* Product Info */}
        <Link
          href={`/product/${product.slug}`}
          className="block p-4 hover:bg-gray-50/50 transition-colors"
        >
          <h3 className="font-medium text-gray-900 mb-2 text-sm leading-tight line-clamp-2 group-hover:text-primary transition-colors">
            {product.name}
          </h3>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-base font-bold text-gray-900">
                ${product.price}
              </span>
              {product.comparePrice && product.comparePrice > product.price && (
                <span className="text-sm text-gray-500 line-through">
                  ${product.comparePrice}
                </span>
              )}
            </div>
          </div>
        </Link>
      </div>
    </div>
  );

  const CategorySection = ({
    categoryInfo,
  }: {
    categoryInfo: (typeof targetCategories)[0];
  }) => {
    const products = getCategoryProducts(categoryInfo.name);

    if (products.length === 0) return null;

    return (
      <div className="mb-20">
        {/* Category Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <div
              className={`w-12 h-12 rounded-xl bg-gradient-to-r ${categoryInfo.color} flex items-center justify-center text-white text-xl shadow-lg`}
            >
              {categoryInfo.icon}
            </div>
            <div>
              <h3 className="text-2xl font-bold text-gray-900">
                {categoryInfo.name}
              </h3>
              <p className="text-gray-600">Discover our latest collection</p>
            </div>
          </div>

          <Link
            href={`/category/${categoryInfo.slug}`}
            className="inline-flex items-center text-primary hover:text-primary/80 font-medium group px-4 py-2 rounded-lg border border-gray-200 hover:border-primary transition-colors"
          >
            View All
            <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Products Horizontal Scroll */}
        <div className="overflow-x-auto pb-4 -mx-6 lg:-mx-8">
          <div className="flex space-x-6 px-6 lg:px-8 min-w-max">
            {products.map((product) => (
              <div key={product.id} className="flex-shrink-0 w-64 sm:w-72">
                <ProductCard
                  product={product}
                  isInWishlist={wishlistProductIds.includes(product.id)}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderSkeletons = () => (
    <div className="space-y-20">
      {Array(4)
        .fill(0)
        .map((_, categoryIndex) => (
          <div key={categoryIndex} className="mb-20">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center space-x-4">
                <Skeleton className="w-12 h-12 rounded-xl" />
                <div>
                  <Skeleton className="h-7 w-40 mb-2" />
                  <Skeleton className="h-4 w-48" />
                </div>
              </div>
              <Skeleton className="h-10 w-24 rounded-lg" />
            </div>

            <div className="overflow-x-auto pb-4 -mx-6 lg:-mx-8">
              <div className="flex space-x-6 px-6 lg:px-8 min-w-max">
                {Array(4)
                  .fill(0)
                  .map((_, index) => (
                    <div key={index} className="flex-shrink-0 w-64 sm:w-72">
                      <div className="relative bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100">
                        <Skeleton className="w-full aspect-square" />
                        <div className="p-4">
                          <Skeleton className="h-5 w-3/4 mb-3" />
                          <div className="flex items-center justify-between">
                            <Skeleton className="h-6 w-1/3" />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        ))}
    </div>
  );

  if (!categories || !allProducts) {
    return (
      <section className="py-20 bg-white">
        <div className="container mx-auto px-6 lg:px-8">
          <div className="text-center mb-16">
            <Skeleton className="h-10 w-64 mx-auto mb-4" />
            <Skeleton className="h-6 w-96 mx-auto" />
          </div>
          {renderSkeletons()}
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Shop from Our Collections
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Explore our curated collections across different categories to find
            exactly what you're looking for.
          </p>
        </div>

        {/* Category Sections */}
        <div className="space-y-16">
          {targetCategories.map((categoryInfo) => (
            <CategorySection
              key={categoryInfo.slug}
              categoryInfo={categoryInfo}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default CategoryProducts;
