import {
  users,
  categories,
  products,
  orders,
  orderItems,
  reviews,
  wishlists,
  carts,
  cartItems,
  coupons,
  vendors,
  vendorPaymentSettings,
  paymentTransactions,
  commissionSettings,
  commissionHistory,
  siteSettings,
  siteConfig,
  vendorEarnings,
  vendorPayouts,
  payoutItems,
  paymentGateways,
  languages,
  translations,
  productVariants,
  adminNotifications,
  makeIntegrations,
  makeAutomations,
  makeExecutionLogs,
  regionalSettings, // Import regionalSettings
  type User,
  type InsertUser,
  type Category,
  type InsertCategory,
  type Product,
  type InsertProduct,
  type Order,
  type InsertOrder,
  type OrderItem,
  type InsertOrderItem,
  type Review,
  type InsertReview,
  type Wishlist,
  type InsertWishlist,
  type Cart,
  type InsertCart,
  type CartItem,
  type InsertCartItem,
  type Coupon,
  type Vendor,
  type InsertVendor,
  type InsertCoupon,
  type PaymentGateway,
  type InsertPaymentGateway,
  type Language,
  type InsertLanguage,
  type Translation,
  type InsertTranslation,
  type VendorPaymentSettings,
  type InsertVendorPaymentSettings,
  type PaymentTransaction,
  type CommissionSettings,
  type InsertCommissionSettings,
  type CommissionHistory,
  type InsertCommissionHistory,
  type VendorEarnings,
  type InsertVendorEarnings,
  type VendorPayouts,
  type InsertVendorPayouts,
  type PayoutItems,
  type InsertPayoutItems,
  type InsertPaymentTransaction,
  type SiteSettings,
  type InsertSiteSettings,
  type SiteConfig,
  type InsertSiteConfig,
  type MakeIntegration,
  type InsertMakeIntegration,
  type MakeAutomation,
  type InsertMakeAutomation,
  type MakeExecutionLog,
  type InsertMakeExecutionLog,
  type AdminNotification,
  type InsertAdminNotification,
  type RegionalSettings,
  store_settings, // Import type for RegionalSettings
} from "@shared/schema";
import {
  eq,
  and,
  or,
  asc,
  desc,
  like,
  gte,
  lte,
  gt,
  ne,
  sql,
} from "drizzle-orm";
import { db, pool } from "./db";
import session from "express-session";
import createMemoryStore from "memorystore";
import connectPg from "connect-pg-simple";
// Remove duplicate CartItem import

const MemoryStore = createMemoryStore(session);
const PostgresSessionStore = connectPg(session);

type NewProductInput = {
  name: string;
  slug: string;
  description?: string;
  price: number;
  comparePrice?: number;
  categoryId?: number;
  images?: string[];
  stock?: number;
  sku?: string;
  featured?: boolean;
  isNew?: boolean;
  rating?: number;
  numReviews?: number;
  createdAt?: Date;
  variants?: any;
};

export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUsers(): Promise<User[]>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, user: Partial<User>): Promise<User | undefined>;
  deleteUser(id: number): Promise<boolean>;

  // Category operations
  getCategories(): Promise<Category[]>;
  getParentCategories(): Promise<Category[]>;
  getAllCategoriesWithHierarchy(): Promise<Category[]>;
  getSubcategories(options?: {
    parentId?: number;
    search?: string;
  }): Promise<Category[]>;
  getCategory(id: number): Promise<Category | undefined>;
  getCategoryBySlug(slug: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;
  updateCategory(
    id: number,
    category: Partial<Category>,
  ): Promise<Category | undefined>;
  deleteCategory(id: number): Promise<boolean>;

  // Product operations
  getProducts(options?: {
    featured?: boolean;
    categoryId?: number | number[];
    subcategoryId?: number | number[];
    detailCategoryId?: number | number[];
    vendorId?: number;
    limit?: number;
    offset?: number;
    search?: string;
    minPrice?: number;
    maxPrice?: number;
    minRating?: number;
    sort?: string;
    isNew?: boolean;
    sale?: boolean;
    discount?: boolean;
    discountRange?: { min: number; max: number };
    gender?: string | string[];
    size?: string | string[];
    color?: string | string[];
    includeAllStatuses?: boolean; // New flag for admin access
    hideOutOfStock?: boolean; // Filter out products with 0 stock
  }): Promise<Product[]>;
  getProduct(id: number): Promise<Product | undefined>;
  getProductBySlug(slug: string): Promise<Product | undefined>;
  getProductWithVariants(
    id: number,
  ): Promise<(Product & { variants?: any[] }) | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(
    id: number,
    product: Partial<Product>,
  ): Promise<Product | undefined>;
  deleteProduct(id: number): Promise<boolean>;

  // Product Variant operations
  getProductVariants(productId: number): Promise<any[]>;
  getProductWithVariants(
    id: number,
  ): Promise<(Product & { variants?: any[] }) | undefined>;
  createProductVariant(variant: any): Promise<any>;
  updateProductVariant(
    id: number,
    variant: Partial<any>,
  ): Promise<any | undefined>;
  deleteProductVariant(id: number): Promise<boolean>;
  updateVariantStock(variantId: number, newStock: number): Promise<boolean>;
  getProductsWithFallback(options?: {
    featured?: boolean;
    categoryId?: number;
    limit?: number;
    offset?: number;
    search?: string;
    minPrice?: number;
    maxPrice?: number;
    sort?: string;
    isNew?: boolean;
    sale?: boolean;
  }): Promise<Product[]>;
  getAvailableSizes(options?: {
    categoryId?: number | number[];
    subcategoryId?: number | number[];
    detailCategoryId?: number | number[];
  }): Promise<string[]>;
  getAvailableDiscountRanges(): Promise<
    { label: string; min: number; max: number }[]
  >;

  // Order operations
  getOrders(userId?: number): Promise<Order[]>;
  getVendorOrders(vendorId: number): Promise<Order[]>;
  getOrder(id: number): Promise<Order | undefined>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrder(id: number, order: Partial<Order>): Promise<Order | undefined>;

  // OrderItem operations
  getOrderItems(orderId: number): Promise<OrderItem[]>;
  createOrderItem(orderItem: InsertOrderItem): Promise<OrderItem>;

  // Review operations
  getReviews(productId?: number): Promise<Review[]>;
  createReview(review: InsertReview): Promise<Review>;

  // Wishlist operations
  getWishlistItems(userId: number): Promise<Wishlist[]>;
  createWishlistItem(wishlist: InsertWishlist): Promise<Wishlist>;
  deleteWishlistItem(userId: number, productId: number): Promise<boolean>;

  // Cart operations
  getCart(
    userId: number | null,
    sessionId: string | null,
  ): Promise<Cart | undefined>;
  createCart(cart: InsertCart): Promise<Cart>;
  updateCart(id: number, updates: Partial<Cart>): Promise<Cart | undefined>;

  // CartItem operations
  getCartItems(cartId: number): Promise<CartItem[]>;
  addCartItem(cartItem: InsertCartItem): Promise<CartItem>;
  updateCartItem(id: number, quantity: number): Promise<CartItem | undefined>;
  deleteCartItem(id: number): Promise<boolean>;
  clearCart(cartId: number): Promise<boolean>;

  // Coupon operations
  getCoupons(): Promise<Coupon[]>;
  getCoupon(id: number): Promise<Coupon | undefined>;
  getCouponByCode(code: string): Promise<Coupon | undefined>;
  getProductCoupons(productId: number): Promise<Coupon[]>;
  createCoupon(coupon: InsertCoupon): Promise<Coupon>;
  updateCoupon(
    id: number,
    coupon: Partial<Coupon>,
  ): Promise<Coupon | undefined>;
  deleteCoupon(id: number): Promise<boolean>;
  validateCoupon(
    code: string,
    productId?: number,
    total?: number,
  ): Promise<Coupon | null>;
  applyCoupon(couponId: number): Promise<boolean>;

  // Vendor operations
  getVendors(): Promise<Vendor[]>;
  getVendor(id: number): Promise<Vendor | undefined>;
  getVendorBySlug(slug: string): Promise<Vendor | undefined>;
  getVendorByEmail(email: string): Promise<Vendor | undefined>;
  getVendorByUserId(userId: number): Promise<Vendor | undefined>;
  createVendor(vendor: InsertVendor): Promise<Vendor>;
  updateVendor(
    id: number,
    vendor: Partial<Vendor>,
  ): Promise<Vendor | undefined>;
  updateStoreSettings(
    id: number,
    storeSettings: Partial<StoreSettings>,
  ): Promise<StoreSettings | undefined>;
  deleteVendor(id: number): Promise<boolean>;

  // Payment Gateway operations
  getPaymentGateways(): Promise<PaymentGateway[]>;
  getPaymentGateway(id: number): Promise<PaymentGateway | undefined>;
  getPaymentGatewayByType(type: string): Promise<PaymentGateway | undefined>;
  getActivePaymentGateways(): Promise<PaymentGateway[]>;
  createPaymentGateway(gateway: InsertPaymentGateway): Promise<PaymentGateway>;
  updatePaymentGateway(
    id: number,
    gateway: Partial<PaymentGateway>,
  ): Promise<PaymentGateway | undefined>;
  deletePaymentGateway(id: number): Promise<boolean>;
  setDefaultPaymentGateway(id: number): Promise<boolean>;

  // Language operations
  getLanguages(): Promise<Language[]>;
  getLanguage(id: number): Promise<Language | undefined>;
  getLanguageByCode(code: string): Promise<Language | undefined>;
  getDefaultLanguage(): Promise<Language | undefined>;
  createLanguage(language: InsertLanguage): Promise<Language>;
  updateLanguage(
    id: number,
    language: Partial<Language>,
  ): Promise<Language | undefined>;
  deleteLanguage(id: number): Promise<boolean>;
  setDefaultLanguage(id: number): Promise<boolean>;

  // Translation operations
  getTranslations(
    languageId: number,
    namespace?: string,
  ): Promise<Translation[]>;
  getTranslation(id: number): Promise<Translation | undefined>;
  getTranslationByKey(
    languageId: number,
    namespace: string,
    key: string,
  ): Promise<Translation | undefined>;
  createTranslation(translation: InsertTranslation): Promise<Translation>;
  updateTranslation(
    id: number,
    translation: Partial<Translation>,
  ): Promise<Translation | undefined>;
  deleteTranslation(id: number): Promise<boolean>;
  importTranslations(
    languageId: number,
    translations: InsertTranslation[],
  ): Promise<Translation[]>;

  // Vendor customer operations
  getVendorCustomers(vendorId: number): Promise<any[]>;
  getCustomerOrdersForVendor(
    customerId: number,
    vendorId: number,
  ): Promise<any[]>;

  // Vendor reviews operations
  getVendorReviews(vendorId: number): Promise<any[]>;

  // Commission settings operations
  getCommissionSettings(): Promise<CommissionSettings[]>;
  getCommissionSetting(id: number): Promise<CommissionSettings | undefined>;
  createCommissionSettings(
    settings: InsertCommissionSettings,
  ): Promise<CommissionSettings>;
  updateCommissionSettings(
    id: number,
    settings: Partial<CommissionSettings>,
  ): Promise<CommissionSettings | undefined>;

  // Commission history operations
  getCommissionHistory(): Promise<CommissionHistory[]>;
  createCommissionHistory(
    history: InsertCommissionHistory,
  ): Promise<CommissionHistory>;

  // Vendor earnings operations
  getVendorEarnings(
    vendorId: number,
    options?: { status?: string; period?: string; limit?: number },
  ): Promise<VendorEarnings[]>;
  getAllVendorEarnings(options?: {
    vendorId?: number;
    status?: string;
    period?: string;
    limit?: number;
  }): Promise<VendorEarnings[]>;
  createVendorEarning(earning: InsertVendorEarnings): Promise<VendorEarnings>;
  updateVendorEarningStatus(
    orderId: number,
    vendorId: number,
    productId: number,
    status: string,
  ): Promise<boolean>;
  getVendorAvailableBalance(vendorId: number): Promise<number>;
  getVendorDeliveredEarnings(vendorId: number): Promise<VendorEarnings[]>;
  getVendorDetailedEarnings(vendorId: number): Promise<any[]>;

  // Vendor payouts operations
  getVendorPayouts(
    vendorId: number,
    options?: { status?: string; limit?: number },
  ): Promise<VendorPayouts[]>;
  getAllPayouts(
    options?: { status?: string; vendorId?: number; limit?: number },
  ): Promise<VendorPayouts[]>;
  createPayoutRequest(
    vendorId: number,
    payoutData: {
      amount: number;
      notes?: string;
      paymentMethod: string;
    },
  ): Promise<VendorPayouts>;
  processPayout(
    payoutId: number,
    processData: {
      transactionReference: string;
      notes?: string;
      processedBy: number;
    },
  ): Promise<VendorPayouts>;
  updateVendorPayout(
    payoutId: number,
    updateData: Partial<VendorPayouts>,
  ): Promise<VendorPayouts>;
  createPayoutItem(itemData: {
    payoutId: number;
    earningId: number;
    amount: number;
  }): Promise<any>;
  getPayoutItems(payoutId: number): Promise<any[]>;
  updateVendorEarning(
    earningId: number,
    updateData: Partial<VendorEarnings>,
  ): Promise<VendorEarnings>;

  // Site settings operations
  getSiteSettings(): Promise<SiteSettings[]>;
  getSiteSetting(key: string): Promise<SiteSettings | undefined>;
  updateSiteSetting(key: string, value: any): Promise<SiteSettings>;
  createSiteSetting(setting: InsertSiteSettings): Promise<SiteSettings>;
  getAllSiteSettings(): Promise<any>;

  // Site configuration operations
  getSiteConfig(): Promise<SiteConfig | undefined>;
  updateSiteConfig(config: Partial<SiteConfig>): Promise<SiteConfig>;
  createSiteConfig(config: InsertSiteConfig): Promise<SiteConfig>;

  // Product Settings methods
  getProductSettings(): Promise<any>;
  createProductSettings(data: any): Promise<any>;
  updateProductSettings(data: any): Promise<any>;

  // Regional Settings methods
  getRegionalSettings(): Promise<any>;
  createRegionalSettings(settingsData: any): Promise<any>;
  updateRegionalSettings(settingsData: any): Promise<any>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private categories: Map<number, Category>;
  private products: Map<number, Product>;
  private orders: Map<number, Order>;
  private orderItems: Map<number, OrderItem>;
  private reviews: Map<number, Review>;
  private wishlists: Map<number, Wishlist>;
  private carts: Map<number, Cart>;
  private cartItems: Map<number, CartItem>;
  private coupons: Map<number, Coupon>;
  private vendors: Map<number, Vendor>;
  private paymentGateways: Map<number, PaymentGateway>;
  private languages: Map<number, Language>;
  private translations: Map<number, Translation>;
  private siteSettings: Map<string, SiteSettings>;
  private siteConfig: SiteConfig | undefined;
  private regionalSettingsData: any | undefined; // For MemStorage only

  // Auto-increment IDs
  private userId: number;
  private categoryId: number;
  private productId: number;
  private orderId: number;
  private orderItemId: number;
  private reviewId: number;
  private wishlistId: number;
  private cartId: number;
  private cartItemId: number;
  private couponId: number;
  private vendorId: number;
  private paymentGatewayId: number;
  private languageId: number;
  private translationId: number;

  sessionStore: any; // Fix the type issue

  constructor() {
    this.users = new Map();
    this.categories = new Map();
    this.products = new Map();
    this.orders = new Map();
    this.orderItems = new Map();
    this.reviews = new Map();
    this.wishlists = new Map();
    this.carts = new Map();
    this.cartItems = new Map();
    this.coupons = new Map();
    this.vendors = new Map();
    this.paymentGateways = new Map();
    this.languages = new Map();
    this.translations = new Map();
    this.siteSettings = new Map();
    this.siteConfig = undefined;
    this.regionalSettingsData = undefined; // Initialize regional settings

    this.userId = 1;
    this.categoryId = 1;
    this.productId = 1;
    this.orderId = 1;
    this.orderItemId = 1;
    this.reviewId = 1;
    this.wishlistId = 1;
    this.cartId = 1;
    this.cartItemId = 1;
    this.couponId = 1;
    this.vendorId = 1;
    this.paymentGatewayId = 1;
    this.languageId = 1;
    this.translationId = 1;

    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000, // prune expired entries every 24h
    });

    // Initialize with sample data
    this.initializeSampleData().catch((error) => {
      console.error("Error initializing sample data:", error);
    });
  }

  private async initializeSampleData() {
    // Create default languages
    const englishLanguage = await this.createLanguage({
      code: "en",
      name: "English",
      isActive: true,
      isDefault: true,
    });

    const frenchLanguage = await this.createLanguage({
      code: "fr",
      name: "French",
      isActive: true,
      isDefault: false,
    });

    const spanishLanguage = await this.createLanguage({
      code: "es",
      name: "Spanish",
      isActive: true,
      isDefault: false,
    });

    // Common translations for English
    const englishTranslations = [
      { namespace: "common", key: "welcome", value: "Welcome to StyleHub" },
      { namespace: "common", key: "search", value: "Search" },
      { namespace: "common", key: "login", value: "Login" },
      { namespace: "common", key: "register", value: "Register" },
      { namespace: "common", key: "cart", value: "Cart" },
      { namespace: "common", key: "wishlist", value: "Wishlist" },
      { namespace: "product", key: "add_to_cart", value: "Add to Cart" },
      { namespace: "product", key: "buy_now", value: "Buy Now" },
      { namespace: "product", key: "out_of_stock", value: "Out of Stock" },
      { namespace: "checkout", key: "checkout", value: "Checkout" },
      { namespace: "checkout", key: "payment", value: "Payment" },
      { namespace: "checkout", key: "shipping", value: "Shipping" },
    ];

    // Import English translations
    for (const translation of englishTranslations) {
      await this.createTranslation({
        languageId: englishLanguage.id,
        namespace: translation.namespace,
        key: translation.key,
        value: translation.value,
      });
    }

    // Common translations for French
    const frenchTranslations = [
      { namespace: "common", key: "welcome", value: "Bienvenue à StyleHub" },
      { namespace: "common", key: "search", value: "Rechercher" },
      { namespace: "common", key: "login", value: "Connexion" },
      { namespace: "common", key: "register", value: "S'inscrire" },
      { namespace: "common", key: "cart", value: "Panier" },
      { namespace: "common", key: "wishlist", value: "Liste de souhaits" },
      { namespace: "product", key: "add_to_cart", value: "Ajouter au panier" },
      { namespace: "product", key: "buy_now", value: "Acheter maintenant" },
      { namespace: "product", key: "out_of_stock", value: "Rupture de stock" },
      { namespace: "checkout", key: "checkout", value: "Commander" },
      { namespace: "checkout", key: "payment", value: "Paiement" },
      { namespace: "checkout", key: "shipping", value: "Expédition" },
    ];

    // Import French translations
    for (const translation of frenchTranslations) {
      await this.createTranslation({
        languageId: frenchLanguage.id,
        namespace: translation.namespace,
        key: translation.key,
        value: translation.value,
      });
    }

    // Common translations for Spanish
    const spanishTranslations = [
      { namespace: "common", key: "welcome", value: "Bienvenido a StyleHub" },
      { namespace: "common", key: "search", value: "Buscar" },
      { namespace: "common", key: "login", value: "Iniciar sesión" },
      { namespace: "common", key: "register", value: "Registrarse" },
      { namespace: "common", key: "cart", value: "Carrito" },
      { namespace: "common", key: "wishlist", value: "Lista de deseos" },
      { namespace: "product", key: "add_to_cart", value: "Añadir al carrito" },
      { namespace: "product", key: "buy_now", value: "Comprar ahora" },
      { namespace: "product", key: "out_of_stock", value: "Agotado" },
      { namespace: "checkout", key: "checkout", value: "Finalizar compra" },
      { namespace: "checkout", key: "payment", value: "Pago" },
      { namespace: "checkout", key: "shipping", value: "Envío" },
    ];

    // Import Spanish translations
    for (const translation of spanishTranslations) {
      await this.createTranslation({
        languageId: spanishLanguage.id,
        namespace: translation.namespace,
        key: translation.key,
        value: translation.value,
      });
    }

    // Create sample vendor
    const sampleVendor = await this.createVendor({
      name: "StyleHub Official",
      slug: "stylehub-official",
      description:
        "The official StyleHub vendor offering premium fashion products.",
      email: "vendor@stylehub.com",
      phone: "555-123-4567",
      website: "https://www.stylehub-vendor.com",
      logo: "https://images.pexels.com/photos/5935232/pexels-photo-5935232.jpeg",
      address: "123 Fashion Ave",
      city: "New York",
      state: "NY",
      zipCode: "10001",
      country: "USA",
      status: "active",
      commissionRate: 10,
      paymentDetails: {},
      verificationStatus: "verified",
    });

    // Create admin user
    const adminUser = await this.createUser({
      username: "admin",
      password: "$2b$10$eMVEp9REl0mEF9XtpCY1/.aSIBdRVxnnAD58C6.xbFfbllqxY5pZK", // 'password'
      email: "admin@stylehub.com",
      firstName: "Admin",
      lastName: "User",
      role: "admin" as any,
    });

    // Create customer user
    const customerUser = await this.createUser({
      username: "customer",
      password: "$2b$10$eMVEp9REl0mEF9XtpCY1/.aSIBdRVxnnAD58C6.xbFfbllqxY5pZK", // 'password'
      email: "customer@example.com",
      firstName: "John",
      lastName: "Doe",
      role: "customer" as any,
    });

    // Create categories
    const clothing = await this.createCategory({
      name: "Clothing",
      slug: "clothing",
      description: "Shop the latest clothing and fashion styles",
      parentId: null,
      image: "https://images.pexels.com/photos/934063/pexels-photo-934063.jpeg",
    });

    const accessories = await this.createCategory({
      name: "Accessories",
      slug: "accessories",
      description: "Complete your look with our range of accessories",
      parentId: null,
      image:
        "https://images.pexels.com/photos/1345082/pexels-photo-1345082.jpeg",
    });

    const shoes = await this.createCategory({
      name: "Shoes",
      slug: "shoes",
      description: "Step out in style with our footwear collection",
      parentId: null,
      image: "https://images.pexels.com/photos/267242/pexels-photo-267242.jpeg",
    });

    // Create sub-categories
    const mensClothing = await this.createCategory({
      name: "Men's Clothing",
      slug: "mens-clothing",
      description: "Stylish options for men",
      parentId: clothing.id,
      image:
        "https://images.pexels.com/photos/1342609/pexels-photo-1342609.jpeg",
    });

    const womensClothing = await this.createCategory({
      name: "Women's Clothing",
      slug: "womens-clothing",
      description: "Fashion-forward selections for women",
      parentId: clothing.id,
      image:
        "https://images.pexels.com/photos/1755428/pexels-photo-1755428.jpeg",
    });

    // Create sample products
    const products = [
      {
        name: "Premium Leather Jacket",
        slug: "premium-leather-jacket",
        description: "A high-quality leather jacket for a timeless look.",
        price: 199.99,
        comparePrice: 249.99,
        images: [
          "https://images.pexels.com/photos/1336873/pexels-photo-1336873.jpeg",
          "https://images.pexels.com/photos/4937222/pexels-photo-4937222.jpeg",
        ],
        stock: 30,
        categoryId: mensClothing.id,
        vendorId: sampleVendor.id,
        featured: true,
        isNew: true,
        sku: "PLJ-001",
      },
      {
        name: "Designer Sunglasses",
        slug: "designer-sunglasses",
        description: "Stylish designer sunglasses to complete your look.",
        price: 129.99,
        comparePrice: 159.99,
        images: [
          "https://images.pexels.com/photos/701877/pexels-photo-701877.jpeg",
          "https://images.pexels.com/photos/947885/pexels-photo-947885.jpeg",
        ],
        stock: 45,
        categoryId: accessories.id,
        vendorId: sampleVendor.id,
        featured: true,
        isNew: true,
        sku: "DS-001",
      },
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
        categoryId: mensClothing.id,
        featured: true,
        isNew: true,
        sku: "TS-001",
      },
      {
        name: "Slim Fit Jeans",
        slug: "slim-fit-jeans",
        description:
          "Stylish and comfortable slim fit jeans for a modern look.",
        price: 49.99,
        comparePrice: 59.99,
        images: [
          "https://images.pexels.com/photos/1598507/pexels-photo-1598507.jpeg",
          "https://images.pexels.com/photos/1404148/pexels-photo-1404148.jpeg",
        ],
        stock: 75,
        categoryId: mensClothing.id,
        featured: false,
        isNew: true,
        sku: "MJ-002",
      },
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
        categoryId: womensClothing.id,
        featured: true,
        isNew: true,
        sku: "WD-001",
      },
      {
        name: "Leather Handbag",
        slug: "leather-handbag",
        description: "A stylish and durable leather handbag for all occasions.",
        price: 89.99,
        comparePrice: 109.99,
        images: [
          "https://images.pexels.com/photos/5706273/pexels-photo-5706273.jpeg",
          "https://images.pexels.com/photos/8148587/pexels-photo-8148587.jpeg",
        ],
        stock: 25,
        categoryId: accessories.id,
        featured: true,
        isNew: false,
        sku: "AB-001",
      },
      {
        name: "Running Sneakers",
        slug: "running-sneakers",
        description:
          "Comfortable athletic shoes designed for running and active lifestyles.",
        price: 79.99,
        comparePrice: 99.99,
        images: [
          "https://images.pexels.com/photos/1456705/pexels-photo-1456705.jpeg",
          "https://images.pexels.com/photos/1598508/pexels-photo-1598508.jpeg",
        ],
        stock: 60,
        categoryId: shoes.id,
        featured: true,
        isNew: true,
        sku: "RS-001",
      },
      {
        name: "Formal Blazer",
        slug: "formal-blazer",
        description:
          "A sophisticated blazer for formal occasions and professional settings.",
        price: 119.99,
        comparePrice: 149.99,
        images: [
          "https://images.pexels.com/photos/6769363/pexels-photo-6769363.jpeg",
          "https://images.pexels.com/photos/6046232/pexels-photo-6046232.jpeg",
        ],
        stock: 40,
        categoryId: mensClothing.id,
        featured: false,
        isNew: false,
        sku: "MB-001",
      },
      {
        name: "Silk Blouse",
        slug: "silk-blouse",
        description:
          "An elegant silk blouse that transitions effortlessly from day to night.",
        price: 59.99,
        comparePrice: 79.99,
        images: [
          "https://images.pexels.com/photos/7679720/pexels-photo-7679720.jpeg",
          "https://images.pexels.com/photos/6311449/pexels-photo-6311449.jpeg",
        ],
        stock: 35,
        categoryId: womensClothing.id,
        featured: true,
        isNew: false,
        sku: "WB-001",
      },
      {
        name: "Stainless Steel Watch",
        slug: "stainless-steel-watch",
        description:
          "A timeless stainless steel watch that adds sophistication to any outfit.",
        price: 129.99,
        comparePrice: 159.99,
        images: [
          "https://images.pexels.com/photos/190819/pexels-photo-190819.jpeg",
          "https://images.pexels.com/photos/266666/pexels-photo-266666.jpeg",
        ],
        stock: 20,
        categoryId: accessories.id,
        featured: true,
        isNew: false,
        sku: "AW-001",
      },
    ];

    // Add products to database
    for (const productData of products) {
      await this.createProduct(productData);
    }
  }

  // User operations
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

   

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find((user) => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.userId++;
    const now = new Date();
    const user: User = { ...insertUser, id, role: "customer", createdAt: now };
    this.users.set(id, user);
    return user;
  }

  async updateUser(
    id: number,
    userData: Partial<User>,
  ): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;

    const updatedUser: User = { ...user, ...userData };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async deleteUser(id: number): Promise<boolean> {
    return this.users.delete(id);
  }

  // Category operations
  async getCategories(): Promise<Category[]> {
    return Array.from(this.categories.values());
  }

  async getParentCategories(): Promise<Category[]> {
    return Array.from(this.categories.values()).filter(
      (category) => category.parentId === null,
    );
  }

  async getAllCategoriesWithHierarchy(): Promise<Category[]> {
    // For MemStorage, this would require a more complex recursive structure
    // For simplicity, returning flat list for now
    return Array.from(this.categories.values());
  }

  async getSubcategories(options?: {
    parentId?: number;
    search?: string;
  }): Promise<Category[]> {
    let results = Array.from(this.categories.values());

    if (options?.parentId !== undefined) {
      results = results.filter(
        (category) => category.parentId === options.parentId,
      );
    }

    if (options?.search) {
      const searchLower = options.search.toLowerCase();
      results = results.filter(
        (category) =>
          category.name.toLowerCase().includes(searchLower) ||
          (category.description &&
            category.description.toLowerCase().includes(searchLower)),
      );
    }

    return results;
  }

  async getCategory(id: number): Promise<Category | undefined> {
    return this.categories.get(id);
  }

  async getCategoryBySlug(slug: string): Promise<Category | undefined> {
    return Array.from(this.categories.values()).find(
      (category) => category.slug === slug,
    );
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const id = this.categoryId++;
    const category: Category = { ...insertCategory, id };
    this.categories.set(id, category);
    return category;
  }

  async updateCategory(
    id: number,
    categoryData: Partial<Category>,
  ): Promise<Category | undefined> {
    const category = this.categories.get(id);
    if (!category) return undefined;

    const updatedCategory: Category = { ...category, ...categoryData };
    this.categories.set(id, updatedCategory);
    return updatedCategory;
  }

  async deleteCategory(id: number): Promise<boolean> {
    return this.categories.delete(id);
  }

  // Product operations
  async getProducts(
    options: {
      featured?: boolean;
      categoryId?: number | number[];
      subcategoryId?: number | number[];
      detailCategoryId?: number | number[];
      vendorId?: number;
      limit?: number;
      offset?: number;
      search?: string;
      minPrice?: number;
      maxPrice?: number;
      minRating?: number;
      sort?: string;
      isNew?: boolean;
      sale?: boolean;
      discount?: boolean;
      discountRange?: { min: number; max: number };
      gender?: string | string[];
      size?: string | string[];
      color?: string | string[];
      includeAllStatuses?: boolean; // New flag for admin access
      hideOutOfStock?: boolean; // Filter out products with 0 stock
    } = {},
  ): Promise<Product[]> {
    let results = Array.from(this.products.values());

    // Filter by vendor ID
    if (options.vendorId !== undefined) {
      results = results.filter(
        (product) => product.vendorId === options.vendorId,
      );
    }

    // Filter by featured
    if (options.featured !== undefined) {
      results = results.filter(
        (product) => product.featured === options.featured,
      );
    }

    // Filter by category
    if (options.categoryId !== undefined) {
      const categoryIds = Array.isArray(options.categoryId)
        ? options.categoryId
        : [options.categoryId];
      results = results.filter((product) =>
        categoryIds.includes(product.categoryId!),
      );
    }

    // Filter by subcategory
    if (options.subcategoryId !== undefined) {
      const subcategoryIds = Array.isArray(options.subcategoryId)
        ? options.subcategoryId
        : [options.subcategoryId];
      results = results.filter((product) =>
        subcategoryIds.includes(product.subcategoryId!),
      );
    }

    // Filter by detail category
    if (options.detailCategoryId !== undefined) {
      const detailCategoryIds = Array.isArray(options.detailCategoryId)
        ? options.detailCategoryId
        : [options.detailCategoryId];
      results = results.filter((product) =>
        detailCategoryIds.includes(product.detailCategoryId!),
      );
    }

    // Filter by search term
    if (options.search) {
      const searchLower = options.search.toLowerCase();
      results = results.filter(
        (product) =>
          product.name.toLowerCase().includes(searchLower) ||
          (product.description &&
            product.description.toLowerCase().includes(searchLower)),
      );
    }

    // Filter by price range
    if (options.minPrice !== undefined) {
      results = results.filter((product) => product.price >= options.minPrice!);
    }

    if (options.maxPrice !== undefined) {
      results = results.filter((product) => product.price <= options.maxPrice!);
    }

    // Filter by new arrivals
    if (options.isNew === true) {
      results = results.filter((product) => product.isNew);
    }

    // Filter by sale items (items with comparePrice > 0 and comparePrice > price)
    if (options.sale === true || options.discount === true) {
      results = results.filter(
        (product) =>
          product.comparePrice && product.comparePrice > product.price,
      );
    }

    // Filter by rating
    if (options.minRating !== undefined) {
      results = results.filter((product) => product.rating >= options.minRating!);
    }

    // Filter by gender (simple keyword check in name/description)
    if (options.gender) {
      const genders = Array.isArray(options.gender) ? options.gender : [options.gender];
      results = results.filter(product => {
        const lowerName = product.name.toLowerCase();
        const lowerDesc = product.description?.toLowerCase() || '';
        return genders.some(gender =>
          gender === 'Men' && (lowerName.includes('men') || lowerDesc.includes('men')) ||
          gender === 'Women' && (lowerName.includes('women') || lowerDesc.includes('women')) ||
          gender === 'Kids' && (lowerName.includes('kids') || lowerDesc.includes('kids'))
        );
      });
    }

    // Filter by size (check variant options)
    if (options.size) {
      const sizes = Array.isArray(options.size) ? options.size : [options.size];
      results = results.filter(product => {
        // This requires accessing actual variant data which is not directly available here.
        // In a real implementation, this would query product variants.
        // For MemStorage, we'll skip this filter or provide a mock implementation.
        return true; // Mock: Assume all products match for now
      });
    }

    // Filter by color (check variant names)
    if (options.color) {
      const colors = Array.isArray(options.color) ? options.color : [options.color];
      results = results.filter(product => {
        // Similar to size, this requires variant data.
        return true; // Mock: Assume all products match for now
      });
    }

    // Filter out out-of-stock products if hideOutOfStock is true
    if (options.hideOutOfStock) {
      results = results.filter((product) => (product.stock || 0) > 0);
    }


    // Sort products
    if (options.sort) {
      switch (options.sort) {
        case "price_asc":
          results.sort((a, b) => a.price - b.price);
          break;
        case "price_desc":
          results.sort((a, b) => b.price - a.price);
          break;
        case "name_asc":
          results.sort((a, b) => a.name.localeCompare(b.name));
          break;
        case "name_desc":
          results.sort((a, b) => b.name.localeCompare(a.name));
          break;
        case "newest":
          results.sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
          );
          break;
        case "rating":
          results.sort((a, b) => (b.rating || 0) - (a.rating || 0));
          break;
      }
    }

    // Apply pagination
    if (options.limit !== undefined) {
      const offset = options.offset || 0;
      results = results.slice(offset, offset + options.limit);
    }

    return results;
  }

  async getProduct(id: number): Promise<Product | undefined> {
    return this.products.get(id);
  }

  async getProductBySlug(slug: string): Promise<Product | undefined> {
    return Array.from(this.products.values()).find(
      (product) => product.slug === slug,
    );
  }

  async getProductWithVariants(
    id: number,
  ): Promise<(Product & { variants?: any[] }) | undefined> {
    const product = this.products.get(id);
    if (!product) return undefined;

    // In MemStorage, variant data isn't stored separately per product.
    // This would need a more complex setup to mimic.
    // For now, return product without variants.
    return { ...product, variants: [] };
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const id = this.productId++;
    const now = new Date();
    const product: Product = {
      ...insertProduct,
      id,
      rating: 0,
      numReviews: 0,
      createdAt: now,
    };
    this.products.set(id, product);
    return product;
  }

  async updateProduct(
    id: number,
    productData: Partial<Product>,
  ): Promise<Product | undefined> {
    const product = this.products.get(id);
    if (!product) return undefined;

    const updatedProduct: Product = { ...product, ...productData };
    this.products.set(id, updatedProduct);
    return updatedProduct;
  }

  async deleteProduct(id: number): Promise<boolean> {
    return this.products.delete(id);
  }

  // For memory storage, this is just an alias to the regular getProducts method
  async getProductsWithFallback(
    options: {
      featured?: boolean;
      categoryId?: number;
      limit?: number;
      offset?: number;
      search?: string;
      minPrice?: number;
      maxPrice?: number;
      sort?: string;
      isNew?: boolean;
      sale?: boolean;
    } = {},
  ): Promise<Product[]> {
    return this.getProducts(options);
  }

  async getAvailableSizes(
    options: {
      categoryId?: number | number[];
      subcategoryId?: number | number[];
      detailCategoryId?: number | number[];
    } = {},
  ): Promise<string[]> {
    // For MemStorage, return empty array since it doesn't store real product variants
    return [];
  }

  async getAvailableDiscountRanges(): Promise<
    { label: string; min: number; max: number }[]
  > {
    // For MemStorage, return empty array since it doesn't store real discount data
    return [];
  }

  // Order operations
  async getOrders(userId?: number): Promise<Order[]> {
    let orders = Array.from(this.orders.values());

    if (userId !== undefined) {
      orders = orders.filter((order) => order.userId === userId);
    }

    return orders;
  }

  async getOrder(id: number): Promise<Order | undefined> {
    return this.orders.get(id);
  }

  async createOrder(insertOrder: InsertOrder): Promise<Order> {
    const id = this.orderId++;
    const now = new Date();
    const order: Order = { ...insertOrder, id, createdAt: now };
    this.orders.set(id, order);
    return order;
  }

  async updateOrder(
    id: number,
    orderData: Partial<Order>,
  ): Promise<Order | undefined> {
    const order = this.orders.get(id);
    if (!order) return undefined;

    const updatedOrder: Order = { ...order, ...orderData };
    this.orders.set(id, updatedOrder);
    return updatedOrder;
  }

  // OrderItem operations
  async getOrderItems(orderId: number): Promise<OrderItem[]> {
    return Array.from(this.orderItems.values()).filter(
      (item) => item.orderId === orderId,
    );
  }

  async createOrderItem(insertOrderItem: InsertOrderItem): Promise<OrderItem> {
    const id = this.orderItemId++;
    const orderItem: OrderItem = { ...insertOrderItem, id };
    this.orderItems.set(id, orderItem);
    return orderItem;
  }

  // Review operations
  async getReviews(productId?: number): Promise<Review[]> {
    let reviews = Array.from(this.reviews.values());

    if (productId !== undefined) {
      reviews = reviews.filter((review) => review.productId === productId);
    }

    return reviews;
  }

  async createReview(insertReview: InsertReview): Promise<Review> {
    const id = this.reviewId++;
    const now = new Date();
    const review: Review = { ...insertReview, id, createdAt: now };
    this.reviews.set(id, review);

    // Update product rating
    const product = this.products.get(insertReview.productId);
    if (product) {
      const productReviews = await this.getReviews(product.id);
      const totalRating = productReviews.reduce(
        (sum, review) => sum + review.rating,
        0,
      );
      const avgRating = totalRating / productReviews.length;

      this.updateProduct(product.id, {
        rating: avgRating,
        numReviews: productReviews.length,
      });
    }

    return review;
  }

  // Wishlist operations
  async getWishlistItems(userId: number): Promise<Wishlist[]> {
    return Array.from(this.wishlists.values()).filter(
      (item) => item.userId === userId,
    );
  }

  async createWishlistItem(insertWishlist: InsertWishlist): Promise<Wishlist> {
    // Check if item already exists
    const exists = Array.from(this.wishlists.values()).find(
      (item) =>
        item.userId === insertWishlist.userId &&
        item.productId === insertWishlist.productId,
    );

    if (exists) return exists;

    const id = this.wishlistId++;
    const wishlistItem: Wishlist = { ...insertWishlist, id };
    this.wishlists.set(id, wishlistItem);
    return wishlistItem;
  }

  async deleteWishlistItem(
    userId: number,
    productId: number,
  ): Promise<boolean> {
    const item = Array.from(this.wishlists.values()).find(
      (item) => item.userId === userId && item.productId === productId,
    );

    if (item) {
      return this.wishlists.delete(item.id);
    }

    return false;
  }

  // Cart operations
  async getCart(
    userId: number | null,
    sessionId: string | null,
  ): Promise<Cart | undefined> {
    let cart: Cart | undefined;

    if (userId) {
      cart = Array.from(this.carts.values()).find(
        (cart) => cart.userId === userId,
      );
    } else if (sessionId) {
      cart = Array.from(this.carts.values()).find(
        (cart) => cart.sessionId === sessionId,
      );
    }

    return cart;
  }

  async createCart(insertCart: InsertCart): Promise<Cart> {
    const id = this.cartId++;
    const now = new Date();
    const cart: Cart = { ...insertCart, id, createdAt: now };
    this.carts.set(id, cart);
    return cart;
  }

  async updateCart(
    id: number,
    updates: Partial<Cart>,
  ): Promise<Cart | undefined> {
    const cart = this.carts.get(id);
    if (!cart) return undefined;

    const updatedCart: Cart = { ...cart, ...updates };
    this.carts.set(id, updatedCart);
    return updatedCart;
  }

  // CartItem operations
  async getCartItems(cartId: number): Promise<CartItem[]> {
    return Array.from(this.cartItems.values()).filter(
      (item) => item.cartId === cartId,
    );
  }

  async getCartItem(id: number): Promise<CartItem | undefined> {
    return this.cartItems.get(id);
  }

  async addCartItem(insertCartItem: InsertCartItem): Promise<CartItem> {
    // Check if item already exists in cart
    const existingItem = Array.from(this.cartItems.values()).find(
      (item) =>
        item.cartId === insertCartItem.cartId &&
        item.productId === insertCartItem.productId,
    );

    if (existingItem) {
      return this.updateCartItem(
        existingItem.id,
        existingItem.quantity + (insertCartItem.quantity || 1),
      ) as Promise<CartItem>;
    }

    const id = this.cartItemId++;
    const cartItem: CartItem = { ...insertCartItem, id };
    this.cartItems.set(id, cartItem);
    return cartItem;
  }

  async updateCartItem(
    id: number,
    quantity: number,
  ): Promise<CartItem | undefined> {
    const cartItem = this.cartItems.get(id);
    if (!cartItem) return undefined;

    const updatedCartItem: CartItem = { ...cartItem, quantity };
    this.cartItems.set(id, updatedCartItem);
    return updatedCartItem;
  }

  async deleteCartItem(id: number): Promise<boolean> {
    return this.cartItems.delete(id);
  }

  async clearCart(cartId: number): Promise<boolean> {
    const cartItems = await this.getCartItems(cartId);
    cartItems.forEach((item) => this.cartItems.delete(item.id));
    return true;
  }

  // Coupon operations
  async getCoupons(): Promise<Coupon[]> {
    return Array.from(this.coupons.values());
  }

  async getCoupon(id: number): Promise<Coupon | undefined> {
    return this.coupons.get(id);
  }

  async getCouponByCode(code: string): Promise<Coupon | undefined> {
    return Array.from(this.coupons.values()).find(
      (coupon) => coupon.code.toLowerCase() === code.toLowerCase(),
    );
  }

  async getProductCoupons(productId: number): Promise<Coupon[]> {
    return Array.from(this.coupons.values()).filter(
      (coupon) => !coupon.productId || coupon.productId === productId,
    );
  }

  async createCoupon(insertCoupon: InsertCoupon): Promise<Coupon> {
    const id = this.couponId++;
    const now = new Date();
    const coupon: Coupon = {
      ...insertCoupon,
      id,
      usageCount: 0,
      active: insertCoupon.active !== undefined ? insertCoupon.active : true,
      createdAt: now,
    };
    this.coupons.set(id, coupon);
    return coupon;
  }

  async updateCoupon(
    id: number,
    couponData: Partial<Coupon>,
  ): Promise<Coupon | undefined> {
    const coupon = this.coupons.get(id);
    if (!coupon) return undefined;

    const updatedCoupon: Coupon = { ...coupon, ...couponData };
    this.coupons.set(id, updatedCoupon);
    return updatedCoupon;
  }

  async deleteCoupon(id: number): Promise<boolean> {
    return this.coupons.delete(id);
  }

  async validateCoupon(
    code: string,
    productId?: number,
    total?: number,
  ): Promise<Coupon | null> {
    const coupon = await this.getCouponByCode(code);

    if (!coupon) return null;

    const now = new Date();

    // Check if coupon is active
    if (!coupon.active) return null;

    // Check if coupon is valid based on dates
    const validFrom = new Date(coupon.validFrom);
    const validTo = new Date(coupon.validTo);

    if (now < validFrom || now > validTo) return null;

    // Check if coupon has reached max usage
    if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit)
      return null;

    // Check if coupon is applicable to the product
    if (coupon.productId && productId && coupon.productId !== productId)
      return null;

    // Check minimum purchase amount
    if (total && coupon.minimumPurchase && total < coupon.minimumPurchase)
      return null;

    return coupon;
  }

  async applyCoupon(couponId: number): Promise<boolean> {
    const coupon = await this.getCoupon(couponId);
    if (!coupon) return false;

    // Increment usage count
    const updatedCoupon = { ...coupon, usageCount: coupon.usageCount + 1 };
    this.coupons.set(couponId, updatedCoupon);

    return true;
  }

  // Vendor operations
  async getVendors(): Promise<Vendor[]> {
    return Array.from(this.vendors.values());
  }

  async getVendor(id: number): Promise<Vendor | undefined> {
    return this.vendors.get(id);
  }

  async getVendorBySlug(slug: string): Promise<Vendor | undefined> {
    return Array.from(this.vendors.values()).find(
      (vendor) => vendor.slug === slug,
    );
  }

  async getVendorByEmail(email: string): Promise<Vendor | undefined> {
    return Array.from(this.vendors.values()).find(
      (vendor) => vendor.email === email,
    );
  }

  async getVendorByUserId(userId: number): Promise<Vendor | undefined> {
    // In MemStorage, this relation isn't explicitly stored, so a lookup would be needed
    // based on user email matching vendor email, or a separate mapping.
    // For simplicity, returning undefined or a mock.
    return undefined;
  }

  async createVendor(insertVendor: InsertVendor): Promise<Vendor> {
    const id = this.vendorId++;
    const now = new Date();
    const vendor: Vendor = { ...insertVendor, id, createdAt: now };
    this.vendors.set(id, vendor);
    return vendor;
  }

  async updateVendor(
    id: number,
    vendorData: Partial<Vendor>,
  ): Promise<Vendor | undefined> {
    const vendor = this.vendors.get(id);
    if (!vendor) return undefined;

    const updatedVendor: Vendor = { ...vendor, ...vendorData };
    this.vendors.set(id, updatedVendor);
    return updatedVendor;
  }

  async deleteVendor(id: number): Promise<boolean> {
    return this.vendors.delete(id);
  }

  // Payment Gateway operations
  async getPaymentGateways(): Promise<PaymentGateway[]> {
    return Array.from(this.paymentGateways.values());
  }

  async getActivePaymentGateways(): Promise<PaymentGateway[]> {
    return Array.from(this.paymentGateways.values()).filter(
      (gateway) => gateway.isActive,
    );
  }

  async getPaymentGateway(id: number): Promise<PaymentGateway | undefined> {
    return this.paymentGateways.get(id);
  }

  async getPaymentGatewayByType(
    type: string,
  ): Promise<PaymentGateway | undefined> {
    return Array.from(this.paymentGateways.values()).find(
      (gateway) => gateway.type === type,
    );
  }

  async createPaymentGateway(
    insertGateway: InsertPaymentGateway,
  ): Promise<PaymentGateway> {
    const id = this.paymentGatewayId++;
    const now = new Date();

    // If this gateway is set as default, set all others to not default
    if (insertGateway.isDefault) {
      for (const gateway of this.paymentGateways.values()) {
        if (gateway.isDefault) {
          gateway.isDefault = false;
          this.paymentGateways.set(gateway.id, gateway);
        }
      }
    }

    const gateway: PaymentGateway = {
      ...insertGateway,
      id,
      createdAt: now,
      updatedAt: now,
    };

    this.paymentGateways.set(id, gateway);
    return gateway;
  }

  async updatePaymentGateway(
    id: number,
    gatewayData: Partial<PaymentGateway>,
  ): Promise<PaymentGateway | undefined> {
    const gateway = this.paymentGateways.get(id);
    if (!gateway) return undefined;

    // If this gateway is being set as default, set all others to not default
    if (gatewayData.isDefault) {
      for (const g of this.paymentGateways.values()) {
        if (g.id !== id && g.isDefault) {
          g.isDefault = false;
          this.paymentGateways.set(g.id, g);
        }
      }
    }

    const updatedGateway: PaymentGateway = {
      ...gateway,
      ...gatewayData,
      updatedAt: new Date(),
    };
    this.paymentGateways.set(id, updatedGateway);
    return updatedGateway;
  }

  async deletePaymentGateway(id: number): Promise<boolean> {
    const gateway = this.paymentGateways.get(id);
    if (!gateway) return false;

    // Don't allow deletion of the default gateway
    if (gateway.isDefault) return false;

    this.paymentGateways.delete(id);
    return true;
  }

  async setDefaultPaymentGateway(id: number): Promise<boolean> {
    const gateway = this.paymentGateways.get(id);
    if (!gateway) return false;

    // Set all gateways to not default
    for (const g of this.paymentGateways.values()) {
      if (g.id !== id && g.isDefault) {
        g.isDefault = false;
        this.paymentGateways.set(g.id, g);
      }
    }

    // Set this gateway as default
    gateway.isDefault = true;
    this.paymentGateways.set(id, gateway);
    return true;
  }

  // Language operations
  async getLanguages(): Promise<Language[]> {
    return Array.from(this.languages.values());
  }

  async getLanguage(id: number): Promise<Language | undefined> {
    return this.languages.get(id);
  }

  async getLanguageByCode(code: string): Promise<Language | undefined> {
    return Array.from(this.languages.values()).find(
      (language) => language.code === code,
    );
  }

  async getDefaultLanguage(): Promise<Language | undefined> {
    return Array.from(this.languages.values()).find(
      (language) => language.isDefault === true,
    );
  }

  async createLanguage(language: InsertLanguage): Promise<Language> {
    const id = this.languageId++;
    const newLanguage: Language = { id, ...language, createdAt: new Date() };

    // If this is the first language or it's set as default, make sure it's the only default
    if (this.languages.size === 0 || language.isDefault) {
      for (const [langId, existingLang] of this.languages) {
        this.languages.set(langId, {
          ...existingLang,
          isDefault: false,
        });
      }
      newLanguage.isDefault = true;
    }

    this.languages.set(id, newLanguage);
    return newLanguage;
  }

  async updateLanguage(
    id: number,
    language: Partial<Language>,
  ): Promise<Language | undefined> {
    const existingLanguage = this.languages.get(id);
    if (!existingLanguage) return undefined;

    const updatedLanguage: Language = { ...existingLanguage, ...language };

    // If setting this language as default, update all others
    if (language.isDefault) {
      for (const [langId, lang] of this.languages) {
        if (langId !== id) {
          this.languages.set(langId, {
            ...lang,
            isDefault: false,
          });
        }
      }
    }

    this.languages.set(id, updatedLanguage);
    return updatedLanguage;
  }

  async deleteLanguage(id: number): Promise<boolean> {
    const language = this.languages.get(id);
    if (!language) return false;

    // Cannot delete the default language
    if (language.isDefault) return false;

    // Delete all translations for this language
    for (const [translationId, translation] of this.translations) {
      if (translation.languageId === id) {
        this.translations.delete(translationId);
      }
    }

    return this.languages.delete(id);
  }

  async setDefaultLanguage(id: number): Promise<boolean> {
    const language = this.languages.get(id);
    if (!language) return false;

    // Set all languages to non-default
    for (const [langId, existingLang] of this.languages) {
      this.languages.set(langId, {
        ...existingLang,
        isDefault: langId === id,
      });
    }

    return true;
  }

  // Translation operations
  async getTranslations(
    languageId: number,
    namespace?: string,
  ): Promise<Translation[]> {
    const translations = Array.from(this.translations.values()).filter(
      (translation) => translation.languageId === languageId,
    );

    if (namespace) {
      return translations.filter(
        (translation) => translation.namespace === namespace,
      );
    }

    return translations;
  }

  async getTranslation(id: number): Promise<Translation | undefined> {
    return this.translations.get(id);
  }

  async getTranslationByKey(
    languageId: number,
    namespace: string,
    key: string,
  ): Promise<Translation | undefined> {
    return Array.from(this.translations.values()).find(
      (translation) =>
        translation.languageId === languageId &&
        translation.namespace === namespace &&
        translation.key === key,
    );
  }

  async createTranslation(
    translation: InsertTranslation,
  ): Promise<Translation> {
    const id = this.translationId++;
    const newTranslation: Translation = { id, ...translation };
    this.translations.set(id, newTranslation);
    return newTranslation;
  }

  async updateTranslation(
    id: number,
    translation: Partial<Translation>,
  ): Promise<Translation | undefined> {
    const existingTranslation = this.translations.get(id);
    if (!existingTranslation) return undefined;

    const updatedTranslation: Translation = {
      ...existingTranslation,
      ...translation,
    };
    this.translations.set(id, updatedTranslation);
    return updatedTranslation;
  }

  async deleteTranslation(id: number): Promise<boolean> {
    return this.translations.delete(id);
  }

  async importTranslations(
    languageId: number,
    translations: InsertTranslation[],
  ): Promise<Translation[]> {
    const result: Translation[] = [];

    for (const translation of translations) {
      // Check if translation already exists
      const existing = await this.getTranslationByKey(
        languageId,
        translation.namespace,
        translation.key,
      );

      if (existing) {
        // Update existing translation
        const updated = await this.updateTranslation(existing.id, {
          value: translation.value,
        });
        if (updated) result.push(updated);
      } else {
        // Create new translation
        const created = await this.createTranslation({
          languageId,
          namespace: translation.namespace,
          key: translation.key,
          value: translation.value,
        });
        result.push(created);
      }
    }

    return result;
  }

  // Vendor customer operations (stub implementation for MemStorage)
  async getVendorCustomers(vendorId: number): Promise<any[]> {
    return [];
  }

  async getCustomerOrdersForVendor(
    customerId: number,
    vendorId: number,
  ): Promise<any[]> {
    return [];
  }

  // Vendor reviews operations (stub implementation for MemStorage)
  async getVendorReviews(vendorId: number): Promise<any[]> {
    return [];
  }

  // Make.com integration operations (stub implementation for MemStorage)
  async getMakeIntegrations(): Promise<MakeIntegration[]> {
    return [];
  }

  async getMakeIntegration(id: number): Promise<MakeIntegration | undefined> {
    return undefined;
  }

  async createMakeIntegration(integration: InsertMakeIntegration): Promise<MakeIntegration> {
    const id = Date.now();
    const now = new Date();
    return { ...integration, id, createdAt: now, updatedAt: now } as MakeIntegration;
  }

  async updateMakeIntegration(
    id: number,
    integration: Partial<MakeIntegration>,
  ): Promise<MakeIntegration | undefined> {
    return undefined;
  }

  async deleteMakeIntegration(id: number): Promise<boolean> {
    return false;
  }

  async getMakeExecutions(integrationId?: number): Promise<MakeExecutionLog[]> {
    return [];
  }

  async createMakeExecution(execution: InsertMakeExecutionLog): Promise<MakeExecutionLog> {
    const id = Date.now();
    const now = new Date();
    return { ...execution, id, executedAt: now } as MakeExecutionLog;
  }

  // Admin Notification operations (stub implementation for MemStorage)
  async getAdminNotifications(): Promise<AdminNotification[]> {
    return [];
  }

  async getAdminNotification(id: number): Promise<AdminNotification | undefined> {
    return undefined;
  }

  async createAdminNotification(notification: InsertAdminNotification): Promise<AdminNotification> {
    const id = Date.now();
    const now = new Date();
    return {
      ...notification,
      id,
      createdAt: now,
      readAt: null,
      archivedAt: null
    } as AdminNotification;
  }

  async updateAdminNotification(
    id: number,
    notification: Partial<AdminNotification>,
  ): Promise<AdminNotification | undefined> {
    return undefined;
  }

  async markNotificationAsRead(id: number): Promise<AdminNotification | undefined> {
    return undefined;
  }

  async markNotificationAsUnread(id: number): Promise<AdminNotification | undefined> {
    return undefined;
  }

  async archiveNotification(id: number): Promise<AdminNotification | undefined> {
    return undefined;
  }

  async deleteAdminNotification(id: number): Promise<boolean> {
    return false;
  }

  async getUnreadNotificationCount(): Promise<number> {
    return 0;
  }

  async markAllNotificationsAsRead(): Promise<boolean> {
    await db
      .update(adminNotifications)
      .set({ isRead: true, readAt: new Date() })
      .where(eq(adminNotifications.isRead, false));
    return true;
  }

  // Product Settings methods
  async getProductSettings(): Promise<any> {
    // Mock implementation for MemStorage
    return {
      general: {
        productDisplayMode: "grid",
        productsPerPage: 20,
      },
      inventory: {
        trackInventory: true,
        lowStockThreshold: 5,
      },
      pricing: {
        enableDiscount: true,
        defaultDiscount: 0,
      },
    };
  }

  async createProductSettings(data: any): Promise<any> {
    // Mock implementation for MemStorage
    console.log("Creating product settings:", data);
    this.siteSettings.set("productSettings", data); // Storing in siteSettings for simplicity
    return data;
  }

  async updateProductSettings(data: any): Promise<any> {
    // Mock implementation for MemStorage
    console.log("Updating product settings:", data);
    const existing = this.siteSettings.get("productSettings");
    if (existing) {
      const updated = { ...existing, ...data };
      this.siteSettings.set("productSettings", updated);
      return updated;
    } else {
      return this.createProductSettings(data);
    }
  }

  // Regional Settings methods
  async getRegionalSettings(): Promise<any> {
    return this.regionalSettingsData;
  }

  async createRegionalSettings(settingsData: any): Promise<any> {
    this.regionalSettingsData = settingsData;
    return settingsData;
  }

  async updateRegionalSettings(settingsData: any): Promise<any> {
    this.regionalSettingsData = { ...this.regionalSettingsData, ...settingsData };
    return this.regionalSettingsData;
  }
}

export class DatabaseStorage implements IStorage {
  sessionStore: any; // Fix the type issue

  constructor() {
    this.sessionStore = new PostgresSessionStore({
      pool,
      createTableIfMissing: true,
    });
  }

  // User operations
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUsers(): Promise<User[]> {
    try {
      console.log("Storage: Fetching users from database...");
      const result = await db.select().from(users);
      console.log(`Storage: Successfully fetched ${result?.length || 0} users`);
      return result || [];
    } catch (error) {
      console.error("Storage: Error fetching users from database:", error);
      throw error;
    }
  }
async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(
    id: number,
    userData: Partial<User>,
  ): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set(userData)
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  async deleteUser(id: number): Promise<boolean> {
    try {
      // Delete related data first to maintain referential integrity

      // First get user's carts to delete cart items
      const userCarts = await db.select({ id: carts.id }).from(carts).where(eq(carts.userId, id));
      const cartIds = userCarts.map(cart => cart.id);

      // Delete cart items for user's carts
      if (cartIds.length > 0) {
        for (const cartId of cartIds) {
          await db.delete(cartItems).where(eq(cartItems.cartId, cartId));
        }
      }

      // Delete user's carts
      await db.delete(carts).where(eq(carts.userId, id));

      // Delete user's wishlists
      await db.delete(wishlists).where(eq(wishlists.userId, id));

      // Delete user's reviews
      await db.delete(reviews).where(eq(reviews.userId, id));

      // Get user's orders first, then delete order items
      const userOrders = await db.select({ id: orders.id }).from(orders).where(eq(orders.userId, id));
      const orderIds = userOrders.map(order => order.id);

      if (orderIds.length > 0) {
        for (const orderId of orderIds) {
          await db.delete(orderItems).where(eq(orderItems.orderId, orderId));
        }
      }

      // Delete user's orders
      await db.delete(orders).where(eq(orders.userId, id));

      // Finally delete the user
      const result = await db.delete(users).where(eq(users.id, id));
      return (result.rowCount ?? 0) > 0;
    } catch (error) {
      console.error("Error deleting user:", error);
      return false;
    }
  }

  // Category operations
  async getCategories(): Promise<Category[]> {
    return db.select().from(categories);
  }

  async getParentCategories(): Promise<Category[]> {
    return db
      .select()
      .from(categories)
      .where(sql`${categories.parentId} IS NULL`);
  }

  async getAllCategoriesWithHierarchy(): Promise<any[]> {
    // Get all categories
    const allCategories = await db
      .select()
      .from(categories)
      .orderBy(categories.level, categories.sortOrder);

    // Build hierarchy by organizing categories into nested structure
    const categoryMap = new Map();
    const rootCategories: any[] = [];

    // First pass: create map and identify root categories
    allCategories.forEach((category) => {
      categoryMap.set(category.id, {
        ...category,
        subcategories: [],
      });

      if (!category.parentId) {
        rootCategories.push(categoryMap.get(category.id));
      }
    });

    // Second pass: build parent-child relationships
    allCategories.forEach((category) => {
      if (category.parentId && categoryMap.has(category.parentId)) {
        const parent = categoryMap.get(category.parentId);
        const child = categoryMap.get(category.id);
        parent.subcategories.push(child);
      }
    });

    return rootCategories;
  }

  async getSubcategories(options?: {
    parentId?: number;
    search?: string;
  }): Promise<any[]> {
    let query = db
      .select({
        id: categories.id,
        name: categories.name,
        slug: categories.slug,
        description: categories.description,
        image: categories.image,
        parentId: categories.parentId,
        parentCategory: {
          id: sql<number>`parent.id`,
          name: sql<string>`parent.name`,
        },
      })
      .from(categories)
      .leftJoin(sql`categories parent`, sql`parent.id = ${categories.parentId}`)
      .where(sql`${categories.parentId} IS NOT NULL`);

    if (options?.parentId) {
      query = query.where(eq(categories.parentId, options.parentId));
    }

    if (options?.search) {
      query = query.where(
        sql`LOWER(${categories.name}) LIKE LOWER(${"%" + options.search + "%"}) OR LOWER(${categories.description}) LIKE LOWER(${"%" + options.search + "%"})`,
      );
    }

    return await query;
  }

  async getCategory(id: number): Promise<Category | undefined> {
    const [category] = await db
      .select()
      .from(categories)
      .where(eq(categories.id, id));
    return category || undefined;
  }

  async getCategoryBySlug(slug: string): Promise<Category | undefined> {
    const [category] = await db
      .select()
      .from(categories)
      .where(eq(categories.slug, slug));
    return category || undefined;
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const [category] = await db
      .insert(categories)
      .values(insertCategory)
      .returning();
    return category;
  }

  async updateCategory(
    id: number,
    categoryData: Partial<Category>,
  ): Promise<Category | undefined> {
    const [category] = await db
      .update(categories)
      .set(categoryData)
      .where(eq(categories.id, id))
      .returning();
    return category || undefined;
  }

  async deleteCategory(id: number): Promise<boolean> {
    try {
      // Use a transaction to ensure all operations complete together
      const result = await db.transaction(async (tx) => {
        // First, update any child categories to have no parent
        await tx
          .update(categories)
          .set({ parentId: null })
          .where(eq(categories.parentId, id));

        // Then, update any products in this category to have no category
        await tx
          .update(products)
          .set({ categoryId: null })
          .where(eq(products.categoryId, id));

        // Finally, delete the category
        const deleteResult = await tx
          .delete(categories)
          .where(eq(categories.id, id));
        return deleteResult.rowCount > 0;
      });

      return result;
    } catch (error) {
      console.error("Error deleting category:", error);
      throw new Error("Failed to delete category");
    }
  }

  // Product operations
  async getProducts(
    options: {
      featured?: boolean;
      categoryId?: number | number[];
      subcategoryId?: number | number[];
      detailCategoryId?: number | number[];
      vendorId?: number;
      limit?: number;
      offset?: number;
      search?: string;
      minPrice?: number;
      maxPrice?: number;
      minRating?: number;
      sort?: string;
      isNew?: boolean;
      sale?: boolean;
      discount?: boolean;
      discountRange?: { min: number; max: number };
      gender?: string | string[];
      size?: string | string[];
      color?: string | string[];
      includeAllStatuses?: boolean; // New flag for admin access
      hideOutOfStock?: boolean; // Filter out products with 0 stock
    } = {},
  ): Promise<Product[]> {
    try {
      // Only show approved products for public view, unless admin flag is set
      const whereConditions = [];
      if (!options.includeAllStatuses) {
        whereConditions.push(eq(products.approvalStatus, "approved"));
      }

      // Filter by featured
      if (options.featured !== undefined) {
        whereConditions.push(eq(products.featured, options.featured));
      }

      // Filter by vendor ID
      if (options.vendorId !== undefined) {
        whereConditions.push(eq(products.vendorId, options.vendorId));
      }

      // Filter by category
      if (options.categoryId !== undefined) {
        if (Array.isArray(options.categoryId)) {
          // Handle array of category IDs
          if (options.categoryId.length > 0) {
            const categoryConditions = options.categoryId.map((categoryId) =>
              eq(products.categoryId, categoryId),
            );
            whereConditions.push(or(...categoryConditions));
          }
        } else {
          // Handle single category ID
          whereConditions.push(eq(products.categoryId, options.categoryId));
        }
      }

      // Filter by subcategory
      if (options.subcategoryId !== undefined) {
        if (Array.isArray(options.subcategoryId)) {
          // Handle array of subcategory IDs
          if (options.subcategoryId.length > 0) {
            const subcategoryConditions = options.subcategoryId.map(
              (subcategoryId) => eq(products.subcategoryId, subcategoryId),
            );
            whereConditions.push(or(...subcategoryConditions));
          }
        } else {
          // Handle single subcategory ID
          whereConditions.push(
            eq(products.subcategoryId, options.subcategoryId),
          );
        }
      }

      // Filter by detail category
      if (options.detailCategoryId !== undefined) {
        if (Array.isArray(options.detailCategoryId)) {
          // Handle array of detail category IDs
          if (options.detailCategoryId.length > 0) {
            const detailCategoryConditions = options.detailCategoryId.map(
              (detailCategoryId) =>
                eq(products.detailCategoryId, detailCategoryId),
            );
            whereConditions.push(or(...detailCategoryConditions));
          }
        } else {
          // Handle single detail category ID
          whereConditions.push(
            eq(products.detailCategoryId, options.detailCategoryId),
          );
        }
      }

      // Filter by search term
      if (options.search) {
        whereConditions.push(
          or(
            like(products.name, `%${options.search}%`),
            like(products.description, `%${options.search}%`),
          ),
        );
      }

      // Filter by price range
      if (options.minPrice !== undefined) {
        whereConditions.push(gte(products.price, options.minPrice));
      }

      if (options.maxPrice !== undefined) {
        whereConditions.push(lte(products.price, options.maxPrice));
      }

      // Filter by new arrivals
      if (options.isNew === true) {
        whereConditions.push(eq(products.isNew, true));
      }

      // Filter by sale items (items with comparePrice > 0)
      if (options.sale === true) {
        whereConditions.push(
          and(
            gte(products.comparePrice, 0),
            gt(products.comparePrice, products.price),
          ),
        );
      }

      // Filter by discount items (same as sale filter - items with comparePrice > price)
      if (options.discount === true) {
        whereConditions.push(
          and(
            gte(products.comparePrice, 0),
            gt(products.comparePrice, products.price),
          ),
        );
      }

      // Filter by rating
      if (options.minRating !== undefined) {
        whereConditions.push(gte(products.rating, options.minRating));
      }

      // Filter by gender based on keywords in name/description
      if (options.gender) {
        const genderArray = Array.isArray(options.gender)
          ? options.gender
          : [options.gender];
        if (genderArray.length > 0) {
          const genderConditions = genderArray.map((gender) => {
            const genderKeywords = {
              Men: ["men", "male", "mens", "men's"],
              Women: ["women", "female", "womens", "women's", "ladies"],
              Kids: ["kids", "children", "child", "youth", "junior"],
            };

            const keywords = genderKeywords[
              gender as keyof typeof genderKeywords
            ] || [gender.toLowerCase()];
            const keywordConditions = keywords.map((keyword) =>
              or(
                like(products.name, `%${keyword}%`),
                like(products.description, `%${keyword}%`),
              ),
            );

            return or(...keywordConditions);
          });

          whereConditions.push(or(...genderConditions));
        }
      }

      // Filter by size - check variants for size options
      if (options.size) {
        const sizeArray = Array.isArray(options.size)
          ? options.size
          : [options.size];
        if (sizeArray.length > 0) {
          // Use JSON operations to check if any variant has the selected size in its options array
          const sizeConditions = sizeArray.map(
            (size) =>
              sql`EXISTS (
              SELECT 1 FROM jsonb_array_elements(${products.variants}) AS variant
              WHERE variant->'options' ? ${size}
            )`,
          );
          whereConditions.push(or(...sizeConditions));
        }
      }

      // Filter by color - check variants for color names
      if (options.color) {
        const colorArray = Array.isArray(options.color)
          ? options.color
          : [options.color];
        if (colorArray.length > 0) {
          const colorConditions = colorArray.map(
            (color) =>
              sql`EXISTS (
              SELECT 1 FROM jsonb_array_elements(${products.variants}) AS variant
              WHERE variant->>'name' = ${color}
            )`,
          );
          whereConditions.push(or(...colorConditions));
        }
      }

      // Filter out out-of-stock products if hideOutOfStock is true
      if (options.hideOutOfStock) {
        whereConditions.push(gt(products.stock, 0));
      }


      // Build the query with all conditions combined using AND
      let query = db.select().from(products);

      if (whereConditions.length > 0) {
        query = query.where(and(...whereConditions));
      }

      // Sort products
      if (options.sort) {
        switch (options.sort) {
          case "price_asc":
            query = query.orderBy(asc(products.price));
            break;
          case "price_desc":
            query = query.orderBy(desc(products.price));
            break;
          case "name_asc":
            query = query.orderBy(asc(products.name));
            break;
          case "name_desc":
            query = query.orderBy(desc(products.name));
            break;
          case "newest":
            query = query.orderBy(desc(products.createdAt));
            break;
          case "rating":
            query = query.orderBy(desc(products.rating));
            break;
        }
      }

      // Apply pagination
      if (options.limit !== undefined) {
        const offset = options.offset || 0;
        query = query.limit(options.limit).offset(options.offset);
      }

      const results = await query;

      console.log(
        `Filtered ${results.length} total products to ${results.length} approved products for public view`,
      );

      return results;
    } catch (error) {
      console.error("Error in getProducts:", error);
      throw error;
    }
  }

  async getProductVariants(productId: number): Promise<any[]> {
    try {
      const variants = await db
        .select()
        .from(productVariants)
        .where(eq(productVariants.productId, productId));

      return variants;
    } catch (error) {
      console.error("Error fetching product variants:", error);
      return [];
    }
  }

  async getAvailableSizes(
    options: {
      categoryId?: number | number[];
      subcategoryId?: number | number[];
      detailCategoryId?: number | number[];
    } = {},
  ): Promise<string[]> {
    try {
      // Query from product_variants table joined with products table
      let query = db
        .select({
          options: productVariants.options,
        })
        .from(productVariants)
        .innerJoin(products, eq(productVariants.productId, products.id))
        .where(eq(products.approvalStatus, "approved"));

      // Add category filters
      const additionalConditions = [];

      if (options.categoryId !== undefined) {
        if (Array.isArray(options.categoryId)) {
          if (options.categoryId.length > 0) {
            const categoryConditions = options.categoryId.map((categoryId) =>
              eq(products.categoryId, categoryId),
            );
            additionalConditions.push(or(...categoryConditions));
          }
        } else {
          additionalConditions.push(
            eq(products.categoryId, options.categoryId),
          );
        }
      }

      if (options.subcategoryId !== undefined) {
        if (Array.isArray(options.subcategoryId)) {
          if (options.subcategoryId.length > 0) {
            const subcategoryConditions = options.subcategoryId.map(
              (subcategoryId) => eq(products.subcategoryId, subcategoryId),
            );
            additionalConditions.push(or(...subcategoryConditions));
          }
        } else {
          additionalConditions.push(
            eq(products.subcategoryId, options.subcategoryId),
          );
        }
      }

      if (options.detailCategoryId !== undefined) {
        if (Array.isArray(options.detailCategoryId)) {
          if (options.detailCategoryId.length > 0) {
            const detailCategoryConditions = options.detailCategoryId.map(
              (detailCategoryId) =>
                eq(products.detailCategoryId, detailCategoryId),
            );
            additionalConditions.push(or(...detailCategoryConditions));
          }
        } else {
          additionalConditions.push(
            eq(products.detailCategoryId, options.detailCategoryId),
          );
        }
      }

      // Apply additional conditions if any
      if (additionalConditions.length > 0) {
        query = query.where(
          and(eq(products.approvalStatus, "approved"), ...additionalConditions),
        );
      }

      const results = await query;

      // Extract all unique sizes from variant options
      const allSizes = new Set<string>();

      for (const variant of results) {
        if (variant.options && Array.isArray(variant.options)) {
          // The first element in the options array is the size
          const size = variant.options[0];
          if (
            size &&
            typeof size === "string" &&
            size.trim() !== "" &&
            size !== "One Size"
          ) {
            allSizes.add(size.trim());
          }
        }
      }

      // Convert Set to Array and sort sizes
      const sizesArray = Array.from(allSizes);

      // Sort sizes logically (numbers first, then clothing sizes, then alphabetical)
      sizesArray.sort((a, b) => {
        const isNumA = !isNaN(parseFloat(a));
        const isNumB = !isNaN(parseFloat(b));

        if (isNumA && isNumB) {
          return parseFloat(a) - parseFloat(b);
        }

        if (isNumA && !isNumB) return -1;
        if (!isNumA && isNumB) return 1;

        // Clothing size order
        const clothingSizes = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "XXXL"];
        const indexA = clothingSizes.indexOf(a);
        const indexB = clothingSizes.indexOf(b);

        if (indexA !== -1 && indexB !== -1) {
          return indexA - indexB;
        }

        if (indexA !== -1 && indexB === -1) return -1;
        if (indexA === -1 && indexB !== -1) return 1;

        return a.localeCompare(b);
      });

      console.log(
        `Found ${sizesArray.length} unique sizes for filters:`,
        options,
        "Sizes:",
        sizesArray,
      );
      return sizesArray;
    } catch (error) {
      console.error("Error fetching available sizes:", error);
      return [];
    }
  }

  async getProduct(id: number): Promise<Product | undefined> {
    try {
      console.log(`Fetching product with ID: ${id}`);

      // First try to get the product directly using Drizzle
      const [product] = await db
        .select()
        .from(products)
        .where(eq(products.id, id));

      if (!product) {
        console.log(`No product found with ID: ${id}`);
        // Try a raw query approach in case there are schema differences
        const { rows } = await pool.query(
          `SELECT * FROM products WHERE id = $1`,
          [id],
        );

        if (rows.length === 0) {
          console.log(`Product still not found with raw query for ID: ${id}`);
          return undefined;
        }

        const rawProduct = rows[0];

        // Convert snake_case column names to camelCase for consistency
        const formattedProduct: any = {
          id: rawProduct.id,
          name: rawProduct.name,
          slug: rawProduct.slug,
          description: rawProduct.description,
          price: rawProduct.price,
          comparePrice: rawProduct.compare_price,
          categoryId: rawProduct.category_id,
          images: rawProduct.images,
          stock: rawProduct.stock,
          sku: rawProduct.sku,
          featured: rawProduct.featured,
          isNew: rawProduct.is_new,
          rating: rawProduct.rating,
          numReviews: rawProduct.num_reviews,
          createdAt: rawProduct.created_at,
          // Initialize productVariants as empty array by default
          productVariants: [],
        };

        // Parse images array if needed
        if (
          formattedProduct.images &&
          typeof formattedProduct.images === "string"
        ) {
          try {
            formattedProduct.images = JSON.parse(formattedProduct.images);
          } catch (parseError) {
            console.error("Error parsing product images:", parseError);
            formattedProduct.images = [];
          }
        }

        // Add variants to the product
        try {
          const variants = await this.getProductVariants(id);
          if (variants && variants.length > 0) {
            formattedProduct.productVariants = variants;
          }
        } catch (variantError) {
          console.error(
            "Error fetching product variants for raw product:",
            variantError,
          );
          // Maintain the empty array we initialized above
        }

        return formattedProduct as Product;
      }

      // Create a new object with variants initialized as empty array
      const enhancedProduct = {
        ...product,
        variants: [],
      };

      // Convert images array if needed
      if (
        enhancedProduct.images &&
        typeof enhancedProduct.images === "string"
      ) {
        try {
          enhancedProduct.images = JSON.parse(enhancedProduct.images as any);
        } catch (parseError) {
          console.error("Error parsing product images:", parseError);
          enhancedProduct.images = [];
        }
      }

      // Add variants to the product
      try {
        const productVariants = await this.getProductVariants(id);
        if (productVariants && productVariants.length > 0) {
          enhancedProduct.variants = productVariants;
          console.log(
            `Added ${productVariants.length} variants to product ${id}:`,
            productVariants,
          );
        } else {
          console.log(`No variants found for product ${id}`);
        }
      } catch (variantError) {
        console.error("Error fetching product variants:", variantError);
        // We already initialized variants as an empty array above
      }

      return enhancedProduct;
    } catch (error: any) {
      console.error(`Error getting product with ID ${id}:`, error);
      return undefined;
    }
  }

  async getProductBySlug(slug: string): Promise<Product | undefined> {
    try {
      console.log(`Fetching product with slug: ${slug}`);

      // First try to get the product directly using Drizzle
      const [product] = await db
        .select()
        .from(products)
        .where(eq(products.slug, slug));

      if (!product) {
        console.log(`No product found with slug: ${slug}`);
        // Try a raw query approach in case there are schema differences
        const { rows } = await pool.query(
          `SELECT * FROM products WHERE slug = $1`,
          [slug],
        );

        if (rows.length === 0) {
          console.log(
            `Product still not found with raw query for slug: ${slug}`,
          );
          return undefined;
        }

        const rawProduct = rows[0];

        // Convert snake_case column names to camelCase for consistency
        const formattedProduct: any = {
          id: rawProduct.id,
          name: rawProduct.name,
          slug: rawProduct.slug,
          description: rawProduct.description,
          price: rawProduct.price,
          comparePrice: rawProduct.compare_price,
          categoryId: rawProduct.category_id,
          images: rawProduct.images,
          stock: rawProduct.stock,
          sku: rawProduct.sku,
          featured: rawProduct.featured,
          isNew: rawProduct.is_new,
          rating: rawProduct.rating,
          numReviews: rawProduct.num_reviews,
          createdAt: rawProduct.created_at,
          // Initialize productVariants as empty array by default
          productVariants: [],
        };

        // Parse images array if needed
        if (
          formattedProduct.images &&
          typeof formattedProduct.images === "string"
        ) {
          try {
            formattedProduct.images = JSON.parse(formattedProduct.images);
          } catch (parseError) {
            console.error("Error parsing product images:", parseError);
            formattedProduct.images = [];
          }
        }

        // Add variants to the product
        try {
          const productVariants = await this.getProductVariants(
            formattedProduct.id,
          );
          if (productVariants && productVariants.length > 0) {
            formattedProduct.variants = productVariants;
            console.log(
              `Added ${variants.length} variants to product with slug ${slug}:`,
              variants,
            );
          } else {
            console.log(`No variants found for product with slug ${slug}`);
          }
        } catch (variantError) {
          console.error(
            "Error fetching product variants for raw product:",
            variantError,
          );
          // Maintain the empty array we initialized above
        }

        return formattedProduct as Product;
      }

      // Create a new object with variants initialized as empty array
      const enhancedProduct = {
        ...product,
        variants: [],
      };

      // Convert images array if needed
      if (
        enhancedProduct.images &&
        typeof enhancedProduct.images === "string"
      ) {
        try {
          enhancedProduct.images = JSON.parse(enhancedProduct.images as any);
        } catch (parseError) {
          console.error("Error parsing product images:", parseError);
          enhancedProduct.images = [];
        }
      }

      // Add variants to the product
      try {
        const productVariants = await this.getProductVariants(
          enhancedProduct.id,
        );
        if (productVariants && productVariants.length > 0) {
          enhancedProduct.variants = productVariants;
          console.log(
            `Added ${productVariants.length} variants to product with slug ${slug}`,
          );
        } else {
          console.log(`No variants found for product with slug ${slug}`);
        }
      } catch (variantError) {
        console.error("Error fetching product variants:", variantError);
        // We already initialized variants as an empty array above
      }

      return enhancedProduct;
    } catch (error: any) {
      console.error(`Error getting product with slug ${slug}:`, error);
      return undefined;
    }
  }

  async createProduct(insertProduct: any): Promise<Product> {
    try {
      console.log("Creating product:", insertProduct);
      // Remove fields that might cause issues with the database schema
      const { ...productData } = insertProduct;
      const variants = productData.variants;
      // @ts-ignore
      delete productData.variants;
      // @ts-ignore
      delete productData.productId;
      // @ts-ignore
      delete productData.metadata;
      // @ts-ignore
      delete productData.variantsData;
      // @ts-ignore
      delete productData.confirmSlug; // Remove form-specific field

      // Handle unique slug constraint
      let uniqueSlug = productData.slug;
      let slugConflict = true;

      while (slugConflict) {
        const existingProduct = await db
          .select()
          .from(products)
          .where(eq(products.slug, uniqueSlug))
          .limit(1)
          .execute();

        if (existingProduct.length === 0) {
          slugConflict = false;
        } else {
          uniqueSlug = `${productData.slug}-${Date.now()}`; // Append timestamp
        }
      }

      productData.slug = uniqueSlug;

      // Try regular Drizzle insert first
      const [product] = await db
        .insert(products)
        .values(productData)
        .returning();

      console.log("Inserted product:", product);

      // Process variants if they exist
      if (variants && Array.isArray(variants) && variants.length > 0) {
        // Create properly formatted variant inserts
        const variantInserts = variants.map((variant: any) => {
          // Determine variant name - use color or a default value
          const variantName = variant.color || "Default";

          // Collect other properties in options array
          const options = [
            variant.size || "",
            variant.price?.toString() || product.price.toString(),
            variant.stock?.toString() || product.stock?.toString() || "0",
            variant.sku || "",
          ];

          return {
            productId: product.id,
            name: variantName,
            options: options,
            price: variant.price || product.price,
            stock: variant.stock || product.stock || 0,
            sku: variant.sku || "",
            size: variant.size || "",
            color: variant.color || "",
            images: variant.images || [],
          };
        });

        if (variantInserts.length > 0) {
          console.log("Inserting variants:", variantInserts);
          await db.insert(productVariants).values(variantInserts);
        }
      }

      return product;
    } catch (error: any) {
      // Fall back to raw SQL if there's an issue
      console.warn(
        "Database schema issue detected, using fallback query for product creation",
      );
      console.error("Error creating product:", error);

      const cleanData = { ...insertProduct } as any;
      delete cleanData.variants;
      delete cleanData.productId;
      delete cleanData.metadata;
      delete cleanData.variantsData;
      delete cleanData.confirmSlug;

      // Generate unique slug for SQL fallback
      const timestamp = Date.now();
      const uniqueSlug = `${cleanData.slug}-${timestamp}`;

      // Use raw SQL with only the essential fields
      const basicProductData = {
        name: cleanData.name,
        slug: uniqueSlug, // Use the generated unique slug
        price: cleanData.price,
        description: cleanData.description || null,
        category_id: cleanData.categoryId || null,
        vendor_id: cleanData.vendorId || null,
        stock: cleanData.stock || 0,
        images: cleanData.images || [],
      };

      const columns = Object.keys(basicProductData);
      const placeholders = columns.map((_, i) => `$${i + 1}`);
      const values = Object.values(basicProductData);

      const query = `
        INSERT INTO products (${columns.join(", ")})
        VALUES (${placeholders.join(", ")})
        RETURNING id, name, slug, description, price, compare_price as "comparePrice",
                category_id as "categoryId", vendor_id as "vendorId", images, stock, rating, num_reviews as "numReviews",
                featured, created_at as "createdAt"
      `;

      try {
        const { rows } = await pool.query(query, values);
        const product = rows[0];

        // Process variants for SQL fallback
        if (
          cleanData.variants &&
          Array.isArray(cleanData.variants) &&
          cleanData.variants.length > 0
        ) {
          try {
            for (const variant of cleanData.variants) {
              const variantName = variant.color || "Default";
              const options = [
                variant.size || "",
                variant.price?.toString() || product.price.toString(),
                variant.stock?.toString() || product.stock?.toString() || "0",
                variant.sku || "",
              ];
              const images = variant.images || [];

              await pool.query(
                "INSERT INTO product_variants (product_id, name, options, images) VALUES ($1, $2, $3, $4)",
                [product.id, variantName, options, JSON.stringify(images)],
              );
            }
          } catch (variantError) {
            console.error(
              "Error inserting variants in fallback method:",
              variantError,
            );
            // Continue anyway - we at least created the product
          }
        }

        return product;
      } catch (sqlError) {
        console.error("SQL fallback error:", sqlError);
        throw sqlError;
      }
    }
  }

  async updateProduct(
    id: number,
    productData: Partial<Product>,
  ): Promise<Product | undefined> {
    try {
      // Extract variants before removing from productData
      // @ts-ignore
      const variants = productData.variants;

      // Remove fields that might cause issues with the database schema
      const updateData = { ...productData };
      // @ts-ignore
      delete updateData.variants;
      // @ts-ignore
      delete updateData.productId;
      // @ts-ignore
      delete updateData.metadata;
      // @ts-ignore
      delete updateData.variantsData;
      // @ts-ignore
      delete updateData.confirmSlug;

      // Try regular Drizzle update first
      const [product] = await db
        .update(products)
        .set(updateData)
        .where(eq(products.id, id))
        .returning();

      // Update product variants if they're being updated
      console.log("Variants data:", variants, typeof variants);
      // if (variants) {
      //   let parsedVariants = variants;

      //   // If variants is a JSON string, parse it
      //   if (typeof variants === 'string') {
      //     try {
      //       parsedVariants = JSON.parse(variants);
      //       console.log("Parsed variants from string:", parsedVariants);
      //     } catch (e) {
      //       console.error("Failed to parse variants JSON:", e);
      //     }
      //   }

      //   // Continue with variant processing if we have an array
      //   if (Array.isArray(parsedVariants) && parsedVariants.length > 0) {
      //     try {
      //       // First delete existing variants for this product
      //       await db
      //         .delete(productVariants)
      //         .where(eq(productVariants.productId, id));

      //       // Then insert new variants
      //       const variantInserts = parsedVariants.map((variant: any) => {
      //         // Determine variant name - use color or a default value
      //         const variantName = variant.color || "Default";

      //         // Collect other properties in options array
      //         const options = [
      //           variant.size || "",
      //           variant.price?.toString() || product.price.toString(),
      //           variant.stock?.toString() || product.stock?.toString() || "0",
      //           variant.sku || "",
      //         ];

      //         return {
      //           productId: product.id,
      //           name: variantName,
      //           options: options,
      //         };
      //       });

      //       if (variantInserts.length > 0) {
      //         await db.insert(productVariants).values(variantInserts);
      //         console.log("Updated variants for product:", id);
      //       }
      //     } catch (variantError) {
      //       console.error("Error updating product variants:", variantError);
      //       // Continue anyway - we at least updated the product
      //     }
      //   }
      // }
      // Skip variant processing in storage layer - variants are handled by admin endpoint
      // This prevents duplicate variant creation with null values
      console.log("Storage Layer - Skipping variant processing (handled by admin endpoint)");
      return product;
    } catch (error: any) {
      // Fall back to raw SQL if there's an issue
      console.warn(
        "Database schema issue detected, using fallback query for product update",
      );
      console.error("Error updating product:", error.message);

      // Get only the fields that should be there in database schema
      const cleanData = { ...productData } as any;
      // @ts-ignore
      const variants = cleanData.variants;
      delete cleanData.variants;
      delete cleanData.productId;
      delete cleanData.metadata;
      delete cleanData.variantsData;
      delete cleanData.confirmSlug;

      if (Object.keys(cleanData).length === 0) {
        // If we're only updating fields that don't exist in the DB,
        // just return the current product
        return await this.getProduct(id);
      }

      // Build SET clause for SQL safely
      const setEntries = Object.entries(cleanData);
      const setClauses = [];
      const sqlValues = [id]; // Start with ID

      // Build each SET clause safely
      for (let i = 0; i < setEntries.length; i++) {
        const [key, value] = setEntries[i];
        // Convert camelCase to snake_case
        const columnName = key.replace(/([A-Z])/g, "_$1").toLowerCase();
        setClauses.push(`${columnName} = $${i + 2}`); // +2 because $1 is id
        sqlValues.push(value);
      }

      const query = `
        UPDATE products
        SET ${setClauses.join(", ")}
        WHERE id = $1
        RETURNING id, name, slug, description, price, compare_price as "comparePrice",
                category_id as "categoryId", vendor_id as "vendorId", images, stock, rating, num_reviews as "numReviews",
                featured, created_at as "createdAt"
      `;

      const result = await pool.query(query, sqlValues);
      if (result.rows.length === 0) return undefined;

      const updatedProduct = result.rows[0];

      // Parse images which are stored as JSON string in database
      if (updatedProduct.images && typeof updatedProduct.images === "string") {
        try {
          updatedProduct.images = JSON.parse(updatedProduct.images);
        } catch (parseError) {
          console.error("Error parsing product images:", parseError);
          updatedProduct.images = null;
        }
      }

      return updatedProduct;
    }
  }

  async deleteProduct(id: number): Promise<boolean> {
    try {
      await db.delete(cartItems).where(eq(cartItems.productId, id));
      await db.delete(wishlists).where(eq(wishlists.productId, id));
      await db.delete(reviews).where(eq(reviews.productId, id));
      await db.delete(orderItems).where(eq(orderItems.productId, id));
      await db.delete(productVariants).where(eq(productVariants.productId, id));

      const result = await db.delete(products).where(eq(products.id, id));
      return (result.rowCount ?? 0) > 0;
    } catch (error) {
      console.error("Error deleting product:", error);
      return false;
    }
  }

  // Fallback version for database that doesn't have the new columns yet
  async getProductsWithFallback(options: {
    featured?: boolean;
    categoryId?: number | number[];
    limit?: number;
    offset?: number;
    search?: string;
    minPrice?: number;
    maxPrice?: number;
    sort?: string;
    isNew?: boolean;
    sale?: boolean;
  }): Promise<Product[]> {
    // For database storage - use raw SQL to avoid schema issues
    let queryText = `
      SELECT
        id, name, slug, description, price, compare_price as "comparePrice",
        category_id as "categoryId", vendor_id as "vendorId", images, stock, rating, num_reviews as "numReviews",
        featured, is_new as "isNew", created_at as "createdAt"
      FROM products
    `;

    const whereConditions: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    // Filter by featured
    if (options.featured !== undefined) {
      whereConditions.push(`featured = $${paramIndex++}`);
      params.push(options.featured);
    }

    // Filter by category - handle array or single value
    if (options.categoryId !== undefined) {
      if (Array.isArray(options.categoryId)) {
        // Handle array of category IDs
        if (options.categoryId.length > 0) {
          const categoryPlaceholders = options.categoryId.map(
            (_, idx) => `$${paramIndex + idx}`,
          );
          whereConditions.push(
            `category_id IN (${categoryPlaceholders.join(", ")})`,
          );
          params.push(...options.categoryId);
          paramIndex += options.categoryId.length;
        }
      } else {
        // Handle single category ID
        whereConditions.push(`category_id = $${paramIndex++}`);
        params.push(options.categoryId);
      }
    }

    // Filter by new arrivals
    if (options.isNew === true) {
      whereConditions.push(`is_new = $${paramIndex++}`);
      params.push(true);
    }

    // Filter by sale items (items with comparePrice > price)
    if (options.sale === true) {
      whereConditions.push(`compare_price > 0 AND compare_price > price`);
    }

    // Filter by search
    if (options.search) {
      whereConditions.push(
        `(name ILIKE $${paramIndex} OR description ILIKE $${paramIndex})`,
      );
      params.push(`%${options.search}%`);
      paramIndex++;
    }

    // Filter by price range
    if (options.minPrice !== undefined) {
      whereConditions.push(`price >= $${paramIndex++}`);
      params.push(options.minPrice);
    }

    if (options.maxPrice !== undefined) {
      whereConditions.push(`price <= $${paramIndex++}`);
      params.push(options.maxPrice);
    }

    // Add WHERE clause if we have conditions
    if (whereConditions.length > 0) {
      queryText += ` WHERE ${whereConditions.join(" AND ")}`;
    }

    // Sort products
    if (options.sort) {
      switch (options.sort) {
        case "price_asc":
          queryText += ` ORDER BY price ASC`;
          break;
        case "price_desc":
          queryText += ` ORDER BY price DESC`;
          break;
        case "name_asc":
          queryText += ` ORDER BY name ASC`;
          break;
        case "name_desc":
          queryText += ` ORDER BY name DESC`;
          break;
        case "newest":
          queryText += ` ORDER BY created_at DESC`;
          break;
        case "rating":
          queryText += ` ORDER BY rating DESC`;
          break;
        default:
          queryText += ` ORDER BY id ASC`;
      }
    } else {
      // Default sort by id
      queryText += ` ORDER BY id ASC`;
    }

    // Apply pagination
    if (options.limit !== undefined) {
      queryText += ` LIMIT $${paramIndex++}`;
      params.push(options.limit);

      if (options.offset !== undefined) {
        queryText += ` OFFSET $${paramIndex++}`;
        params.push(options.offset);
      }
    }

    const { rows } = await pool.query(queryText, params);

    // Parse images which are stored as JSON string in database
    return rows.map((row: any) => {
      if (row.images && typeof row.images === "string") {
        try {
          row.images = JSON.parse(row.images);
        } catch (error) {
          console.error("Error parsing product images:", error);
          row.images = null;
        }
      }
      return row;
    });
  }

  // Order operations
  async getOrders(userId?: number): Promise<Order[]> {
    let query = db.select().from(orders);

    if (userId !== undefined) {
      query = query.where(eq(orders.userId, userId));
    }

    return query.orderBy(desc(orders.createdAt));
  }

  async getOrder(id: number): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order || undefined;
  }

  async createOrder(insertOrder: InsertOrder): Promise<Order> {
    const [order] = await db.insert(orders).values(insertOrder).returning();
    return order;
  }

  async updateOrder(
    id: number,
    orderData: Partial<Order>,
  ): Promise<Order | undefined> {
    console.log(`Storage: Updating order ${id} with data:`, orderData);
    orderData.createdAt
    const [order] = await db
      .update(orders)
      .set(orderData)
      .where(eq(orders.id, id))
      .returning();
    console.log(`Storage: Updated order result:`, order);
    return order || undefined;
  }

  // OrderItem operations
  async getOrderItems(orderId: number): Promise<OrderItem[]> {
    return db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
  }

  async createOrderItem(insertOrderItem: InsertOrderItem): Promise<OrderItem> {
    const [orderItem] = await db
      .insert(orderItems)
      .values(insertOrderItem)
      .returning();
    return orderItem;
  }

  // Review operations
  async getReviews(productId?: number): Promise<Review[]> {
    let query = db.select().from(reviews);

    if (productId !== undefined) {
      query = query.where(eq(reviews.productId, productId));
    }

    return query.orderBy(desc(reviews.createdAt));
  }

  async createReview(insertReview: InsertReview): Promise<Review> {
    const [review] = await db.insert(reviews).values(insertReview).returning();

    // Update product rating
    try {
      // Get all reviews for this product
      const productReviews = await this.getReviews(insertReview.productId);
      if (productReviews.length > 0) {
        // Calculate average rating
        const totalRating = productReviews.reduce(
          (sum, review) => sum + review.rating,
          0,
        );
        const avgRating = totalRating / productReviews.length;

        console.log(
          `Updating product ${insertReview.productId} rating to ${avgRating} based on ${productReviews.length} reviews`,
        );

        // Update the product with the new rating and review count
        await db
          .update(products)
          .set({
            rating: avgRating,
            numReviews: productReviews.length,
          })
          .where(eq(products.id, insertReview.productId));
      }
    } catch (error) {
      console.error("Error updating product rating:", error);
      // Continue anyway - we at least saved the review
    }

    return review;
  }

  // Wishlist operations
  async getWishlistItems(userId: number): Promise<Wishlist[]> {
    return db.select().from(wishlists).where(eq(wishlists.userId, userId));
  }

  async createWishlistItem(insertWishlist: InsertWishlist): Promise<Wishlist> {
    const [wishlistItem] = await db
      .insert(wishlists)
      .values(insertWishlist)
      .returning();
    return wishlistItem;
  }

  async deleteWishlistItem(
    userId: number,
    productId: number,
  ): Promise<boolean> {
    const result = await db
      .delete(wishlists)
      .where(
        and(eq(wishlists.userId, userId), eq(wishlists.productId, productId)),
      );
    return result.rowCount > 0;
  }

  // Cart operations
  async getCart(
    userId: number | null,
    sessionId: string | null,
  ): Promise<Cart | undefined> {
    if (!userId && !sessionId) {
      throw new Error("Either userId or sessionId must be provided");
    }

    let query = db.select().from(carts);

    if (userId) {
      query = query.where(eq(carts.userId, userId));
    } else if (sessionId) {
      query = query.where(eq(carts.sessionId, sessionId));
    }

    const [cart] = await query;
    return cart || undefined;
  }

  async createCart(insertCart: InsertCart): Promise<Cart> {
    const [cart] = await db.insert(carts).values(insertCart).returning();
    return cart;
  }

  async updateCart(
    id: number,
    updates: Partial<Cart>,
  ): Promise<Cart | undefined> {
    const [cart] = await db
      .update(carts)
      .set(updates)
      .where(eq(carts.id, id))
      .returning();
    return cart || undefined;
  }

  // CartItem operations
  async getCartItems(cartId: number): Promise<CartItem[]> {
    return db.select().from(cartItems).where(eq(cartItems.cartId, cartId));
  }

  async addCartItem(insertCartItem: InsertCartItem): Promise<CartItem> {
    if (!insertCartItem.quantity) {
      insertCartItem.quantity = 1;
    }

    const [cartItem] = await db
      .insert(cartItems)
      .values(insertCartItem)
      .returning();
    return cartItem;
  }

  async updateCartItem(
    id: number,
    quantity: number,
  ): Promise<CartItem | undefined> {
    const [cartItem] = await db
      .update(cartItems)
      .set({ quantity })
      .where(eq(cartItems.id, id))
      .returning();
    return cartItem || undefined;
  }

  async deleteCartItem(id: number): Promise<boolean> {
    const result = await db.delete(cartItems).where(eq(cartItems.id, id));
    return result.rowCount > 0;
  }

  async clearCart(cartId: number): Promise<boolean> {
    const result = await db
      .delete(cartItems)
      .where(eq(cartItems.cartId, cartId));
    return result.rowCount > 0;
  }

  // Coupon operations
  async getCoupons(): Promise<Coupon[]> {
    return db.select().from(coupons);
  }

  async getCoupon(id: number): Promise<Coupon | undefined> {
    const [coupon] = await db.select().from(coupons).where(eq(coupons.id, id));
    return coupon || undefined;
  }

  async getCouponByCode(code: string): Promise<Coupon | undefined> {
    // Convert to lowercase for case-insensitive comparison
    const normalizedCode = code.toLowerCase();
    const allCoupons = await db.select().from(coupons);

    // Manually compare codes case-insensitively
    const coupon = allCoupons.find(
      (c) => c.code.toLowerCase() === normalizedCode,
    );
    return coupon || undefined;
  }

  async getProductCoupons(productId: number): Promise<Coupon[]> {
    return db
      .select()
      .from(coupons)
      .where(or(eq(coupons.productId, productId), eq(coupons.productId, null)));
  }

  async createCoupon(insertCoupon: InsertCoupon): Promise<Coupon> {
    const [coupon] = await db
      .insert(coupons)
      .values({
        ...insertCoupon,
        usageCount: 0,
        active: insertCoupon.active !== undefined ? insertCoupon.active : true,
      })
      .returning();
    return coupon;
  }

  async updateCoupon(
    id: number,
    couponData: Partial<Coupon>,
  ): Promise<Coupon | undefined> {
    const [coupon] = await db
      .update(coupons)
      .set(couponData)
      .where(eq(coupons.id, id))
      .returning();
    return coupon || undefined;
  }

  async deleteCoupon(id: number): Promise<boolean> {
    const result = await db.delete(coupons).where(eq(coupons.id, id));
    return result.rowCount > 0;
  }

  async validateCoupon(
    code: string,
    productId?: number,
    total?: number,
  ): Promise<Coupon | null> {
    const coupon = await this.getCouponByCode(code);

    if (!coupon) return null;

    const now = new Date();

    // Check if coupon is active
    if (!coupon.active) return null;

    // Check if coupon is valid based on dates
    const validFrom = new Date(coupon.validFrom);
    const validTo = new Date(coupon.validTo);

    if (now < validFrom || now > validTo) return null;

    // Check if coupon has reached max usage
    if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit)
      return null;

    // Check if coupon is applicable to the product
    if (coupon.productId && productId && coupon.productId !== productId)
      return null;

    // Check minimum purchase amount
    if (total && coupon.minimumPurchase && total < coupon.minimumPurchase)
      return null;

    return coupon;
  }

  async applyCoupon(couponId: number): Promise<boolean> {
    const coupon = await this.getCoupon(couponId);
    if (!coupon) return false;

    // Increment usage count
    await db
      .update(coupons)
      .set({ usageCount: coupon.usageCount + 1 })
      .where(eq(coupons.id, couponId));

    return true;
  }
  // Vendor operations
  async getVendors(): Promise<Vendor[]> {
    return db.select().from(vendors);
  }

  async saveStoreSettings(data: {
  allow_guest_checkout: boolean;
  minimum_order_value: number;
  catalog_view: string;
  is_visible: boolean;
}): Promise<any> {
  const [settings] = await db
    .insert(store_settings)
    .values(data)
    .returning();
  return settings;
}

  async getVendorByUserId(userId: number): Promise<Vendor | undefined> {
    const user = await this.getUser(userId);
    if (!user) return undefined;

    const [vendor] = await db
      .select()
      .from(vendors)
      .where(eq(vendors.email, user.email))
      .limit(1);

    return vendor || undefined;
  }

  async getVendor(id: number): Promise<Vendor | undefined> {
    const [vendor] = await db.select().from(vendors).where(eq(vendors.id, id));
    // const user =  await db.select().from(users).where(eq(users.username, vendor.name));
    // const [user] = await db
    //   .select()
    //   .from(users)
    //   .where(eq(users.firstName, vendor.name));

    // console.log("User:", user);
    return vendor || undefined;
  }

  async getVendorBySlug(slug: string): Promise<Vendor | undefined> {
    const [vendor] = await db
      .select()
      .from(vendors)
      .where(eq(vendors.slug, slug));
    return vendor || undefined;
  }

  async getVendorByEmail(email: string): Promise<Vendor | undefined> {
    const [vendor] = await db
      .select()
      .from(vendors)
      .where(eq(vendors.email, email));
    return vendor || undefined;
  }

  async createVendor(insertVendor: InsertVendor): Promise<Vendor> {
    const [vendor] = await db.insert(vendors).values(insertVendor).returning();
    return vendor;
  }

  async updateVendor(
    id: number,
    vendorData: Partial<Vendor>,
  ): Promise<Vendor | undefined> {
    const [vendor] = await db
      .update(vendors)
      .set(vendorData)
      .where(eq(vendors.id, id))
      .returning();
    return vendor || undefined;
  }

    async updateStoreSettings(
    id: number,
    storeSettingsData: Partial<StoreSettings>,
  ): Promise<Vendor | undefined> {
    const [vendor] = await db
      .update(store_settings)
        .set(storeSettingsData)
      .where(eq(store_settings.id, id))
      .returning();
    return vendor || undefined;
  }

  async deleteVendor(id: number): Promise<boolean> {
    const result = await db.delete(vendors).where(eq(vendors.id, id));
    return result.rowCount > 0;
  }

  // Payment Gateway operations
  async getPaymentGateways(): Promise<PaymentGateway[]> {
    return db.select().from(paymentGateways);
  }

  async getActivePaymentGateways(): Promise<PaymentGateway[]> {
    return db
      .select()
      .from(paymentGateways)
      .where(eq(paymentGateways.isActive, true));
  }

  async getPaymentGateway(id: number): Promise<PaymentGateway | undefined> {
    const [gateway] = await db
      .select()
      .from(paymentGateways)
      .where(eq(paymentGateways.id, id));
    return gateway || undefined;
  }

  async getPaymentGatewayByType(
    type: string,
  ): Promise<PaymentGateway | undefined> {
    const [gateway] = await db
      .select()
      .from(paymentGateways)
      .where(eq(paymentGateways.type, type));
    return gateway || undefined;
  }

  async createPaymentGateway(
    insertGateway: InsertPaymentGateway,
  ): Promise<PaymentGateway> {
    // If setting as default, update all existing gateways to not be default
    if (insertGateway.isDefault) {
      await db
        .update(paymentGateways)
        .set({ isDefault: false })
        .where(eq(paymentGateways.isDefault, true));
    }

    const [gateway] = await db
      .insert(paymentGateways)
      .values(insertGateway)
      .returning();
    return gateway;
  }

  async updatePaymentGateway(
    id: number,
    gatewayData: Partial<PaymentGateway>,
  ): Promise<PaymentGateway | undefined> {
    // If setting as default, update all other gateways to not be default
    if (gatewayData.isDefault) {
      await db
        .update(paymentGateways)
        .set({ isDefault: false })
        .where(
          and(eq(paymentGateways.isDefault, true), ne(paymentGateways.id, id)),
        );
    }

    const [gateway] = await db
      .update(paymentGateways)
      .set({ ...gatewayData, updatedAt: new Date() })
      .where(eq(paymentGateways.id, id))
      .returning();
    return gateway || undefined;
  }

  async deletePaymentGateway(id: number): Promise<boolean> {
    // Check if gateway is default before deletion
    const [gateway] = await db
      .select()
      .from(paymentGateways)
      .where(eq(paymentGateways.id, id));

    if (gateway && gateway.isDefault) {
      return false; // Don't delete default gateway
    }

    const result = await db
      .delete(paymentGateways)
      .where(eq(paymentGateways.id, id));
    return result.rowCount > 0;
  }

  async setDefaultPaymentGateway(id: number): Promise<boolean> {
    // First check if gateway exists
    const [gateway] = await db
      .select()
      .from(paymentGateways)
      .where(eq(paymentGateways.id, id));

    if (!gateway) {
      return false;
    }

    // Set all gateways to not default
    await db
      .update(paymentGateways)
      .set({ isDefault: false })
      .where(ne(paymentGateways.id, id));

    // Set this gateway as default
    const result = await db
      .update(paymentGateways)
      .set({ isDefault: true })
      .where(eq(paymentGateways.id, id));

    return result.rowCount > 0;
  }

  // Language operations
  async getLanguages(): Promise<Language[]> {
    return db.select().from(languages);
  }

  async getLanguage(id: number): Promise<Language | undefined> {
    const [language] = await db
      .select()
      .from(languages)
      .where(eq(languages.id, id));
    return language || undefined;
  }

  async getLanguageByCode(code: string): Promise<Language | undefined> {
    const [language] = await db
      .select()
      .from(languages)
      .where(eq(languages.code, code));
    return language || undefined;
  }

  async getDefaultLanguage(): Promise<Language | undefined> {
    const [language] = await db
      .select()
      .from(languages)
      .where(eq(languages.isDefault, true));
    return language || undefined;
  }

  async createLanguage(language: InsertLanguage): Promise<Language> {
    // If setting as default, update all others first
    if (language.isDefault) {
      await db
        .update(languages)
        .set({ isDefault: false })
        .where(eq(languages.isDefault, true));
    }

    // If this is the first language, force it to be default
    const allLanguages = await this.getLanguages();
    if (allLanguages.length === 0) {
      language.isDefault = true;
    }

    // Insert the new language
    const [newLanguage] = await db
      .insert(languages)
      .values(language)
      .returning();
    return newLanguage;
  }

  async updateLanguage(
    id: number,
    language: Partial<Language>,
  ): Promise<Language | undefined> {
    // If setting as default, update all others first
    if (language.isDefault) {
      await db
        .update(languages)
        .set({ isDefault: false })
        .where(ne(languages.id, id));
    }

    // Update the language
    const [updatedLanguage] = await db
      .update(languages)
      .set(language)
      .where(eq(languages.id, id))
      .returning();
    return updatedLanguage || undefined;
  }

  async deleteLanguage(id: number): Promise<boolean> {
    // Check if this is the default language (cannot delete default)
    const [language] = await db
      .select()
      .from(languages)
      .where(eq(languages.id, id));

    if (!language || language.isDefault) {
      return false;
    }

    // Delete all translations for this language
    await db.delete(translations).where(eq(translations.languageId, id));

    // Delete the language
    const result = await db.delete(languages).where(eq(languages.id, id));
    return result.rowCount > 0;
  }

  async setDefaultLanguage(id: number): Promise<boolean> {
    // Check if language exists
    const [language] = await db
      .select()
      .from(languages)
      .where(eq(languages.id, id));

    if (!language) return false;

    // Set all languages to non-default
    await db
      .update(languages)
      .set({ isDefault: false })
      .where(ne(languages.id, id));

    // Set the target language as default
    const result = await db
      .update(languages)
      .set({ isDefault: true })
      .where(eq(languages.id, id));

    return result.rowCount > 0;
  }

  // Translation operations
  async getTranslations(
    languageId: number,
    namespace?: string,
  ): Promise<Translation[]> {
    let query = db
      .select()
      .from(translations)
      .where(eq(translations.languageId, languageId));

    if (namespace) {
      query = query.where(eq(translations.namespace, namespace));
    }

    return query;
  }

  async getTranslation(id: number): Promise<Translation | undefined> {
    const [translation] = await db
      .select()
      .from(translations)
      .where(eq(translations.id, id));
    return translation || undefined;
  }

  async getTranslationByKey(
    languageId: number,
    namespace: string,
    key: string,
  ): Promise<Translation | undefined> {
    const [translation] = await db
      .select()
      .from(translations)
      .where(
        and(
          eq(translations.languageId, languageId),
          eq(translations.namespace, namespace),
          eq(translations.key, key),
        ),
      );
    return translation || undefined;
  }

  async createTranslation(
    translation: InsertTranslation,
  ): Promise<Translation> {
    const [newTranslation] = await db
      .insert(translations)
      .values(translation)
      .returning();
    return newTranslation;
  }

  async updateTranslation(
    id: number,
    translation: Partial<Translation>,
  ): Promise<Translation | undefined> {
    const [updatedTranslation] = await db
      .update(translations)
      .set(translation)
      .where(eq(translations.id, id))
      .returning();
    return updatedTranslation || undefined;
  }

  async deleteTranslation(id: number): Promise<boolean> {
    const result = await db.delete(translations).where(eq(translations.id, id));
    return result.rowCount > 0;
  }
  // Vendor customer operations
  async getVendorCustomers(vendorId: number): Promise<any[]> {
    try {
      const query = `
        SELECT DISTINCT
          u.id,
          u.first_name as "firstName",
          u.last_name as "lastName",
          u.email,
          u.phone,
          u.address,
          u.city,
          u.state,
          u.country,
          u.created_at as "createdAt",
          COUNT(DISTINCT o.id) as "totalOrders",
          COALESCE(SUM(oi.price * oi.quantity), 0) as "totalSpent",
          MAX(o.created_at) as "lastOrderDate",
          CASE
            WHEN COUNT(DISTINCT o.id) > 0
            THEN COALESCE(SUM(oi.price * oi.quantity), 0) / COUNT(DISTINCT o.id)
            ELSE 0
          END as "averageOrderValue",
          'active' as status
        FROM users u
        INNER JOIN orders o ON u.id = o.user_id
        INNER JOIN order_items oi ON o.id = oi.order_id
        INNER JOIN products p ON oi.product_id = p.id
        WHERE p.vendor_id = $1
        GROUP BY u.id, u.first_name, u.last_name, u.email, u.phone, u.address, u.city, u.state, u.country, u.created_at
        ORDER BY "totalSpent" DESC
      `;

      const result = await pool.query(query, [vendorId]);
      return result.rows;
    } catch (error) {
      console.error("Error fetching vendor customers:", error);
      return [];
    }
  }

  async getCustomerOrdersForVendor(
    customerId: number,
    vendorId: number,
  ): Promise<any[]> {
    try {
      const query = `
        SELECT DISTINCT
          o.id,
          o.total,
          o.status,
          o.created_at as "createdAt",
          o.payment_status as "paymentStatus",
          COUNT(oi.id) as "itemCount"
        FROM orders o
        INNER JOIN order_items oi ON o.id = oi.order_id
        INNER JOIN products p ON oi.product_id = p.id
        WHERE o.user_id = $1 AND p.vendor_id = $2
        GROUP BY o.id, o.total, o.status, o.created_at, o.payment_status
        ORDER BY o.created_at DESC
        LIMIT 10
      `;

      const result = await pool.query(query, [customerId, vendorId]);
      return result.rows;
    } catch (error) {
      console.error("Error fetching customer orders for vendor:", error);
      return [];
    }
  }

  // Vendor reviews operations
  async getVendorReviews(vendorId: number): Promise<any[]> {
    try {
      const query = `
        SELECT
          r.id,
          r.rating,
          r.comment,
          r.created_at as "createdAt",
          u.first_name as "customerFirstName",
          u.last_name as "customerLastName",
          u.email as "customerEmail",
          p.id as "productId",
          p.name as "productName",
          p.slug as "productSlug",
          p.images as "productImages"
        FROM reviews r
        INNER JOIN products p ON r.product_id = p.id
        INNER JOIN users u ON r.user_id = u.id
        WHERE p.vendor_id = $1
        ORDER BY r.created_at DESC
      `;

      const result = await pool.query(query, [vendorId]);
      return result.rows;
    } catch (error) {
      console.error("Error fetching vendor reviews:", error);
      return [];
    }
  }

  // Site settings operations
  async getSiteSettings(): Promise<SiteSettings[]> {
    return await db.select().from(siteSettings);
  }

  async getSiteSetting(key: string): Promise<SiteSettings | undefined> {
    const [settings] = await db
      .select()
      .from(siteSettings)
      .where(eq(siteSettings.key, key));
    return settings;
  }

  async updateSiteSetting(key: string, value: any): Promise<SiteSettings> {
    const [result] = await db
      .insert(siteSettings)
      .values({ key, value })
      .onConflictDoUpdate({
        target: siteSettings.key,
        set: { value, updatedAt: sql`NOW()` },
      })
      .returning();
    return result;
  }

  async createSiteSetting(setting: InsertSiteSettings): Promise<SiteSettings> {
    const [newSetting] = await db
      .insert(siteSettings)
      .values(setting)
      .returning();
    return newSetting;
  }

  // Site configuration operations
  async getSiteConfig(): Promise<SiteConfig | undefined> {
    const [config] = await db.select().from(siteConfig).limit(1);
    return config;
  }

  async updateSiteConfig(config: Partial<SiteConfig>): Promise<SiteConfig> {
    const [updated] = await db
      .update(siteConfig)
      .set({ ...config, updatedAt: sql`NOW()` })
      .where(eq(siteConfig.id, 1))
      .returning();
    return updated;
  }

  async createSiteConfig(config: InsertSiteConfig): Promise<SiteConfig> {
    const [newConfig] = await db
      .insert(siteConfig)
      .values(config)
      .returning();
    return newConfig;
  }

  async getAllSiteSettings(): Promise<any> {
    const settings = await db.select().from(siteSettings);
    return settings.reduce((acc, setting) => {
      acc[setting.key] = setting.value;
      return acc;
    }, {});
  }

  async importTranslations(
    languageId: number,
    translationsToImport: InsertTranslation[],
  ): Promise<Translation[]> {
    const results: Translation[] = [];

    // Use a transaction to ensure all imports are atomic
    await db.transaction(async (tx) => {
      for (const translation of translationsToImport) {
        // Check if translation already exists
        const [existing] = await tx
          .select()
          .from(translations)
          .where(
            and(
              eq(translations.languageId, languageId),
              eq(translations.namespace, translation.namespace),
              eq(translations.key, translation.key),
            ),
          );

        if (existing) {
          // Update existing translation
          const [updated] = await tx
            .update(translations)
            .set({ value: translation.value })
            .where(eq(translations.id, existing.id))
            .returning();
          if (updated) results.push(updated);
        } else {
          // Create new translation
          const [created] = await tx
            .insert(translations)
            .values({
              languageId,
              namespace: translation.namespace,
              key: translation.key,
              value: translation.value,
            })
            .returning();
          results.push(created);
        }
      }
    });

    return results;
  }

  // Make.com integration operations
  async getMakeIntegrations(): Promise<MakeIntegration[]> {
    return db.select().from(makeIntegrations).orderBy(desc(makeIntegrations.createdAt));
  }

  async getMakeIntegration(id: number): Promise<MakeIntegration | undefined> {
    const [integration] = await db
      .select()
      .from(makeIntegrations)
      .where(eq(makeIntegrations.id, id));
    return integration || undefined;
  }

  async createMakeIntegration(insertIntegration: InsertMakeIntegration): Promise<MakeIntegration> {
    const [integration] = await db
      .insert(makeIntegrations)
      .values(insertIntegration)
      .returning();
    return integration;
  }

  async updateMakeIntegration(
    id: number,
    integrationData: Partial<MakeIntegration>,
  ): Promise<MakeIntegration | undefined> {
    const [integration] = await db
      .update(makeIntegrations)
      .set({ ...integrationData, updatedAt: new Date() })
      .where(eq(makeIntegrations.id, id))
      .returning();
    return integration || undefined;
  }

  async deleteMakeIntegration(id: number): Promise<boolean> {
    const result = await db
      .delete(makeIntegrations)
      .where(eq(makeIntegrations.id, id));
    return result.rowCount > 0;
  }

  // Make.com execution operations
  async getMakeExecutions(integrationId?: number): Promise<MakeExecutionLog[]> {
    try {
      let query = db.select().from(makeExecutionLogs);

      if (integrationId) {
        query = query.where(eq(makeExecutionLogs.automationId, integrationId));
      }

      const results = await query.orderBy(desc(makeExecutionLogs.executedAt));
      console.log(`Found ${results.length} Make.com executions`);
      return results;
    } catch (error) {
      console.error("Error fetching Make.com executions:", error);
      return [];
    }
  }

  async createMakeExecution(insertExecution: InsertMakeExecutionLog): Promise<MakeExecutionLog> {
    const [execution] = await db
      .insert(makeExecutionLogs)
      .values(insertExecution)
      .returning();
    return execution;
  }

  // Vendor Payment Settings operations
  async getVendorPaymentSettings(
    vendorId: number,
  ): Promise<VendorPaymentSettings | undefined> {
    const [settings] = await db
      .select()
      .from(vendorPaymentSettings)
      .where(eq(vendorPaymentSettings.vendorId, vendorId));
    return settings || undefined;
  }

  async createVendorPaymentSettings(
    insertSettings: InsertVendorPaymentSettings,
  ): Promise<VendorPaymentSettings> {
    const [settings] = await db
      .insert(vendorPaymentSettings)
      .values(insertSettings)
      .returning();
    return settings;
  }

  async updateVendorPaymentSettings(
    vendorId: number,
    settingsData: Partial<InsertVendorPaymentSettings>,
  ): Promise<VendorPaymentSettings | undefined> {
    // Check if settings exist
    const existing = await this.getVendorPaymentSettings(vendorId);

    if (existing) {
      // Update existing settings
      const [updated] = await db
        .update(vendorPaymentSettings)
        .set({ ...settingsData, updatedAt: new Date() })
        .where(eq(vendorPaymentSettings.vendorId, vendorId))
        .returning();
      return updated || undefined;
    } else {
      // Create new settings
      return this.createVendorPaymentSettings({
        vendorId,
        ...settingsData,
      } as InsertVendorPaymentSettings);
    }
  }

  // Payment Transactions operations
  async getPaymentTransactions(
    vendorId?: number,
  ): Promise<PaymentTransaction[]> {
    if (vendorId) {
      return db
        .select()
        .from(paymentTransactions)
        .where(eq(paymentTransactions.vendorId, vendorId))
        .orderBy(desc(paymentTransactions.createdAt));
    }
    return db
      .select()
      .from(paymentTransactions)
      .orderBy(desc(paymentTransactions.createdAt));
  }

  async createPaymentTransaction(
    insertTransaction: InsertPaymentTransaction,
  ): Promise<PaymentTransaction> {
    const [transaction] = await db
      .insert(paymentTransactions)
      .values(insertTransaction)
      .returning();
    return transaction;
  }

  async updatePaymentTransaction(
    id: number,
    transactionData: Partial<PaymentTransaction>,
  ): Promise<PaymentTransaction | undefined> {
    const [transaction] = await db
      .update(paymentTransactions)
      .set(transactionData)
      .where(eq(paymentTransactions.id, id))
      .returning();
    return transaction || undefined;
  }

  // Commission Settings operations
  async getCommissionSettings(): Promise<CommissionSettings[]> {
    return db
      .select()
      .from(commissionSettings)
      .orderBy(desc(commissionSettings.createdAt));
  }

  async getCommissionSetting(
    id: number,
  ): Promise<CommissionSettings | undefined> {
    const [setting] = await db
      .select()
      .from(commissionSettings)
      .where(eq(commissionSettings.id, id));
    return setting || undefined;
  }

  async createCommissionSettings(
    settings: InsertCommissionSettings,
  ): Promise<CommissionSettings> {
    const [setting] = await db
      .insert(commissionSettings)
      .values(settings)
      .returning();
    return setting;
  }

  async updateCommissionSettings(
    id: number,
    settings: Partial<CommissionSettings>,
  ): Promise<CommissionSettings | undefined> {
    const [updated] = await db
      .update(commissionSettings)
      .set(settings)
      .where(eq(commissionSettings.id, id))
      .returning();
    return updated || undefined;
  }

  // Commission history operations
  async getCommissionHistory(): Promise<CommissionHistory[]> {
    return db
      .select()
      .from(commissionHistory)
      .orderBy(desc(commissionHistory.changeDate));
  }

  async createCommissionHistory(
    history: InsertCommissionHistory,
  ): Promise<CommissionHistory> {
    const [historyRecord] = await db
      .insert(commissionHistory)
      .values(history)
      .returning();
    return historyRecord;
  }

  // Vendor earnings operations
  async getVendorEarnings(
    vendorId: number,
    options: {
      status?: string;
      period?: string;
      limit?: number;
    } = {},
  ): Promise<VendorEarnings[]> {
    let query = db
      .select()
      .from(vendorEarnings)
      .where(eq(vendorEarnings.vendorId, vendorId));

    if (options.status) {
      query = query.where(eq(vendorEarnings.status, options.status));
    }

    if (options.period) {
      const now = new Date();
      let startDate: Date;

      switch (options.period) {
        case "week":
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case "month":
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
          break;
        case "quarter":
          startDate = new Date(
            now.getFullYear(),
            Math.floor(now.getMonth() / 3) * 3,
            1,
          );
          break;
        default:
          startDate = new Date(now.getFullYear(), 0, 1);
      }

      query = query.where(gte(vendorEarnings.earnedAt, startDate));
    }

    query = query.orderBy(desc(vendorEarnings.earnedAt));

    if (options.limit) {
      query = query.limit(options.limit);
    }

    return query;
  }

  async getAllVendorEarnings(
    options: {
      vendorId?: number;
      status?: string;
      period?: string;
      limit?: number;
    } = {},
  ): Promise<VendorEarnings[]> {
    let query = db.select().from(vendorEarnings);

    if (options.vendorId) {
      query = query.where(eq(vendorEarnings.vendorId, options.vendorId));
    }

    if (options.status) {
      query = query.where(eq(vendorEarnings.status, options.status));
    }

    if (options.period) {
      const now = new Date();
      let startDate: Date;

      switch (options.period) {
        case "week":
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case "month":
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
          break;
        case "quarter":
          startDate = new Date(
            now.getFullYear(),
            Math.floor(now.getMonth() / 3) * 3,
            1,
          );
          break;
        default:
          startDate = new Date(now.getFullYear(), 0, 1);
      }

      query = query.where(gte(vendorEarnings.earnedAt, startDate));
    }

    query = query.orderBy(desc(vendorEarnings.earnedAt));

    if (options.limit) {
      query = query.limit(options.limit);
    }

    return query;
  }

  async createVendorEarning(
    earning: InsertVendorEarnings,
  ): Promise<VendorEarnings> {
    const [created] = await db
      .insert(vendorEarnings)
      .values(earning)
      .returning();
    return created;
  }

  async updateVendorEarningStatus(
    orderId: number,
    vendorId: number,
    productId: number,
    status: string,
  ): Promise<boolean> {
    const result = await db
      .update(vendorEarnings)
      .set({ status })
      .where(
        and(
          eq(vendorEarnings.orderId, orderId),
          eq(vendorEarnings.vendorId, vendorId),
          eq(vendorEarnings.productId, productId),
        ),
      );
    return result.rowCount > 0;
  }

  async getVendorAvailableBalance(vendorId: number): Promise<number> {
    // Only include earnings from delivered orders (case insensitive)
    const earnings = await db
      .select({
        earning: vendorEarnings,
        order: orders,
      })
      .from(vendorEarnings)
      .innerJoin(orders, eq(vendorEarnings.orderId, orders.id))
      .where(
        and(
          eq(vendorEarnings.vendorId, vendorId),
          eq(vendorEarnings.status, "available"),
          or(eq(orders.status, "delivered"), eq(orders.status, "Delivered")),
        ),
      );

    return earnings.reduce((total, item) => total + item.earning.netAmount, 0);
  }

  async getVendorDeliveredEarnings(
    vendorId: number,
  ): Promise<VendorEarnings[]> {
    // Get earnings only from delivered orders with available status
    const earnings = await db
      .select({
        earning: vendorEarnings,
        order: orders,
      })
      .from(vendorEarnings)
      .innerJoin(orders, eq(vendorEarnings.orderId, orders.id))
      .where(
        and(
          eq(vendorEarnings.vendorId, vendorId),
          eq(vendorEarnings.status, "available"),
          or(eq(orders.status, "delivered"), eq(orders.status, "Delivered")),
        ),
      )
      .orderBy(desc(vendorEarnings.createdAt));

    return earnings.map((item) => item.earning);
  }

  // Get detailed earnings with order and product information
  async getVendorDetailedEarnings(vendorId: number): Promise<any[]> {
    const earnings = await db
      .select({
        earning: vendorEarnings,
        order: orders,
        product: products,
        orderItem: orderItems,
        paymentTransaction: paymentTransactions,
      })
      .from(vendorEarnings)
      .innerJoin(orders, eq(vendorEarnings.orderId, orders.id))
      .innerJoin(products, eq(vendorEarnings.productId, products.id))
      .leftJoin(orderItems, eq(vendorEarnings.orderItemId, orderItems.id))
      .leftJoin(
        paymentTransactions,
        and(
          eq(paymentTransactions.orderId, vendorEarnings.orderId),
          eq(paymentTransactions.vendorId, vendorEarnings.vendorId),
          eq(paymentTransactions.productId, vendorEarnings.productId),
        ),
      )
      .where(eq(vendorEarnings.vendorId, vendorId))
      .orderBy(desc(vendorEarnings.createdAt));

    return earnings.map((item) => ({
      id: item.earning.id,
      orderId: item.earning.orderId,
      productId: item.earning.productId,
      productName: item.product.name,
      productImage: item.product.image,
      grossAmount: item.earning.grossAmount,
      commissionRate: item.earning.commissionRate,
      commissionAmount: item.earning.commissionAmount,
      netAmount: item.earning.netAmount,
      status: item.earning.status,
      earnedAt: item.earning.earnedAt,
      orderStatus: item.order.status,
      orderDate: item.order.createdAt,
      orderTotal: item.order.totalAmount,
      paymentStatus: item.order.paymentStatus,
      quantity: item.orderItem?.quantity || 1,
      unitPrice: item.orderItem?.price || item.earning.grossAmount,
      paymentMethod: item.paymentTransaction?.paymentMethod || "N/A",
      transactionId: item.paymentTransaction?.transactionId || "N/A",
      adminCut: item.earning.commissionAmount,
      vendorEarning: item.earning.netAmount,
      deliveredAt:
        item.order.status === "delivered" ? item.order.updatedAt : null,
    }));
  }

  // Vendor Payouts operations
  async getVendorPayouts(
    vendorId: number,
    options: {
      status?: string;
      limit?: number;
    } = {},
  ): Promise<VendorPayouts[]> {
    let query = db
      .select()
      .from(vendorPayouts)
      .where(eq(vendorPayouts.vendorId, vendorId));

    if (options.status) {
      query = query.where(eq(vendorPayouts.status, options.status));
    }

    query = query.orderBy(desc(vendorPayouts.createdAt));

    if (options.limit) {
      query = query.limit(options.limit);
    }

    return query;
  }

  async getAllPayouts(
    options: {
      status?: string;
      vendorId?: number;
      limit?: number;
    } = {},
  ): Promise<VendorPayouts[]> {
    let query = db.select().from(vendorPayouts);

    if (options.vendorId) {
      query = query.where(eq(vendorPayouts.vendorId, options.vendorId));
    }

    if (options.status) {
      query = query.where(eq(vendorPayouts.status, options.status));
    }

    query = query.orderBy(desc(vendorPayouts.createdAt));

    if (options.limit) {
      query = query.limit(options.limit);
    }

    return query;
  }

  async createPayoutRequest(
    vendorId: number,
    payoutData: {
      amount: number;
      notes?: string;
      paymentMethod: string;
    },
  ): Promise<VendorPayouts> {
    // Get vendor info to verify existence
    const vendor = await this.getVendor(vendorId);
    if (!vendor) {
      throw new Error("Vendor not found");
    }

    // Remove bank details storage - they will be fetched from vendor profile when needed
    const [payout] = await db
      .insert(vendorPayouts)
      .values({
        vendorId,
        payoutPeriodStart: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
        payoutPeriodEnd: new Date(),
        totalEarnings: payoutData.amount,
        totalCommission: 0,
        payoutAmount: payoutData.amount,
        status: "pending",
        paymentMethod: payoutData.paymentMethod,
        bankDetails: null, // No longer storing bank details snapshot
        notes: payoutData.notes,
      })
      .returning();

    return payout;
  }

  async processPayout(
    payoutId: number,
    processData: {
      transactionReference: string;
      notes?: string;
      processedBy: number;
    },
  ): Promise<VendorPayouts> {
    const [payout] = await db
      .update(vendorPayouts)
      .set({
        status: "completed",
        transactionReference: processData.transactionReference,
        notes: processData.notes,
        processedBy: processData.processedBy,
        processedAt: new Date(),
      })
      .where(eq(vendorPayouts.id, payoutId))
      .returning();

    if (!payout) {
      throw new Error("Payout not found");
    }

    return payout;
  }

  async processPayout(
    payoutId: number,
    processData: {
      transactionReference: string;
      notes?: string;
      processedBy: number;
    },
  ): Promise<VendorPayouts> {
    const [updated] = await db
      .update(vendorPayouts)
      .set({
        status: "completed",
        transactionReference: processData.transactionReference,
        notes: processData.notes,
        processedBy: processData.processedBy,
        processedAt: new Date(),
      })
      .where(eq(vendorPayouts.id, payoutId))
      .returning();

    return updated;
  }

  async updateVendorPayout(
    payoutId: number,
    updateData: Partial<VendorPayouts>,
  ): Promise<VendorPayouts> {
    const [updated] = await db
      .update(vendorPayouts)
      .set(updateData)
      .where(eq(vendorPayouts.id, payoutId))
      .returning();

    return updated;
  }

  async createPayoutItem(itemData: {
    payoutId: number;
    earningId: number;
    amount: number;
  }): Promise<any> {
    const [created] = await db.insert(payoutItems).values(itemData).returning();

    return created;
  }

  async getPayoutItems(payoutId: number): Promise<any[]> {
    const items = await db
      .select()
      .from(payoutItems)
      .where(eq(payoutItems.payoutId, payoutId));

    return items;
  }

  async updateVendorEarning(
    earningId: number,
    updateData: Partial<VendorEarnings>,
  ): Promise<VendorEarnings> {
    const [updated] = await db
      .update(vendorEarnings)
      .set(updateData)
      .where(eq(vendorEarnings.id, earningId))
      .returning();

    return updated;
  }

  // Product Variant operations
  async getProductVariants(productId: number): Promise<any[]> {
    const variants = await db
      .select()
      .from(productVariants)
      .where(eq(productVariants.productId, productId))
      .orderBy(productVariants.id);

    return variants;
  }

  async getProductWithVariants(
    id: number,
  ): Promise<(Product & { variants?: any[] }) | undefined> {
    const product = await this.getProduct(id);
    if (!product) return undefined;

    const variants = await this.getProductVariants(id);
    return {
      ...product,
      variants: variants.length > 0 ? variants : undefined,
    };
  }

  async createProductVariant(variant: any): Promise<any> {
    const [created] = await db
      .insert(productVariants)
      .values({
        productId: variant.productId,
        name: variant.name || variant.color || "Default",
        price: variant.price,
        stock: variant.stock || 0,
        sku: variant.sku,
        size: variant.size,
        color: variant.color,
        options: variant.options,
        images: variant.images,
        isActive: variant.isActive !== false,
      })
      .returning();

    return created;
  }

  async updateProductVariant(
    id: number,
    variant: Partial<any>,
  ): Promise<any | undefined> {
    const [updated] = await db
      .update(productVariants)
      .set({
        name: variant.name,
        price: variant.price,
        stock: variant.stock,
        sku: variant.sku,
        size: variant.size,
        color: variant.color,
        options: variant.options,
        images: variant.images,
        isActive: variant.isActive,
      })
      .where(eq(productVariants.id, id))
      .returning();

    return updated;
  }

  async deleteProductVariant(id: number): Promise<boolean> {
    const result = await db
      .delete(productVariants)
      .where(eq(productVariants.id, id));

    return (result.rowCount ?? 0) > 0;
  }

  async updateVariantStock(
    variantId: number,
    newStock: number,
  ): Promise<boolean> {
    const result = await db
      .update(productVariants)
      .set({ stock: newStock })
      .where(eq(productVariants.id, variantId));

    return (result.rowCount ?? 0) > 0;
  }

  // Admin Notification operations
  async getAdminNotifications(options?: {
    isRead?: boolean;
    isArchived?: boolean;
    type?: string;
    category?: string;
    priority?: string;
    limit?: number;
    offset?: number;
  }): Promise<AdminNotification[]> {
    let query = db
      .select({
        id: adminNotifications.id,
        title: adminNotifications.title,
        message: adminNotifications.message,
        type: adminNotifications.type,
        category: adminNotifications.category,
        priority: adminNotifications.priority,
        isRead: adminNotifications.isRead,
        isArchived: adminNotifications.isArchived,
        relatedEntityType: adminNotifications.relatedEntityType,
        relatedEntityId: adminNotifications.relatedEntityId,
        relatedData: adminNotifications.relatedData,
        actionRequired: adminNotifications.actionRequired,
        actionUrl: adminNotifications.actionUrl,
        actionLabel: adminNotifications.actionLabel,
        source: adminNotifications.source,
        triggeredBy: adminNotifications.triggeredBy,
        createdAt: adminNotifications.createdAt,
        readAt: adminNotifications.readAt,
        archivedAt: adminNotifications.archivedAt,
        triggeredByUser: {
          id: users.id,
          username: users.username,
          firstName: users.firstName,
          lastName: users.lastName,
        },
      })
      .from(adminNotifications)
      .leftJoin(users, eq(adminNotifications.triggeredBy, users.id));

    const conditions = [];

    if (options?.isRead !== undefined) {
      conditions.push(eq(adminNotifications.isRead, options.isRead));
    }

    if (options?.isArchived !== undefined) {
      conditions.push(eq(adminNotifications.isArchived, options.isArchived));
    }

    if (options?.type) {
      conditions.push(eq(adminNotifications.type, options.type));
    }

    if (options?.category) {
      conditions.push(eq(adminNotifications.category, options.category));
    }

    if (options?.priority) {
      conditions.push(eq(adminNotifications.priority, options.priority));
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    query = query.orderBy(desc(adminNotifications.createdAt));

    if (options?.limit) {
      query = query.limit(options.limit);
    }

    if (options?.offset) {
      query = query.offset(options.offset);
    }

    return await query;
  }

  async getAdminNotification(id: number): Promise<AdminNotification | undefined> {
    const result = await db
      .select()
      .from(adminNotifications)
      .where(eq(adminNotifications.id, id))
      .limit(1);

    return result[0];
  }

  async createAdminNotification(notification: InsertAdminNotification): Promise<AdminNotification> {
    const [result] = await db
      .insert(adminNotifications)
      .values(notification)
      .returning();

    return result;
  }

  async updateAdminNotification(
    id: number,
    notification: Partial<AdminNotification>,
  ): Promise<AdminNotification | undefined> {
    const [result] = await db
      .update(adminNotifications)
      .set(notification)
      .where(eq(adminNotifications.id, id))
      .returning();

    return result;
  }

  async markNotificationAsRead(id: number): Promise<AdminNotification | undefined> {
    return this.updateAdminNotification(id, {
      isRead: true,
      readAt: new Date(),
    });
  }

  async markNotificationAsUnread(id: number): Promise<AdminNotification | undefined> {
    return this.updateAdminNotification(id, {
      isRead: false,
      readAt: null,
    });
  }

  async archiveNotification(id: number): Promise<AdminNotification | undefined> {
    return this.updateAdminNotification(id, {
      isArchived: true,
      archivedAt: new Date(),
    });
  }

  async deleteAdminNotification(id: number): Promise<boolean> {
    const result = await db
      .delete(adminNotifications)
      .where(eq(adminNotifications.id, id));

    return (result.rowCount ?? 0) > 0;
  }

  async getUnreadNotificationCount(): Promise<number> {
    const result = await db
      .select({ count: sql<number>`count(*)` })
      .from(adminNotifications)
      .where(and(
        eq(adminNotifications.isRead, false),
        eq(adminNotifications.isArchived, false)
      ));

    return result[0]?.count || 0;
  }

  async markAllNotificationsAsRead(): Promise<boolean> {
    const result = await db
      .update(adminNotifications)
      .set({
        isRead: true,
        readAt: new Date(),
      })
      .where(eq(adminNotifications.isRead, false));

    return (result.rowCount ?? 0) > 0;
  }

  // Product Settings methods
  async getProductSettings(): Promise<any> {
    try {
      console.log("Querying product_settings table...");
      const result = await pool.query(
        "SELECT * FROM product_settings WHERE id = 1"
      );
      console.log("Product settings query result:", result.rows.length, "rows");
      if (result.rows.length > 0) {
        console.log("Found product settings:", result.rows[0]);
        return result.rows[0];
      }
      console.log("No product settings found in database");
      return null;
    } catch (error) {
      console.error("Error in getProductSettings:", error);
      // If table doesn't exist, return null so default settings are used
      if (error.code === '42P01') {
        console.log("Product settings table doesn't exist, returning null for defaults");
        return null;
      }
      throw error;
    }
  }

  async createProductSettings(data: any): Promise<any> {
    try {
      const fields = Object.keys(data);
      const values = Object.values(data);
      const placeholders = values.map((_, i) => `$${i + 1}`).join(", ");

      const result = await pool.query(
        `INSERT INTO product_settings (${fields.join(", ")}) VALUES (${placeholders}) RETURNING *`,
        values
      );
      return result.rows[0];
    } catch (error) {
      console.error("Error creating product settings:", error);
      throw error;
    }
  }

  async updateProductSettings(data: any): Promise<any> {
    try {
      // Map camelCase field names to snake_case column names
      const fieldMapping: { [key: string]: string } = {
        productsPerPage: 'products_per_page',
        showOutOfStockProducts: 'show_out_of_stock_products',
        enableProductVariants: 'enable_product_variants',
        enableProductComparePrice: 'enable_product_compare_price',
        enableProductReviews: 'enable_product_reviews',
        showProductRatings: 'show_product_ratings',
        enableProductZoom: 'enable_product_zoom',
        showRelatedProducts: 'show_related_products',
        maxRelatedProducts: 'max_related_products',
        trackInventory: 'track_inventory',
        allowBackorders: 'allow_backorders',
        lowStockThreshold: 'low_stock_threshold',
        outOfStockThreshold: 'out_of_stock_threshold',
        enableStockNotifications: 'enable_stock_notifications',
        showStockQuantity: 'show_stock_quantity',
        requireProductApproval: 'require_product_approval',
        autoApproveAdminProducts: 'auto_approve_admin_products',
        autoApproveVendorProducts: 'auto_approve_vendor_products',
        enableProductScheduling: 'enable_product_scheduling',
        enableBulkActions: 'enable_bulk_actions',
        autoGenerateSlugs: 'auto_generate_slugs',
        autoGenerateMetaTitles: 'auto_generate_meta_titles',
        autoGenerateMetaDescriptions: 'auto_generate_meta_descriptions',
        enableStructuredData: 'enable_structured_data',
        enableSitemapGeneration: 'enable_sitemap_generation',
        maxProductImages: 'max_product_images',
        requiredImageDimensions: 'required_image_dimensions',
        maxImageSize: 'max_image_size',
        allowImageFormats: 'allow_image_formats',
        enableImageOptimization: 'enable_image_optimization',
        generateImageThumbnails: 'generate_image_thumbnails',
        defaultCurrency: 'default_currency',
        allowDecimalPrices: 'allow_decimal_prices',
        defaultTaxRate: 'default_tax_rate',
        enableDynamicPricing: 'enable_dynamic_pricing',
        showPriceHistory: 'show_price_history',
        enableBulkPricing: 'enable_bulk_pricing',
        maxCategoryDepth: 'max_category_depth',
        enableCategoryFiltering: 'enable_category_filtering',
        enableBrandFiltering: 'enable_brand_filtering',
        enableColorFiltering: 'enable_color_filtering',
        enableSizeFiltering: 'enable_size_filtering',
        enablePriceRangeFilter: 'enable_price_range_filter',
        allowVendorProducts: 'allow_vendor_products',
        vendorCommissionRate: 'vendor_commission_rate',
        enableVendorAnalytics: 'enable_vendor_analytics',
        requireVendorApproval: 'require_vendor_approval',
        enableVendorBranding: 'enable_vendor_branding',
        enableWishlist: 'enable_wishlist',
        enableProductComparison: 'enable_product_comparison',
        enableQuickView: 'enable_quick_view',
        enableProductSharing: 'enable_product_sharing',
        enableRecentlyViewed: 'enable_recently_viewed',
        maxRecentlyViewedItems: 'max_recently_viewed_items',
        enableReviewModeration: 'enable_review_moderation',
        requirePurchaseForReview: 'require_purchase_for_review',
        enablePhotoReviews: 'enable_photo_reviews',
        minReviewLength: 'min_review_length',
        enableReviewVoting: 'enable_review_voting',
        enableProductRecommendations: 'enable_product_recommendations',
        enablePersonalization: 'enable_personalization',
        enableABTesting: 'enable_ab_testing',
        enableProductBadges: 'enable_product_badges',
        enableProductLabels: 'enable_product_labels',
      };

      // Convert camelCase fields to snake_case and build query
      const setClauses = [];
      const values = [];
      let paramIndex = 1;

      Object.entries(data).forEach(([camelField, value]) => {
        const snakeField = fieldMapping[camelField] || camelField;
        setClauses.push(`${snakeField} = $${paramIndex}`);
        values.push(value);
        paramIndex++;
      });

      if (setClauses.length === 0) {
        throw new Error("No valid fields to update");
      }

      const result = await pool.query(
        `UPDATE product_settings SET ${setClauses.join(", ")}, updated_at = CURRENT_TIMESTAMP WHERE id = 1 RETURNING *`,
        values
      );
      return result.rows[0];
    } catch (error) {
      console.error("Error updating product settings:", error);
      throw error;
    }
  }

  // Regional Settings methods
  async getRegionalSettings(): Promise<any> {
    try {
      const [settings] = await db.select().from(regionalSettings).limit(1);
      return settings || null;
    } catch (error) {
      console.error("Error fetching regional settings:", error);
      return null;
    }
  }

  async createRegionalSettings(settingsData: any): Promise<any> {
    try {
      const [settings] = await db
        .insert(regionalSettings)
        .values({
          defaultCountry: settingsData.defaultCountry,
          defaultLanguage: settingsData.defaultLanguage,
          supportedLanguages: settingsData.supportedLanguages,
          timezone: settingsData.timezone,
          defaultCurrency: settingsData.defaultCurrency,
          enableMultiCurrency: settingsData.enableMultiCurrency,
          supportedCurrencies: settingsData.supportedCurrencies,
          currencyDisplayFormat: settingsData.currencyDisplayFormat,
          dateFormat: settingsData.dateFormat,
          timeFormat: settingsData.timeFormat,
          numberFormat: settingsData.numberFormat,
          addressFormat: settingsData.addressFormat,
          measurementUnit: settingsData.measurementUnit,
          weightUnit: settingsData.weightUnit,
          dimensionUnit: settingsData.dimensionUnit,
          temperatureUnit: settingsData.temperatureUnit,
        })
        .returning();
      return settings;
    } catch (error) {
      console.error("Error creating regional settings:", error);
      throw error;
    }
  }

  async updateRegionalSettings(settingsData: any): Promise<any> {
    try {
      // Check if settings exist
      const existing = await this.getRegionalSettings();

      if (existing) {
        // Update existing settings
        const [updated] = await db
          .update(regionalSettings)
          .set({
            defaultCountry: settingsData.defaultCountry,
            defaultLanguage: settingsData.defaultLanguage,
            supportedLanguages: settingsData.supportedLanguages,
            timezone: settingsData.timezone,
            defaultCurrency: settingsData.defaultCurrency,
            enableMultiCurrency: settingsData.enableMultiCurrency,
            supportedCurrencies: settingsData.supportedCurrencies,
            currencyDisplayFormat: settingsData.currencyDisplayFormat,
            dateFormat: settingsData.dateFormat,
            timeFormat: settingsData.timeFormat,
            numberFormat: settingsData.numberFormat,
            addressFormat: settingsData.addressFormat,
            measurementUnit: settingsData.measurementUnit,
            weightUnit: settingsData.weightUnit,
            dimensionUnit: settingsData.dimensionUnit,
            temperatureUnit: settingsData.temperatureUnit,
            updatedAt: new Date(),
          })
          .where(eq(regionalSettings.id, existing.id))
          .returning();
        return updated;
      } else {
        // Create new settings if none exist
        return await this.createRegionalSettings(settingsData);
      }
    } catch (error) {
      console.error("Error updating regional settings:", error);
      throw error;
    }
  }
}

// Change to use the database storage
export const storage = new DatabaseStorage();