import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { pool } from './db';

// Get the current file's directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function migrateLanguageTables() {
  try {
    console.log('Running language tables migration script...');
    
    // Read the SQL file
    const sqlPath = path.join(__dirname, 'create-language-tables.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');
    
    // Execute the SQL
    await pool.query(sql);
    
    console.log('Language tables migration completed successfully');
  } catch (error) {
    console.error('Error running language tables migration:', error);
    throw error;
  }
}

// Direct execution is handled by Node.js ESM loader
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  migrateLanguageTables()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error('Migration failed:', error);
      process.exit(1);
    });
}

export { migrateLanguageTables };
