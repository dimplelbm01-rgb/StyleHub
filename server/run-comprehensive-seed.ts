import { seedComprehensiveDatabase } from './seed-comprehensive.js';

async function runComprehensiveSeed() {
  try {
    console.log("Starting comprehensive database seeding...");
    const result = await seedComprehensiveDatabase();
    console.log("Comprehensive seeding completed successfully!");
    console.log(`Summary: ${result.categories} categories, ${result.products} products, ${result.vendors} vendor`);
  } catch (error) {
    console.error("Comprehensive seeding failed:", error);
    process.exit(1);
  }
}

runComprehensiveSeed();