import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { pool } from "./db";

// Get __dirname equivalent in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function migrateOrderColumns() {
  console.log("Running order columns migration script...");
  
  try {
    const sql = fs.readFileSync(
      path.join(__dirname, "migrate-order-columns.sql"),
      "utf8"
    );
    
    const client = await pool.connect();
    
    try {
      await client.query(sql);
      console.log("Order columns migration completed successfully");
    } finally {
      client.release();
    }
  } catch (error) {
    console.error("Error during order columns migration:", error);
    throw error;
  }
}

// ESM doesn't have require.main === module
// This file is intended to be imported, not run directly

export { migrateOrderColumns };