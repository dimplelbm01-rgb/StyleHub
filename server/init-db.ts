import { pool } from "./db";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function initDb() {
  console.log("Running database initialization script...");
  try {
    // Read the SQL file
    const sqlFilePath = path.join(__dirname, "init-db.sql");
    const sql = fs.readFileSync(sqlFilePath, "utf8");

    // Execute the SQL
    await pool.query(sql);

    // Create stock movements tracking tables
    await pool.query(`
      CREATE TABLE IF NOT EXISTS stock_movements (
        id SERIAL PRIMARY KEY,
        inventory_id INTEGER REFERENCES inventory(id) ON DELETE CASCADE,
        movement_type VARCHAR(20) NOT NULL CHECK (movement_type IN ('add', 'subtract', 'set')),
        quantity INTEGER NOT NULL,
        previous_stock INTEGER NOT NULL DEFAULT 0,
        new_stock INTEGER NOT NULL DEFAULT 0,
        reason TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        created_by INTEGER REFERENCES users(id) ON DELETE SET NULL
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS variant_stock_movements (
        id SERIAL PRIMARY KEY,
        variant_id INTEGER REFERENCES product_variants(id) ON DELETE CASCADE,
        product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
        movement_type VARCHAR(20) NOT NULL CHECK (movement_type IN ('add', 'subtract', 'set')),
        quantity INTEGER NOT NULL,
        previous_stock INTEGER NOT NULL DEFAULT 0,
        new_stock INTEGER NOT NULL DEFAULT 0,
        reason TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        created_by INTEGER REFERENCES users(id) ON DELETE SET NULL
      );
    `);

    // Create indexes for better performance
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_stock_movements_inventory_id ON stock_movements(inventory_id);
      CREATE INDEX IF NOT EXISTS idx_stock_movements_created_at ON stock_movements(created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_variant_stock_movements_variant_id ON variant_stock_movements(variant_id);
      CREATE INDEX IF NOT EXISTS idx_variant_stock_movements_product_id ON variant_stock_movements(product_id);
      CREATE INDEX IF NOT EXISTS idx_variant_stock_movements_created_at ON variant_stock_movements(created_at DESC);
    `);

    console.log("Database initialization completed successfully");
  } catch (error) {
    console.error("Error initializing database:", error);
  } finally {
    await pool.end();
  }
}

initDb();