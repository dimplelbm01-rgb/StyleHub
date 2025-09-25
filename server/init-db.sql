-- Add the variant_color and variant_size columns to cart_items if they don't exist
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'cart_items' AND column_name = 'variant_color') THEN
        ALTER TABLE cart_items ADD COLUMN variant_color TEXT;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'cart_items' AND column_name = 'variant_size') THEN
        ALTER TABLE cart_items ADD COLUMN variant_size TEXT;
    END IF;
END $$;

-- Add the variants column to products if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'variants') THEN
        ALTER TABLE products ADD COLUMN variants JSONB;
    END IF;
END $$;

-- Add the variant_color and variant_size columns to order_items if they don't exist
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'order_items' AND column_name = 'variant_color') THEN
        ALTER TABLE order_items ADD COLUMN variant_color TEXT;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'order_items' AND column_name = 'variant_size') THEN
        ALTER TABLE order_items ADD COLUMN variant_size TEXT;
    END IF;
END $$;

-- Create product_variants table if it doesn't exist
CREATE TABLE IF NOT EXISTS product_variants (
    id SERIAL PRIMARY KEY,
    product_id INTEGER NOT NULL REFERENCES products (id),
    name TEXT NOT NULL,
    options TEXT[]
);

-- Create payment_gateways table if it doesn't exist
CREATE TABLE IF NOT EXISTS payment_gateways (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    is_active BOOLEAN DEFAULT false,
    is_default BOOLEAN DEFAULT false,
    config JSONB NOT NULL,
    test_mode BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create vendors table if it doesn't exist
CREATE TABLE IF NOT EXISTS vendors (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    email TEXT NOT NULL UNIQUE,
    phone TEXT,
    website TEXT,
    logo TEXT,
    address TEXT,
    city TEXT,
    state TEXT,
    zip_code TEXT,
    country TEXT,
    status TEXT DEFAULT 'active',
    commission_rate DOUBLE PRECISION DEFAULT 10,
    payment_details JSONB,
    verification_status TEXT DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);-- Create coupons table
CREATE TABLE IF NOT EXISTS coupons (
  id SERIAL PRIMARY KEY,
  code TEXT NOT NULL,
  description TEXT,
  product_id INTEGER REFERENCES products(id),
  discount_type TEXT NOT NULL DEFAULT 'percentage',
  discount_value NUMERIC NOT NULL,
  minimum_purchase NUMERIC,
  maximum_discount NUMERIC,
  usage_limit INTEGER,
  usage_count INTEGER DEFAULT 0,
  valid_from TEXT NOT NULL,
  valid_to TEXT NOT NULL,
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create unique index on code to ensure it's unique
CREATE UNIQUE INDEX IF NOT EXISTS coupons_code_idx ON coupons(code);

-- Create languages table
-- CREATE TABLE IF NOT EXISTS languages (
--   id SERIAL PRIMARY KEY,
--   name VARCHAR(100) NOT NULL,
--   code VARCHAR(10) NOT NULL UNIQUE,
--   direction VARCHAR(3) NOT NULL DEFAULT 'ltr',
--   is_active BOOLEAN DEFAULT TRUE,
--   is_default BOOLEAN DEFAULT FALSE,
--   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
-- );

-- -- Create translations table
-- CREATE TABLE IF NOT EXISTS translations (
--   id SERIAL PRIMARY KEY,
--   language_id INTEGER NOT NULL REFERENCES languages(id) ON DELETE CASCADE,
--   key VARCHAR(255) NOT NULL,
--   value TEXT NOT NULL,
--   namespace VARCHAR(100) NOT NULL DEFAULT 'common',
--   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--   UNIQUE(language_id, key, namespace)
-- );