import { db } from "./db.js";
import {
  categories,
  products,
  vendors,
  users,
  productVariants,
  orderItems,
  reviews,
  wishlists,
  cartItems,
  carts,
  coupons,
  productVariants,
  commissionSettings,
  commissionHistory,
  vendorPayouts,
} from "../shared/schema.js";
import { eq } from "drizzle-orm";
import { hash } from "bcrypt";

export async function seedCompleteDatabase() {
  console.log("🌱 Starting complete database seeding...");

  try {
    // Check if we already have users (to avoid duplicate seeding)
    const existingUsers = await db.select().from(users);

    // if (existingUsers.length > 0) {

    //   console.log("Database already seeded, skipping...");
    //   return;
    // }

    // Clear existing data in correct order (respecting foreign key constraints)
    // Start with the most dependent tables and work backward
    console.log("Clearing dependent tables...");

    // Clear tables that reference vendor_earnings
    await db.execute(`DELETE FROM payout_items;`);

    // Clear tables that reference order_items
    await db.execute(`DELETE FROM vendor_earnings;`);
    await db.execute(`DELETE FROM shipment_items;`);

    // Clear payment_transactions (references orders)
    await db.execute(`DELETE FROM payment_transactions;`);

    // Clear tables that reference products
    await db.delete(orderItems);
    // Clear orders table (references coupons)
    await db.execute(`DELETE FROM orders;`);
    await db.delete(reviews);
    await db.delete(commissionSettings);
    await db.delete(commissionHistory);
    await db.delete(vendorPayouts);

    await db.delete(wishlists);
    await db.delete(cartItems);
    await db.delete(carts);
    await db.delete(coupons);
    await db.delete(productVariants);
    await db.delete(users);

    // Clear products table
    await db.delete(products);
    await db.delete(vendors);

    // Clear categories (has self-referencing foreign key)
    await db.delete(categories);

    console.log("Cleared existing data from all product-related tables");

    // Create default vendor first
    const [defaultVendor] = await db
      .insert(vendors)
      .values({
        name: "StyleHub Store",
        slug: "stylehub-store",
        description: "Official StyleHub marketplace vendor",
        email: "vendor@stylehub.com",
        phone: "+1234567890",
        status: "active",
        commissionRate: 10,
        verificationStatus: "verified",
      })
      .returning();

    console.log("Created default vendor");
    // Create admin user
    const adminPassword = await hash("password", 10);
    const [admin] = await db
      .insert(users)
      .values({
        username: "admin",
        password: adminPassword,
        email: "admin@stylehub.com",
        firstName: "Admin",
        lastName: "User",
        role: "admin",
      })
      .returning();

    console.log("Created admin user");

    // Create customer user
    const customerPassword = await hash("password", 10);
    const [customer] = await db
      .insert(users)
      .values({
        username: "customer",
        password: customerPassword,
        email: "customer@example.com",
        firstName: "John",
        lastName: "Doe",
        role: "customer",
      })
      .returning();

    console.log("Created customer user");

    // Create default vendor first
    const [Vendorid] = await db
      .insert(users)
      .values({
        username: "vendor",
        password: adminPassword,
        email: "vendor@stylehub.com",
        firstName: "StyleHub",
        lastName: "Store",
        role: "vendor",
      })
      .returning();

    // CATEGORY HIERARCHY SEEDING

    // Primary Categories (Level 0)
    const level0Categories = [
      {
        name: "Men's Fashion",
        slug: "mens-fashion",
        description: "Complete fashion collection for men",
        icon: "UserCircle",
        parentId: null,
        level: 0,
        sortOrder: 1,
        isActive: true,
        metaTitle: "Men's Fashion - Clothing, Shoes & Accessories",
        metaDescription:
          "Discover the latest trends in men's fashion including clothing, footwear, and accessories.",
      },
      {
        name: "Women's Fashion",
        slug: "womens-fashion",
        description: "Trendy and elegant fashion for women",
        icon: "User",
        parentId: null,
        level: 0,
        sortOrder: 2,
        isActive: true,
        metaTitle: "Women's Fashion - Clothing, Shoes & Accessories",
        metaDescription:
          "Explore women's fashion with the latest styles in clothing, shoes, and accessories.",
      },
      {
        name: "Kids & Baby",
        slug: "kids-baby",
        description: "Adorable fashion and essentials for children",
        icon: "Baby",
        parentId: null,
        level: 0,
        sortOrder: 3,
        isActive: true,
        metaTitle: "Kids & Baby Fashion - Clothing & Accessories",
        metaDescription:
          "Quality fashion and essentials for kids and babies of all ages.",
      },
      {
        name: "Sports & Fitness",
        slug: "sports-fitness",
        description: "Athletic wear and fitness equipment",
        icon: "Dumbbell",
        parentId: null,
        level: 0,
        sortOrder: 4,
        isActive: true,
        metaTitle: "Sports & Fitness - Athletic Wear & Equipment",
        metaDescription:
          "Premium sports gear, athletic wear, and fitness equipment for all activities.",
      },
      {
        name: "Home & Living",
        slug: "home-living",
        description: "Home decor and lifestyle products",
        icon: "Home",
        parentId: null,
        level: 0,
        sortOrder: 5,
        isActive: true,
        metaTitle: "Home & Living - Decor & Lifestyle Products",
        metaDescription:
          "Transform your home with our collection of decor and lifestyle products.",
      },
      {
        name: "Beauty & Personal Care",
        slug: "beauty-personal-care",
        description: "Beauty products and personal care essentials",
        icon: "Sparkles",
        parentId: null,
        level: 0,
        sortOrder: 6,
        isActive: true,
        metaTitle: "Beauty & Personal Care - Cosmetics & Skincare",
        metaDescription:
          "Premium beauty products and personal care essentials for your daily routine.",
      },
    ];
    const insertedPrimary = await db
      .insert(categories)
      .values(level0Categories)
      .returning();
    console.log(`Created ${insertedPrimary.length} primary categories`);

    // Find inserted primary categories
    const mensFashion = insertedPrimary.find((c) => c.slug === "mens-fashion");
    const womensFashion = insertedPrimary.find(
      (c) => c.slug === "womens-fashion",
    );
    const kidsBaby = insertedPrimary.find((c) => c.slug === "kids-baby");
    const sportsFitness = insertedPrimary.find(
      (c) => c.slug === "sports-fitness",
    );
    const homeLiving = insertedPrimary.find((c) => c.slug === "home-living");
    const beautyPersonalCare = insertedPrimary.find(
      (c) => c.slug === "beauty-personal-care",
    );

    //  Categories (Level 2)
    const level2Categories = [
      {
        name: "Clothing",
        slug: "mens-clothing",
        description: "Men's clothing collection",
        icon: "Shirt",
        parentId: mensFashion!.id,
        level: 2,
        sortOrder: 1,
        isActive: true,
        metaTitle: "Men's Clothing - Shirts, Pants & More",
        metaDescription:
          "Complete collection of men's clothing from casual to formal wear.",
      },
      {
        name: "Footwear",
        slug: "mens-footwear",
        description: "Men's shoes and footwear",
        icon: "ShoppingBag",
        parentId: mensFashion!.id,
        level: 2,
        sortOrder: 2,
        isActive: true,
        metaTitle: "Men's Footwear - Shoes & Boots",
        metaDescription:
          "Premium men's footwear including casual, formal, and sports shoes.",
      },
      {
        name: "Accessories",
        slug: "mens-accessories",
        description: "Men's accessories and style items",
        icon: "Watch",
        parentId: mensFashion!.id,
        level: 2,
        sortOrder: 3,
        isActive: true,
        metaTitle: "Men's Accessories - Watches, Bags & More",
        metaDescription:
          "Complete your style with men's accessories including watches, bags, and jewelry.",
      },

      // Women's Fashion Subcategories
      {
        name: "Clothing",
        slug: "womens-clothing",
        description: "Women's clothing collection",
        icon: "Shirt",
        parentId: womensFashion!.id,
        level: 2,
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
        level: 2,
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
        level: 2,
        sortOrder: 3,
        isActive: true,
        metaTitle: "Women's Accessories - Jewelry, Bags & More",
        metaDescription:
          "Beautiful women's accessories to complement your style.",
      },

      // Kids & Baby Subcategories
      {
        name: "baby clothing",
        slug: "baby-clothing",
        description: "Under 5 years",
        icon: "Baby",
        parentId: kidsBaby!.id,
        level: 2,
        sortOrder: 0,
        isActive: true,
        metaTitle: "Baby Clothing - Infant & Toddler Wear",
        metaDescription:
          "Comfortable and safe clothing for babies and toddlers under 5 years.",
      },
      {
        name: "Boys Clothing",
        slug: "boys-clothing",
        description: "Clothing for boys",
        icon: "Shirt",
        parentId: kidsBaby!.id,
        level: 2,
        sortOrder: 1,
        isActive: true,
        metaTitle: "Boys Clothing - Shirts, Pants & Sets",
        metaDescription:
          "Comfortable and stylish clothing for boys of all ages.",
      },
      {
        name: "Girls Clothing",
        slug: "girls-clothing",
        description: "Clothing for girls",
        icon: "Shirt",
        parentId: kidsBaby!.id,
        level: 2,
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
        level: 2,
        sortOrder: 3,
        isActive: true,
        metaTitle: "Baby Essentials - Clothing & Accessories",
        metaDescription: "Everything you need for your little one.",
      },

      // Sports & Fitness Subcategories
      {
        name: "Athletic Wear",
        slug: "athletic-wear",
        description: "Sports and athletic clothing",
        icon: "Activity",
        parentId: sportsFitness!.id,
        level: 2,
        sortOrder: 1,
        isActive: true,
        metaTitle: "Athletic Wear - Sports Clothing & Gear",
        metaDescription:
          "High-performance athletic wear for all sports and activities.",
      },
      {
        name: "Fitness Equipment",
        slug: "fitness-equipment",
        description: "Exercise and fitness equipment",
        icon: "Dumbbell",
        parentId: sportsFitness!.id,
        level: 2,
        sortOrder: 2,
        isActive: true,
        metaTitle: "Fitness Equipment - Home Gym & Exercise Gear",
        metaDescription:
          "Quality fitness equipment for your home gym and workout needs.",
      },

      // Home & Living Subcategories
      {
        name: "Furniture",
        slug: "furniture",
        description: "Home furniture and decor",
        icon: "Armchair",
        parentId: homeLiving!.id,
        level: 2,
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
        level: 2,
        sortOrder: 2,
        isActive: true,
        metaTitle: "Home Decor - Decorative Items & Accessories",
        metaDescription: "Beautiful home decor to enhance your living space.",
      },

      // Beauty & Personal Care Subcategories
      {
        name: "Skincare",
        slug: "skincare",
        description: "Skincare products and treatments",
        icon: "Sparkles",
        parentId: beautyPersonalCare!.id,
        level: 2,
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
        level: 2,
        sortOrder: 2,
        isActive: true,
        metaTitle: "Makeup - Cosmetics & Beauty Products",
        metaDescription: "Professional makeup and cosmetics for every look.",
      },
    ];

    const insertedLevel2 = await db
      .insert(categories)
      .values(level2Categories)
      .returning();
    console.log(`Created ${insertedLevel2.length} main categories`);

    // Find specific main categories for subcategories
    const mensClothing = insertedLevel2.find((c) => c.slug === "mens-clothing");
    const mensFootwear = insertedLevel2.find((c) => c.slug === "mens-footwear");
    const mensAccessories = insertedLevel2.find(
      (c) => c.slug === "mens-accessories",
    );
    const boyClothing = insertedLevel2.find((c) => c.slug === "boys-clothing");
    const babyClothing = insertedLevel2.find((c) => c.slug === "baby-clothing");
    const beautylCare = insertedLevel2.find((c) => c.slug === "makeup");
    const furniture = insertedLevel2.find((c) => c.slug === "furniture");
    const babyclothing = insertedLevel2.find((c) => c.slug === "baby-clothing");
    const womensaccessories = insertedLevel2.find(
      (c) => c.slug === "womens-accessories",
    );
    const womensfootwear = insertedLevel2.find(
      (c) => c.slug === "womens-footwear",
    );
    const womensclothing = insertedLevel2.find(
      (c) => c.slug === "womens-clothing",
    );

    // categories (Level 3)
    const level3Categories = [
      // Men's Clothing Subcategories
      {
        name: "T-Shirts & Polos",
        slug: "mens-tshirts-polos",
        description: "Casual t-shirts and polo shirts for men",
        icon: "Shirt",
        parentId: mensClothing!.id,
        level: 3,
        sortOrder: 1,
        isActive: true,
        metaTitle: "Men's T-Shirts & Polos - Casual Wear",
        metaDescription:
          "Comfortable and stylish t-shirts and polo shirts for men.",
      },
      {
        name: "Shirts (Casual, Formal)",
        slug: "mens-shirts",
        description: "Casual and formal shirts for men",
        icon: "Shirt",
        parentId: mensClothing!.id,
        level: 3,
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
        level: 3,
        sortOrder: 3,
        isActive: true,
        metaTitle: "Men's Jeans & Trousers - Bottom Wear",
        metaDescription:
          "Quality jeans and trousers for men in various styles and fits.",
      },
      {
        name: "Winter Wear",
        slug: "mens-winter-wear",
        description: "Winter clothing and warm wear for men",
        icon: "Snowflake",
        parentId: mensClothing!.id,
        level: 3,
        sortOrder: 4,
        isActive: true,
        metaTitle: "Men's Winter Wear - Jackets & Warm Clothing",
        metaDescription:
          "Stay warm with our collection of men's winter wear and jackets.",
      },
      {
        name: "Innerwear & Sleepwear",
        slug: "mens-innerwear-sleepwear",
        description: "Comfortable innerwear and sleepwear for men",
        icon: "Shirt",
        parentId: mensClothing!.id,
        level: 3,
        sortOrder: 5,
        isActive: true,
        metaTitle: "Men's Innerwear & Sleepwear - Comfort Wear",
        metaDescription:
          "Comfortable innerwear and sleepwear for men's daily needs.",
      },

      // Men's Footwear Subcategories
      {
        name: "Casual Shoes",
        slug: "mens-casual-shoes",
        description: "Comfortable casual shoes for men",
        icon: "ShoppingBag",
        parentId: mensFootwear!.id,
        level: 3,
        sortOrder: 1,
        isActive: true,
        metaTitle: "Men's Casual Shoes - Comfortable Daily Wear",
        metaDescription:
          "Stylish and comfortable casual shoes for everyday wear.",
      },
      {
        name: "Formal Shoes",
        slug: "mens-formal-shoes",
        description: "Elegant formal shoes for men",
        icon: "ShoppingBag",
        parentId: mensFootwear!.id,
        level: 3,
        sortOrder: 2,
        isActive: true,
        metaTitle: "Men's Formal Shoes - Professional Footwear",
        metaDescription:
          "Premium formal shoes for business and special occasions.",
      },
      {
        name: "Sports Shoes",
        slug: "mens-sports-shoes",
        description: "Athletic and sports shoes for men",
        icon: "Activity",
        parentId: mensFootwear!.id,
        level: 3,
        sortOrder: 3,
        isActive: true,
        metaTitle: "Men's Sports Shoes - Athletic Footwear",
        metaDescription:
          "High-performance sports shoes for all athletic activities.",
      },
      {
        name: "Sandals & Slippers",
        slug: "mens-sandals-slippers",
        description: "Comfortable sandals and slippers for men",
        icon: "ShoppingBag",
        parentId: mensFootwear!.id,
        level: 3,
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
        level: 3,
        sortOrder: 5,
        isActive: true,
        metaTitle: "Men's Boots - Fashion & Utility Boots",
        metaDescription:
          "Durable and stylish boots for various occasions and weather.",
      },

      // Men's Accessories Subcategories
      {
        name: "Watches",
        slug: "mens-watches",
        description: "Stylish watches for men",
        icon: "Watch",
        parentId: mensAccessories!.id,
        level: 3,
        sortOrder: 1,
        isActive: true,
        metaTitle: "Men's Watches - Fashion & Luxury Timepieces",
        metaDescription:
          "Premium watches for men from casual to luxury collections.",
      },
      {
        name: "Bags & Wallets",
        slug: "mens-bags-wallets",
        description: "Bags, wallets, and carrying accessories for men",
        icon: "Briefcase",
        parentId: mensAccessories!.id,
        level: 3,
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
        level: 3,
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
        level: 3,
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
        level: 3,
        sortOrder: 5,
        isActive: true,
        metaTitle: "Men's Jewelry - Rings, Chains & Accessories",
        metaDescription: "Elegant jewelry pieces to enhance your style.",
      },

      // Women's Clothing Subcategories
      {
        name: "Dresses",
        slug: "womens-dresses",
        description: "Stylish dresses for all occasions",
        icon: "Shirt",
        parentId: womensclothing!.id,
        level: 3,
        sortOrder: 1,
        isActive: true,
        metaTitle: "Women's Dresses - Casual & Formal Wear",
        metaDescription: "Beautiful dresses for every occasion and season.",
      },
      {
        name: "Tops & Blouses",
        slug: "womens-tops-blouses",
        description: "Fashionable tops and blouses for women",
        icon: "Shirt",
        parentId: womensclothing!.id,
        level: 3,
        sortOrder: 2,
        isActive: true,
        metaTitle: "Women's Tops & Blouses - Trendy Fashion",
        metaDescription: "Stylish tops and blouses for modern women.",
      },
      {
        name: "Jeans & Trousers",
        slug: "womens-jeans-trousers",
        description: "Comfortable jeans and trousers for women",
        icon: "Shirt",
        parentId: womensclothing!.id,
        level: 3,
        sortOrder: 3,
        isActive: true,
        metaTitle: "Women's Jeans & Trousers - Bottom Wear",
        metaDescription:
          "Flattering jeans and trousers in various cuts and styles.",
      },
      {
        name: "Skirts",
        slug: "womens-skirts",
        description: "Elegant skirts for women",
        icon: "Shirt",
        parentId: womensclothing!.id,
        level: 3,
        sortOrder: 4,
        isActive: true,
        metaTitle: "Women's Skirts - Fashion & Style",
        metaDescription: "Trendy skirts for casual and formal occasions.",
      },
      {
        name: "Ethnic Wear",
        slug: "womens-ethnic-wear",
        description: "Traditional and ethnic clothing for women",
        icon: "Shirt",
        parentId: womensclothing!.id,
        level: 3,
        sortOrder: 5,
        isActive: true,
        metaTitle: "Women's Ethnic Wear - Traditional Fashion",
        metaDescription: "Beautiful ethnic and traditional wear for women.",
      },
      {
        name: "Winter Wear",
        slug: "womens-winter-wear",
        description: "Warm winter clothing for women",
        icon: "Snowflake",
        parentId: womensclothing!.id,
        level: 3,
        sortOrder: 6,
        isActive: true,
        metaTitle: "Women's Winter Wear - Coats & Jackets",
        metaDescription: "Stay warm and stylish with our winter collection.",
      },
      {
        name: "Innerwear & Sleepwear",
        slug: "womens-innerwear-sleepwear",
        description: "Comfortable innerwear and sleepwear for women",
        icon: "Shirt",
        parentId: womensclothing!.id,
        level: 3,
        sortOrder: 7,
        isActive: true,
        metaTitle: "Women's Innerwear & Sleepwear - Comfort Wear",
        metaDescription: "Comfortable and stylish innerwear and sleepwear.",
      },

      // Women's Footwear Subcategories
      {
        name: "Casual Shoes",
        slug: "womens-casual-shoes",
        description: "Comfortable casual shoes for women",
        icon: "ShoppingBag",
        parentId: womensfootwear!.id,
        level: 3,
        sortOrder: 1,
        isActive: true,
        metaTitle: "Women's Casual Shoes - Everyday Footwear",
        metaDescription: "Stylish and comfortable casual shoes for daily wear.",
      },
      {
        name: "Formal Shoes",
        slug: "womens-formal-shoes",
        description: "Elegant formal shoes for women",
        icon: "ShoppingBag",
        parentId: womensfootwear!.id,
        level: 3,
        sortOrder: 2,
        isActive: true,
        metaTitle: "Women's Formal Shoes - Professional Footwear",
        metaDescription: "Sophisticated formal shoes for business and events.",
      },
      {
        name: "Heels",
        slug: "womens-heels",
        description: "Stylish heels for women",
        icon: "ShoppingBag",
        parentId: womensfootwear!.id,
        level: 3,
        sortOrder: 3,
        isActive: true,
        metaTitle: "Women's Heels - Fashion Footwear",
        metaDescription: "Elegant heels to elevate your style.",
      },
      {
        name: "Flats",
        slug: "womens-flats",
        description: "Comfortable flat shoes for women",
        icon: "ShoppingBag",
        parentId: womensfootwear!.id,
        level: 3,
        sortOrder: 4,
        isActive: true,
        metaTitle: "Women's Flats - Comfortable Style",
        metaDescription: "Comfortable and stylish flat shoes for all-day wear.",
      },
      {
        name: "Sports Shoes",
        slug: "womens-sports-shoes",
        description: "Athletic shoes for women",
        icon: "Activity",
        parentId: womensfootwear!.id,
        level: 3,
        sortOrder: 5,
        isActive: true,
        metaTitle: "Women's Sports Shoes - Athletic Footwear",
        metaDescription: "Performance sports shoes for active women.",
      },
      {
        name: "Sandals",
        slug: "womens-sandals",
        description: "Fashionable sandals for women",
        icon: "ShoppingBag",
        parentId: womensfootwear!.id,
        level: 3,
        sortOrder: 6,
        isActive: true,
        metaTitle: "Women's Sandals - Summer Footwear",
        metaDescription:
          "Stylish sandals for warm weather and casual occasions.",
      },
      {
        name: "Boots",
        slug: "womens-boots",
        description: "Stylish boots for women",
        icon: "ShoppingBag",
        parentId: womensfootwear!.id,
        level: 3,
        sortOrder: 7,
        isActive: true,
        metaTitle: "Women's Boots - Fashion & Utility",
        metaDescription: "Trendy boots for style and functionality.",
      },

      // Women's Accessories Subcategories
      {
        name: "Jewelry",
        slug: "womens-jewelry",
        description: "Beautiful jewelry for women",
        icon: "Gem",
        parentId: womensaccessories!.id,
        level: 3,
        sortOrder: 1,
        isActive: true,
        metaTitle: "Women's Jewelry - Fashion Accessories",
        metaDescription: "Elegant jewelry to complement your style.",
      },
      {
        name: "Bags & Purses",
        slug: "womens-bags-purses",
        description: "Fashionable bags and purses for women",
        icon: "Briefcase",
        parentId: womensaccessories!.id,
        level: 3,
        sortOrder: 2,
        isActive: true,
        metaTitle: "Women's Bags & Purses - Fashion Accessories",
        metaDescription: "Stylish bags and purses for every occasion.",
      },
      {
        name: "Watches",
        slug: "womens-watches",
        description: "Elegant watches for women",
        icon: "Watch",
        parentId: womensaccessories!.id,
        level: 3,
        sortOrder: 3,
        isActive: true,
        metaTitle: "Women's Watches - Timepiece Collection",
        metaDescription: "Beautiful watches combining style and functionality.",
      },
      {
        name: "Sunglasses",
        slug: "womens-sunglasses",
        description: "Stylish sunglasses for women",
        icon: "Sun",
        parentId: womensaccessories!.id,
        level: 3,
        sortOrder: 4,
        isActive: true,
        metaTitle: "Women's Sunglasses - Designer Eyewear",
        metaDescription: "Fashionable sunglasses for UV protection and style.",
      },
      {
        name: "Scarves & Belts",
        slug: "womens-scarves-belts",
        description: "Fashion scarves and belts for women",
        icon: "Circle",
        parentId: womensaccessories!.id,
        level: 3,
        sortOrder: 5,
        isActive: true,
        metaTitle: "Women's Scarves & Belts - Fashion Accessories",
        metaDescription: "Stylish scarves and belts to complete your look.",
      },

      // Kids Clothing Subcategories
      {
        name: "Baby Clothing (0-2 years)",
        slug: "baby-clothing-0-2",
        description: "Soft and comfortable clothing for babies",
        icon: "Heart",
        parentId: babyclothing!.id,
        level: 3,
        sortOrder: 3,
        isActive: true,
        metaTitle: "Baby Clothing - Newborn & Infant Wear",
        metaDescription:
          "Gentle and comfortable clothing for babies and infants.",
      },
      {
        name: "School Uniforms",
        slug: "school-uniforms",
        description: "Quality school uniforms for children",
        icon: "GraduationCap",
        parentId: babyclothing!.id,
        level: 3,
        sortOrder: 4,
        isActive: true,
        metaTitle: "School Uniforms - Kids Academic Wear",
        metaDescription:
          "Quality school uniforms and academic wear for children.",
      },

      // Home & Kitchen Subcategories
      {
        name: "Kitchen Appliances",
        slug: "kitchen-appliances",
        description: "Essential kitchen appliances and gadgets",
        icon: "ChefHat",
        parentId: furniture!.id,
        level: 3,
        sortOrder: 1,
        isActive: true,
        metaTitle: "Kitchen Appliances - Cooking Essentials",
        metaDescription: "Modern kitchen appliances for efficient cooking.",
      },

      {
        name: "Bedding & Bath",
        slug: "bedding-bath",
        description: "Comfortable bedding and bath essentials",
        icon: "Bed",
        parentId: furniture!.id,
        level: 3,
        sortOrder: 4,
        isActive: true,
        metaTitle: "Bedding & Bath - Home Essentials",
        metaDescription: "Quality bedding and bath accessories for comfort.",
      },
      {
        name: "Storage & Organization",
        slug: "storage-organization",
        description: "Smart storage solutions for home organization",
        icon: "Package",
        parentId: furniture!.id,
        level: 3,
        sortOrder: 5,
        isActive: true,
        metaTitle: "Storage & Organization - Home Solutions",
        metaDescription: "Organize your home with smart storage solutions.",
      },

      // Beauty & Personal Care Subcategories
      {
        name: "Hair Care",
        slug: "hair-care",
        description: "Hair care products and styling tools",
        icon: "Scissors",
        parentId: beautylCare!.id,
        level: 3,
        sortOrder: 3,
        isActive: true,
        metaTitle: "Hair Care - Hair Products & Tools",
        metaDescription: "Professional hair care products for healthy hair.",
      },
      {
        name: "Fragrances",
        slug: "fragrances",
        description: "Premium perfumes and fragrances",
        icon: "Flower",
        parentId: beautylCare!.id,
        level: 3,
        sortOrder: 4,
        isActive: true,
        metaTitle: "Fragrances - Perfumes & Scents",
        metaDescription:
          "Luxurious fragrances and perfumes for every personality.",
      },
      {
        name: "Personal Hygiene",
        slug: "personal-hygiene",
        description: "Essential personal hygiene products",
        icon: "Shield",
        parentId: beautylCare!.id,
        level: 3,
        sortOrder: 5,
        isActive: true,
        metaTitle: "Personal Hygiene - Health & Wellness",
        metaDescription: "Essential hygiene products for daily care.",
      },
    ];

    const insertedSub = await db
      .insert(categories)
      .values(level3Categories)
      .returning();
    console.log(`Created ${insertedSub.length} subcategories`);

    const detailscategoriesLookup = {
      mens: {
        tshirts: insertedSub.find((c) => c.slug === "mens-tshirts-polos")!,
        shirts: insertedSub.find((c) => c.slug === "mens-shirts")!,
        jeans: insertedSub.find((c) => c.slug === "mens-jeans-trousers")!,
        winterWear: insertedSub.find((c) => c.slug === "mens-winter-wear")!,
        innerwear: insertedSub.find(
          (c) => c.slug === "mens-innerwear-sleepwear",
        )!,
      },
      footwear: {
        casualShoes: insertedSub.find((c) => c.slug === "mens-casual-shoes")!,
        formalShoes: insertedSub.find((c) => c.slug === "mens-formal-shoes")!,
        sportsShoes: insertedSub.find((c) => c.slug === "mens-sports-shoes")!,
        sandals: insertedSub.find((c) => c.slug === "mens-sandals-slippers")!,
        boots: insertedSub.find((c) => c.slug === "mens-boots")!,
      },
      accessories: {
        watches: insertedSub.find((c) => c.slug === "mens-watches")!,
        bags: insertedSub.find((c) => c.slug === "mens-bags-wallets")!,
        belts: insertedSub.find((c) => c.slug === "mens-belts")!,
        sunglasses: insertedSub.find((c) => c.slug === "mens-sunglasses")!,
        jewelry: insertedSub.find((c) => c.slug === "mens-jewelry")!,
      },
    };
    // PRODUCT SEEDING
    console.log("🌱 Starting product seeding...");

    const productsData = [
      {
        name: "Classic Cotton T-Shirt",
        slug: "classic-cotton-t-shirt",
        description:
          "A comfortable and breathable cotton t-shirt for everyday wear.",
        price: 24.99,
        comparePrice: 29.99,
        images: [
          "https://images.pexels.com/photos/1656684/pexels-photo-1656684.jpeg",
          "https://images.pexels.com/photos/1124468/pexels-photo-1124468.jpeg",
        ],
        stock: 100,
        primaryCategoryId: mensFashion.id,
        categoryId: mensFashion.id,
        subcategoryId: mensClothing.id,
        detailCategoryId: detailscategoriesLookup.mens.tshirts.id,
        vendorId: defaultVendor.id,
        featured: true,
        isNew: true,
        sku: "TS-001",
        approvalStatus: "approved",
        variants: [
          {
            color: "White",
            size: "S",
            stock: 30,
            sku: "TS-001-WS",
            image:
              "https://images.pexels.com/photos/1656684/pexels-photo-1656684.jpeg",
          },
          {
            color: "White",
            size: "M",
            stock: 30,
            sku: "TS-001-WM",
            image:
              "https://images.pexels.com/photos/1656684/pexels-photo-1656684.jpeg",
          },
          {
            color: "White",
            size: "L",
            stock: 20,
            sku: "TS-001-WL",
            image:
              "https://images.pexels.com/photos/1656684/pexels-photo-1656684.jpeg",
          },
          {
            color: "Black",
            size: "S",
            stock: 30,
            sku: "TS-001-BS",
            image:
              "https://images.pexels.com/photos/1124468/pexels-photo-1124468.jpeg",
          },
          {
            color: "Black",
            size: "M",
            stock: 30,
            sku: "TS-001-BM",
            image:
              "https://images.pexels.com/photos/1124468/pexels-photo-1124468.jpeg",
          },
          {
            color: "Black",
            size: "L",
            stock: 20,
            sku: "TS-001-BL",
            image:
              "https://images.pexels.com/photos/1124468/pexels-photo-1124468.jpeg",
          },
        ],
      },
      {
        name: "Casual Polo Shirt",
        slug: "casual-polo-shirt",
        description: "A classic polo shirt for a smart casual look.",
        price: 34.99,
        comparePrice: 39.99,
        images: [
          "https://images.pexels.com/photos/428340/pexels-photo-428340.jpeg",
          "https://images.pexels.com/photos/1192601/pexels-photo-1192601.jpeg",
        ],
        stock: 85,
        primaryCategoryId: mensFashion.id,
        categoryId: mensFashion.id,
        subcategoryId: mensClothing.id,
        detailCategoryId: detailscategoriesLookup.mens.shirts.id,
        vendorId: defaultVendor.id,
        featured: true,
        isNew: false,
        sku: "PS-001",
        approvalStatus: "approved",
        variants: [
          {
            color: "Navy",
            size: "S",
            stock: 15,
            sku: "PS-001-NS",
            image:
              "https://images.pexels.com/photos/428340/pexels-photo-428340.jpeg",
          },
          {
            color: "Navy",
            size: "M",
            stock: 20,
            sku: "PS-001-NM",
            image:
              "https://images.pexels.com/photos/428340/pexels-photo-428340.jpeg",
          },
          {
            color: "Navy",
            size: "L",
            stock: 15,
            sku: "PS-001-NL",
            image:
              "https://images.pexels.com/photos/428340/pexels-photo-428340.jpeg",
          },
          {
            color: "Red",
            size: "S",
            stock: 10,
            sku: "PS-001-RS",
            image:
              "https://images.pexels.com/photos/1192601/pexels-photo-1192601.jpeg",
          },
          {
            color: "Red",
            size: "M",
            stock: 15,
            sku: "PS-001-RM",
            image:
              "https://images.pexels.com/photos/1192601/pexels-photo-1192601.jpeg",
          },
          {
            color: "Red",
            size: "L",
            stock: 10,
            sku: "PS-001-RL",
            image:
              "https://images.pexels.com/photos/1192601/pexels-photo-1192601.jpeg",
          },
        ],
      },
      {
        name: "Winter Parka Jacket",
        slug: "winter-parka-jacket",
        description:
          "A warm and waterproof jacket for cold weather conditions.",
        price: 149.99,
        comparePrice: 189.99,
        images: [
          "https://images.pexels.com/photos/1183266/pexels-photo-1183266.jpeg",
          "https://images.pexels.com/photos/1787235/pexels-photo-1787235.jpeg",
        ],
        stock: 50,
        primaryCategoryId: mensFashion.id,
        categoryId: mensFashion.id,
        subcategoryId: mensClothing.id,
        detailCategoryId: detailscategoriesLookup.mens.winterWear.id,
        vendorId: defaultVendor.id,
        featured: true,
        isNew: true,
        sku: "WJ-001",
        approvalStatus: "approved",
        variants: [
          {
            color: "Green",
            size: "S",
            stock: 10,
            sku: "WJ-001-GS",
            image:
              "https://images.pexels.com/photos/1183266/pexels-photo-1183266.jpeg",
          },
          {
            color: "Green",
            size: "M",
            stock: 15,
            sku: "WJ-001-GM",
            image:
              "https://images.pexels.com/photos/1183266/pexels-photo-1183266.jpeg",
          },
          {
            color: "Green",
            size: "L",
            stock: 10,
            sku: "WJ-001-GL",
            image:
              "https://images.pexels.com/photos/1183266/pexels-photo-1183266.jpeg",
          },
          {
            color: "Black",
            size: "S",
            stock: 10,
            sku: "WJ-001-BS",
            image:
              "https://images.pexels.com/photos/1787235/pexels-photo-1787235.jpeg",
          },
          {
            color: "Black",
            size: "M",
            stock: 15,
            sku: "WJ-001-BM",
            image:
              "https://images.pexels.com/photos/1787235/pexels-photo-1787235.jpeg",
          },
          {
            color: "Black",
            size: "L",
            stock: 10,
            sku: "WJ-001-BL",
            image:
              "https://images.pexels.com/photos/1787235/pexels-photo-1787235.jpeg",
          },
        ],
      },
      {
        name: "Linen Summer Shirt",
        slug: "linen-summer-shirt",
        description: "A lightweight linen shirt perfect for hot summer days.",
        price: 45.99,
        comparePrice: 55.99,
        images: [
          "https://images.pexels.com/photos/3761521/pexels-photo-3761521.jpeg",
          "https://images.pexels.com/photos/6501748/pexels-photo-6501748.jpeg",
        ],
        stock: 65,
        primaryCategoryId: mensFashion.id,
        categoryId: mensFashion.id,
        subcategoryId: mensClothing.id,
        detailCategoryId: detailscategoriesLookup.mens.shirts.id,
        vendorId: defaultVendor.id,
        featured: false,
        isNew: true,
        sku: "LS-001",
        approvalStatus: "approved",
        variants: [
          {
            color: "White",
            size: "S",
            stock: 15,
            sku: "LS-001-WS",
            image:
              "https://images.pexels.com/photos/3761521/pexels-photo-3761521.jpeg",
          },
          {
            color: "White",
            size: "M",
            stock: 20,
            sku: "LS-001-WM",
            image:
              "https://images.pexels.com/photos/3761521/pexels-photo-3761521.jpeg",
          },
          {
            color: "White",
            size: "L",
            stock: 15,
            sku: "LS-001-WL",
            image:
              "https://images.pexels.com/photos/3761521/pexels-photo-3761521.jpeg",
          },
          {
            color: "Beige",
            size: "S",
            stock: 15,
            sku: "LS-001-BS",
            image:
              "https://images.pexels.com/photos/6501748/pexels-photo-6501748.jpeg",
          },
          {
            color: "Beige",
            size: "M",
            stock: 20,
            sku: "LS-001-BM",
            image:
              "https://images.pexels.com/photos/6501748/pexels-photo-6501748.jpeg",
          },
          {
            color: "Beige",
            size: "L",
            stock: 15,
            sku: "LS-001-BL",
            image:
              "https://images.pexels.com/photos/6501748/pexels-photo-6501748.jpeg",
          },
        ],
      },
      {
        name: "Hooded Sweatshirt",
        slug: "hooded-sweatshirt",
        description: "A comfortable hoodie for casual outings and lounging.",
        price: 39.99,
        comparePrice: 49.99,
        images: [
          "https://images.pexels.com/photos/1183266/pexels-photo-1183266.jpeg",
          "https://images.pexels.com/photos/6311475/pexels-photo-6311475.jpeg",
        ],
        stock: 90,
        primaryCategoryId: mensFashion.id,
        categoryId: mensFashion.id,
        subcategoryId: mensClothing.id,
        detailCategoryId: detailscategoriesLookup.mens.winterWear.id,
        vendorId: defaultVendor.id,
        featured: false,
        isNew: false,
        sku: "HS-001",
        approvalStatus: "approved",
        variants: [
          {
            color: "Gray",
            size: "S",
            stock: 20,
            sku: "HS-001-GS",
            image:
              "https://images.pexels.com/photos/1183266/pexels-photo-1183266.jpeg",
          },
          {
            color: "Gray",
            size: "M",
            stock: 25,
            sku: "HS-001-GM",
            image:
              "https://images.pexels.com/photos/1183266/pexels-photo-1183266.jpeg",
          },
          {
            color: "Gray",
            size: "L",
            stock: 15,
            sku: "HS-001-GL",
            image:
              "https://images.pexels.com/photos/1183266/pexels-photo-1183266.jpeg",
          },
          {
            color: "Black",
            size: "S",
            stock: 20,
            sku: "HS-001-BS",
            image:
              "https://images.pexels.com/photos/6311475/pexels-photo-6311475.jpeg",
          },
          {
            color: "Black",
            size: "M",
            stock: 25,
            sku: "HS-001-BM",
            image:
              "https://images.pexels.com/photos/6311475/pexels-photo-6311475.jpeg",
          },
          {
            color: "Black",
            size: "L",
            stock: 15,
            sku: "HS-001-BL",
            image:
              "https://images.pexels.com/photos/6311475/pexels-photo-6311475.jpeg",
          },
        ],
      },
      {
        name: "Cargo Pants",
        slug: "cargo-pants",
        description:
          "Durable cargo pants with multiple pockets for practical wear.",
        price: 54.99,
        comparePrice: 64.99,
        images: [
          "https://images.pexels.com/photos/6311694/pexels-photo-6311694.jpeg",
          "https://images.pexels.com/photos/4210852/pexels-photo-4210852.jpeg",
        ],
        stock: 70,
        primaryCategoryId: mensFashion.id,
        categoryId: mensFashion.id,
        subcategoryId: mensClothing.id,
        detailCategoryId: detailscategoriesLookup.mens.jeans.id,
        vendorId: defaultVendor.id,
        featured: false,
        isNew: true,
        sku: "CP-001",
        approvalStatus: "approved",
        variants: [
          {
            color: "Khaki",
            size: "30",
            stock: 15,
            sku: "CP-001-K30",
            image:
              "https://images.pexels.com/photos/6311694/pexels-photo-6311694.jpeg",
          },
          {
            color: "Khaki",
            size: "32",
            stock: 20,
            sku: "CP-001-K32",
            image:
              "https://images.pexels.com/photos/6311694/pexels-photo-6311694.jpeg",
          },
          {
            color: "Khaki",
            size: "34",
            stock: 15,
            sku: "CP-001-K34",
            image:
              "https://images.pexels.com/photos/6311694/pexels-photo-6311694.jpeg",
          },
          {
            color: "Olive",
            size: "30",
            stock: 15,
            sku: "CP-001-O30",
            image:
              "https://images.pexels.com/photos/4210852/pexels-photo-4210852.jpeg",
          },
          {
            color: "Olive",
            size: "32",
            stock: 20,
            sku: "CP-001-O32",
            image:
              "https://images.pexels.com/photos/4210852/pexels-photo-4210852.jpeg",
          },
          {
            color: "Olive",
            size: "34",
            stock: 15,
            sku: "CP-001-O34",
            image:
              "https://images.pexels.com/photos/4210852/pexels-photo-4210852.jpeg",
          },
        ],
      },
      {
        name: "Merino Wool Sweater",
        slug: "merino-wool-sweater",
        description:
          "A premium merino wool sweater that offers warmth without bulk.",
        price: 89.99,
        comparePrice: 109.99,
        images: [
          "https://images.pexels.com/photos/28259752/pexels-photo-28259752/free-photo-of-stack-of-cozy-folded-knitted-sweaters-in-soft-light.jpeg",
        ],
        stock: 45,
        primaryCategoryId: mensFashion.id,
        categoryId: mensFashion.id,
        subcategoryId: mensClothing.id,
        detailCategoryId: detailscategoriesLookup.mens.winterWear.id,
        vendorId: defaultVendor.id,
        featured: true,
        isNew: false,
        sku: "MS-001",
        approvalStatus: "approved",
        variants: [
          {
            color: "Navy",
            size: "S",
            stock: 10,
            sku: "MS-001-NS",
            image:
              "https://images.pexels.com/photos/28259752/pexels-photo-28259752/free-photo-of-stack-of-cozy-folded-knitted-sweaters-in-soft-light.jpeg",
          },
          {
            color: "Navy",
            size: "M",
            stock: 15,
            sku: "MS-001-NM",
            image:
              "https://images.pexels.com/photos/28259752/pexels-photo-28259752/free-photo-of-stack-of-cozy-folded-knitted-sweaters-in-soft-light.jpeg",
          },
          {
            color: "Navy",
            size: "L",
            stock: 10,
            sku: "MS-001-NL",
            image:
              "https://images.pexels.com/photos/28259752/pexels-photo-28259752/free-photo-of-stack-of-cozy-folded-knitted-sweaters-in-soft-light.jpeg",
          },
          {
            color: "Burgundy",
            size: "S",
            stock: 10,
            sku: "MS-001-BS",
            image:
              "https://images.pexels.com/photos/28259752/pexels-photo-28259752/free-photo-of-stack-of-cozy-folded-knitted-sweaters-in-soft-light.jpeg",
          },
          {
            color: "Burgundy",
            size: "M",
            stock: 15,
            sku: "MS-001-BM",
            image:
              "https://images.pexels.com/photos/28259752/pexels-photo-28259752/free-photo-of-stack-of-cozy-folded-knitted-sweaters-in-soft-light.jpeg",
          },
          {
            color: "Burgundy",
            size: "L",
            stock: 10,
            sku: "MS-001-BL",
            image:
              "https://images.pexels.com/photos/28259752/pexels-photo-28259752/free-photo-of-stack-of-cozy-folded-knitted-sweaters-in-soft-light.jpeg",
          },
        ],
      },
    ];

    // Insert products in batches
    const batchSize = 10;
    let insertedProducts = [];

    // for (let i = 0; i < productsData.length; i += batchSize) {
    //   const batch = productsData.slice(i, i + batchSize);
    //   const batchResult = await db.insert(products).values(batch).returning();
    //   insertedProducts.push(...batchResult);

    //   // Extract variants before inserting product
    //   // const pro = productsData[i];
    //   // console.log("VARIENT ", pro);
    //   // const variants = pro.variants ? pro.variants : [];

    //   // // Insert variants for this product
    //   // if (variants.length > 0) {
    //   //   for (const variant of variants) {
    //   //     await db.insert(productVariants).values({
    //   //       productId: batchResult.id,
    //   //       name: variant.color,
    //   //       image: variant.image,
    //   //       options: [
    //   //         variant.size,
    //   //         variant.stock.toString(),
    //   //         pro.price.toString(),
    //   //         variant.sku,
    //   //       ],
    //   //     });
    //   //   }
    //   //   console.log(`Added ${variants.length} variants for ${pro.name}`);
    //   // }
    // }
    for (const productData of productsData) {
      // Extract variants before inserting product
      const variants = productData.variants;
      // Fix column name from category_id to categoryId
      const [product] = await db
        .insert(products)
        .values(productData)
        .returning();
      console.log(`Created product: ${product.name}`);

      // Insert variants for this product
      if (variants.length > 0) {
        for (const variant of variants) {
          await db.insert(productVariants).values({
            productId: product.id,
            name: variant.color,
            images: [variant.image] || [],
            stock: variant.stock,
            sku: variant.sku || "",
            size: variant.size || "",
            color: variant.color || "",
            options: [
              variant.size,
              variant.stock.toString(),
              product.price.toString(),
              variant.sku,
              variant.image,
            ],
          });
        }
        console.log(`Added ${variants.length} variants for ${product.name}`);
      }
    }

    console.log(`✅ Created ${insertedProducts.length} products`);

    console.log("✅ Complete database seeding finished successfully!");
    console.log(`Total products created: ${insertedProducts.length}`);

    return {
      categories: {
        primary: insertedPrimary,
        main: insertedLevel2,
        subcategories: insertedSub,
      },
      products: insertedProducts,
      vendor: defaultVendor,
    };
  } catch (error) {
    console.error("❌ Error in complete database seeding:", error);
    throw error;
  }
}
