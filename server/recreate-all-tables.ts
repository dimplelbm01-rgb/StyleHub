
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { pool } from "./db";


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function recreateAllTables() {
  console.log("Recreating all database tables...");
  
  try {
    // Read the SQL file
    const sqlPath = path.join(__dirname, "recreate-all-tables.sql");
    const sql = fs.readFileSync(sqlPath, "utf8");
    
    // Execute the SQL
    await pool.query(sql);
    
    console.log("All database tables recreated successfully");
  } catch (error) {
    console.error("Error recreating database tables:", error);
    throw error;
  }
}

// Allow direct execution
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  recreateAllTables()
    .then(() => {
      console.log("Database recreation completed successfully");
      process.exit(0);
    })
    .catch((error) => {
      console.error("Database recreation failed:", error);
      process.exit(1);
    });
}

export { recreateAllTables };
