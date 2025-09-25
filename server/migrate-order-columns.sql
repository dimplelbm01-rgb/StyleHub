-- Add new columns to orders table
ALTER TABLE orders ADD COLUMN IF NOT EXISTS subtotal double precision DEFAULT NULL;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS discount double precision DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping double precision DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS tax double precision DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS coupon_id integer REFERENCES coupons(id);

-- Update existing orders to have subtotal equal to total
UPDATE orders SET subtotal = total WHERE subtotal IS NULL;