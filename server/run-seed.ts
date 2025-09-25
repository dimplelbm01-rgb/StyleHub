import { seedCompleteDatabase } from "./seed-complete.js";

async function runSeed() {
  try {
    console.log("Starting database seeding...");
    const result = await seedCompleteDatabase();
    console.log("Seeding completed successfully!");
    // console.log("Summary:", {
    //   categories:
    //     result.categories.primary.length +
    //     result.categories.main.length +
    //     result.categories.subcategories.length,
    //   products: result.products.length,
    //   vendor: result.vendor.name,
    // });
    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exit(1);
  }
}

runSeed();

