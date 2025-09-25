import React, { useEffect, useState } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { getQueryFn } from "@/lib/queryClient";
import { Product } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

const RecentlyViewed = () => {
  const [viewedProductIds, setViewedProductIds] = useState<number[]>([]);

  // Get recently viewed product IDs from localStorage
  useEffect(() => {
    const storedIds = localStorage.getItem("recentlyViewed");
    if (storedIds) {
      try {
        const parsedIds = JSON.parse(storedIds) as number[];
        setViewedProductIds(parsedIds.slice(0, 4)); // Limit to 4 items
      } catch (error) {
        console.error("Error parsing recently viewed products:", error);
      }
    }
  }, []);

  // Fetch products data
  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: viewedProductIds.length > 0,
  });

  // Filter products to only include recently viewed ones
  const recentlyViewedProducts =
    products
      ?.filter((product) => viewedProductIds.includes(product.id))
      .slice(0, 4) || [];

  // If no recently viewed products, fetch some featured products as fallback
  const { data: featuredProducts, isLoading: featuredLoading } = useQuery<
    Product[]
  >({
    queryKey: ["/api/products/featured"],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: !isLoading && recentlyViewedProducts.length === 0,
  });

  const displayProducts =
    recentlyViewedProducts.length > 0
      ? recentlyViewedProducts
      : (featuredProducts || []).slice(0, 4);

  const isLoadingProducts =
    isLoading || (featuredLoading && displayProducts.length === 0);

  const renderSkeletons = () => {
    return Array(4)
      .fill(0)
      .map((_, index) => (
        <div
          key={index}
          className="bg-white rounded-lg overflow-hidden shadow-md"
        >
          <Skeleton className="w-full h-48" />
          <div className="p-4">
            <Skeleton className="h-4 w-3/4 mb-2" />
            <div className="flex justify-between items-center">
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-6 w-1/4" />
            </div>
          </div>
        </div>
      ));
  };

  if (!isLoadingProducts && displayProducts.length === 0) {
    return null;
  }

  return (
    <section className="py-12 bg-neutral-50">
      <div className="container mx-auto px-4">
        <h2 className="text-2xl font-bold mb-8">
          {recentlyViewedProducts.length > 0
            ? "Recently Viewed"
            : "You May Also Like"}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          {isLoadingProducts
            ? renderSkeletons()
            : displayProducts.map((product) => (
                <div
                  key={product.id}
                  className="product-card bg-white rounded-lg overflow-hidden shadow-md"
                >
                  <Link href={`/product/${product.slug}`}>
                    <div className="relative">
                      <img
                        src={
                          product.images && product.images.length > 0
                            ? product.images[0]
                            : "https://placehold.co/400x500/png?text=No+Image"
                        }
                        alt={product.name}
                        className="w-full h-48 object-cover"
                      />
                    </div>

                    <div className="p-4">
                      <h3 className="font-medium text-sm mb-1">
                        {product.name}
                      </h3>
                      <div className="flex justify-between items-center">
                        <span className="text-[rgb(213,5,50)] font-bold">
                          {formatPrice(product.price)}
                        </span>
                        <Button
                          asChild
                          variant="ghost"
                          size="sm"
                          className="border border-solid border-[#d50532] text-[#d50532] bg-primary text-white px-3 py-1 rounded-full text-xs"
                        >
                          <Link href={`/product/${product.slug}`}>View</Link>
                        </Button>
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
        </div>
      </div>
    </section>
  );
};

export default RecentlyViewed;
