import { db } from "./db";
import { sql } from "drizzle-orm";

export async function migrateWalletTables() {
  console.log("Creating admin wallet and wallet settings tables...");
  
  try {
    // Create admin_wallet table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS admin_wallet (
        id SERIAL PRIMARY KEY,
        transaction_type VARCHAR(50) NOT NULL,
        amount DECIMAL(10,2) NOT NULL,
        description TEXT,
        order_id INTEGER REFERENCES orders(id),
        vendor_id INTEGER REFERENCES vendors(id),
        related_transaction_id VARCHAR(100),
        balance DECIMAL(12,2) NOT NULL DEFAULT 0.00,
        status VARCHAR(20) NOT NULL DEFAULT 'completed',
        created_at TIMESTAMP DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);

    // Create wallet_settings table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS wallet_settings (
        id SERIAL PRIMARY KEY,
        minimum_balance DECIMAL(10,2) NOT NULL DEFAULT 0.00,
        auto_withdrawal_enabled BOOLEAN NOT NULL DEFAULT false,
        auto_withdrawal_threshold DECIMAL(10,2) NOT NULL DEFAULT 1000.00,
        bank_account_name VARCHAR(100),
        bank_account_number VARCHAR(50),
        bank_routing_number VARCHAR(20),
        bank_name VARCHAR(100),
        created_at TIMESTAMP DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);

    // Create indexes for better performance
    await db.execute(sql`
      CREATE INDEX IF NOT EXISTS idx_admin_wallet_transaction_type ON admin_wallet(transaction_type);
    `);
    
    await db.execute(sql`
      CREATE INDEX IF NOT EXISTS idx_admin_wallet_created_at ON admin_wallet(created_at);
    `);
    
    await db.execute(sql`
      CREATE INDEX IF NOT EXISTS idx_admin_wallet_vendor_id ON admin_wallet(vendor_id);
    `);

    // Insert default wallet settings if not exists
    await db.execute(sql`
      INSERT INTO wallet_settings (minimum_balance, auto_withdrawal_enabled, auto_withdrawal_threshold)
      SELECT 0.00, false, 1000.00
      WHERE NOT EXISTS (SELECT 1 FROM wallet_settings LIMIT 1);
    `);

    console.log("Wallet tables created successfully");
  } catch (error) {
    console.error("Error creating wallet tables:", error);
    throw error;
  }
}