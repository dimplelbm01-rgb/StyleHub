
import { db } from "./db";
import { sql } from "drizzle-orm";

async function migrateRegionalSettings() {
  try {
    console.log("Creating regional_settings table...");

    // Create the table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS regional_settings (
        id SERIAL PRIMARY KEY,
        default_country TEXT DEFAULT 'US',
        default_language TEXT DEFAULT 'en',
        supported_languages TEXT[] DEFAULT ARRAY['en']::TEXT[],
        timezone TEXT DEFAULT 'America/New_York',
        default_currency TEXT DEFAULT 'USD',
        enable_multi_currency BOOLEAN DEFAULT FALSE,
        supported_currencies TEXT[] DEFAULT ARRAY['USD']::TEXT[],
        currency_display_format TEXT DEFAULT '$#,##0.00',
        date_format TEXT DEFAULT 'MM/DD/YYYY',
        time_format TEXT DEFAULT '12',
        number_format TEXT DEFAULT '1,234.56',
        address_format TEXT DEFAULT 'us',
        measurement_unit TEXT DEFAULT 'imperial',
        weight_unit TEXT DEFAULT 'lbs',
        dimension_unit TEXT DEFAULT 'inches',
        temperature_unit TEXT DEFAULT 'fahrenheit',
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);

    // Insert default settings if table is empty
    await db.execute(sql`
      INSERT INTO regional_settings (id, default_country, default_language, supported_languages, timezone, default_currency, enable_multi_currency, supported_currencies, currency_display_format, date_format, time_format, number_format, address_format, measurement_unit, weight_unit, dimension_unit, temperature_unit)
      SELECT 1, 'US', 'en', ARRAY['en']::TEXT[], 'America/New_York', 'USD', false, ARRAY['USD']::TEXT[], '$#,##0.00', 'MM/DD/YYYY', '12', '1,234.56', 'us', 'imperial', 'lbs', 'inches', 'fahrenheit'
      WHERE NOT EXISTS (SELECT 1 FROM regional_settings WHERE id = 1);
    `);

    console.log("✅ Regional settings table created successfully!");
  } catch (error) {
    console.error("❌ Error creating regional settings table:", error);
    throw error;
  }
}

// Run migration if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  migrateRegionalSettings()
    .then(() => {
      console.log("Regional settings migration completed successfully");
      process.exit(0);
    })
    .catch((error) => {
      console.error("Regional settings migration failed:", error);
      process.exit(1);
    });
}

export { migrateRegionalSettings };
