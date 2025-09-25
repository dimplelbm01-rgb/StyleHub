import { pool } from "./db";

export async function migrateVariantStock() {
  try {
    console.log("Starting variant stock migration...");

    // Add new columns to product_variants table
    await pool.query(`
      DO $$ 
      BEGIN
        -- Add price column if it doesn't exist
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'product_variants' AND column_name = 'price') THEN
          ALTER TABLE product_variants ADD COLUMN price DOUBLE PRECISION;
        END IF;
        
        -- Add stock column if it doesn't exist  
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'product_variants' AND column_name = 'stock') THEN
          ALTER TABLE product_variants ADD COLUMN stock INTEGER DEFAULT 0;
        END IF;
        
        -- Add sku column if it doesn't exist
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'product_variants' AND column_name = 'sku') THEN
          ALTER TABLE product_variants ADD COLUMN sku TEXT;
        END IF;
        
        -- Add size column if it doesn't exist
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'product_variants' AND column_name = 'size') THEN
          ALTER TABLE product_variants ADD COLUMN size TEXT;
        END IF;
        
        -- Add color column if it doesn't exist
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'product_variants' AND column_name = 'color') THEN
          ALTER TABLE product_variants ADD COLUMN color TEXT;
        END IF;
        
        -- Add is_active column if it doesn't exist
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'product_variants' AND column_name = 'is_active') THEN
          ALTER TABLE product_variants ADD COLUMN is_active BOOLEAN DEFAULT true;
        END IF;
        
        -- Add created_at column if it doesn't exist
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'product_variants' AND column_name = 'created_at') THEN
          ALTER TABLE product_variants ADD COLUMN created_at TIMESTAMP DEFAULT NOW();
        END IF;

        -- Migrate existing variant data from options array to dedicated columns
        UPDATE product_variants 
        SET 
          size = CASE WHEN array_length(options, 1) >= 1 THEN options[1] ELSE NULL END,
          price = CASE 
            WHEN array_length(options, 1) >= 2 AND options[2] ~ '^[0-9]+\.?[0-9]*$' 
            THEN options[2]::DOUBLE PRECISION 
            ELSE NULL 
          END,
          stock = CASE 
            WHEN array_length(options, 1) >= 3 AND options[3] ~ '^[0-9]+$' 
            THEN options[3]::INTEGER 
            ELSE 0 
          END,
          sku = CASE WHEN array_length(options, 1) >= 4 THEN options[4] ELSE NULL END,
          color = name
        WHERE options IS NOT NULL AND array_length(options, 1) > 0;

        COMMIT;
      END $$;
    `);

    console.log("Variant stock migration completed successfully");
  } catch (error) {
    console.error("Error in variant stock migration:", error);
    throw error;
  }
}