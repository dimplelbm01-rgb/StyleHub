import { db } from './db.js';
import { 
  categories, 
  products, 
  productVariants, 
  vendors 
} from '../shared/schema.js';

export async function seedComprehensiveDatabase() {
  try {
    console.log("🌱 Starting comprehensive database seeding with new product data...");

    // Clear existing data in proper order
    console.log("Clearing dependent tables...");
    await db.execute(`DELETE FROM payout_items;`);
    await db.execute(`DELETE FROM vendor_earnings;`);
    await db.execute(`DELETE FROM commission_history;`);
    await db.execute(`DELETE FROM commission_settings;`);
    await db.execute(`DELETE FROM vendor_payment_settings;`);
    await db.execute(`DELETE FROM vendor_payouts;`);
    await db.execute(`DELETE FROM order_items;`);
    await db.execute(`DELETE FROM reviews;`);
    await db.execute(`DELETE FROM wishlists;`);
    await db.execute(`DELETE FROM cart_items;`);
    await db.execute(`DELETE FROM coupons;`);
    await db.execute(`DELETE FROM product_variants;`);
    
    // Clear products table
    await db.delete(products);
    
    // Clear categories (has self-referencing foreign key)
    await db.delete(categories);
    
    // Clear vendors table
    await db.delete(vendors);
    
    console.log("Cleared existing data from all product-related tables");

    // Create default vendor first
    const [defaultVendor] = await db.insert(vendors).values({
      name: "StyleHub Store",
      slug: "stylehub-store",
      email: "store@stylehub.com",
      description: "Official StyleHub marketplace store",
      isActive: true,
    }).returning();

    // Create category hierarchy
    // Level 0: Primary Categories
    const [mensFashion] = await db.insert(categories).values({
      name: "Men's Fashion",
      slug: "mens-fashion",
      description: "Complete fashion collection for men",
      level: 0,
      sortOrder: 1,
      icon: "UserCircle",
      metaTitle: "Men's Fashion - Clothing, Shoes & Accessories",
      metaDescription: "Discover the latest trends in men's fashion including clothing, footwear, and accessories.",
    }).returning();

    const [womensFashion] = await db.insert(categories).values({
      name: "Women's Fashion",
      slug: "womens-fashion", 
      description: "Complete fashion collection for women",
      level: 0,
      sortOrder: 2,
      icon: "UserCircle",
      metaTitle: "Women's Fashion - Clothing, Shoes & Accessories",
      metaDescription: "Explore the latest trends in women's fashion including clothing, footwear, and accessories.",
    }).returning();

    const [kidsBaby] = await db.insert(categories).values({
      name: "Kids & Baby",
      slug: "kids-baby",
      description: "Fashion and essentials for kids and babies",
      level: 0,
      sortOrder: 3,
      icon: "Baby",
      metaTitle: "Kids & Baby Fashion",
      metaDescription: "Adorable and comfortable clothing for children and babies.",
    }).returning();

    const [sportsFitness] = await db.insert(categories).values({
      name: "Sports & Fitness",
      slug: "sports-fitness",
      description: "Athletic wear and fitness equipment",
      level: 0,
      sortOrder: 4,
      icon: "Dumbbell",
      metaTitle: "Sports & Fitness Gear",
      metaDescription: "High-quality sportswear and fitness equipment for active lifestyles.",
    }).returning();

    const [homeLiving] = await db.insert(categories).values({
      name: "Home & Living",
      slug: "home-living",
      description: "Home decor and lifestyle products",
      level: 0,
      sortOrder: 5,
      icon: "Home",
      metaTitle: "Home & Living Essentials",
      metaDescription: "Transform your space with our home decor and lifestyle collection.",
    }).returning();

    const [beautyPersonalCare] = await db.insert(categories).values({
      name: "Beauty & Personal Care",
      slug: "beauty-personal-care",
      description: "Beauty products and personal care items",
      level: 0,
      sortOrder: 6,
      icon: "Sparkles",
      metaTitle: "Beauty & Personal Care Products",
      metaDescription: "Premium beauty and personal care products for your daily routine.",
    }).returning();

    console.log("Created 6 primary categories");

    // Level 1: Main Categories
    const [mensClothing] = await db.insert(categories).values({
      name: "Clothing",
      slug: "mens-clothing",
      description: "Men's clothing collection",
      parentId: mensFashion.id,
      level: 1,
      sortOrder: 1,
      icon: "Shirt",
      metaTitle: "Men's Clothing - Shirts, Pants & More",
      metaDescription: "Complete collection of men's clothing from casual to formal wear.",
    }).returning();

    const [mensFootwear] = await db.insert(categories).values({
      name: "Footwear",
      slug: "mens-footwear",
      description: "Men's shoes and footwear",
      parentId: mensFashion.id,
      level: 1,
      sortOrder: 2,
      icon: "FootprintsIcon",
      metaTitle: "Men's Footwear - Shoes & Sneakers",
      metaDescription: "Stylish and comfortable footwear for men.",
    }).returning();

    const [mensAccessories] = await db.insert(categories).values({
      name: "Accessories",
      slug: "mens-accessories",
      description: "Men's accessories and fashion items",
      parentId: mensFashion.id,
      level: 1,
      sortOrder: 3,
      icon: "Watch",
      metaTitle: "Men's Accessories - Watches, Bags & More",
      metaDescription: "Complete your look with our men's accessories collection.",
    }).returning();

    const [womensClothing] = await db.insert(categories).values({
      name: "Clothing",
      slug: "womens-clothing",
      description: "Women's clothing collection",
      parentId: womensFashion.id,
      level: 1,
      sortOrder: 1,
      icon: "Shirt",
      metaTitle: "Women's Clothing - Dresses, Tops & More",
      metaDescription: "Elegant and trendy clothing for women.",
    }).returning();

    const [womensFootwear] = await db.insert(categories).values({
      name: "Footwear",
      slug: "womens-footwear",
      description: "Women's shoes and footwear",
      parentId: womensFashion.id,
      level: 1,
      sortOrder: 2,
      icon: "FootprintsIcon",
      metaTitle: "Women's Footwear - Heels, Flats & Sneakers",
      metaDescription: "Stylish footwear collection for women.",
    }).returning();

    const [womensAccessories] = await db.insert(categories).values({
      name: "Accessories",
      slug: "womens-accessories",
      description: "Women's accessories and fashion items",
      parentId: womensFashion.id,
      level: 1,
      sortOrder: 3,
      icon: "HandbagIcon",
      metaTitle: "Women's Accessories - Bags, Jewelry & More",
      metaDescription: "Beautiful accessories to complement your style.",
    }).returning();

    console.log("Created 6 main categories");

    // Level 3: Detail Categories (skipping level 2 as requested)
    const [mensTshirts] = await db.insert(categories).values({
      name: "T-Shirts & Polos",
      slug: "mens-tshirts-polos",
      description: "Casual t-shirts and polo shirts for men",
      parentId: mensClothing.id,
      level: 3,
      sortOrder: 1,
      metaTitle: "Men's T-Shirts & Polos",
      metaDescription: "Comfortable and stylish t-shirts and polos for everyday wear.",
    }).returning();

    const [mensPants] = await db.insert(categories).values({
      name: "Pants & Trousers",
      slug: "mens-pants-trousers",
      description: "Men's pants, jeans, and trousers",
      parentId: mensClothing.id,
      level: 3,
      sortOrder: 2,
      metaTitle: "Men's Pants & Trousers",
      metaDescription: "Quality pants and trousers for every occasion.",
    }).returning();

    const [mensOuterwear] = await db.insert(categories).values({
      name: "Outerwear & Jackets",
      slug: "mens-outerwear-jackets",
      description: "Men's jackets, coats, and outerwear",
      parentId: mensClothing.id,
      level: 3,
      sortOrder: 3,
      metaTitle: "Men's Outerwear & Jackets",
      metaDescription: "Stay warm and stylish with our outerwear collection.",
    }).returning();

    const [mensRunningShoes] = await db.insert(categories).values({
      name: "Athletic & Running Shoes",
      slug: "mens-athletic-running-shoes",
      description: "Athletic and running shoes for men",
      parentId: mensFootwear.id,
      level: 3,
      sortOrder: 1,
      metaTitle: "Men's Athletic & Running Shoes",
      metaDescription: "High-performance athletic and running shoes.",
    }).returning();

    const [mensCasualShoes] = await db.insert(categories).values({
      name: "Casual Shoes",
      slug: "mens-casual-shoes",
      description: "Casual shoes and sneakers for men",
      parentId: mensFootwear.id,
      level: 3,
      sortOrder: 2,
      metaTitle: "Men's Casual Shoes",
      metaDescription: "Comfortable casual shoes for everyday wear.",
    }).returning();

    const [mensWatches] = await db.insert(categories).values({
      name: "Watches",
      slug: "mens-watches",
      description: "Men's watches and timepieces",
      parentId: mensAccessories.id,
      level: 3,
      sortOrder: 1,
      metaTitle: "Men's Watches",
      metaDescription: "Stylish watches and timepieces for men.",
    }).returning();

    const [womensDresses] = await db.insert(categories).values({
      name: "Dresses",
      slug: "womens-dresses",
      description: "Women's dresses for all occasions",
      parentId: womensClothing.id,
      level: 3,
      sortOrder: 1,
      metaTitle: "Women's Dresses",
      metaDescription: "Beautiful dresses for every occasion.",
    }).returning();

    const [womensActivewear] = await db.insert(categories).values({
      name: "Activewear",
      slug: "womens-activewear",
      description: "Women's activewear and fitness clothing",
      parentId: womensClothing.id,
      level: 3,
      sortOrder: 2,
      metaTitle: "Women's Activewear",
      metaDescription: "High-quality activewear for fitness and sports.",
    }).returning();

    const [womensDressShoes] = await db.insert(categories).values({
      name: "Dress Shoes & Heels",
      slug: "womens-dress-shoes-heels",
      description: "Elegant dress shoes and heels for women",
      parentId: womensFootwear.id,
      level: 3,
      sortOrder: 1,
      metaTitle: "Women's Dress Shoes & Heels",
      metaDescription: "Elegant footwear for special occasions.",
    }).returning();

    const [womensBags] = await db.insert(categories).values({
      name: "Handbags & Purses",
      slug: "womens-handbags-purses",
      description: "Women's handbags, purses, and bags",
      parentId: womensAccessories.id,
      level: 3,
      sortOrder: 1,
      metaTitle: "Women's Handbags & Purses",
      metaDescription: "Stylish handbags and purses for every occasion.",
    }).returning();

    console.log("Created 10 detail categories");
    console.log("Total categories created: 22");

    // Create comprehensive products data
    const productsData = [
      {
        name: "Classic Cotton T-Shirt",
        slug: "classic-cotton-t-shirt",
        description: "A comfortable and breathable cotton t-shirt for everyday wear.",
        price: 24.99,
        comparePrice: 29.99,
        images: [
          "https://images.pexels.com/photos/1656684/pexels-photo-1656684.jpeg",
          "https://images.pexels.com/photos/1124468/pexels-photo-1124468.jpeg",
        ],
        stock: 100,
        primaryCategoryId: mensFashion.id,
        categoryId: mensClothing.id,
        detailCategoryId: mensTshirts.id,
        vendorId: defaultVendor.id,
        featured: true,
        isNew: true,
        sku: "TS-001",
        approvalStatus: "approved",
        variants: [
          { color: "White", size: "S", stock: 30, sku: "TS-001-WS" },
          { color: "White", size: "M", stock: 30, sku: "TS-001-WM" },
          { color: "White", size: "L", stock: 20, sku: "TS-001-WL" },
          { color: "Black", size: "S", stock: 30, sku: "TS-001-BS" },
          { color: "Black", size: "M", stock: 30, sku: "TS-001-BM" },
          { color: "Black", size: "L", stock: 20, sku: "TS-001-BL" },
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
        categoryId: mensClothing.id,
        detailCategoryId: mensTshirts.id,
        vendorId: defaultVendor.id,
        featured: true,
        isNew: false,
        sku: "PS-001",
        approvalStatus: "approved",
        variants: [
          { color: "Navy", size: "S", stock: 15, sku: "PS-001-NS" },
          { color: "Navy", size: "M", stock: 20, sku: "PS-001-NM" },
          { color: "Navy", size: "L", stock: 15, sku: "PS-001-NL" },
          { color: "Red", size: "S", stock: 10, sku: "PS-001-RS" },
          { color: "Red", size: "M", stock: 15, sku: "PS-001-RM" },
          { color: "Red", size: "L", stock: 10, sku: "PS-001-RL" },
        ],
      },
      {
        name: "Winter Parka Jacket",
        slug: "winter-parka-jacket",
        description: "A warm and waterproof jacket for cold weather conditions.",
        price: 149.99,
        comparePrice: 189.99,
        images: [
          "https://images.pexels.com/photos/1183266/pexels-photo-1183266.jpeg",
          "https://images.pexels.com/photos/1787235/pexels-photo-1787235.jpeg",
        ],
        stock: 50,
        primaryCategoryId: mensFashion.id,
        categoryId: mensClothing.id,
        detailCategoryId: mensOuterwear.id,
        vendorId: defaultVendor.id,
        featured: true,
        isNew: true,
        sku: "WJ-001",
        approvalStatus: "approved",
        variants: [
          { color: "Green", size: "S", stock: 10, sku: "WJ-001-GS" },
          { color: "Green", size: "M", stock: 15, sku: "WJ-001-GM" },
          { color: "Green", size: "L", stock: 10, sku: "WJ-001-GL" },
          { color: "Black", size: "S", stock: 10, sku: "WJ-001-BS" },
          { color: "Black", size: "M", stock: 15, sku: "WJ-001-BM" },
          { color: "Black", size: "L", stock: 10, sku: "WJ-001-BL" },
        ],
      },
      {
        name: "Cargo Pants",
        slug: "cargo-pants",
        description: "Durable cargo pants with multiple pockets for practical wear.",
        price: 54.99,
        comparePrice: 64.99,
        images: [
          "https://images.pexels.com/photos/6311694/pexels-photo-6311694.jpeg",
          "https://images.pexels.com/photos/4210852/pexels-photo-4210852.jpeg",
        ],
        stock: 70,
        primaryCategoryId: mensFashion.id,
        categoryId: mensClothing.id,
        detailCategoryId: mensPants.id,
        vendorId: defaultVendor.id,
        featured: false,
        isNew: true,
        sku: "CP-001",
        approvalStatus: "approved",
        variants: [
          { color: "Khaki", size: "30", stock: 15, sku: "CP-001-K30" },
          { color: "Khaki", size: "32", stock: 20, sku: "CP-001-K32" },
          { color: "Khaki", size: "34", stock: 15, sku: "CP-001-K34" },
          { color: "Olive", size: "30", stock: 15, sku: "CP-001-O30" },
          { color: "Olive", size: "32", stock: 20, sku: "CP-001-O32" },
          { color: "Olive", size: "34", stock: 15, sku: "CP-001-O34" },
        ],
      },
      {
        name: "Leather Bomber Jacket",
        slug: "leather-bomber-jacket",
        description: "A classic leather bomber jacket for a rugged and timeless look.",
        price: 199.99,
        comparePrice: 249.99,
        images: [
          "https://images.pexels.com/photos/1336873/pexels-photo-1336873.jpeg",
          "https://images.pexels.com/photos/1018911/pexels-photo-1018911.jpeg",
        ],
        stock: 30,
        primaryCategoryId: mensFashion.id,
        categoryId: mensClothing.id,
        detailCategoryId: mensOuterwear.id,
        vendorId: defaultVendor.id,
        featured: true,
        isNew: true,
        sku: "LBJ-001",
        approvalStatus: "approved",
        variants: [
          { color: "Brown", size: "S", stock: 5, sku: "LBJ-001-BS" },
          { color: "Brown", size: "M", stock: 10, sku: "LBJ-001-BM" },
          { color: "Brown", size: "L", stock: 5, sku: "LBJ-001-BL" },
          { color: "Black", size: "S", stock: 5, sku: "LBJ-001-BKS" },
          { color: "Black", size: "M", stock: 5, sku: "LBJ-001-BKM" },
        ],
      },
      {
        name: "Classic Running Shoes",
        slug: "classic-running-shoes", 
        description: "High-performance running shoes for all terrains.",
        price: 129.99,
        comparePrice: 159.99,
        images: [
          "https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg",
          "https://images.pexels.com/photos/1032110/pexels-photo-1032110.jpeg",
        ],
        stock: 75,
        primaryCategoryId: mensFashion.id,
        categoryId: mensFootwear.id,
        detailCategoryId: mensRunningShoes.id,
        vendorId: defaultVendor.id,
        featured: true,
        isNew: true,
        sku: "RS-001",
        approvalStatus: "approved",
        variants: [
          { color: "Black", size: "9", stock: 20, sku: "RS-001-B9" },
          { color: "Black", size: "10", stock: 25, sku: "RS-001-B10" },
          { color: "Black", size: "11", stock: 20, sku: "RS-001-B11" },
          { color: "White", size: "9", stock: 10, sku: "RS-001-W9" },
        ],
      },
      {
        name: "Athletic Training Shoes",
        slug: "athletic-training-shoes",
        description: "Versatile athletic shoes designed for various training activities.",
        price: 89.99,
        comparePrice: 109.99,
        images: [
          "https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg",
          "https://images.pexels.com/photos/1032110/pexels-photo-1032110.jpeg",
        ],
        stock: 50,
        primaryCategoryId: mensFashion.id,
        categoryId: mensFootwear.id,
        detailCategoryId: mensRunningShoes.id,
        vendorId: defaultVendor.id,
        featured: true,
        isNew: true,
        sku: "ATS-001",
        approvalStatus: "approved",
        variants: [
          { color: "Black/White", size: "8", stock: 10, sku: "ATS-001-BW8" },
          { color: "Black/White", size: "9", stock: 15, sku: "ATS-001-BW9" },
          { color: "Black/White", size: "10", stock: 15, sku: "ATS-001-BW10" },
          { color: "Gray/Blue", size: "9", stock: 10, sku: "ATS-001-GB9" },
        ],
      },
      {
        name: "Casual Sneakers",
        slug: "casual-sneakers",
        description: "Comfortable casual sneakers for everyday wear.",
        price: 79.99,
        comparePrice: 99.99,
        images: [
          "https://images.pexels.com/photos/1032110/pexels-photo-1032110.jpeg",
          "https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg",
        ],
        stock: 60,
        primaryCategoryId: mensFashion.id,
        categoryId: mensFootwear.id,
        detailCategoryId: mensCasualShoes.id,
        vendorId: defaultVendor.id,
        featured: false,
        isNew: false,
        sku: "CS-001",
        approvalStatus: "approved",
        variants: [
          { color: "White", size: "9", stock: 15, sku: "CS-001-W9" },
          { color: "White", size: "10", stock: 20, sku: "CS-001-W10" },
          { color: "White", size: "11", stock: 15, sku: "CS-001-W11" },
          { color: "Gray", size: "9", stock: 10, sku: "CS-001-G9" },
        ],
      },
      {
        name: "Sports Watch",
        slug: "sports-watch",
        description: "Durable sports watch with multiple features.",
        price: 159.99,
        comparePrice: 199.99,
        images: [
          "https://images.pexels.com/photos/393047/pexels-photo-393047.jpeg",
          "https://images.pexels.com/photos/47856/rolex-wrist-watch-clock-gmt-47856.jpeg",
        ],
        stock: 45,
        primaryCategoryId: mensFashion.id,
        categoryId: mensAccessories.id,
        detailCategoryId: mensWatches.id,
        vendorId: defaultVendor.id,
        featured: false,
        isNew: true,
        sku: "SW-001",
        approvalStatus: "approved",
        variants: [
          { color: "Black", size: "One Size", stock: 22, sku: "SW-001-B" },
          { color: "Silver", size: "One Size", stock: 23, sku: "SW-001-S" },
        ],
      },
      {
        name: "Floral Summer Dress",
        slug: "floral-summer-dress",
        description: "A beautiful floral dress perfect for summer occasions.",
        price: 89.99,
        comparePrice: 119.99,
        images: [
          "https://images.pexels.com/photos/1462637/pexels-photo-1462637.jpeg",
          "https://images.pexels.com/photos/1267320/pexels-photo-1267320.jpeg",
        ],
        stock: 50,
        primaryCategoryId: womensFashion.id,
        categoryId: womensClothing.id,
        detailCategoryId: womensDresses.id,
        vendorId: defaultVendor.id,
        featured: true,
        isNew: false,
        sku: "FD-001",
        approvalStatus: "approved",
        variants: [
          { color: "Blue", size: "XS", stock: 10, sku: "FD-001-BXS" },
          { color: "Blue", size: "S", stock: 15, sku: "FD-001-BS" },
          { color: "Blue", size: "M", stock: 15, sku: "FD-001-BM" },
          { color: "Blue", size: "L", stock: 10, sku: "FD-001-BL" },
        ],
      },
      {
        name: "Yoga Leggings",
        slug: "yoga-leggings",
        description: "Comfortable and flexible leggings for yoga and fitness.",
        price: 49.99,
        comparePrice: 69.99,
        images: [
          "https://images.pexels.com/photos/4498155/pexels-photo-4498155.jpeg",
          "https://images.pexels.com/photos/6551415/pexels-photo-6551415.jpeg",
        ],
        stock: 80,
        primaryCategoryId: womensFashion.id,
        categoryId: womensClothing.id,
        detailCategoryId: womensActivewear.id,
        vendorId: defaultVendor.id,
        featured: false,
        isNew: true,
        sku: "YL-001",
        approvalStatus: "approved",
        variants: [
          { color: "Black", size: "XS", stock: 20, sku: "YL-001-BXS" },
          { color: "Black", size: "S", stock: 20, sku: "YL-001-BS" },
          { color: "Black", size: "M", stock: 20, sku: "YL-001-BM" },
          { color: "Black", size: "L", stock: 20, sku: "YL-001-BL" },
        ],
      },
      {
        name: "High Heels",
        slug: "high-heels",
        description: "Elegant high heels for special occasions.",
        price: 149.99,
        comparePrice: 179.99,
        images: [
          "https://images.pexels.com/photos/1240892/pexels-photo-1240892.jpeg",
          "https://images.pexels.com/photos/336372/pexels-photo-336372.jpeg",
        ],
        stock: 35,
        primaryCategoryId: womensFashion.id,
        categoryId: womensFootwear.id,
        detailCategoryId: womensDressShoes.id,
        vendorId: defaultVendor.id,
        featured: true,
        isNew: true,
        sku: "HH-001",
        approvalStatus: "approved",
        variants: [
          { color: "Black", size: "6", stock: 8, sku: "HH-001-B6" },
          { color: "Black", size: "7", stock: 10, sku: "HH-001-B7" },
          { color: "Black", size: "8", stock: 10, sku: "HH-001-B8" },
          { color: "Red", size: "7", stock: 7, sku: "HH-001-R7" },
        ],
      },
      {
        name: "Leather Handbag",
        slug: "leather-handbag",
        description: "Elegant leather handbag perfect for any occasion.",
        price: 199.99,
        comparePrice: 249.99,
        images: [
          "https://images.pexels.com/photos/2661256/pexels-photo-2661256.jpeg",
          "https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg",
        ],
        stock: 25,
        primaryCategoryId: womensFashion.id,
        categoryId: womensAccessories.id,
        detailCategoryId: womensBags.id,
        vendorId: defaultVendor.id,
        featured: true,
        isNew: false,
        sku: "LH-001",
        approvalStatus: "approved",
        variants: [
          { color: "Brown", size: "One Size", stock: 12, sku: "LH-001-BR" },
          { color: "Black", size: "One Size", stock: 13, sku: "LH-001-BL" },
        ],
      },
    ];

    // Insert products in batches
    const batchSize = 5;
    const batches = [];
    for (let i = 0; i < productsData.length; i += batchSize) {
      batches.push(productsData.slice(i, i + batchSize));
    }

    let totalProductsCreated = 0;
    for (let batchIndex = 0; batchIndex < batches.length; batchIndex++) {
      const batch = batches[batchIndex];
      
      for (const productData of batch) {
        const { variants, ...productInfo } = productData;
        
        // Insert product
        const [createdProduct] = await db.insert(products).values(productInfo).returning();
        
        // Insert variants
        if (variants && variants.length > 0) {
          const variantData = variants.map(variant => ({
            productId: createdProduct.id,
            name: `${productInfo.name} - ${variant.color} ${variant.size}`,
            options: [variant.color, variant.size],
            stock: variant.stock,
            sku: variant.sku,
            price: productInfo.price,
          }));
          
          await db.insert(productVariants).values(variantData);
        }
        
        totalProductsCreated++;
      }
      
      console.log(`Inserted batch ${batchIndex + 1} of ${batches.length}`);
    }

    console.log(`✅ Created ${totalProductsCreated} products`);
    console.log("✅ Comprehensive database seeding finished successfully!");
    console.log(`Total categories created: 22`);
    console.log(`Total products created: ${totalProductsCreated}`);

    return { 
      categories: 22, 
      products: totalProductsCreated,
      vendors: 1
    };

  } catch (error) {
    console.error("❌ Error in comprehensive database seeding:", error);
    throw error;
  }
}