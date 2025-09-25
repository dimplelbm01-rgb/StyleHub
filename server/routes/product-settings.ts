
import { Router } from "express";
import { storage } from "../storage";
import { z } from "zod";

const router = Router();

// Product settings schema - Enhanced with all new features
const productSettingsSchema = z.object({
  // Product Display Settings
  productsPerPage: z.coerce.number().min(1).max(100).optional(),
  showOutOfStockProducts: z.boolean().optional(),
  enableProductVariants: z.boolean().optional(),
  enableProductComparePrice: z.boolean().optional(),
  enableProductReviews: z.boolean().optional(),
  showProductRatings: z.boolean().optional(),
  enableProductZoom: z.boolean().optional(),
  showRelatedProducts: z.boolean().optional(),
  maxRelatedProducts: z.coerce.number().min(1).max(20).optional(),
  
  // Stock Management
  trackInventory: z.boolean().optional(),
  allowBackorders: z.boolean().optional(),
  lowStockThreshold: z.coerce.number().min(0).optional(),
  outOfStockThreshold: z.coerce.number().min(0).optional(),
  enableStockNotifications: z.boolean().optional(),
  showStockQuantity: z.boolean().optional(),
  
  // Product Approval & Workflow
  requireProductApproval: z.boolean().optional(),
  autoApproveAdminProducts: z.boolean().optional(),
  autoApproveVendorProducts: z.boolean().optional(),
  enableProductScheduling: z.boolean().optional(),
  enableBulkActions: z.boolean().optional(),
  
  // SEO & Meta Settings
  autoGenerateSlugs: z.boolean().optional(),
  autoGenerateMetaTitles: z.boolean().optional(),
  autoGenerateMetaDescriptions: z.boolean().optional(),
  enableStructuredData: z.boolean().optional(),
  enableSitemapGeneration: z.boolean().optional(),
  
  // Image & Media Settings
  maxProductImages: z.coerce.number().min(1).max(20).optional(),
  requiredImageDimensions: z.string().optional(),
  maxImageSize: z.coerce.number().min(1).max(10).optional(),
  allowImageFormats: z.array(z.string()).optional(),
  enableImageOptimization: z.boolean().optional(),
  generateImageThumbnails: z.boolean().optional(),
  
  // Pricing & Currency
  defaultCurrency: z.string().optional(),
  allowDecimalPrices: z.boolean().optional(),
  defaultTaxRate: z.coerce.number().min(0).max(100).optional(),
  enableDynamicPricing: z.boolean().optional(),
  showPriceHistory: z.boolean().optional(),
  enableBulkPricing: z.boolean().optional(),
  
  // Product Categories & Filters
  maxCategoryDepth: z.coerce.number().min(1).max(5).optional(),
  enableCategoryFiltering: z.boolean().optional(),
  enableBrandFiltering: z.boolean().optional(),
  enableColorFiltering: z.boolean().optional(),
  enableSizeFiltering: z.boolean().optional(),
  enablePriceRangeFilter: z.boolean().optional(),
  
  // Vendor & Multi-vendor Settings
  allowVendorProducts: z.boolean().optional(),
  vendorCommissionRate: z.coerce.number().min(0).max(100).optional(),
  enableVendorAnalytics: z.boolean().optional(),
  requireVendorApproval: z.boolean().optional(),
  enableVendorBranding: z.boolean().optional(),
  
  // Customer Features
  enableWishlist: z.boolean().optional(),
  enableProductComparison: z.boolean().optional(),
  enableQuickView: z.boolean().optional(),
  enableProductSharing: z.boolean().optional(),
  enableRecentlyViewed: z.boolean().optional(),
  maxRecentlyViewedItems: z.coerce.number().min(1).max(50).optional(),
  
  // Review & Rating System
  enableReviewModeration: z.boolean().optional(),
  requirePurchaseForReview: z.boolean().optional(),
  enablePhotoReviews: z.boolean().optional(),
  minReviewLength: z.coerce.number().min(0).max(500).optional(),
  enableReviewVoting: z.boolean().optional(),
  
  // Advanced Features
  enableProductRecommendations: z.boolean().optional(),
  enablePersonalization: z.boolean().optional(),
  enableABTesting: z.boolean().optional(),
  enableProductBadges: z.boolean().optional(),
  enableProductLabels: z.boolean().optional(),
});

// Middleware to check if user is admin
const isAdmin = (req: any, res: any, next: any) => {
  if (req.user && req.user.role === "admin") {
    return next();
  }
  res.status(403).json({ message: "Admin access required" });
};

// Get product settings
router.get("/", async (req, res) => {
  try {
    console.log("Fetching product settings...");
    const settings = await storage.getProductSettings();
    console.log("Retrieved settings from database:", settings);
    
    if (!settings) {
      console.log("No settings found, returning defaults");
      // Return comprehensive default settings if none exist
      const defaultSettings = {
        // Product Display
        productsPerPage: 20,
        showOutOfStockProducts: true,
        enableProductVariants: true,
        enableProductComparePrice: true,
        enableProductReviews: true,
        showProductRatings: true,
        enableProductZoom: true,
        showRelatedProducts: true,
        maxRelatedProducts: 8,
        
        // Stock Management
        trackInventory: true,
        allowBackorders: false,
        lowStockThreshold: 5,
        outOfStockThreshold: 0,
        enableStockNotifications: true,
        showStockQuantity: false,
        
        // Approval & Workflow
        requireProductApproval: true,
        autoApproveAdminProducts: true,
        autoApproveVendorProducts: false,
        enableProductScheduling: true,
        enableBulkActions: true,
        
        // SEO
        autoGenerateSlugs: true,
        autoGenerateMetaTitles: true,
        autoGenerateMetaDescriptions: true,
        enableStructuredData: true,
        enableSitemapGeneration: true,
        
        // Images
        maxProductImages: 10,
        requiredImageDimensions: "800x800",
        maxImageSize: 2,
        allowImageFormats: ["jpg", "jpeg", "png", "webp"],
        enableImageOptimization: true,
        generateImageThumbnails: true,
        
        // Pricing
        defaultCurrency: "USD",
        allowDecimalPrices: true,
        defaultTaxRate: 0,
        enableDynamicPricing: false,
        showPriceHistory: false,
        enableBulkPricing: true,
        
        // Categories & Filters
        maxCategoryDepth: 3,
        enableCategoryFiltering: true,
        enableBrandFiltering: true,
        enableColorFiltering: true,
        enableSizeFiltering: true,
        enablePriceRangeFilter: true,
        
        // Vendor
        allowVendorProducts: true,
        vendorCommissionRate: 10,
        enableVendorAnalytics: true,
        requireVendorApproval: true,
        enableVendorBranding: false,
        
        // Customer Features
        enableWishlist: true,
        enableProductComparison: true,
        enableQuickView: true,
        enableProductSharing: true,
        enableRecentlyViewed: true,
        maxRecentlyViewedItems: 20,
        
        // Reviews
        enableReviewModeration: true,
        requirePurchaseForReview: false,
        enablePhotoReviews: true,
        minReviewLength: 10,
        enableReviewVoting: true,
        
        // Advanced
        enableProductRecommendations: true,
        enablePersonalization: false,
        enableABTesting: false,
        enableProductBadges: true,
        enableProductLabels: true,
      };
      
      // Set proper content type and return
      res.setHeader('Content-Type', 'application/json');
      return res.status(200).json(defaultSettings);
    }
    
    console.log("Returning existing settings:", settings);
    // Ensure proper JSON response
    res.setHeader('Content-Type', 'application/json');
    res.status(200).json(settings);
  } catch (error) {
    console.error("Error fetching product settings:", error);
    console.error("Error stack:", error.stack);
    
    // Return proper JSON error response
    res.setHeader('Content-Type', 'application/json');
    res.status(500).json({ 
      message: "Failed to fetch product settings",
      error: error instanceof Error ? error.message : "Unknown error",
      success: false
    });
  }
});

// Update product settings (admin only)
router.put("/", isAdmin, async (req, res) => {
  try {
    console.log("Received product settings update request:", req.body);
    const validatedData = productSettingsSchema.parse(req.body);
    console.log("Validated data:", validatedData);
    
    // Check if settings exist, if not create them
    let settings = await storage.getProductSettings();
    if (!settings) {
      console.log("No existing settings found, creating new ones");
      settings = await storage.createProductSettings(validatedData);
    } else {
      console.log("Updating existing settings");
      settings = await storage.updateProductSettings(validatedData);
    }
    
    console.log("Settings saved successfully:", settings);
    res.json(settings);
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error("Validation error:", error.errors);
      return res.status(400).json({ 
        message: "Validation error", 
        errors: error.errors 
      });
    }
    console.error("Error updating product settings:", error);
    res.status(500).json({ 
      message: "Failed to update product settings",
      error: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

export default router;
