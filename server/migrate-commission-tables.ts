import { db } from "./db";
import { sql } from "drizzle-orm";

async function migrateCommissionTables() {
  try {
    console.log("Creating commission settings and history tables...");
    
    // Create commission_settings table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS commission_settings (
        id SERIAL PRIMARY KEY,
        vendor_id INTEGER REFERENCES vendors(id),
        commission_rate DOUBLE PRECISION NOT NULL,
        effective_from TIMESTAMP DEFAULT NOW() NOT NULL,
        effective_to TIMESTAMP,
        is_active BOOLEAN DEFAULT true,
        reason TEXT,
        created_by INTEGER REFERENCES users(id) NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);

    // Create commission_history table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS commission_history (
        id SERIAL PRIMARY KEY,
        vendor_id INTEGER REFERENCES vendors(id),
        old_rate DOUBLE PRECISION,
        new_rate DOUBLE PRECISION NOT NULL,
        change_reason TEXT,
        affected_transactions INTEGER DEFAULT 0,
        changed_by INTEGER REFERENCES users(id) NOT NULL,
        change_date TIMESTAMP DEFAULT NOW()
      );
    `);

    console.log("Commission tables created successfully");
  } catch (error) {
    console.error("Error creating commission tables:", error);
    throw error;
  }
}

// Run migration if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  migrateCommissionTables()
    .then(() => {
      console.log("Commission tables migration completed successfully");
      process.exit(0);
    })
    .catch((error) => {
      console.error("Commission tables migration failed:", error);
      process.exit(1);
    });
}

export { migrateCommissionTables };