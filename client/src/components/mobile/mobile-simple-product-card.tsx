import React from 'react';
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface MobileSimpleProductCardProps {
  product: {
    id: number;
    name: string;
    slug: string;
    images?: string[] | null;
    featured?: boolean;
    isNew?: boolean;
    price: number;
    comparePrice?: number | null;
    rating?: number | null;
    numReviews?: number | null;
  };
  className?: string;
  showBadge?: boolean;
  rank?: number;
}

export const MobileSimpleProductCard: React.FC<MobileSimpleProductCardProps> = ({
  product,
  className,
  showBadge = false,
  rank
}) => {
  const primaryImage = product.images?.[0] || "/placeholder-image.jpg";
  const isOnSale = product.comparePrice && product.comparePrice > product.price;
  const discountPercent = isOnSale
    ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
    : 0;
  
  // Calculate simulated sales count based on rating and product attributes
  const salesCount = Math.floor(
    (product.rating || 4) * 89 + 
    (product.numReviews || 0) * 2 + 
    Math.random() * 200 + 150
  );

  return (
    <Card
      className={cn(
        "group overflow-hidden hover:shadow-md transition-all duration-200 border-0 bg-white rounded-xl",
        className,
      )}
    >
      <Link href={`/product/${product.slug}`}>
        <div className="relative aspect-square overflow-hidden rounded-t-xl">
          <img
            src={primaryImage}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          
          {/* Rank Badge */}
          {rank && showBadge && (
            <div className="absolute top-2 left-2">
              <Badge 
                variant="default" 
                className="bg-primary text-white text-xs font-bold rounded-full min-w-[24px] h-6 flex items-center justify-center"
              >
                #{rank}
              </Badge>
            </div>
          )}
          
          {/* Sale Badge */}
          {isOnSale && (
            <div className="absolute top-2 right-2">
              <Badge 
                variant="destructive" 
                className="text-xs font-bold rounded-full"
              >
                -{discountPercent}%
              </Badge>
            </div>
          )}
          
          {/* Champion Badge for top product */}
          {rank === 1 && showBadge && (
            <div className="absolute top-2 right-2">
              <Badge 
                variant="default" 
                className="bg-yellow-500 text-white text-xs font-bold rounded-full px-2"
              >
                Champion
              </Badge>
            </div>
          )}
          
          {/* Sales Count */}
          <div className="absolute bottom-2 left-2">
            <div className="bg-black/70 text-white text-xs px-2 py-1 rounded-full backdrop-blur-sm">
              ⚡ {salesCount}+ sold
            </div>
          </div>
        </div>
        
        <CardContent className="p-3">
          <h3 className="font-medium text-sm leading-tight text-gray-900 line-clamp-2 hover:text-primary transition-colors">
            {product.name}
          </h3>
        </CardContent>
      </Link>
    </Card>
  );
};

export default MobileSimpleProductCard;