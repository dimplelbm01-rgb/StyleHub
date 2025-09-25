
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";

interface PublicProductSettings {
  // Display Settings
  productsPerPage: number;
  showOutOfStockProducts: boolean;
  enableProductVariants: boolean;
  enableProductComparePrice: boolean;
  enableProductReviews: boolean;
  showProductRatings: boolean;
  enableProductZoom: boolean;
  showRelatedProducts: boolean;
  maxRelatedProducts: number;
  
  // Stock Display
  showStockQuantity: boolean;
  
  // Customer Features
  enableWishlist: boolean;
  enableProductComparison: boolean;
  enableQuickView: boolean;
  enableProductSharing: boolean;
  enableRecentlyViewed: boolean;
  maxRecentlyViewedItems: number;
  
  // Review Features
  enableReviewModeration: boolean;
  requirePurchaseForReview: boolean;
  enablePhotoReviews: boolean;
  minReviewLength: number;
  enableReviewVoting: boolean;
  
  // Pricing Features
  allowDecimalPrices: boolean;
  showPriceHistory: boolean;
  
  // Filter Features
  enableCategoryFiltering: boolean;
  enableBrandFiltering: boolean;
  enableColorFiltering: boolean;
  enableSizeFiltering: boolean;
  enablePriceRangeFilter: boolean;
  
  // Product Features
  enableProductRecommendations: boolean;
  enableProductBadges: boolean;
  enableProductLabels: boolean;
}

interface PublicProductSettingsContextType {
  settings: PublicProductSettings;
  isLoading: boolean;
  error: Error | null;
}

const PublicProductSettingsContext = createContext<PublicProductSettingsContextType | undefined>(undefined);

interface PublicProductSettingsProviderProps {
  children: ReactNode;
}

export const PublicProductSettingsProvider: React.FC<PublicProductSettingsProviderProps> = ({ children }) => {
  const [settings, setSettings] = useState<PublicProductSettings>({
    // Default values
    productsPerPage: 20,
    showOutOfStockProducts: true,
    enableProductVariants: true,
    enableProductComparePrice: true,
    enableProductReviews: true,
    showProductRatings: true,
    enableProductZoom: true,
    showRelatedProducts: true,
    maxRelatedProducts: 8,
    showStockQuantity: false,
    enableWishlist: true,
    enableProductComparison: true,
    enableQuickView: true,
    enableProductSharing: true,
    enableRecentlyViewed: true,
    maxRecentlyViewedItems: 20,
    enableReviewModeration: true,
    requirePurchaseForReview: false,
    enablePhotoReviews: true,
    minReviewLength: 10,
    enableReviewVoting: true,
    allowDecimalPrices: true,
    showPriceHistory: false,
    enableCategoryFiltering: true,
    enableBrandFiltering: true,
    enableColorFiltering: true,
    enableSizeFiltering: true,
    enablePriceRangeFilter: true,
    enableProductRecommendations: true,
    enableProductBadges: true,
    enableProductLabels: true,
  });

  // Fetch settings from public API (no admin auth required)
  const { data, isLoading, error } = useQuery({
    queryKey: ["/api/public/product-settings"],
    queryFn: async () => {
      try {
        const response = await fetch("/api/public/product-settings", {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
          },
        });
        
        if (!response.ok) {
          // If public endpoint fails, use defaults
          return null;
        }

        const data = await response.json();
        return data;
      } catch (error) {
        console.warn('Could not fetch product settings, using defaults');
        return null;
      }
    },
    staleTime: 10 * 60 * 1000, // 10 minutes
    refetchOnWindowFocus: false,
    retry: 1,
  });

  useEffect(() => {
    if (data) {
      // Map database fields to frontend settings
      setSettings({
        productsPerPage: data.products_per_page || 20,
        showOutOfStockProducts: data.show_out_of_stock_products ?? true,
        enableProductVariants: data.enable_product_variants ?? true,
        enableProductComparePrice: data.enable_product_compare_price ?? true,
        enableProductReviews: data.enable_product_reviews ?? true,
        showProductRatings: data.show_product_ratings ?? true,
        enableProductZoom: data.enable_product_zoom ?? true,
        showRelatedProducts: data.show_related_products ?? true,
        maxRelatedProducts: data.max_related_products || 8,
        showStockQuantity: data.show_stock_quantity ?? false,
        enableWishlist: data.enable_wishlist ?? true,
        enableProductComparison: data.enable_product_comparison ?? true,
        enableQuickView: data.enable_quick_view ?? true,
        enableProductSharing: data.enable_product_sharing ?? true,
        enableRecentlyViewed: data.enable_recently_viewed ?? true,
        maxRecentlyViewedItems: data.max_recently_viewed_items || 20,
        enableReviewModeration: data.enable_review_moderation ?? true,
        requirePurchaseForReview: data.require_purchase_for_review ?? false,
        enablePhotoReviews: data.enable_photo_reviews ?? true,
        minReviewLength: data.min_review_length || 10,
        enableReviewVoting: data.enable_review_voting ?? true,
        allowDecimalPrices: data.allow_decimal_prices ?? true,
        showPriceHistory: data.show_price_history ?? false,
        enableCategoryFiltering: data.enable_category_filtering ?? true,
        enableBrandFiltering: data.enable_brand_filtering ?? true,
        enableColorFiltering: data.enable_color_filtering ?? true,
        enableSizeFiltering: data.enable_size_filtering ?? true,
        enablePriceRangeFilter: data.enable_price_range_filter ?? true,
        enableProductRecommendations: data.enable_product_recommendations ?? true,
        enableProductBadges: data.enable_product_badges ?? true,
        enableProductLabels: data.enable_product_labels ?? true,
      });
    }
  }, [data]);

  const value = {
    settings,
    isLoading,
    error,
  };

  return (
    <PublicProductSettingsContext.Provider value={value}>
      {children}
    </PublicProductSettingsContext.Provider>
  );
};

export const usePublicProductSettings = (): PublicProductSettingsContextType => {
  const context = useContext(PublicProductSettingsContext);
  if (context === undefined) {
    throw new Error("usePublicProductSettings must be used within a PublicProductSettingsProvider");
  }
  return context;
};

// Convenience hooks for specific features
export const useProductDisplaySettings = () => {
  const { settings } = usePublicProductSettings();
  return {
    productsPerPage: settings.productsPerPage,
    showOutOfStockProducts: settings.showOutOfStockProducts,
    enableProductVariants: settings.enableProductVariants,
    enableProductComparePrice: settings.enableProductComparePrice,
    showRelatedProducts: settings.showRelatedProducts,
    maxRelatedProducts: settings.maxRelatedProducts,
    showStockQuantity: settings.showStockQuantity,
  };
};

export const useProductFeatures = () => {
  const { settings } = usePublicProductSettings();
  return {
    enableProductReviews: settings.enableProductReviews,
    showProductRatings: settings.showProductRatings,
    enableProductZoom: settings.enableProductZoom,
    enableWishlist: settings.enableWishlist,
    enableProductComparison: settings.enableProductComparison,
    enableQuickView: settings.enableQuickView,
    enableProductSharing: settings.enableProductSharing,
    enableRecentlyViewed: settings.enableRecentlyViewed,
    maxRecentlyViewedItems: settings.maxRecentlyViewedItems,
  };
};

export const useProductFilters = () => {
  const { settings } = usePublicProductSettings();
  return {
    enableCategoryFiltering: settings.enableCategoryFiltering,
    enableBrandFiltering: settings.enableBrandFiltering,
    enableColorFiltering: settings.enableColorFiltering,
    enableSizeFiltering: settings.enableSizeFiltering,
    enablePriceRangeFilter: settings.enablePriceRangeFilter,
  };
};
