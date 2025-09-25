-- Add approval status columns to products table
DO $$ 
BEGIN
    -- Add approval_status column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'approval_status') THEN
        ALTER TABLE products ADD COLUMN approval_status TEXT NOT NULL DEFAULT 'pending';
    END IF;
    
    -- Add approval_notes column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'approval_notes') THEN
        ALTER TABLE products ADD COLUMN approval_notes TEXT;
    END IF;

    -- Keep existing products in their current status (don't auto-approve)
    
    -- Commit the transaction
    COMMIT;
END $$;