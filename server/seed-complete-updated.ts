import { db } from "./db.js";
import { categories, products, vendors, users, productVariants } from "../shared/schema.js";
import { hash } from "bcrypt";

export async function seedCompleteDatabase() {
  console.log("🌱 Starting complete database seeding...");

  try {
    // Clear existing data in correct order (respecting foreign key constraints)
    console.log("Clearing dependent tables...");
    
    // Clear tables that reference vendor_earnings
    await db.execute(`DELETE FROM payout_items;`);
    
    // Clear tables that reference order_items
    await db.execute(`DELETE FROM vendor_earnings;`);
    await db.execute(`DELETE FROM shipment_items;`);
    
    // Clear payment_transactions (references orders)
    await db.execute(`DELETE FROM payment_transactions;`);
    
    // Clear orders table (references coupons)
    await db.execute(`DELETE FROM orders;`);
    
    // Clear tables that reference products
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
    
    // Clear vendor-related tables before clearing vendors
    await db.execute(`DELETE FROM vendor_payment_settings;`);
    await db.execute(`DELETE FROM commission_settings;`);
    await db.execute(`DELETE FROM commission_history;`);
    await db.execute(`DELETE FROM vendor_payouts;`);
    
    // Clear vendors table
    await db.delete(vendors);
    
    console.log("Cleared existing data from all product-related tables");

    // Create default vendor first
    const [defaultVendor] = await db.insert(vendors).values({
      name: "StyleHub Store",
      slug: "stylehub-store",
      description: "Official StyleHub marketplace vendor",
      email: "vendor@stylehub.com",
      phone: "+1234567890",
      status: "active",
      commissionRate: 10,
      verificationStatus: "verified",
    }).returning();
    console.log("Created default vendor");

    // CATEGORY HIERARCHY SEEDING
    
    // Level 0: Primary Categories
    const [mensFashion] = await db.insert(categories).values({
      name: "Men's Fashion",
      slug: "mens-fashion",
      description: "Complete fashion collection for men",
      icon: "UserCircle",
      level: 0,
      parentId: null,
      sortOrder: 1,
      isActive: true,
      metaTitle: "Men's Fashion - Clothing, Shoes & Accessories",
      metaDescription: "Discover the latest trends in men's fashion including clothing, footwear, and accessories."
    }).returning();

    const [womensFashion] = await db.insert(categories).values({
      name: "Women's Fashion",
      slug: "womens-fashion", 
      description: "Trendy and elegant fashion for women",
      icon: "User",
      level: 0,
      parentId: null,
      sortOrder: 2,
      isActive: true,
      metaTitle: "Women's Fashion - Clothing, Shoes & Accessories",
      metaDescription: "Explore women's fashion with the latest styles in clothing, shoes, and accessories."
    }).returning();

    const [kidsBaby] = await db.insert(categories).values({
      name: "Kids & Baby",
      slug: "kids-baby",
      description: "Adorable fashion and essentials for children",
      icon: "Baby",
      level: 0,
      parentId: null,
      sortOrder: 3,
      isActive: true,
      metaTitle: "Kids & Baby Fashion - Clothing & Accessories",
      metaDescription: "Quality fashion and essentials for kids and babies of all ages."
    }).returning();

    const [sportsFitness] = await db.insert(categories).values({
      name: "Sports & Fitness",
      slug: "sports-fitness",
      description: "Athletic wear and fitness equipment",
      icon: "Dumbbell",
      level: 0,
      parentId: null,
      sortOrder: 4,
      isActive: true,
      metaTitle: "Sports & Fitness - Athletic Wear & Equipment",
      metaDescription: "High-quality sports and fitness gear for all your athletic needs."
    }).returning();

    const [homeLiving] = await db.insert(categories).values({
      name: "Home & Living",
      slug: "home-living",
      description: "Home decor and living essentials",
      icon: "Home",
      level: 0,
      parentId: null,
      sortOrder: 5,
      isActive: true,
      metaTitle: "Home & Living - Decor & Essentials",
      metaDescription: "Transform your home with our collection of decor and living essentials."
    }).returning();

    const [beautyPersonalCare] = await db.insert(categories).values({
      name: "Beauty & Personal Care",
      slug: "beauty-personal-care",
      description: "Beauty products and personal care items",
      icon: "Sparkles",
      level: 0,
      parentId: null,
      sortOrder: 6,
      isActive: true,
      metaTitle: "Beauty & Personal Care - Skincare & Cosmetics",
      metaDescription: "Premium beauty and personal care products for your daily routine."
    }).returning();

    console.log("Created 6 primary categories");

    // Level 1: Main Categories (Subcategories)
    const [mensClothing] = await db.insert(categories).values({
      name: "Clothing",
      slug: "mens-clothing",
      description: "Men's clothing collection",
      icon: "Shirt",
      level: 1,
      parentId: mensFashion.id,
      sortOrder: 1,
      isActive: true,
      metaTitle: "Men's Clothing - Shirts, Pants & More",
      metaDescription: "Complete collection of men's clothing from casual to formal wear."
    }).returning();

    const [mensFootwear] = await db.insert(categories).values({
      name: "Footwear",
      slug: "mens-footwear",
      description: "Men's shoes and footwear",
      icon: "ShoppingBag",
      level: 1,
      parentId: mensFashion.id,
      sortOrder: 2,
      isActive: true,
      metaTitle: "Men's Footwear - Shoes & Sneakers",
      metaDescription: "Stylish and comfortable footwear for men."
    }).returning();

    const [mensAccessories] = await db.insert(categories).values({
      name: "Accessories",
      slug: "mens-accessories",
      description: "Men's accessories and add-ons",
      icon: "Watch",
      level: 1,
      parentId: mensFashion.id,
      sortOrder: 3,
      isActive: true,
      metaTitle: "Men's Accessories - Watches, Belts & More",
      metaDescription: "Complete your look with our men's accessories collection."
    }).returning();

    const [womensClothing] = await db.insert(categories).values({
      name: "Clothing",
      slug: "womens-clothing",
      description: "Women's clothing collection",
      icon: "Shirt",
      level: 1,
      parentId: womensFashion.id,
      sortOrder: 1,
      isActive: true,
      metaTitle: "Women's Clothing - Dresses, Tops & More",
      metaDescription: "Fashionable women's clothing for every occasion."
    }).returning();

    const [womensFootwear] = await db.insert(categories).values({
      name: "Footwear",
      slug: "womens-footwear",
      description: "Women's shoes and footwear",
      icon: "ShoppingBag",
      level: 1,
      parentId: womensFashion.id,
      sortOrder: 2,
      isActive: true,
      metaTitle: "Women's Footwear - Heels, Flats & Boots",
      metaDescription: "Elegant and comfortable footwear for women."
    }).returning();

    const [womensAccessories] = await db.insert(categories).values({
      name: "Accessories",
      slug: "womens-accessories",
      description: "Women's accessories",
      icon: "Heart",
      level: 1,
      parentId: womensFashion.id,
      sortOrder: 3,
      isActive: true,
      metaTitle: "Women's Accessories - Bags, Jewelry & More",
      metaDescription: "Beautiful accessories to complement your style."
    }).returning();

    console.log("Created 6 main categories");

    // Level 3: Detail Categories (skip level 2 for now)
    const [tshirtsPolos] = await db.insert(categories).values({
      name: "T-Shirts & Polos",
      slug: "mens-tshirts-polos",
      description: "Casual t-shirts and polo shirts for men",
      level: 3,
      parentId: mensClothing.id,
      sortOrder: 1,
      isActive: true,
      metaTitle: "Men's T-Shirts & Polos",
      metaDescription: "Comfortable t-shirts and polo shirts for everyday wear."
    }).returning();

    const [jeansAndPants] = await db.insert(categories).values({
      name: "Jeans & Pants",
      slug: "mens-jeans-pants",
      description: "Men's jeans, chinos, and casual pants",
      level: 3,
      parentId: mensClothing.id,
      sortOrder: 2,
      isActive: true,
      metaTitle: "Men's Jeans & Pants",
      metaDescription: "Stylish jeans and pants for every occasion."
    }).returning();

    const [jacketsOuterwear] = await db.insert(categories).values({
      name: "Jackets & Outerwear",
      slug: "mens-jackets-outerwear",
      description: "Men's jackets, coats, and outerwear",
      level: 3,
      parentId: mensClothing.id,
      sortOrder: 3,
      isActive: true,
      metaTitle: "Men's Jackets & Outerwear",
      metaDescription: "Stay warm and stylish with our outerwear collection."
    }).returning();

    const [sneakers] = await db.insert(categories).values({
      name: "Sneakers",
      slug: "mens-sneakers",
      description: "Casual sneakers and athletic shoes",
      level: 3,
      parentId: mensFootwear.id,
      sortOrder: 1,
      isActive: true,
      metaTitle: "Men's Sneakers",
      metaDescription: "Comfortable and stylish sneakers for everyday wear."
    }).returning();

    const [dressShoes] = await db.insert(categories).values({
      name: "Dress Shoes",
      slug: "mens-dress-shoes",
      description: "Formal dress shoes and oxfords",
      level: 3,
      parentId: mensFootwear.id,
      sortOrder: 2,
      isActive: true,
      metaTitle: "Men's Dress Shoes",
      metaDescription: "Elegant formal shoes for professional occasions."
    }).returning();

    const [dresses] = await db.insert(categories).values({
      name: "Dresses",
      slug: "womens-dresses",
      description: "Women's dresses for all occasions",
      level: 3,
      parentId: womensClothing.id,
      sortOrder: 1,
      isActive: true,
      metaTitle: "Women's Dresses",
      metaDescription: "Beautiful dresses for every occasion."
    }).returning();

    const [topsBlouses] = await db.insert(categories).values({
      name: "Tops & Blouses",
      slug: "womens-tops-blouses",
      description: "Women's tops, blouses, and shirts",
      level: 3,
      parentId: womensClothing.id,
      sortOrder: 2,
      isActive: true,
      metaTitle: "Women's Tops & Blouses",
      metaDescription: "Stylish tops and blouses for work and casual wear."
    }).returning();

    const [womensJeansPants] = await db.insert(categories).values({
      name: "Jeans & Pants",
      slug: "womens-jeans-pants",
      description: "Women's jeans, leggings, and pants",
      level: 3,
      parentId: womensClothing.id,
      sortOrder: 3,
      isActive: true,
      metaTitle: "Women's Jeans & Pants",
      metaDescription: "Comfortable and fashionable jeans and pants."
    }).returning();

    console.log("Created 8 detail categories");

    console.log(`Total categories created: 20`);

    // PRODUCT SEEDING with proper 3-level category mapping
    console.log("🌱 Starting product seeding...");

    const productsData = [
      // MEN'S CLOTHING PRODUCTS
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
        detailCategoryId: tshirtsPolos.id,
        vendorId: defaultVendor.id,
        featured: true,
        isNew: true,
        sku: "TS-001",
        approvalStatus: "approved",
        variants: [
          { color: "White", size: "S", stock: 30, sku: "TS-001-WS"},
          { color: "White", size: "M", stock: 30, sku: "TS-001-WM"},
          { color: "White", size: "L", stock: 20, sku: "TS-001-WL"},
          { color: "Black", size: "S", stock: 30, sku: "TS-001-BS"},
          { color: "Black", size: "M", stock: 30, sku: "TS-001-BM"},
          { color: "Black", size: "L", stock: 20, sku: "TS-001-BL"},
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
        detailCategoryId: tshirtsPolos.id,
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
        detailCategoryId: jacketsOuterwear.id,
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
        categoryId: mensClothing.id,
        detailCategoryId: tshirtsPolos.id,
        vendorId: defaultVendor.id,
        featured: false,
        isNew: true,
        sku: "LS-001",
        approvalStatus: "approved",
        variants: [
          { color: "White", size: "S", stock: 15, sku: "LS-001-WS" },
          { color: "White", size: "M", stock: 20, sku: "LS-001-WM" },
          { color: "White", size: "L", stock: 15, sku: "LS-001-WL" },
          { color: "Beige", size: "S", stock: 15, sku: "LS-001-BS" },
          { color: "Beige", size: "M", stock: 20, sku: "LS-001-BM" },
          { color: "Beige", size: "L", stock: 15, sku: "LS-001-BL" },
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
        detailCategoryId: jeansAndPants.id,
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
        name: "Slim Fit Jeans",
        slug: "slim-fit-jeans",
        description: "Stylish and comfortable slim fit jeans for a modern look.",
        price: 49.99,
        comparePrice: 59.99,
        images: [
          "https://images.pexels.com/photos/1598507/pexels-photo-1598507.jpeg",
          "https://images.pexels.com/photos/1404148/pexels-photo-1404148.jpeg",
        ],
        stock: 75,
        primaryCategoryId: mensFashion.id,
        categoryId: mensClothing.id,
        detailCategoryId: jeansAndPants.id,
        vendorId: defaultVendor.id,
        featured: false,
        isNew: true,
        sku: "MJ-002",
        approvalStatus: "approved",
        variants: [
          { color: "Blue", size: "30", stock: 25, sku: "MJ-002-B30" },
          { color: "Blue", size: "32", stock: 25, sku: "MJ-002-B32" },
          { color: "Blue", size: "34", stock: 25, sku: "MJ-002-B34" },
          { color: "Black", size: "30", stock: 25, sku: "MJ-002-BK30" },
          { color: "Black", size: "32", stock: 25, sku: "MJ-002-BK32" },
          { color: "Black", size: "34", stock: 25, sku: "MJ-002-BK34" },
        ],
      },

      // WOMEN'S CLOTHING PRODUCTS
      {
        name: "Floral Summer Dress",
        slug: "floral-summer-dress",
        description: "A lightweight floral dress perfect for warm summer days.",
        price: 39.99,
        comparePrice: 49.99,
        images: [
          "https://images.pexels.com/photos/985635/pexels-photo-985635.jpeg",
          "https://images.pexels.com/photos/4210866/pexels-photo-4210866.jpeg",
        ],
        stock: 50,
        primaryCategoryId: womensFashion.id,
        categoryId: womensClothing.id,
        detailCategoryId: dresses.id,
        vendorId: defaultVendor.id,
        featured: true,
        isNew: true,
        sku: "WD-001",
        approvalStatus: "approved",
        variants: [
          { color: "Blue Floral", size: "XS", stock: 10, sku: "WD-001-BF-XS" },
          { color: "Blue Floral", size: "S", stock: 15, sku: "WD-001-BF-S" },
          { color: "Blue Floral", size: "M", stock: 15, sku: "WD-001-BF-M" },
          { color: "Blue Floral", size: "L", stock: 10, sku: "WD-001-BF-L" },
        ],
      },
      {
        name: "Silk Blouse",
        slug: "silk-blouse",
        description: "An elegant silk blouse that transitions effortlessly from day to night.",
        price: 59.99,
        comparePrice: 79.99,
        images: [
          "https://images.pexels.com/photos/7679720/pexels-photo-7679720.jpeg",
          "https://images.pexels.com/photos/6311449/pexels-photo-6311449.jpeg",
        ],
        stock: 35,
        primaryCategoryId: womensFashion.id,
        categoryId: womensClothing.id,
        detailCategoryId: topsBlouses.id,
        vendorId: defaultVendor.id,
        featured: true,
        isNew: false,
        sku: "WB-001",
        approvalStatus: "approved",
        variants: [
          { color: "White", size: "XS", stock: 5, sku: "WB-001-WXS" },
          { color: "White", size: "S", stock: 10, sku: "WB-001-WS" },
          { color: "White", size: "M", stock: 10, sku: "WB-001-WM" },
          { color: "White", size: "L", stock: 5, sku: "WB-001-WL" },
        ],
      },
      {
        name: "High-Waisted Skinny Jeans",
        slug: "high-waisted-skinny-jeans",
        description: "Flattering high-waisted skinny jeans for a modern look.",
        price: 54.99,
        comparePrice: 64.99,
        images: [
          "https://images.pexels.com/photos/4066118/pexels-photo-4066118.jpeg",
          "https://images.pexels.com/photos/6794891/pexels-photo-6794891.jpeg",
        ],
        stock: 60,
        primaryCategoryId: womensFashion.id,
        categoryId: womensClothing.id,
        detailCategoryId: womensJeansPants.id,
        vendorId: defaultVendor.id,
        featured: false,
        isNew: true,
        sku: "WJ-001",
        approvalStatus: "approved",
        variants: [
          { color: "Blue Denim", size: "25", stock: 10, sku: "WJ-001-BD25" },
          { color: "Blue Denim", size: "26", stock: 15, sku: "WJ-001-BD26" },
          { color: "Blue Denim", size: "27", stock: 10, sku: "WJ-001-BD27" },
          { color: "Blue Denim", size: "28", stock: 15, sku: "WJ-001-BD28" },
        ],
      },

      // FOOTWEAR PRODUCTS
      {
        name: "Classic Running Shoes",
        slug: "classic-running-shoes",
        description: "Comfortable running shoes designed for daily training and jogging.",
        price: 79.99,
        comparePrice: 99.99,
        images: [
          "https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg",
          "https://images.pexels.com/photos/1032110/pexels-photo-1032110.jpeg",
        ],
        stock: 60,
        primaryCategoryId: mensFashion.id,
        categoryId: mensFootwear.id,
        detailCategoryId: sneakers.id,
        vendorId: defaultVendor.id,
        featured: true,
        isNew: true,
        sku: "RS-001",
        approvalStatus: "approved",
        variants: [
          { color: "White/Blue", size: "8", stock: 10, sku: "RS-001-WB8" },
          { color: "White/Blue", size: "9", stock: 15, sku: "RS-001-WB9" },
          { color: "White/Blue", size: "10", stock: 15, sku: "RS-001-WB10" },
          { color: "White/Blue", size: "11", stock: 10, sku: "RS-001-WB11" },
        ],
      },
      {
        name: "Leather Oxford Shoes",
        slug: "leather-oxford-shoes",
        description: "Classic leather Oxford shoes perfect for formal occasions.",
        price: 129.99,
        comparePrice: 159.99,
        images: [
          "https://images.pexels.com/photos/298863/pexels-photo-298863.jpeg",
          "https://images.pexels.com/photos/1598505/pexels-photo-1598505.jpeg",
        ],
        stock: 45,
        primaryCategoryId: mensFashion.id,
        categoryId: mensFootwear.id,
        detailCategoryId: dressShoes.id,
        vendorId: defaultVendor.id,
        featured: true,
        isNew: false,
        sku: "LO-001",
        approvalStatus: "approved",
        variants: [
          { color: "Black", size: "8", stock: 10, sku: "LO-001-B8" },
          { color: "Black", size: "9", stock: 15, sku: "LO-001-B9" },
          { color: "Black", size: "10", stock: 10, sku: "LO-001-B10" },
          { color: "Brown", size: "8", stock: 10, sku: "LO-001-BR8" },
          { color: "Brown", size: "9", stock: 15, sku: "LO-001-BR9" },
          { color: "Brown", size: "10", stock: 10, sku: "LO-001-BR10" },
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
    console.log("✅ Complete database seeding finished successfully!");
    console.log(`Total categories created: 20`);
    console.log(`Total products created: ${totalProductsCreated}`);

    return { 
      categories: 20, 
      products: totalProductsCreated, 
      vendor: defaultVendor.name 
    };

  } catch (error) {
    console.error("❌ Error in complete database seeding:", error);
    throw error;
  }
}