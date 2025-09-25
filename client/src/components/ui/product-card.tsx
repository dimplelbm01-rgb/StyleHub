import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Heart, ShoppingCart, Eye, Share2, Star } from "lucide-react";
import { Link } from "wouter";
import { StockDisplay } from "@/components/ui/stock-display";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useRegional } from '@/contexts/regional-context';
import { useState } from "react";
import { useProductFeatures, useProductDisplaySettings } from "@/hooks/use-product-settings-public";

interface ProductCardProps {
  product: {
    id: number;
    name: string;
    slug: string;
    price: number;
    comparePrice?: number | null;
    images?: string[] | null;
    rating?: number | null;
    numReviews?: number | null;
    stockInfo?: {
      totalStock: number;
      availableStock: number;
      hasVariants: boolean;
      variants: Array<{
        id: number;
        name: string;
        size?: string | null;
        color?: string | null;
        price?: number | null;
        stock: number;
        sku?: string | null;
        isActive: boolean;
      }>;
    };
    priceInfo?: {
      displayPrice: number;
      priceRange: string | null;
      hasVariantPricing: boolean;
    };
    inStock?: boolean;
    displayStock?: number;
    hasVariants?: boolean;
    variants?: any[];
    featured?: boolean;
    isNew?: boolean;
  };
  onAddToCart?: (productId: number) => void;
  onToggleWishlist?: (productId: number) => void;
  isInWishlist?: boolean;
  className?: string;
}

function ProductCard({
  product,
  onAddToCart,
  onToggleWishlist,
  isInWishlist = false,
  className,
}: ProductCardProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { formatCurrency } = useRegional();
  const [isWishlisted, setIsWishlisted] = useState(isInWishlist);

  const {
    enableWishlist,
    enableProductComparison,
    enableQuickView,
    enableProductSharing,
    showProductRatings,
    enableProductReviews,
  } = useProductFeatures();
  const { enableProductComparePrice, showStockQuantity } = useProductDisplaySettings();


  const displayPrice = product.priceInfo?.displayPrice ?? product.price;
  const priceRange = product.priceInfo?.priceRange;
  const hasVariantPricing = product.priceInfo?.hasVariantPricing ?? false;
  const isInStock = product.inStock ?? (product.displayStock ?? 0) > 0;
  const isOnSale = product.comparePrice && product.comparePrice > displayPrice;
  const discountPercent = isOnSale
    ? Math.round(
      ((product.comparePrice - displayPrice) / product.comparePrice) * 100,
    )
    : 0;

  const primaryImage = product.images?.[0] || "/placeholder-image.jpg";

  const handleWishlistToggle = () => {
    onToggleWishlist?.(product.id);
    setIsWishlisted(prev => !prev);
    toast({
      title: "Wishlist Updated",
      description: `Product ${isWishlisted ? 'removed from' : 'added to'} your wishlist.`,
      variant: "default",
    });
  };

  const handleAddToCart = () => {
    if (isInStock) {
      onAddToCart?.(product.id);
      toast({
        title: "Item Added to Cart",
        description: `${product.name} has been added to your cart.`,
        variant: "default",
      });
    } else {
      toast({
        title: "Out of Stock",
        description: `Sorry, ${product.name} is currently out of stock.`,
        variant: "destructive",
      });
    }
  };

  return (
    <Card
      className={cn(
        "group overflow-hidden hover:shadow-lg transition-shadow",
        className,
      )}
    >
      <div className="relative aspect-square overflow-hidden">
        <Link href={`/product/${product.slug}`}>
          <img
            src={primaryImage}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {product.featured && (
            <Badge variant="secondary" className="text-xs">
              Featured
            </Badge>
          )}
          {product.isNew && (
            <Badge variant="outline" className="text-xs bg-white">
              New
            </Badge>
          )}
          {isOnSale && (
            <Badge variant="destructive" className="text-xs">
              -{discountPercent}%
            </Badge>
          )}
        </div>

        {/* Action buttons */}
        <div className="absolute top-2 right-2 flex flex-col gap-1">
          {enableWishlist && (
            <Button
              size="sm"
              variant="ghost"
              className="h-8 w-8 p-0"
              onClick={handleWishlistToggle}
            >
              <Heart
                className={`h-4 w-4 ${
                  isWishlisted ? "fill-red-500 text-red-500" : ""
                }`}
              />
            </Button>
          )}
          {enableQuickView && (
            <Button
              size="sm"
              variant="ghost"
              className="h-8 w-8 p-0"
              onClick={(e) => {
                e.preventDefault();
                // TODO: Implement quick view
              }}
            >
              <Eye className="h-4 w-4" />
            </Button>
          )}
          {enableProductSharing && (
            <Button
              size="sm"
              variant="ghost"
              className="h-8 w-8 p-0"
              onClick={(e) => {
                e.preventDefault();
                // TODO: Implement share
              }}
            >
              <Share2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      <CardContent className="p-4">
        <div className="space-y-2">
          {/* Product name */}
          <Link href={`/product/${product.slug}`}>
            <h3 className="font-semibold text-sm leading-tight hover:text-primary transition-colors line-clamp-1">
              {product.name}
            </h3>
          </Link>

          {/* Rating */}
          {showProductRatings && product.rating && product.rating > 0 && (
            <div className="flex items-center gap-1">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-3 w-3 ${
                      i < Math.floor(product.rating || 0)
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-gray-300"
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs text-muted-foreground">
                ({product.numReviews || 0})
              </span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-primary">{formatCurrency(displayPrice)}</span>
                {enableProductComparePrice && product.comparePrice && product.comparePrice > displayPrice && (
                  <span className="text-sm text-muted-foreground line-through">{formatCurrency(product.comparePrice)}</span>
                )}
              </div>
            </div>
          </div>

          {/* Stock display */}
          <StockDisplay
            stockInfo={product.stockInfo}
            displayStock={product.displayStock}
            inStock={product.inStock}
            hasVariants={product.hasVariants}
            showStockQuantity={showStockQuantity}
          />

          {/* Add to cart button */}
         <Link href={`/product/${product.slug}`}>
          <Button
            onClick={handleAddToCart}
            disabled={!isInStock}
            className={cn("w-full", !showStockQuantity && "mt-2")}
            size="sm"
          >
            <ShoppingCart className="h-4 w-4 mr-2" />
            {isInStock ? "View Product" : "Out of Stock"}
          </Button>
          </Link>

        </div>
      </CardContent>
    </Card>
  );
}

export default ProductCard;
export { ProductCard };