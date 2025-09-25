import { db } from "./db.js";
import { categories } from "../shared/schema.js";

export async function seedCategoryHierarchy() {
  console.log("🌱 Starting comprehensive category hierarchy seeding...");

  try {
    // Clear existing categories
    await db.delete(categories);
    console.log("Cleared existing categories");

    // Primary Categories (Level 0)
    const primaryCategories = [
      {
        name: "Men's Fashion",
        slug: "mens-fashion",
        description: "Complete fashion collection for men",
        icon: "UserCircle",
        level: 0,
        sortOrder: 1,
        isActive: true,
        metaTitle: "Men's Fashion - Clothing, Shoes & Accessories",
        metaDescription: "Discover the latest trends in men's fashion including clothing, footwear, and accessories.",
      },
      {
        name: "Women's Fashion",
        slug: "womens-fashion", 
        description: "Trendy and elegant fashion for women",
        icon: "User",
        level: 0,
        sortOrder: 2,
        isActive: true,
        metaTitle: "Women's Fashion - Clothing, Shoes & Accessories",
        metaDescription: "Explore women's fashion with the latest styles in clothing, shoes, and accessories.",
      },
      {
        name: "Kids & Baby",
        slug: "kids-baby",
        description: "Adorable fashion and essentials for children",
        icon: "Baby",
        level: 0,
        sortOrder: 3,
        isActive: true,
        metaTitle: "Kids & Baby Fashion - Clothing & Accessories",
        metaDescription: "Quality fashion and essentials for kids and babies of all ages.",
      },
      {
        name: "Sports & Fitness",
        slug: "sports-fitness",
        description: "Athletic wear and fitness equipment",
        icon: "Dumbbell",
        level: 0,
        sortOrder: 4,
        isActive: true,
        metaTitle: "Sports & Fitness - Athletic Wear & Equipment",
        metaDescription: "Premium sports gear, athletic wear, and fitness equipment for all activities.",
      },
      {
        name: "Home & Living",
        slug: "home-living",
        description: "Home decor and lifestyle products",
        icon: "Home",
        level: 0,
        sortOrder: 5,
        isActive: true,
        metaTitle: "Home & Living - Decor & Lifestyle Products",
        metaDescription: "Transform your home with our collection of decor and lifestyle products.",
      },
      {
        name: "Beauty & Personal Care",
        slug: "beauty-personal-care",
        description: "Beauty products and personal care essentials",
        icon: "Sparkles",
        level: 0,
        sortOrder: 6,
        isActive: true,
        metaTitle: "Beauty & Personal Care - Cosmetics & Skincare",
        metaDescription: "Premium beauty products and personal care essentials for your daily routine.",
      },
    ];

    const insertedPrimary = await db.insert(categories).values(primaryCategories).returning();
    console.log(`Created ${insertedPrimary.length} primary categories`);

    // Find inserted primary categories
    const mensFashion = insertedPrimary.find(c => c.slug === "mens-fashion");
    const womensFashion = insertedPrimary.find(c => c.slug === "womens-fashion");
    const kidsBaby = insertedPrimary.find(c => c.slug === "kids-baby");
    const sportsFitness = insertedPrimary.find(c => c.slug === "sports-fitness");
    const homeLiving = insertedPrimary.find(c => c.slug === "home-living");
    const beautyPersonalCare = insertedPrimary.find(c => c.slug === "beauty-personal-care");

    // Main Categories (Level 1) - Men's Fashion
    const mensMainCategories = [
      {
        name: "Clothing",
        slug: "mens-clothing",
        description: "Men's clothing collection",
        icon: "Shirt",
        parentId: mensFashion!.id,
        level: 1,
        sortOrder: 1,
        isActive: true,
        metaTitle: "Men's Clothing - Shirts, Pants & More",
        metaDescription: "Complete collection of men's clothing from casual to formal wear.",
      },
      {
        name: "Footwear",
        slug: "mens-footwear",
        description: "Men's shoes and footwear",
        icon: "ShoppingBag",
        parentId: mensFashion!.id,
        level: 1,
        sortOrder: 2,
        isActive: true,
        metaTitle: "Men's Footwear - Shoes & Boots",
        metaDescription: "Premium men's footwear including casual, formal, and sports shoes.",
      },
      {
        name: "Accessories",
        slug: "mens-accessories",
        description: "Men's accessories and style items",
        icon: "Watch",
        parentId: mensFashion!.id,
        level: 1,
        sortOrder: 3,
        isActive: true,
        metaTitle: "Men's Accessories - Watches, Bags & More",
        metaDescription: "Complete your style with men's accessories including watches, bags, and jewelry.",
      },
    ];

    // Main Categories (Level 1) - Women's Fashion
    const womensMainCategories = [
      {
        name: "Clothing",
        slug: "womens-clothing",
        description: "Women's clothing collection",
        icon: "Shirt",
        parentId: womensFashion!.id,
        level: 1,
        sortOrder: 1,
        isActive: true,
        metaTitle: "Women's Clothing - Dresses, Tops & More",
        metaDescription: "Trendy women's clothing from casual to formal wear.",
      },
      {
        name: "Footwear",
        slug: "womens-footwear",
        description: "Women's shoes and footwear",
        icon: "ShoppingBag",
        parentId: womensFashion!.id,
        level: 1,
        sortOrder: 2,
        isActive: true,
        metaTitle: "Women's Footwear - Heels, Flats & Boots",
        metaDescription: "Stylish women's footwear for every occasion.",
      },
      {
        name: "Accessories",
        slug: "womens-accessories",
        description: "Women's accessories and jewelry",
        icon: "Gem",
        parentId: womensFashion!.id,
        level: 1,
        sortOrder: 3,
        isActive: true,
        metaTitle: "Women's Accessories - Jewelry, Bags & More",
        metaDescription: "Beautiful women's accessories to complement your style.",
      },
    ];

    // Main Categories for other primary categories
    const otherMainCategories = [
      // Kids & Baby
      {
        name: "Boys Clothing",
        slug: "boys-clothing",
        description: "Clothing for boys",
        icon: "Shirt",
        parentId: kidsBaby!.id,
        level: 1,
        sortOrder: 1,
        isActive: true,
        metaTitle: "Boys Clothing - Shirts, Pants & Sets",
        metaDescription: "Comfortable and stylish clothing for boys of all ages.",
      },
      {
        name: "Girls Clothing",
        slug: "girls-clothing",
        description: "Clothing for girls",
        icon: "Shirt",
        parentId: kidsBaby!.id,
        level: 1,
        sortOrder: 2,
        isActive: true,
        metaTitle: "Girls Clothing - Dresses, Tops & Sets",
        metaDescription: "Beautiful and comfortable clothing for girls.",
      },
      {
        name: "Baby Essentials",
        slug: "baby-essentials",
        description: "Essential items for babies",
        icon: "Baby",
        parentId: kidsBaby!.id,
        level: 1,
        sortOrder: 3,
        isActive: true,
        metaTitle: "Baby Essentials - Clothing & Accessories",
        metaDescription: "Everything you need for your little one.",
      },
      // Sports & Fitness
      {
        name: "Athletic Wear",
        slug: "athletic-wear",
        description: "Sports and athletic clothing",
        icon: "Activity",
        parentId: sportsFitness!.id,
        level: 1,
        sortOrder: 1,
        isActive: true,
        metaTitle: "Athletic Wear - Sports Clothing & Gear",
        metaDescription: "High-performance athletic wear for all sports and activities.",
      },
      {
        name: "Fitness Equipment",
        slug: "fitness-equipment",
        description: "Exercise and fitness equipment",
        icon: "Dumbbell",
        parentId: sportsFitness!.id,
        level: 1,
        sortOrder: 2,
        isActive: true,
        metaTitle: "Fitness Equipment - Home Gym & Exercise Gear",
        metaDescription: "Quality fitness equipment for your home gym and workout needs.",
      },
      // Home & Living
      {
        name: "Furniture",
        slug: "furniture",
        description: "Home furniture and decor",
        icon: "Armchair",
        parentId: homeLiving!.id,
        level: 1,
        sortOrder: 1,
        isActive: true,
        metaTitle: "Furniture - Home & Office Furniture",
        metaDescription: "Quality furniture for every room in your home.",
      },
      {
        name: "Home Decor",
        slug: "home-decor",
        description: "Decorative items for home",
        icon: "Palette",
        parentId: homeLiving!.id,
        level: 1,
        sortOrder: 2,
        isActive: true,
        metaTitle: "Home Decor - Decorative Items & Accessories",
        metaDescription: "Beautiful home decor to enhance your living space.",
      },
      // Beauty & Personal Care
      {
        name: "Skincare",
        slug: "skincare",
        description: "Skincare products and treatments",
        icon: "Sparkles",
        parentId: beautyPersonalCare!.id,
        level: 1,
        sortOrder: 1,
        isActive: true,
        metaTitle: "Skincare - Face & Body Care Products",
        metaDescription: "Premium skincare products for healthy, glowing skin.",
      },
      {
        name: "Makeup",
        slug: "makeup",
        description: "Cosmetics and makeup products",
        icon: "Palette",
        parentId: beautyPersonalCare!.id,
        level: 1,
        sortOrder: 2,
        isActive: true,
        metaTitle: "Makeup - Cosmetics & Beauty Products",
        metaDescription: "Professional makeup and cosmetics for every look.",
      },
    ];

    const allMainCategories = [...mensMainCategories, ...womensMainCategories, ...otherMainCategories];
    const insertedMain = await db.insert(categories).values(allMainCategories).returning();
    console.log(`Created ${insertedMain.length} main categories`);

    // Find specific main categories for subcategories
    const mensClothing = insertedMain.find(c => c.slug === "mens-clothing");
    const mensFootwear = insertedMain.find(c => c.slug === "mens-footwear");
    const mensAccessories = insertedMain.find(c => c.slug === "mens-accessories");

    // Subcategories (Level 2) - Men's Clothing
    const mensClothingSubcategories = [
      {
        name: "T-Shirts & Polos",
        slug: "mens-tshirts-polos",
        description: "Casual t-shirts and polo shirts for men",
        icon: "Shirt",
        parentId: mensClothing!.id,
        level: 2,
        sortOrder: 1,
        isActive: true,
        metaTitle: "Men's T-Shirts & Polos - Casual Wear",
        metaDescription: "Comfortable and stylish t-shirts and polo shirts for men.",
      },
      {
        name: "Shirts (Casual, Formal)",
        slug: "mens-shirts",
        description: "Casual and formal shirts for men",
        icon: "Shirt",
        parentId: mensClothing!.id,
        level: 2,
        sortOrder: 2,
        isActive: true,
        metaTitle: "Men's Shirts - Casual & Formal Wear",
        metaDescription: "Premium casual and formal shirts for every occasion.",
      },
      {
        name: "Jeans & Trousers",
        slug: "mens-jeans-trousers",
        description: "Jeans and trousers for men",
        icon: "Shirt",
        parentId: mensClothing!.id,
        level: 2,
        sortOrder: 3,
        isActive: true,
        metaTitle: "Men's Jeans & Trousers - Bottom Wear",
        metaDescription: "Quality jeans and trousers for men in various styles and fits.",
      },
      {
        name: "Ethnic Wear",
        slug: "mens-ethnic-wear",
        description: "Traditional and ethnic clothing for men",
        icon: "Shirt",
        parentId: mensClothing!.id,
        level: 2,
        sortOrder: 4,
        isActive: true,
        metaTitle: "Men's Ethnic Wear - Traditional Clothing",
        metaDescription: "Traditional and ethnic wear for men for special occasions.",
      },
      {
        name: "Winter Wear",
        slug: "mens-winter-wear",
        description: "Winter clothing and warm wear for men",
        icon: "Snowflake",
        parentId: mensClothing!.id,
        level: 2,
        sortOrder: 5,
        isActive: true,
        metaTitle: "Men's Winter Wear - Jackets & Warm Clothing",
        metaDescription: "Stay warm with our collection of men's winter wear and jackets.",
      },
      {
        name: "Innerwear & Sleepwear",
        slug: "mens-innerwear-sleepwear",
        description: "Comfortable innerwear and sleepwear for men",
        icon: "Shirt",
        parentId: mensClothing!.id,
        level: 2,
        sortOrder: 6,
        isActive: true,
        metaTitle: "Men's Innerwear & Sleepwear - Comfort Wear",
        metaDescription: "Comfortable innerwear and sleepwear for men's daily needs.",
      },
    ];

    // Subcategories (Level 2) - Men's Footwear
    const mensFootwearSubcategories = [
      {
        name: "Casual Shoes",
        slug: "mens-casual-shoes",
        description: "Comfortable casual shoes for men",
        icon: "ShoppingBag",
        parentId: mensFootwear!.id,
        level: 2,
        sortOrder: 1,
        isActive: true,
        metaTitle: "Men's Casual Shoes - Comfortable Daily Wear",
        metaDescription: "Stylish and comfortable casual shoes for everyday wear.",
      },
      {
        name: "Formal Shoes",
        slug: "mens-formal-shoes",
        description: "Elegant formal shoes for men",
        icon: "ShoppingBag",
        parentId: mensFootwear!.id,
        level: 2,
        sortOrder: 2,
        isActive: true,
        metaTitle: "Men's Formal Shoes - Professional Footwear",
        metaDescription: "Premium formal shoes for business and special occasions.",
      },
      {
        name: "Sports Shoes",
        slug: "mens-sports-shoes",
        description: "Athletic and sports shoes for men",
        icon: "Activity",
        parentId: mensFootwear!.id,
        level: 2,
        sortOrder: 3,
        isActive: true,
        metaTitle: "Men's Sports Shoes - Athletic Footwear",
        metaDescription: "High-performance sports shoes for all athletic activities.",
      },
      {
        name: "Sandals & Slippers",
        slug: "mens-sandals-slippers",
        description: "Comfortable sandals and slippers for men",
        icon: "ShoppingBag",
        parentId: mensFootwear!.id,
        level: 2,
        sortOrder: 4,
        isActive: true,
        metaTitle: "Men's Sandals & Slippers - Casual Footwear",
        metaDescription: "Comfortable sandals and slippers for relaxed wear.",
      },
      {
        name: "Boots",
        slug: "mens-boots",
        description: "Stylish boots for men",
        icon: "ShoppingBag",
        parentId: mensFootwear!.id,
        level: 2,
        sortOrder: 5,
        isActive: true,
        metaTitle: "Men's Boots - Fashion & Utility Boots",
        metaDescription: "Durable and stylish boots for various occasions and weather.",
      },
    ];

    // Subcategories (Level 2) - Men's Accessories
    const mensAccessoriesSubcategories = [
      {
        name: "Watches",
        slug: "mens-watches",
        description: "Stylish watches for men",
        icon: "Watch",
        parentId: mensAccessories!.id,
        level: 2,
        sortOrder: 1,
        isActive: true,
        metaTitle: "Men's Watches - Fashion & Luxury Timepieces",
        metaDescription: "Premium watches for men from casual to luxury collections.",
      },
      {
        name: "Bags & Wallets",
        slug: "mens-bags-wallets",
        description: "Bags, wallets, and carrying accessories for men",
        icon: "Briefcase",
        parentId: mensAccessories!.id,
        level: 2,
        sortOrder: 2,
        isActive: true,
        metaTitle: "Men's Bags & Wallets - Leather Accessories",
        metaDescription: "Quality bags and wallets for men's daily essentials.",
      },
      {
        name: "Belts",
        slug: "mens-belts",
        description: "Leather and fabric belts for men",
        icon: "Circle",
        parentId: mensAccessories!.id,
        level: 2,
        sortOrder: 3,
        isActive: true,
        metaTitle: "Men's Belts - Leather & Fabric Belts",
        metaDescription: "Stylish belts to complete your outfit.",
      },
      {
        name: "Sunglasses",
        slug: "mens-sunglasses",
        description: "Fashionable sunglasses for men",
        icon: "Sun",
        parentId: mensAccessories!.id,
        level: 2,
        sortOrder: 4,
        isActive: true,
        metaTitle: "Men's Sunglasses - Designer Eyewear",
        metaDescription: "Protect your eyes with stylish sunglasses for men.",
      },
      {
        name: "Jewelry",
        slug: "mens-jewelry",
        description: "Rings, chains, and jewelry for men",
        icon: "Gem",
        parentId: mensAccessories!.id,
        level: 2,
        sortOrder: 5,
        isActive: true,
        metaTitle: "Men's Jewelry - Rings, Chains & Accessories",
        metaDescription: "Elegant jewelry pieces to enhance your style.",
      },
    ];

    const allSubcategories = [
      ...mensClothingSubcategories,
      ...mensFootwearSubcategories,
      ...mensAccessoriesSubcategories,
    ];

    const insertedSub = await db.insert(categories).values(allSubcategories).returning();
    console.log(`Created ${insertedSub.length} subcategories`);

    console.log("✅ Category hierarchy seeding completed successfully!");
    console.log(`Total categories created: ${insertedPrimary.length + insertedMain.length + insertedSub.length}`);

    return {
      primary: insertedPrimary,
      main: insertedMain,
      subcategories: insertedSub,
    };
  } catch (error) {
    console.error("❌ Error seeding category hierarchy:", error);
    throw error;
  }
}