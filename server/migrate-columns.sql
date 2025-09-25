
-- Add any new columns from schema.ts that don't exist in the database
DO $$ 
BEGIN
    -- Force refresh materialized views and schema
    REFRESH MATERIALIZED VIEW IF EXISTS schema_version;
    
    -- Products table new columns
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'rating') THEN
        ALTER TABLE products ADD COLUMN rating DOUBLE PRECISION DEFAULT 0;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'num_reviews') THEN
        ALTER TABLE products ADD COLUMN num_reviews INTEGER DEFAULT 0;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'vendor_id') THEN
        ALTER TABLE products ADD COLUMN vendor_id INTEGER REFERENCES vendors(id);
    END IF;

    -- Commit the transaction
    COMMIT;
END $$;
