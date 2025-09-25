
import { pool } from "./db";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function migrateDb() {
  console.log("Running database migration...");
  try {
    const sqlFilePath = path.join(__dirname, "migrate-columns.sql");
    const sql = fs.readFileSync(sqlFilePath, "utf8");
    await pool.query(sql);
    console.log("Database migration completed successfully");
  } catch (error) {
    console.error("Error migrating database:", error);
  } finally {
    await pool.end();
  }
}

migrateDb();
