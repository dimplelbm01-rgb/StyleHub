import { db } from "./db";
import { sql } from "drizzle-orm";

async function migrateMakeIntegrations() {
  console.log("Creating Make.com integration tables...");

  try {
    // First, check if tables already exist
    const tablesExist = await db.execute(sql`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name IN ('make_integrations', 'make_execution_logs');
    `);

    console.log(`Found ${tablesExist.length} existing tables`);

    // Create make_integrations table
    console.log("Creating make_integrations table...");
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS make_integrations (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        webhook_url TEXT NOT NULL,
        secret_key VARCHAR(255) NULL,
        trigger_events TEXT[] DEFAULT ARRAY[]::TEXT[],
        description TEXT,
        is_active BOOLEAN DEFAULT true,
        status VARCHAR(50) DEFAULT 'Active',
        last_run TIMESTAMP,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);

    // Create make_execution_logs table
    console.log("Creating make_execution_logs table...");
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS make_execution_logs (
        id SERIAL PRIMARY KEY,
        integration_id INTEGER REFERENCES make_integrations(id),
        status VARCHAR(20) NOT NULL,
        message TEXT,
        request_data JSON,
        response_data JSON,
        executed_at TIMESTAMP DEFAULT NOW()
      );
    `);

    // Wait a moment to ensure tables are committed
    await new Promise((resolve) => setTimeout(resolve, 100));

    // Verify tables exist before creating indexes
    console.log("Verifying tables exist...");
    const verifyTables = await db.execute(sql`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'make_execution_logs' 
      AND column_name = 'integration_id';
    `);

    if (verifyTables.length === 0) {
      throw new Error(
        "make_execution_logs table or integration_id column not found",
      );
    }

    console.log("Tables verified, creating indexes...");

    // Create indexes for better performance
    try {
      await db.execute(sql`
        CREATE INDEX IF NOT EXISTS idx_make_integrations_active 
        ON make_integrations(is_active) WHERE is_active = true;
      `);
      console.log("Created index on make_integrations.is_active");
    } catch (error) {
      console.warn("Failed to create make_integrations index:", error.message);
    }

    try {
      await db.execute(sql`
        CREATE INDEX IF NOT EXISTS idx_make_execution_logs_integration_id 
        ON make_execution_logs(integration_id);
      `);
      console.log("Created index on make_execution_logs.integration_id");
    } catch (error) {
      console.warn("Failed to create integration_id index:", error.message);
    }

    try {
      await db.execute(sql`
        CREATE INDEX IF NOT EXISTS idx_make_execution_logs_executed_at 
        ON make_execution_logs(executed_at DESC);
      `);
      console.log("Created index on make_execution_logs.executed_at");
    } catch (error) {
      console.warn("Failed to create executed_at index:", error.message);
    }

    console.log("Make.com integration tables created successfully!");
  } catch (error) {
    console.error("Error creating Make.com integration tables:", error);
    throw error;
  }
}

// Run migration if called directly
const isMainModule =
  process.argv[1] && import.meta.url.includes(process.argv[1]);
if (isMainModule) {
  migrateMakeIntegrations()
    .then(() => {
      console.log("Migration completed successfully!");
      process.exit(0);
    })
    .catch((error) => {
      console.error("Migration failed:", error);
      process.exit(1);
    });
}

export { migrateMakeIntegrations };// Example of what might typically cause this error
const schema = {
  name: "example",
  properties: {
    // Check if you have a missing closing brace
    text: {
      type: "string" // Ensure that there is a closing brace for `text`
    // }
  // }
}

// ensure all parentheses and braces are correctly matchedNODE_ENV=development tsx server/index.tsnpm install
