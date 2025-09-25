import { db } from "./db.js";
import {
  shippingCarriers,
  shippingMethods,
  shippingZones,
  shippingZoneMethods,
  shippingAddresses,
  orderShipments,
  shipmentItems,
  trackingEvents,
  shippingRules,
  vendorShippingSettings,
  orderShippingInfo,
} from "../shared/schema.js";

export async function migrateShippingTables() {
  try {
    console.log("Starting shipping tables migration...");

    // Create all shipping tables
    await db.execute(`
      CREATE TABLE IF NOT EXISTS "shipping_carriers" (
        "id" SERIAL PRIMARY KEY,
        "name" TEXT NOT NULL,
        "code" TEXT NOT NULL UNIQUE,
        "tracking_url_template" TEXT,
        "logo" TEXT,
        "is_active" BOOLEAN DEFAULT true,
        "api_config" JSONB,
        "supported_services" TEXT[],
        "created_at" TIMESTAMP DEFAULT NOW(),
        "updated_at" TIMESTAMP DEFAULT NOW()
      );
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS "shipping_methods" (
        "id" SERIAL PRIMARY KEY,
        "carrier_id" INTEGER REFERENCES "shipping_carriers"("id"),
        "name" TEXT NOT NULL,
        "code" TEXT NOT NULL UNIQUE,
        "description" TEXT,
        "estimated_days" INTEGER NOT NULL,
        "min_days" INTEGER,
        "max_days" INTEGER,
        "base_cost" DOUBLE PRECISION DEFAULT 0,
        "cost_per_kg" DOUBLE PRECISION DEFAULT 0,
        "free_shipping_threshold" DOUBLE PRECISION,
        "max_weight" DOUBLE PRECISION,
        "max_dimensions" JSONB,
        "available_regions" TEXT[],
        "is_active" BOOLEAN DEFAULT true,
        "sort_order" INTEGER DEFAULT 0,
        "created_at" TIMESTAMP DEFAULT NOW(),
        "updated_at" TIMESTAMP DEFAULT NOW()
      );
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS "shipping_zones" (
        "id" SERIAL PRIMARY KEY,
        "name" TEXT NOT NULL,
        "countries" TEXT[],
        "states" TEXT[],
        "postal_codes" TEXT[],
        "is_active" BOOLEAN DEFAULT true,
        "created_at" TIMESTAMP DEFAULT NOW(),
        "updated_at" TIMESTAMP DEFAULT NOW()
      );
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS "shipping_zone_methods" (
        "id" SERIAL PRIMARY KEY,
        "zone_id" INTEGER REFERENCES "shipping_zones"("id") NOT NULL,
        "method_id" INTEGER REFERENCES "shipping_methods"("id") NOT NULL,
        "cost" DOUBLE PRECISION NOT NULL,
        "free_shipping_threshold" DOUBLE PRECISION,
        "is_active" BOOLEAN DEFAULT true,
        "created_at" TIMESTAMP DEFAULT NOW()
      );
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS "shipping_addresses" (
        "id" SERIAL PRIMARY KEY,
        "user_id" INTEGER REFERENCES "users"("id") NOT NULL,
        "first_name" TEXT NOT NULL,
        "last_name" TEXT NOT NULL,
        "company" TEXT,
        "address1" TEXT NOT NULL,
        "address2" TEXT,
        "city" TEXT NOT NULL,
        "state" TEXT NOT NULL,
        "postal_code" TEXT NOT NULL,
        "country" TEXT NOT NULL,
        "phone" TEXT,
        "is_default" BOOLEAN DEFAULT false,
        "address_type" TEXT DEFAULT 'home',
        "instructions" TEXT,
        "created_at" TIMESTAMP DEFAULT NOW(),
        "updated_at" TIMESTAMP DEFAULT NOW()
      );
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS "order_shipments" (
        "id" SERIAL PRIMARY KEY,
        "order_id" INTEGER REFERENCES "orders"("id") NOT NULL,
        "vendor_id" INTEGER REFERENCES "vendors"("id") NOT NULL,
        "carrier_id" INTEGER REFERENCES "shipping_carriers"("id"),
        "method_id" INTEGER REFERENCES "shipping_methods"("id") NOT NULL,
        "tracking_number" TEXT,
        "shipping_cost" DOUBLE PRECISION NOT NULL,
        "weight" DOUBLE PRECISION,
        "dimensions" JSONB,
        "package_type" TEXT DEFAULT 'box',
        "shipping_address" JSONB NOT NULL,
        "status" TEXT DEFAULT 'pending',
        "shipped_at" TIMESTAMP,
        "estimated_delivery_at" TIMESTAMP,
        "delivered_at" TIMESTAMP,
        "returned_at" TIMESTAMP,
        "shipping_label" TEXT,
        "notes" TEXT,
        "created_at" TIMESTAMP DEFAULT NOW(),
        "updated_at" TIMESTAMP DEFAULT NOW()
      );
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS "shipment_items" (
        "id" SERIAL PRIMARY KEY,
        "shipment_id" INTEGER REFERENCES "order_shipments"("id") NOT NULL,
        "order_item_id" INTEGER REFERENCES "order_items"("id") NOT NULL,
        "quantity" INTEGER NOT NULL,
        "weight" DOUBLE PRECISION,
        "created_at" TIMESTAMP DEFAULT NOW()
      );
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS "tracking_events" (
        "id" SERIAL PRIMARY KEY,
        "shipment_id" INTEGER REFERENCES "order_shipments"("id") NOT NULL,
        "status" TEXT NOT NULL,
        "description" TEXT NOT NULL,
        "location" TEXT,
        "event_date" TIMESTAMP NOT NULL,
        "carrier_event_code" TEXT,
        "is_public" BOOLEAN DEFAULT true,
        "created_at" TIMESTAMP DEFAULT NOW()
      );
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS "shipping_rules" (
        "id" SERIAL PRIMARY KEY,
        "name" TEXT NOT NULL,
        "conditions" JSONB NOT NULL,
        "action" JSONB NOT NULL,
        "priority" INTEGER DEFAULT 0,
        "is_active" BOOLEAN DEFAULT true,
        "valid_from" TIMESTAMP,
        "valid_to" TIMESTAMP,
        "created_at" TIMESTAMP DEFAULT NOW(),
        "updated_at" TIMESTAMP DEFAULT NOW()
      );
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS "vendor_shipping_settings" (
        "id" SERIAL PRIMARY KEY,
        "vendor_id" INTEGER REFERENCES "vendors"("id") NOT NULL,
        "processing_days" INTEGER DEFAULT 1,
        "shipping_from" JSONB NOT NULL,
        "allowed_methods" INTEGER[],
        "free_shipping_threshold" DOUBLE PRECISION,
        "default_package_type" TEXT DEFAULT 'box',
        "handling_fee" DOUBLE PRECISION DEFAULT 0,
        "is_active" BOOLEAN DEFAULT true,
        "created_at" TIMESTAMP DEFAULT NOW(),
        "updated_at" TIMESTAMP DEFAULT NOW()
      );
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS "order_shipping_info" (
        "id" SERIAL PRIMARY KEY,
        "order_id" INTEGER REFERENCES "orders"("id") NOT NULL,
        "shipping_method_id" INTEGER REFERENCES "shipping_methods"("id"),
        "shipping_zone_id" INTEGER REFERENCES "shipping_zones"("id"),
        "shipping_address_id" INTEGER REFERENCES "shipping_addresses"("id"),
        "shipping_cost" DOUBLE PRECISION NOT NULL,
        "estimated_delivery_date" TIMESTAMP,
        "special_instructions" TEXT,
        "requires_signature" BOOLEAN DEFAULT false,
        "is_gift" BOOLEAN DEFAULT false,
        "gift_message" TEXT,
        "created_at" TIMESTAMP DEFAULT NOW()
      );
    `);

    // Seed default carriers
    await db.execute(`
      INSERT INTO "shipping_carriers" ("name", "code", "tracking_url_template", "supported_services") VALUES 
      ('FedEx', 'fedex', 'https://www.fedex.com/fedextrack/?tracknumbers={tracking_number}', ARRAY['standard', 'express', 'overnight']),
      ('UPS', 'ups', 'https://www.ups.com/track?tracknum={tracking_number}', ARRAY['ground', 'express', 'next_day']),
      ('DHL', 'dhl', 'https://www.dhl.com/en/express/tracking.html?AWB={tracking_number}', ARRAY['express', 'economy']),
      ('USPS', 'usps', 'https://tools.usps.com/go/TrackConfirmAction?qtc_tLabels1={tracking_number}', ARRAY['first_class', 'priority', 'express']),
      ('India Post', 'india_post', 'https://www.indiapost.gov.in/_layouts/15/dop.portal.tracking/trackconsignment.aspx?tracknumber={tracking_number}', ARRAY['speed_post', 'registered']),
      ('BlueDart', 'bluedart', 'https://www.bluedart.com/web/guest/trackdartresult?trackFor=0&trackNo={tracking_number}', ARRAY['express', 'domestic'])
      ON CONFLICT (code) DO NOTHING;
    `);

    // Seed default shipping methods
    await db.execute(`
      INSERT INTO "shipping_methods" ("carrier_id", "name", "code", "description", "estimated_days", "min_days", "max_days", "base_cost", "cost_per_kg") VALUES 
      (1, 'Standard Delivery', 'standard', 'Standard delivery within 3-5 business days', 4, 3, 5, 5.99, 2.00),
      (1, 'Express Delivery', 'express', 'Express delivery within 1-2 business days', 1, 1, 2, 15.99, 5.00),
      (1, 'Overnight Delivery', 'overnight', 'Next business day delivery', 1, 1, 1, 25.99, 8.00),
      (2, 'Ground Shipping', 'ground', 'Ground shipping within 5-7 business days', 6, 5, 7, 4.99, 1.50),
      (2, 'Express Shipping', 'ups_express', 'Express shipping within 2-3 business days', 2, 2, 3, 12.99, 4.00),
      (5, 'Speed Post', 'speed_post', 'India Post Speed Post delivery', 3, 2, 5, 3.99, 1.00),
      (6, 'BlueDart Express', 'bluedart_express', 'BlueDart express delivery', 2, 1, 3, 8.99, 3.00)
      ON CONFLICT (code) DO NOTHING;
    `);

    // Seed default shipping zones
    await db.execute(`
      INSERT INTO "shipping_zones" ("name", "countries", "states") VALUES 
      ('Domestic India', ARRAY['IN'], ARRAY['AN', 'AP', 'AR', 'AS', 'BR', 'CH', 'CT', 'DL', 'DN', 'GA', 'GJ', 'HR', 'HP', 'JK', 'JH', 'KA', 'KL', 'LD', 'MP', 'MH', 'MN', 'ML', 'MZ', 'NL', 'OR', 'PY', 'PB', 'RJ', 'SK', 'TN', 'TG', 'TR', 'UP', 'UT', 'WB']),
      ('International', ARRAY['US', 'CA', 'GB', 'AU', 'DE', 'FR', 'IT', 'ES', 'NL', 'BE', 'CH', 'AT', 'SE', 'NO', 'DK', 'FI'], ARRAY[]::TEXT[]),
      ('Asia Pacific', ARRAY['JP', 'SG', 'MY', 'TH', 'PH', 'ID', 'VN', 'KR', 'TW', 'HK'], ARRAY[]::TEXT[]),
      ('Middle East', ARRAY['AE', 'SA', 'QA', 'KW', 'BH', 'OM', 'JO', 'LB', 'IL'], ARRAY[]::TEXT[])
      ON CONFLICT DO NOTHING;
    `);

    // Seed zone methods (pricing)
    await db.execute(`
      INSERT INTO "shipping_zone_methods" ("zone_id", "method_id", "cost", "free_shipping_threshold") VALUES 
      (1, 1, 5.99, 50.00),   -- Domestic Standard
      (1, 2, 15.99, 100.00), -- Domestic Express  
      (1, 6, 3.99, 30.00),   -- Speed Post
      (1, 7, 8.99, 75.00),   -- BlueDart Express
      (2, 2, 25.99, 150.00), -- International Express
      (2, 3, 45.99, 200.00), -- International Overnight
      (3, 2, 20.99, 120.00), -- Asia Pacific Express
      (4, 2, 30.99, 180.00)  -- Middle East Express
      ON CONFLICT DO NOTHING;
    `);

    console.log("Shipping tables migration completed successfully!");
    
  } catch (error) {
    console.error("Error migrating shipping tables:", error);
    throw error;
  }
}

// Run migration if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  migrateShippingTables()
    .then(() => {
      console.log("Migration completed successfully");
      process.exit(0);
    })
    .catch((error) => {
      console.error("Migration failed:", error);
      process.exit(1);
    });
}