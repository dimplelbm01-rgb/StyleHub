
-- Create comprehensive product_settings table
CREATE TABLE IF NOT EXISTS product_settings (
    id SERIAL PRIMARY KEY,
    
    -- Product Display Settings
    products_per_page INTEGER DEFAULT 20,
    show_out_of_stock_products BOOLEAN DEFAULT true,
    enable_product_variants BOOLEAN DEFAULT true,
    enable_product_compare_price BOOLEAN DEFAULT true,
    enable_product_reviews BOOLEAN DEFAULT true,
    show_product_ratings BOOLEAN DEFAULT true,
    enable_product_zoom BOOLEAN DEFAULT true,
    show_related_products BOOLEAN DEFAULT true,
    max_related_products INTEGER DEFAULT 8,
    
    -- Stock Management
    track_inventory BOOLEAN DEFAULT true,
    allow_backorders BOOLEAN DEFAULT false,
    low_stock_threshold INTEGER DEFAULT 5,
    out_of_stock_threshold INTEGER DEFAULT 0,
    enable_stock_notifications BOOLEAN DEFAULT true,
    show_stock_quantity BOOLEAN DEFAULT false,
    
    -- Product Approval & Workflow
    require_product_approval BOOLEAN DEFAULT true,
    auto_approve_admin_products BOOLEAN DEFAULT true,
    auto_approve_vendor_products BOOLEAN DEFAULT false,
    enable_product_scheduling BOOLEAN DEFAULT true,
    enable_bulk_actions BOOLEAN DEFAULT true,
    
    -- SEO & Meta Settings
    auto_generate_slugs BOOLEAN DEFAULT true,
    auto_generate_meta_titles BOOLEAN DEFAULT true,
    auto_generate_meta_descriptions BOOLEAN DEFAULT true,
    enable_structured_data BOOLEAN DEFAULT true,
    enable_sitemap_generation BOOLEAN DEFAULT true,
    
    -- Image & Media Settings
    max_product_images INTEGER DEFAULT 10,
    required_image_dimensions VARCHAR(50) DEFAULT '800x800',
    max_image_size INTEGER DEFAULT 2, -- MB
    allow_image_formats TEXT[] DEFAULT ARRAY['jpg', 'jpeg', 'png', 'webp'],
    enable_image_optimization BOOLEAN DEFAULT true,
    generate_image_thumbnails BOOLEAN DEFAULT true,
    
    -- Pricing & Currency
    default_currency VARCHAR(3) DEFAULT 'USD',
    allow_decimal_prices BOOLEAN DEFAULT true,
    default_tax_rate DECIMAL(5,2) DEFAULT 0,
    enable_dynamic_pricing BOOLEAN DEFAULT false,
    show_price_history BOOLEAN DEFAULT false,
    enable_bulk_pricing BOOLEAN DEFAULT true,
    
    -- Product Categories & Filters
    max_category_depth INTEGER DEFAULT 3,
    enable_category_filtering BOOLEAN DEFAULT true,
    enable_brand_filtering BOOLEAN DEFAULT true,
    enable_color_filtering BOOLEAN DEFAULT true,
    enable_size_filtering BOOLEAN DEFAULT true,
    enable_price_range_filter BOOLEAN DEFAULT true,
    
    -- Vendor & Multi-vendor Settings
    allow_vendor_products BOOLEAN DEFAULT true,
    vendor_commission_rate DECIMAL(5,2) DEFAULT 10,
    enable_vendor_analytics BOOLEAN DEFAULT true,
    require_vendor_approval BOOLEAN DEFAULT true,
    enable_vendor_branding BOOLEAN DEFAULT false,
    
    -- Customer Features
    enable_wishlist BOOLEAN DEFAULT true,
    enable_product_comparison BOOLEAN DEFAULT true,
    enable_quick_view BOOLEAN DEFAULT true,
    enable_product_sharing BOOLEAN DEFAULT true,
    enable_recently_viewed BOOLEAN DEFAULT true,
    max_recently_viewed_items INTEGER DEFAULT 20,
    
    -- Review & Rating System
    enable_review_moderation BOOLEAN DEFAULT true,
    require_purchase_for_review BOOLEAN DEFAULT false,
    enable_photo_reviews BOOLEAN DEFAULT true,
    min_review_length INTEGER DEFAULT 10,
    enable_review_voting BOOLEAN DEFAULT true,
    
    -- Advanced Features
    enable_product_recommendations BOOLEAN DEFAULT true,
    enable_personalization BOOLEAN DEFAULT false,
    enable_ab_testing BOOLEAN DEFAULT false,
    enable_product_badges BOOLEAN DEFAULT true,
    enable_product_labels BOOLEAN DEFAULT true,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Insert default settings
INSERT INTO product_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;
