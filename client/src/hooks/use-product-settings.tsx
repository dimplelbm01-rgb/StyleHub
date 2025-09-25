
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";

interface ProductSettings {
  // Product Display Settings
  productsPerPage?: number;
  showOutOfStockProducts?: boolean;
  enableProductVariants?: boolean;
  enableProductComparePrice?: boolean;
  enableProductReviews?: boolean;
  showProductRatings?: boolean;
  enableProductZoom?: boolean;
  showRelatedProducts?: boolean;
  maxRelatedProducts?: number;
  
  // Stock Management
  trackInventory?: boolean;
  allowBackorders?: boolean;
  lowStockThreshold?: number;
  outOfStockThreshold?: number;
  enableStockNotifications?: boolean;
  showStockQuantity?: boolean;
  
  // Product Approval & Workflow
  requireProductApproval?: boolean;
  autoApproveAdminProducts?: boolean;
  autoApproveVendorProducts?: boolean;
  enableProductScheduling?: boolean;
  enableBulkActions?: boolean;
  
  // SEO & Meta Settings
  autoGenerateSlugs?: boolean;
  autoGenerateMetaTitles?: boolean;
  autoGenerateMetaDescriptions?: boolean;
  enableStructuredData?: boolean;
  enableSitemapGeneration?: boolean;
  
  // Image & Media Settings
  maxProductImages?: number;
  requiredImageDimensions?: string;
  maxImageSize?: number;
  allowImageFormats?: string[];
  enableImageOptimization?: boolean;
  generateImageThumbnails?: boolean;
  
  // Pricing & Currency
  defaultCurrency?: string;
  allowDecimalPrices?: boolean;
  defaultTaxRate?: number;
  enableDynamicPricing?: boolean;
  showPriceHistory?: boolean;
  enableBulkPricing?: boolean;
  
  // Product Categories & Filters
  maxCategoryDepth?: number;
  enableCategoryFiltering?: boolean;
  enableBrandFiltering?: boolean;
  enableColorFiltering?: boolean;
  enableSizeFiltering?: boolean;
  enablePriceRangeFilter?: boolean;
  
  // Vendor & Multi-vendor Settings
  allowVendorProducts?: boolean;
  vendorCommissionRate?: number;
  enableVendorAnalytics?: boolean;
  requireVendorApproval?: boolean;
  enableVendorBranding?: boolean;
  
  // Customer Features
  enableWishlist?: boolean;
  enableProductComparison?: boolean;
  enableQuickView?: boolean;
  enableProductSharing?: boolean;
  enableRecentlyViewed?: boolean;
  maxRecentlyViewedItems?: number;
  
  // Review & Rating System
  enableReviewModeration?: boolean;
  requirePurchaseForReview?: boolean;
  enablePhotoReviews?: boolean;
  minReviewLength?: number;
  enableReviewVoting?: boolean;
  
  // Advanced Features
  enableProductRecommendations?: boolean;
  enablePersonalization?: boolean;
  enableABTesting?: boolean;
  enableProductBadges?: boolean;
  enableProductLabels?: boolean;
}

interface ProductSettingsContextType {
  settings: ProductSettings;
  isLoading: boolean;
  error: Error | null;
  refreshSettings: () => void;
}

const ProductSettingsContext = createContext<ProductSettingsContextType | undefined>(undefined);

interface ProductSettingsProviderProps {
  children: ReactNode;
}

export const ProductSettingsProvider: React.FC<ProductSettingsProviderProps> = ({ children }) => {
  const [settings, setSettings] = useState<ProductSettings>({});

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["/api/admin/settings/products"],
    queryFn: async () => {
      try {
        const response = await fetch("/api/admin/settings/products", {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
          },
        });
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error(`Product settings fetch failed: ${response.status} ${response.statusText}`, errorText);
          throw new Error(`Failed to fetch product settings: ${response.status} ${response.statusText}`);
        }

        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
          const responseText = await response.text();
          console.error('Expected JSON response but got:', contentType, responseText);
          throw new Error('Invalid response format - expected JSON');
        }

        const data = await response.json();
        console.log('Product settings fetched successfully:', data);
        return data;
      } catch (error) {
        console.error('Error in product settings fetch:', error);
        throw error;
      }
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
    retry: 3,
    retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  useEffect(() => {
    if (data) {
      setSettings(data);
    }
  }, [data]);

  const refreshSettings = () => {
    refetch();
  };

  const value = {
    settings,
    isLoading,
    error,
    refreshSettings,
  };

  return (
    <ProductSettingsContext.Provider value={value}>
      {children}
    </ProductSettingsContext.Provider>
  );
};

export const useProductSettings = (): ProductSettingsContextType => {
  const context = useContext(ProductSettingsContext);
  if (context === undefined) {
    throw new Error("useProductSettings must be used within a ProductSettingsProvider");
  }
  return context;
};

// Helper hooks for specific setting categories
export const useDisplaySettings = () => {
  const { settings } = useProductSettings();
  return {
    productsPerPage: settings.productsPerPage || 20,
    showOutOfStockProducts: settings.showOutOfStockProducts ?? true,
    enableProductVariants: settings.enableProductVariants ?? true,
    enableProductComparePrice: settings.enableProductComparePrice ?? true,
    enableProductReviews: settings.enableProductReviews ?? true,
    showProductRatings: settings.showProductRatings ?? true,
    enableProductZoom: settings.enableProductZoom ?? true,
    showRelatedProducts: settings.showRelatedProducts ?? true,
    maxRelatedProducts: settings.maxRelatedProducts || 8,
  };
};

export const useInventorySettings = () => {
  const { settings } = useProductSettings();
  return {
    trackInventory: settings.trackInventory ?? true,
    allowBackorders: settings.allowBackorders ?? false,
    lowStockThreshold: settings.lowStockThreshold || 5,
    outOfStockThreshold: settings.outOfStockThreshold || 0,
    enableStockNotifications: settings.enableStockNotifications ?? true,
    showStockQuantity: settings.showStockQuantity ?? false,
  };
};

export const useVendorSettings = () => {
  const { settings } = useProductSettings();
  return {
    allowVendorProducts: settings.allowVendorProducts ?? true,
    vendorCommissionRate: settings.vendorCommissionRate || 10,
    enableVendorAnalytics: settings.enableVendorAnalytics ?? true,
    requireVendorApproval: settings.requireVendorApproval ?? true,
    enableVendorBranding: settings.enableVendorBranding ?? false,
  };
};

export const useCustomerFeatures = () => {
  const { settings } = useProductSettings();
  return {
    enableWishlist: settings.enableWishlist ?? true,
    enableProductComparison: settings.enableProductComparison ?? true,
    enableQuickView: settings.enableQuickView ?? true,
    enableProductSharing: settings.enableProductSharing ?? true,
    enableRecentlyViewed: settings.enableRecentlyViewed ?? true,
    maxRecentlyViewedItems: settings.maxRecentlyViewedItems || 20,
  };
};
