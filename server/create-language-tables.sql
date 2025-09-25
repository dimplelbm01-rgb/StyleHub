-- Create languages table
CREATE TABLE IF NOT EXISTS languages (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  code VARCHAR(10) NOT NULL UNIQUE,
  direction VARCHAR(3) NOT NULL DEFAULT 'ltr',
  is_active BOOLEAN DEFAULT TRUE,
  is_default BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create translations table
CREATE TABLE IF NOT EXISTS translations (
  id SERIAL PRIMARY KEY,
  language_id INTEGER NOT NULL REFERENCES languages(id) ON DELETE CASCADE,
  key VARCHAR(255) NOT NULL,
  value TEXT NOT NULL,
  namespace VARCHAR(100) NOT NULL DEFAULT 'common',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(language_id, key, namespace)
);

-- Insert default language (English)
INSERT INTO languages (name, code, direction, is_active, is_default)
VALUES ('English', 'en', 'ltr', TRUE, TRUE)
ON CONFLICT (code) DO NOTHING;

-- Insert some common translations for English
DO $$
DECLARE
  en_id INTEGER;
BEGIN
  SELECT id INTO en_id FROM languages WHERE code = 'en';
  
  -- Common translations
  INSERT INTO translations (language_id, key, value, namespace)
  VALUES 
    (en_id, 'welcome', 'Welcome to StyleHub', 'common'),
    (en_id, 'search', 'Search', 'common'),
    (en_id, 'cart', 'Cart', 'common'),
    (en_id, 'account', 'Account', 'common'),
    (en_id, 'login', 'Login', 'common'),
    (en_id, 'logout', 'Logout', 'common'),
    (en_id, 'register', 'Register', 'common'),
    (en_id, 'wishlist', 'Wishlist', 'common'),
    (en_id, 'home', 'Home', 'common'),
    (en_id, 'products', 'Products', 'common'),
    
    -- Product translations
    (en_id, 'details', 'Product Details', 'product'),
    (en_id, 'add_to_cart', 'Add to Cart', 'product'),
    (en_id, 'add_to_wishlist', 'Add to Wishlist', 'product'),
    (en_id, 'in_stock', 'In Stock', 'product'),
    (en_id, 'out_of_stock', 'Out of Stock', 'product'),
    
    -- Checkout translations
    (en_id, 'checkout', 'Checkout', 'checkout'),
    (en_id, 'payment', 'Payment', 'checkout'),
    (en_id, 'shipping', 'Shipping', 'checkout'),
    (en_id, 'order_summary', 'Order Summary', 'checkout'),
    (en_id, 'place_order', 'Place Order', 'checkout')
  ON CONFLICT (language_id, key, namespace) DO NOTHING;
  
  -- Add French language
  INSERT INTO languages (name, code, direction, is_active, is_default)
  VALUES ('Français', 'fr', 'ltr', TRUE, FALSE)
  ON CONFLICT (code) DO NOTHING;
  
  -- Add Spanish language
  INSERT INTO languages (name, code, direction, is_active, is_default)
  VALUES ('Español', 'es', 'ltr', TRUE, FALSE)
  ON CONFLICT (code) DO NOTHING;
  
  -- Add Arabic language (RTL example)
  INSERT INTO languages (name, code, direction, is_active, is_default)
  VALUES ('العربية', 'ar', 'rtl', TRUE, FALSE)
  ON CONFLICT (code) DO NOTHING;
  
END;
$$;
