import { db } from "./db.js";
import { categories } from "../shared/schema.js";
import { eq } from "drizzle-orm";

export async function seedDetailCategories() {
  console.log("🌱 Starting Level 3 detail categories seeding...");

  try {
    // Get existing subcategories (level 2)
    const subcategories = await db.select().from(categories).where(eq(categories.level, 2));
    
    if (subcategories.length === 0) {
      console.log("No subcategories found. Please seed main categories and subcategories first.");
      return;
    }

    // Find specific subcategories for detail categories
    const mensClothing = subcategories.find(c => c.slug === "mens-clothing");
    const mensFootwear = subcategories.find(c => c.slug === "mens-footwear");
    const mensAccessories = subcategories.find(c => c.slug === "mens-accessories");

    const detailCategories = [];

    // Men's Clothing Detail Categories
    if (mensClothing) {
      detailCategories.push(
        {
          name: "T-Shirts & Polos",
          slug: "t-shirts-polos",
          description: "Casual t-shirts and polo shirts",
          parentId: mensClothing.id,
          level: 3,
          sortOrder: 1,
          isActive: true,
          icon: "👕",
        },
        {
          name: "Dress Shirts",
          slug: "dress-shirts",
          description: "Formal and business dress shirts",
          parentId: mensClothing.id,
          level: 3,
          sortOrder: 2,
          isActive: true,
          icon: "👔",
        },
        {
          name: "Jeans & Denim",
          slug: "jeans-denim",
          description: "Denim jeans and casual pants",
          parentId: mensClothing.id,
          level: 3,
          sortOrder: 3,
          isActive: true,
          icon: "👖",
        },
        {
          name: "Formal Pants",
          slug: "formal-pants",
          description: "Business and formal trousers",
          parentId: mensClothing.id,
          level: 3,
          sortOrder: 4,
          isActive: true,
          icon: "👔",
        },
        {
          name: "Hoodies & Sweatshirts",
          slug: "hoodies-sweatshirts",
          description: "Casual hoodies and sweatshirts",
          parentId: mensClothing.id,
          level: 3,
          sortOrder: 5,
          isActive: true,
          icon: "🧥",
        },
        {
          name: "Jackets & Blazers",
          slug: "jackets-blazers",
          description: "Formal and casual outerwear",
          parentId: mensClothing.id,
          level: 3,
          sortOrder: 6,
          isActive: true,
          icon: "🧥",
        }
      );
    }

    // Men's Footwear Detail Categories
    if (mensFootwear) {
      detailCategories.push(
        {
          name: "Running Shoes",
          slug: "running-shoes",
          description: "Athletic shoes for running and fitness",
          parentId: mensFootwear.id,
          level: 3,
          sortOrder: 1,
          isActive: true,
          icon: "👟",
        },
        {
          name: "Casual Sneakers",
          slug: "casual-sneakers",
          description: "Everyday casual sneakers",
          parentId: mensFootwear.id,
          level: 3,
          sortOrder: 2,
          isActive: true,
          icon: "👟",
        },
        {
          name: "Dress Shoes",
          slug: "dress-shoes",
          description: "Formal business and dress shoes",
          parentId: mensFootwear.id,
          level: 3,
          sortOrder: 3,
          isActive: true,
          icon: "👞",
        },
        {
          name: "Boots",
          slug: "boots",
          description: "Work boots, hiking boots, and casual boots",
          parentId: mensFootwear.id,
          level: 3,
          sortOrder: 4,
          isActive: true,
          icon: "🥾",
        },
        {
          name: "Sandals & Flip-Flops",
          slug: "sandals-flip-flops",
          description: "Summer footwear and beach shoes",
          parentId: mensFootwear.id,
          level: 3,
          sortOrder: 5,
          isActive: true,
          icon: "🩴",
        }
      );
    }

    // Men's Accessories Detail Categories
    if (mensAccessories) {
      detailCategories.push(
        {
          name: "Watches",
          slug: "watches",
          description: "Wristwatches and timepieces",
          parentId: mensAccessories.id,
          level: 3,
          sortOrder: 1,
          isActive: true,
          icon: "⌚",
        },
        {
          name: "Belts",
          slug: "belts",
          description: "Leather and fabric belts",
          parentId: mensAccessories.id,
          level: 3,
          sortOrder: 2,
          isActive: true,
          icon: "👔",
        },
        {
          name: "Wallets",
          slug: "wallets",
          description: "Leather wallets and cardholders",
          parentId: mensAccessories.id,
          level: 3,
          sortOrder: 3,
          isActive: true,
          icon: "👛",
        },
        {
          name: "Bags & Backpacks",
          slug: "bags-backpacks",
          description: "Backpacks, messenger bags, and briefcases",
          parentId: mensAccessories.id,
          level: 3,
          sortOrder: 4,
          isActive: true,
          icon: "🎒",
        },
        {
          name: "Hats & Caps",
          slug: "hats-caps",
          description: "Baseball caps, beanies, and hats",
          parentId: mensAccessories.id,
          level: 3,
          sortOrder: 5,
          isActive: true,
          icon: "🧢",
        },
        {
          name: "Sunglasses",
          slug: "sunglasses",
          description: "Designer and sports sunglasses",
          parentId: mensAccessories.id,
          level: 3,
          sortOrder: 6,
          isActive: true,
          icon: "🕶️",
        }
      );
    }

    if (detailCategories.length > 0) {
      const insertedDetailCategories = await db.insert(categories).values(detailCategories).returning();
      console.log(`✅ Created ${insertedDetailCategories.length} detail categories (Level 3)`);
      
      // Log the hierarchy for verification
      insertedDetailCategories.forEach(detail => {
        const parent = subcategories.find(s => s.id === detail.parentId);
        console.log(`   - ${detail.name} (under ${parent?.name})`);
      });
    } else {
      console.log("No detail categories to create");
    }

    console.log("✅ Detail categories seeding completed successfully!");
    return detailCategories;
  } catch (error) {
    console.error("❌ Error seeding detail categories:", error);
    throw error;
  }
}