import { db } from "./db";
import { sql } from "drizzle-orm";

async function migratePayoutTables() {
  try {
    console.log("Creating vendor payout tracking tables...");

    // Create vendor_earnings table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS vendor_earnings (
        id SERIAL PRIMARY KEY,
        order_id INTEGER NOT NULL REFERENCES orders(id),
        vendor_id INTEGER NOT NULL REFERENCES vendors(id),
        product_id INTEGER NOT NULL REFERENCES products(id),
        order_item_id INTEGER NOT NULL REFERENCES order_items(id),
        gross_amount DOUBLE PRECISION NOT NULL,
        commission_rate DOUBLE PRECISION NOT NULL,
        commission_amount DOUBLE PRECISION NOT NULL,
        net_amount DOUBLE PRECISION NOT NULL,
        status TEXT DEFAULT 'pending',
        earned_at TIMESTAMP DEFAULT NOW(),
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);

    // Create vendor_payouts table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS vendor_payouts (
        id SERIAL PRIMARY KEY,
        vendor_id INTEGER NOT NULL REFERENCES vendors(id),
        payout_period_start TIMESTAMP NOT NULL,
        payout_period_end TIMESTAMP NOT NULL,
        total_earnings DOUBLE PRECISION NOT NULL,
        total_commission DOUBLE PRECISION NOT NULL,
        payout_amount DOUBLE PRECISION NOT NULL,
        status TEXT DEFAULT 'pending',
        payment_method TEXT NOT NULL,
        transaction_reference TEXT,
        bank_details JSONB,
        notes TEXT,
        processed_by INTEGER REFERENCES users(id),
        processed_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);

    // Create payout_items table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS payout_items (
        id SERIAL PRIMARY KEY,
        payout_id INTEGER NOT NULL REFERENCES vendor_payouts(id),
        earning_id INTEGER NOT NULL REFERENCES vendor_earnings(id),
        amount DOUBLE PRECISION NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);

    // Create indexes for better performance
    await db.execute(sql`
      CREATE INDEX IF NOT EXISTS idx_vendor_earnings_vendor_id ON vendor_earnings(vendor_id);
      CREATE INDEX IF NOT EXISTS idx_vendor_earnings_order_id ON vendor_earnings(order_id);
      CREATE INDEX IF NOT EXISTS idx_vendor_earnings_status ON vendor_earnings(status);
      CREATE INDEX IF NOT EXISTS idx_vendor_payouts_vendor_id ON vendor_payouts(vendor_id);
      CREATE INDEX IF NOT EXISTS idx_vendor_payouts_status ON vendor_payouts(status);
      CREATE INDEX IF NOT EXISTS idx_payout_items_payout_id ON payout_items(payout_id);
    `);

    console.log("Payout tracking tables created successfully");
  } catch (error) {
    console.error("Error creating payout tracking tables:", error);
    throw error;
  }
}

// Run migration if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  migratePayoutTables()
    .then(() => {
      console.log("Payout tables migration completed successfully");
      process.exit(0);
    })
    .catch((error) => {
      console.error("Payout tables migration failed:", error);
      process.exit(1);
    });
}

export { migratePayoutTables };
