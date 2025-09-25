
import { Router } from "express";
import { storage } from "../storage";

const router = Router();

// Get product settings for public use (no authentication required)
router.get("/", async (req, res) => {
  try {
    console.log("Fetching public product settings...");
    const settings = await storage.getProductSettings();
    
    if (!settings) {
      console.log("No settings found, returning defaults for public API");
      // Return safe default settings for public API
      const defaultSettings = {
        products_per_page: 20,
        show_out_of_stock_products: true,
        enable_product_variants: true,
        enable_product_compare_price: true,
        enable_product_reviews: true,
        show_product_ratings: true,
        enable_product_zoom: true,
        show_related_products: true,
        max_related_products: 8,
        show_stock_quantity: false,
        enable_wishlist: true,
        enable_product_comparison: true,
        enable_quick_view: true,
        enable_product_sharing: true,
        enable_recently_viewed: true,
        max_recently_viewed_items: 20,
        enable_review_moderation: true,
        require_purchase_for_review: false,
        enable_photo_reviews: true,
        min_review_length: 10,
        enable_review_voting: true,
        allow_decimal_prices: true,
        show_price_history: false,
        enable_category_filtering: true,
        enable_brand_filtering: true,
        enable_color_filtering: true,
        enable_size_filtering: true,
        enable_price_range_filter: true,
        enable_product_recommendations: true,
        enable_product_badges: true,
        enable_product_labels: true,
      };
      
      res.setHeader('Content-Type', 'application/json');
      return res.status(200).json(defaultSettings);
    }
    
    // Only return public-safe settings (exclude admin-only settings)
    const publicSettings = {
      products_per_page: settings.products_per_page,
      show_out_of_stock_products: settings.show_out_of_stock_products,
      enable_product_variants: settings.enable_product_variants,
      enable_product_compare_price: settings.enable_product_compare_price,
      enable_product_reviews: settings.enable_product_reviews,
      show_product_ratings: settings.show_product_ratings,
      enable_product_zoom: settings.enable_product_zoom,
      show_related_products: settings.show_related_products,
      max_related_products: settings.max_related_products,
      show_stock_quantity: settings.show_stock_quantity,
      enable_wishlist: settings.enable_wishlist,
      enable_product_comparison: settings.enable_product_comparison,
      enable_quick_view: settings.enable_quick_view,
      enable_product_sharing: settings.enable_product_sharing,
      enable_recently_viewed: settings.enable_recently_viewed,
      max_recently_viewed_items: settings.max_recently_viewed_items,
      enable_review_moderation: settings.enable_review_moderation,
      require_purchase_for_review: settings.require_purchase_for_review,
      enable_photo_reviews: settings.enable_photo_reviews,
      min_review_length: settings.min_review_length,
      enable_review_voting: settings.enable_review_voting,
      allow_decimal_prices: settings.allow_decimal_prices,
      show_price_history: settings.show_price_history,
      enable_category_filtering: settings.enable_category_filtering,
      enable_brand_filtering: settings.enable_brand_filtering,
      enable_color_filtering: settings.enable_color_filtering,
      enable_size_filtering: settings.enable_size_filtering,
      enable_price_range_filter: settings.enable_price_range_filter,
      enable_product_recommendations: settings.enable_product_recommendations,
      enable_product_badges: settings.enable_product_badges,
      enable_product_labels: settings.enable_product_labels,
    };
    
    console.log("Returning public product settings");
    res.setHeader('Content-Type', 'application/json');
    res.status(200).json(publicSettings);
  } catch (error) {
    console.error("Error fetching public product settings:", error);
    res.setHeader('Content-Type', 'application/json');
    res.status(500).json({ 
      message: "Failed to fetch product settings",
      error: error instanceof Error ? error.message : "Unknown error",
      success: false
    });
  }
});

export default router;
