import { db } from "./db";
import { sql } from "drizzle-orm";

export async function migrateUserVendorWallets() {
  console.log("Creating user and vendor wallet tables...");
  
  try {
    // Create user_wallet table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS user_wallet (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id),
        transaction_type VARCHAR(50) NOT NULL,
        amount DECIMAL(10,2) NOT NULL,
        description TEXT,
        order_id INTEGER REFERENCES orders(id),
        related_transaction_id VARCHAR(100),
        balance DECIMAL(12,2) NOT NULL DEFAULT 0.00,
        status VARCHAR(20) NOT NULL DEFAULT 'completed',
        created_at TIMESTAMP DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);

    // Create vendor_wallet table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS vendor_wallet (
        id SERIAL PRIMARY KEY,
        vendor_id INTEGER NOT NULL REFERENCES vendors(id),
        transaction_type VARCHAR(50) NOT NULL,
        amount DECIMAL(10,2) NOT NULL,
        description TEXT,
        order_id INTEGER REFERENCES orders(id),
        related_transaction_id VARCHAR(100),
        balance DECIMAL(12,2) NOT NULL DEFAULT 0.00,
        status VARCHAR(20) NOT NULL DEFAULT 'completed',
        created_at TIMESTAMP DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);

    // Create indexes for better performance
    await db.execute(sql`
      CREATE INDEX IF NOT EXISTS idx_user_wallet_user_id ON user_wallet(user_id);
    `);
    
    await db.execute(sql`
      CREATE INDEX IF NOT EXISTS idx_user_wallet_transaction_type ON user_wallet(transaction_type);
    `);
    
    await db.execute(sql`
      CREATE INDEX IF NOT EXISTS idx_user_wallet_created_at ON user_wallet(created_at);
    `);

    await db.execute(sql`
      CREATE INDEX IF NOT EXISTS idx_vendor_wallet_vendor_id ON vendor_wallet(vendor_id);
    `);
    
    await db.execute(sql`
      CREATE INDEX IF NOT EXISTS idx_vendor_wallet_transaction_type ON vendor_wallet(transaction_type);
    `);
    
    await db.execute(sql`
      CREATE INDEX IF NOT EXISTS idx_vendor_wallet_created_at ON vendor_wallet(created_at);
    `);

    console.log("User and vendor wallet tables created successfully");
  } catch (error) {
    console.error("Error creating user and vendor wallet tables:", error);
    throw error;
  }
}