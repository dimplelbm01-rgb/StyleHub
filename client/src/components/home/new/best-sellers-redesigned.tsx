import React from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { getQueryFn } from "@/lib/queryClient";
import { Product } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Trophy, ArrowRight, Medal } from "lucide-react";
import MobileSimpleProductCard from "@/components/mobile/mobile-simple-product-card";

const BestSellers = () => {
  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });

  // Get best seller products (simulate based on rating and sales)
  const getBestSellerProducts = () => {
    if (!products) return [];

    // Simulate sales data and prioritize by rating and mock sales
    return products
      .map((product) => ({
        ...product,
        // Simulate sales count based on rating
        salesCount: Math.floor(
          (product.rating || 0) * 75 + Math.random() * 150,
        ),
        // Calculate best seller score
        bestSellerScore: (product.rating || 0) * 0.8 + Math.random() * 0.2,
      }))
      .sort((a, b) => b.bestSellerScore - a.bestSellerScore)
      .slice(0, 8);
  };

  const bestSellerProducts = getBestSellerProducts();

  if (bestSellerProducts.length === 0) {
    return null;
  }

  if (isLoading) {
    return (
      <section className="py-8 bg-gray-50">
        <div className="container mx-auto">
          <div className="flex items-center justify-between mb-6 px-4 md:px-0">
            <div className="flex items-center gap-3">
              <Trophy className="w-6 h-6 text-primary" />
              <h2 className="text-xl font-semibold text-gray-900">Best Sellers</h2>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 px-4 md:px-0">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl overflow-hidden">
                <div className="aspect-square bg-gray-200 animate-pulse"></div>
                <div className="p-3">
                  <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-8 bg-gray-50">
      <div className="container mx-auto">
        {/* Section Header */}
        <div className="flex items-center justify-between mb-6 px-4 md:px-0">
          <div className="flex items-center gap-3">
            <Trophy className="w-6 h-6 text-primary" />
            <h2 className="text-xl font-semibold text-gray-900">Best Sellers</h2>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/products" className="flex items-center gap-2">
              View All
              <ArrowRight className="w-4 h-4" />
            </Link>
          </Button>
        </div>

        {/* Mobile App Style Products Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 px-4 md:px-0">
          {bestSellerProducts.map((product, index) => (
            <MobileSimpleProductCard
              key={product.id}
              product={product}
              rank={index + 1}
              showBadge={index < 3} // Show badge for top 3
              className="shadow-sm hover:shadow-md transition-shadow"
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default BestSellers;
