import {
  pgTable,
  text,
  serial,
  integer,
  boolean,
  timestamp,
  doublePrecision,
  decimal,
  jsonb,
  date,
  varchar,
  numeric,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Users table
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email").notNull().unique(),
  firstName: text("first_name"),
  lastName: text("last_name"),
  address: text("address"),
  city: text("city"),
  state: text("state"),
  zipCode: text("zip_code"),
  country: text("country"),
  phone: text("phone"),
  role: text("role").default("customer"),
  createdAt: timestamp("created_at").defaultNow(),
});

// addresses users
export const addresses = pgTable("addresses", {
  id: serial("id").primaryKey(),
  firstName: text("first_name"),
  lastName: text("last_name"),
  address: text("address"),
  city: text("city"),
  state: text("state"),
  zipCode: text("zip_code"),
  country: text("country"),
  phone: text("phone"),
  role: text("role").default("customer"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Vendors table
export const vendors = pgTable("vendors", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  email: text("email").notNull().unique(),
  phone: text("phone"),
  website: text("website"),
  logo: text("logo"),
  address: text("address"),
  city: text("city"),
  state: text("state"),
  zipCode: text("zip_code"),
  country: text("country"),
  status: text("status").default("active"), // active, inactive, suspended
  commissionRate: doublePrecision("commission_rate").default(10), // percentage
  paymentDetails: jsonb("payment_details"),
  // Bank Details for Payouts
  bankName: text("bank_name"),
  accountHolderName: text("account_holder_name"),
  accountNumber: text("account_number"),
  IFSCCode: text("ifsc_code"),
  verificationStatus: text("verification_status").default("pending"), // pending, verified, rejected
  createdAt: timestamp("created_at").defaultNow(),
});

// Payment Gateway Settings table
export const paymentGateways = pgTable("payment_gateways", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(), // stripe, paypal, razorpay, flutterwave
  isActive: boolean("is_active").default(false),
  isDefault: boolean("is_default").default(false),
  config: jsonb("config").notNull(), // configuration details including API keys
  testMode: boolean("test_mode").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Categories table - Enhanced for multi-level hierarchy
export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  image: text("image"),
  icon: text("icon"), // For category icons (e.g., lucide icon names)
  parentId: integer("parent_id").references(() => categories.id),
  level: integer("level").default(0), // 0 = root, 1 = main category, 2 = subcategory, etc.
  sortOrder: integer("sort_order").default(0), // For custom ordering
  isActive: boolean("is_active").default(true),
  metaTitle: text("meta_title"),
  metaDescription: text("meta_description"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Products table - Enhanced for multi-level categories
export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  metaTitle: text("meta_title"),
  metaDescription: text("meta_description"),
  description: text("description"),
  price: doublePrecision("price").notNull(),
  comparePrice: doublePrecision("compare_price"),
  // Category hierarchy support
  primaryCategoryId: integer("primary_category_id").references(() => categories.id), // Men's Fashion, Women's Fashion, etc.
  categoryId: integer("category_id").references(() => categories.id), // Clothing, Footwear, Accessories
  subcategoryId: integer("subcategory_id").references(() => categories.id), // T-Shirts & Polos, Casual Shoes, etc.
  detailCategoryId: integer("detail_category_id").references(() => categories.id), // Running Shoes, Cotton T-Shirts, etc.
  vendorId: integer("vendor_id").references(() => vendors.id),
  images: text("images").array(),
  stock: integer("stock").default(0),
  sku: text("sku"),
  featured: boolean("featured").default(false),
  isNew: boolean("is_new").default(false),
  rating: doublePrecision("rating").default(0),
  numReviews: integer("num_reviews").default(0),
  variants: jsonb("variants"), // Store product variants as JSON
  approvalStatus: text("approval_status").default("pending").notNull(), // pending, approved, rejected
  approvalNotes: text("approval_notes"), // Admin notes for approval/rejection
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Product Variants
export const productVariants = pgTable("product_variants", {
  id: serial("id").primaryKey(),
  productId: integer("product_id")
    .references(() => products.id)
    .notNull(),
  name: text("name").notNull(),
  price: doublePrecision("price"),
  stock: integer("stock").default(0),
  sku: text("sku"),
  size: text("size"),
  color: text("color"),
  options: text("options").array(),
  images: text("images").array(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Orders table
export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  status: text("status").default("pending"),
  subtotal: doublePrecision("subtotal"),
  discount: doublePrecision("discount").default(0),
  shipping: doublePrecision("shipping").default(0),
  tax: doublePrecision("tax").default(0),
  total: doublePrecision("total").notNull(),
  shippingAddress: text("shipping_address").notNull(),
  paymentMethod: text("payment_method").notNull(),
  paymentStatus: text("payment_status").default("pending"),
  reason: text("reason").default(""),
  orderStatusDetails:text("order_status_details").default(""),
  couponId: integer("coupon_id").references(() => coupons.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// Order Items table
export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id")
    .references(() => orders.id)
    .notNull(),
  productId: integer("product_id")
    .references(() => products.id)
    .notNull(),
  quantity: integer("quantity").notNull(),
  price: doublePrecision("price").notNull(),
  variantColor: text("variant_color"),
  variantSize: text("variant_size"),
});

// Reviews table
export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  productId: integer("product_id")
    .references(() => products.id)
    .notNull(),
  rating: integer("rating").notNull(),
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Wishlists table
export const wishlists = pgTable("wishlists", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  productId: integer("product_id")
    .references(() => products.id)
    .notNull(),
});

// Cart table
export const carts = pgTable("carts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  sessionId: text("session_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Cart Items table
export const cartItems = pgTable("cart_items", {
  id: serial("id").primaryKey(),
  cartId: integer("cart_id")
    .references(() => carts.id)
    .notNull(),
  productId: integer("product_id")
    .references(() => products.id)
    .notNull(),
  quantity: integer("quantity").notNull().default(1),
  variantColor: text("variant_color"),
  variantSize: text("variant_size"),
});

// Languages table
export const languages = pgTable("languages", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 10 }).notNull().unique(), // e.g., 'en', 'fr', 'es'
  name: text("name").notNull(), // e.g., 'English', 'French', 'Spanish'
  isActive: boolean("is_active").default(true),
  isDefault: boolean("is_default").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Translations table
export const translations = pgTable("translations", {
  id: serial("id").primaryKey(),
  languageId: integer("language_id")
    .references(() => languages.id)
    .notNull(),
  namespace: text("namespace").notNull(), // 'common', 'admin', 'product', etc.
  key: text("key").notNull(), // 'welcome', 'checkout.button', etc.
  value: text("value").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Coupons table
export const coupons = pgTable("coupons", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  description: text("description"),
  discountType: text("discount_type").notNull().default("percentage"), // percentage or fixed
  discountValue: doublePrecision("discount_value").notNull(),
  minimumPurchase: doublePrecision("minimum_purchase").default(0),
  maximumDiscount: doublePrecision("maximum_discount"),
  productId: integer("product_id").references(() => products.id), // Optional: limit coupon to specific product
  validFrom: date("valid_from").notNull(),
  validTo: date("valid_to").notNull(),
  usageLimit: integer("usage_limit"),
  usageCount: integer("usage_count").default(0),
  active: boolean("active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Define relations
export const usersRelations = relations(users, ({ many }) => ({
  orders: many(orders),
  reviews: many(reviews),
  wishlists: many(wishlists),
  carts: many(carts),
}));

export const vendorsRelations = relations(vendors, ({ many }) => ({
  products: many(products),
}));

export const couponsRelations = relations(coupons, ({ one }) => ({
  product: one(products, {
    fields: [coupons.productId],
    references: [products.id],
  }),
}));

export const categoriesRelations = relations(categories, ({ one, many }) => ({
  parent: one(categories, {
    fields: [categories.parentId],
    references: [categories.id],
  }),
  children: many(categories),
  products: many(products),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id],
  }),
  vendor: one(vendors, {
    fields: [products.vendorId],
    references: [vendors.id],
  }),
  orderItems: many(orderItems),
  reviews: many(reviews),
  wishlists: many(wishlists),
  cartItems: many(cartItems),
  coupons: many(coupons),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, {
    fields: [orders.userId],
    references: [users.id],
  }),
  coupon: one(coupons, {
    fields: [orders.couponId],
    references: [coupons.id],
  }),
  items: many(orderItems),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  product: one(products, {
    fields: [orderItems.productId],
    references: [products.id],
  }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  user: one(users, {
    fields: [reviews.userId],
    references: [users.id],
  }),
  product: one(products, {
    fields: [reviews.productId],
    references: [products.id],
  }),
}));

export const wishlistsRelations = relations(wishlists, ({ one }) => ({
  user: one(users, {
    fields: [wishlists.userId],
    references: [users.id],
  }),
  product: one(products, {
    fields: [wishlists.productId],
    references: [products.id],
  }),
}));

export const cartsRelations = relations(carts, ({ one, many }) => ({
  user: one(users, {
    fields: [carts.userId],
    references: [users.id],
  }),
  items: many(cartItems),
}));

export const cartItemsRelations = relations(cartItems, ({ one }) => ({
  cart: one(carts, {
    fields: [cartItems.cartId],
    references: [carts.id],
  }),
  product: one(products, {
    fields: [cartItems.productId],
    references: [products.id],
  }),
}));

export const languagesRelations = relations(languages, ({ many }) => ({
  translations: many(translations),
}));

export const translationsRelations = relations(translations, ({ one }) => ({
  language: one(languages, {
    fields: [translations.languageId],
    references: [languages.id],
  }),
}));

// Create insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  email: true,
  firstName: true,
  lastName: true,
  address: true,
  city: true,
  state: true,
  zipCode: true,
  country: true,
  phone: true,
  role: true,
}).extend({
  city: z.string().min(2, "City must be at least 2 characters").max(50, "City must be less than 50 characters").regex(/^[a-zA-Z\s\-'\.]+$/, "City can only contain letters, spaces, hyphens, apostrophes, and periods").optional(),
  state: z.string().min(2, "State must be at least 2 characters").max(50, "State must be less than 50 characters").regex(/^[a-zA-Z\s\-'\.]+$/, "State can only contain letters, spaces, hyphens, apostrophes, and periods").optional(),
  zipCode: z.string().regex(/^[a-zA-Z0-9\s\-]{3,10}$/, "Please enter a valid postal code (3-10 alphanumeric characters)").optional(),
  country: z.string().min(2, "Country must be at least 2 characters").max(60, "Country must be less than 60 characters").regex(/^[a-zA-Z\s\-'\.]+$/, "Country can only contain letters, spaces, hyphens, apostrophes, and periods").optional(),
});

export const insertCategorySchema = createInsertSchema(categories).pick({
  name: true,
  slug: true,
  description: true,
  image: true,
  icon: true,
  parentId: true,
  level: true,
  sortOrder: true,
  isActive: true,
  metaTitle: true,
  metaDescription: true,
});

export const insertProductSchema = createInsertSchema(products).pick({
  name: true,
  slug: true,
  metaTitle: true,
  metaDescription: true,
  description: true,
  price: true,
  comparePrice: true,
  primaryCategoryId: true,
  categoryId: true,
  subcategoryId: true,
  detailCategoryId: true,
  vendorId: true,
  images: true,
  stock: true,
  sku: true,
  featured: true,
  isNew: true,
  variants: true,
  approvalStatus: true,
  approvalNotes: true,
}).extend({
  metaTitle: z.string().max(60, "Meta title must be 60 characters or less").optional(),
  metaDescription: z.string().max(160, "Meta description must be 160 characters or less").optional(),
});

export const insertOrderSchema = createInsertSchema(orders).pick({
  userId: true,
  status: true,
  subtotal: true,
  discount: true,
  shipping: true,
  tax: true,
  total: true,
  shippingAddress: true,
  paymentMethod: true,
  paymentStatus: true,
  couponId: true,
});

export const insertOrderItemSchema = createInsertSchema(orderItems).pick({
  orderId: true,
  productId: true,
  quantity: true,
  price: true,
  variantColor: true,
  variantSize: true,
});

export const insertReviewSchema = createInsertSchema(reviews).pick({
  userId: true,
  productId: true,
  rating: true,
  comment: true,
});

export const insertWishlistSchema = createInsertSchema(wishlists).pick({
  userId: true,
  productId: true,
});

export const insertCartSchema = createInsertSchema(carts).pick({
  userId: true,
  sessionId: true,
});

export const insertCartItemSchema = createInsertSchema(cartItems).pick({
  cartId: true,
  productId: true,
  quantity: true,
  variantColor: true,
  variantSize: true,
});

export const insertCouponSchema = createInsertSchema(coupons).pick({
  code: true,
  description: true,
  discountType: true,
  discountValue: true,
  minimumPurchase: true,
  maximumDiscount: true,
  productId: true,
  validFrom: true,
  validTo: true,
  usageLimit: true,
  active: true,
});
// Inventory Locations table
export const inventoryLocations = pgTable("inventory_locations", {
  id: serial("id").primaryKey(),
  vendorId: integer("vendor_id").references(() => vendors.id).notNull(),
  name: text("name").notNull(),
  address: text("address"),
  city: text("city"),
  state: text("state"),
  zipCode: text("zip_code"),
  country: text("country"),
  type: text("type").default("warehouse"), // warehouse, store, fulfillment_center
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Inventory table - Track stock levels per location and vendor
export const inventory = pgTable("inventory", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").references(() => products.id).notNull(),
  variantId: integer("variant_id").references(() => productVariants.id),
  vendorId: integer("vendor_id").references(() => vendors.id).notNull(),
  locationId: integer("location_id").references(() => inventoryLocations.id).notNull(),
  currentStock: integer("current_stock").default(0),
  reservedStock: integer("reserved_stock").default(0),
  availableStock: integer("available_stock").default(0),
  minimumStock: integer("minimum_stock").default(0),
  maximumStock: integer("maximum_stock"),
  reorderPoint: integer("reorder_point").default(0),
  unitCost: doublePrecision("unit_cost"),
  supplierName: text("supplier_name"),
  supplierSku: text("supplier_sku"),
  lastUpdated: timestamp("last_updated").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Stock Movement table - Track all inventory changes
export const stockMovements = pgTable("stock_movements", {
  id: serial("id").primaryKey(),
  inventoryId: integer("inventory_id").references(() => inventory.id).notNull(),
  vendorId: integer("vendor_id").references(() => vendors.id).notNull(),
  movementType: text("movement_type").notNull(), // stock_in, stock_out, adjustment, transfer, return
  quantity: integer("quantity").notNull(),
  previousStock: integer("previous_stock").notNull(),
  newStock: integer("new_stock").notNull(),
  unitCost: doublePrecision("unit_cost"),
  reference: text("reference"), // Order ID, Purchase Order, etc.
  reason: text("reason"),
  notes: text("notes"),
  userId: integer("user_id").references(() => users.id), // Who made the change
  createdAt: timestamp("created_at").defaultNow(),
});

// Low Stock Alerts table
export const lowStockAlerts = pgTable("low_stock_alerts", {
  id: serial("id").primaryKey(),
  inventoryId: integer("inventory_id").references(() => inventory.id).notNull(),
  vendorId: integer("vendor_id").references(() => vendors.id).notNull(),
  alertType: text("alert_type").default("low_stock"), // low_stock, out_of_stock, reorder_point
  isActive: boolean("is_active").default(true),
  acknowledged: boolean("acknowledged").default(false),
  acknowledgedBy: integer("acknowledged_by").references(() => users.id),
  acknowledgedAt: timestamp("acknowledged_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Vendor Revenue table - Track revenue per vendor
export const vendorRevenue = pgTable("vendor_revenue", {
  id: serial("id").primaryKey(),
  vendorId: integer("vendor_id").references(() => vendors.id).notNull(),
  productId: integer("product_id").references(() => products.id),
  orderId: integer("order_id").references(() => orders.id),
  grossRevenue: doublePrecision("gross_revenue").notNull(),
  commissionRate: doublePrecision("commission_rate").notNull(),
  commissionAmount: doublePrecision("commission_amount").notNull(),
  netRevenue: doublePrecision("net_revenue").notNull(),
  recordDate: date("record_date").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Make.com Integration System with Comprehensive Inventory Management
export const makeIntegrations = pgTable("make_integrations", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  type: varchar("type", { length: 50 }).notNull().default("webhook"), // webhook, api, database
  description: text("description"),
  
  // Webhook Configuration
  webhookUrl: text("webhook_url"),
  secretKey: varchar("secret_key", { length: 255 }),
  
  // API Configuration
  apiUrl: text("api_url"),
  apiKey: text("api_key"),
  authMethod: varchar("auth_method", { length: 50 }).default("bearer"), // bearer, basic, api_key
  headers: jsonb("headers").default({}),
  
  // Database Configuration
  dbConnectionString: text("db_connection_string"),
  dbType: varchar("db_type", { length: 50 }), // mysql, postgresql, mongodb
  
  // Event Configuration
  triggerEvents: text("trigger_events").array().default(sql`ARRAY[]::text[]`),
  
  // Sync Configuration
  syncFrequency: integer("sync_frequency").default(300), // seconds
  isRealTimeSync: boolean("is_real_time_sync").default(false),
  lastSyncAt: timestamp("last_sync_at"),
  nextSyncAt: timestamp("next_sync_at"),
  
  // Status and Monitoring
  isActive: boolean("is_active").default(true),
  lastTriggered: timestamp("last_triggered"),
  errorCount: integer("error_count").default(0),
  lastError: text("last_error"),
  
  // Advanced Settings
  settings: jsonb("settings").default({}),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const makeAutomations = pgTable("make_automations", {
  id: serial("id").primaryKey(),
  integrationId: integer("integration_id").references(() => makeIntegrations.id).notNull(),
  name: text("name").notNull(),
  description: text("description"),
  triggerType: text("trigger_type").notNull(), // webhook, schedule, manual
  conditions: jsonb("conditions").default({}),
  actions: jsonb("actions").notNull(),
  isActive: boolean("is_active").default(true),
  executionCount: integer("execution_count").default(0),
  lastExecuted: timestamp("last_executed"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Field Mapping for Data Transformation
export const inventoryFieldMappings = pgTable("inventory_field_mappings", {
  id: serial("id").primaryKey(),
  integrationId: integer("integration_id").references(() => makeIntegrations.id, { onDelete: "cascade" }).notNull(),
  
  // Source field information
  sourceField: varchar("source_field", { length: 255 }).notNull(),
  sourceType: varchar("source_type", { length: 50 }).notNull(), // string, number, boolean, date, json
  
  // Destination field information
  destinationField: varchar("destination_field", { length: 255 }).notNull(),
  destinationType: varchar("destination_type", { length: 50 }).notNull(),
  
  // Transformation rules
  transformRule: text("transform_rule"), // JSON string with transformation logic
  defaultValue: text("default_value"),
  isRequired: boolean("is_required").default(false),
  
  // Validation rules
  validationRules: jsonb("validation_rules").default({}),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Sync Queue for Large Datasets
export const inventorySyncQueue = pgTable("inventory_sync_queue", {
  id: serial("id").primaryKey(),
  integrationId: integer("integration_id").references(() => makeIntegrations.id, { onDelete: "cascade" }).notNull(),
  
  // Queue item information
  itemType: varchar("item_type", { length: 50 }).notNull(), // product, stock, price, inventory
  itemId: varchar("item_id", { length: 255 }).notNull(),
  operation: varchar("operation", { length: 20 }).notNull(), // create, update, delete, sync
  
  // Data payload
  sourceData: jsonb("source_data"),
  transformedData: jsonb("transformed_data"),
  
  // Processing status
  status: varchar("status", { length: 20 }).notNull().default("pending"), // pending, processing, completed, failed, retrying
  priority: integer("priority").default(5), // 1-10, lower is higher priority
  retryCount: integer("retry_count").default(0),
  maxRetries: integer("max_retries").default(3),
  
  // Processing timestamps
  scheduledAt: timestamp("scheduled_at").defaultNow(),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  
  // Error handling
  errorMessage: text("error_message"),
  errorDetails: jsonb("error_details"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Conflict Resolution for Data Discrepancies
export const inventoryConflicts = pgTable("inventory_conflicts", {
  id: serial("id").primaryKey(),
  integrationId: integer("integration_id").references(() => makeIntegrations.id, { onDelete: "cascade" }).notNull(),
  
  // Conflict information
  itemType: varchar("item_type", { length: 50 }).notNull(),
  itemId: varchar("item_id", { length: 255 }).notNull(),
  fieldName: varchar("field_name", { length: 255 }).notNull(),
  
  // Conflicting values
  sourceValue: text("source_value"),
  destinationValue: text("destination_value"),
  sourceTimestamp: timestamp("source_timestamp"),
  destinationTimestamp: timestamp("destination_timestamp"),
  
  // Resolution
  status: varchar("status", { length: 20 }).notNull().default("pending"), // pending, resolved, ignored
  resolution: varchar("resolution", { length: 50 }), // source_wins, destination_wins, manual_override
  resolvedValue: text("resolved_value"),
  resolvedBy: integer("resolved_by").references(() => users.id),
  resolvedAt: timestamp("resolved_at"),
  
  // Context
  conflictReason: text("conflict_reason"),
  metadata: jsonb("metadata").default({}),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Execution Logs for Monitoring
export const makeExecutionLogs = pgTable("make_execution_logs", {
  id: serial("id").primaryKey(),
  integrationId: integer("integration_id").references(() => makeIntegrations.id, { onDelete: "cascade" }).notNull(),
  
  // Execution details
  executionType: varchar("execution_type", { length: 50 }).notNull().default("webhook"), // webhook, sync, manual
  status: varchar("status", { length: 20 }).notNull(), // success, failed, pending, timeout
  
  // Request/Response data
  requestPayload: jsonb("request_payload"),
  responseData: jsonb("response_data"),
  
  // Performance metrics
  executionTime: integer("execution_time"), // milliseconds
  itemsProcessed: integer("items_processed").default(0),
  itemsSuccess: integer("items_success").default(0),
  itemsFailed: integer("items_failed").default(0),
  
  // Error handling
  errorMessage: text("error_message"),
  errorDetails: jsonb("error_details"),
  httpStatusCode: integer("http_status_code"),
  
  // Timestamps
  executedAt: timestamp("executed_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Real-time Sync Status
export const inventorySyncStatus = pgTable("inventory_sync_status", {
  id: serial("id").primaryKey(),
  integrationId: integer("integration_id").references(() => makeIntegrations.id, { onDelete: "cascade" }).notNull(),
  
  // Sync statistics
  totalItems: integer("total_items").default(0),
  syncedItems: integer("synced_items").default(0),
  failedItems: integer("failed_items").default(0),
  conflictItems: integer("conflict_items").default(0),
  
  // Sync performance
  lastSyncDuration: integer("last_sync_duration"), // milliseconds
  averageSyncDuration: integer("average_sync_duration"), // milliseconds
  syncHealth: decimal("sync_health", { precision: 5, scale: 2 }).default("100.00"), // percentage
  
  // Status information
  currentStatus: varchar("current_status", { length: 50 }).notNull().default("idle"), // idle, syncing, error, paused
  statusMessage: text("status_message"),
  
  // Timestamps
  lastSuccessfulSync: timestamp("last_successful_sync"),
  lastFailedSync: timestamp("last_failed_sync"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations for Make.com Integration System
export const makeIntegrationsRelations = relations(makeIntegrations, ({ many }) => ({
  automations: many(makeAutomations),
  fieldMappings: many(inventoryFieldMappings),
  syncQueue: many(inventorySyncQueue),
  conflicts: many(inventoryConflicts),
  executionLogs: many(makeExecutionLogs),
  syncStatus: many(inventorySyncStatus),
}));

export const makeAutomationsRelations = relations(makeAutomations, ({ one }) => ({
  integration: one(makeIntegrations, {
    fields: [makeAutomations.integrationId],
    references: [makeIntegrations.id],
  }),
}));

export const inventoryFieldMappingsRelations = relations(inventoryFieldMappings, ({ one }) => ({
  integration: one(makeIntegrations, {
    fields: [inventoryFieldMappings.integrationId],
    references: [makeIntegrations.id],
  }),
}));

export const inventorySyncQueueRelations = relations(inventorySyncQueue, ({ one }) => ({
  integration: one(makeIntegrations, {
    fields: [inventorySyncQueue.integrationId],
    references: [makeIntegrations.id],
  }),
}));

export const inventoryConflictsRelations = relations(inventoryConflicts, ({ one }) => ({
  integration: one(makeIntegrations, {
    fields: [inventoryConflicts.integrationId],
    references: [makeIntegrations.id],
  }),
  resolvedByUser: one(users, {
    fields: [inventoryConflicts.resolvedBy],
    references: [users.id],
  }),
}));

export const makeExecutionLogsRelations = relations(makeExecutionLogs, ({ one }) => ({
  integration: one(makeIntegrations, {
    fields: [makeExecutionLogs.integrationId],
    references: [makeIntegrations.id],
  }),
}));

export const inventorySyncStatusRelations = relations(inventorySyncStatus, ({ one }) => ({
  integration: one(makeIntegrations, {
    fields: [inventorySyncStatus.integrationId],
    references: [makeIntegrations.id],
  }),
}));

// Add relations for inventory tables
export const inventoryLocationsRelations = relations(inventoryLocations, ({ one, many }) => ({
  vendor: one(vendors, {
    fields: [inventoryLocations.vendorId],
    references: [vendors.id],
  }),
  inventory: many(inventory),
}));

export const inventoryRelations = relations(inventory, ({ one, many }) => ({
  product: one(products, {
    fields: [inventory.productId],
    references: [products.id],
  }),
  variant: one(productVariants, {
    fields: [inventory.variantId],
    references: [productVariants.id],
  }),
  vendor: one(vendors, {
    fields: [inventory.vendorId],
    references: [vendors.id],
  }),
  location: one(inventoryLocations, {
    fields: [inventory.locationId],
    references: [inventoryLocations.id],
  }),
  stockMovements: many(stockMovements),
  lowStockAlerts: many(lowStockAlerts),
}));

export const stockMovementsRelations = relations(stockMovements, ({ one }) => ({
  inventory: one(inventory, {
    fields: [stockMovements.inventoryId],
    references: [inventory.id],
  }),
  vendor: one(vendors, {
    fields: [stockMovements.vendorId],
    references: [vendors.id],
  }),
  user: one(users, {
    fields: [stockMovements.userId],
    references: [users.id],
  }),
}));

export const lowStockAlertsRelations = relations(lowStockAlerts, ({ one }) => ({
  inventory: one(inventory, {
    fields: [lowStockAlerts.inventoryId],
    references: [inventory.id],
  }),
  vendor: one(vendors, {
    fields: [lowStockAlerts.vendorId],
    references: [vendors.id],
  }),
  acknowledgedByUser: one(users, {
    fields: [lowStockAlerts.acknowledgedBy],
    references: [users.id],
  }),
}));

export const vendorRevenueRelations = relations(vendorRevenue, ({ one }) => ({
  vendor: one(vendors, {
    fields: [vendorRevenue.vendorId],
    references: [vendors.id],
  }),
  product: one(products, {
    fields: [vendorRevenue.productId],
    references: [products.id],
  }),
  order: one(orders, {
    fields: [vendorRevenue.orderId],
    references: [orders.id],
  }),
}));

// Update vendors relations to include new tables
export const vendorsRelationsExtended = relations(vendors, ({ many }) => ({
  products: many(products),
  inventoryLocations: many(inventoryLocations),
  inventory: many(inventory),
  stockMovements: many(stockMovements),
  lowStockAlerts: many(lowStockAlerts),
  vendorRevenue: many(vendorRevenue),
}));

export const insertVendorSchema = createInsertSchema(vendors).pick({
  name: true,
  slug: true,
  description: true,
  email: true,
  phone: true,
  website: true,
  logo: true,
  address: true,
  city: true,
  state: true,
  zipCode: true,
  country: true,
  status: true,
  commissionRate: true,
  paymentDetails: true,
  verificationStatus: true,
  // Bank details for payouts
  bankName: true,
  accountHolderName: true,
  accountNumber: true,
  IFSCCode: true,
}).extend({
  city: z.string().min(2, "City must be at least 2 characters").max(50, "City must be less than 50 characters").regex(/^[a-zA-Z\s\-'\.]+$/, "City can only contain letters, spaces, hyphens, apostrophes, and periods").optional(),
  state: z.string().min(2, "State must be at least 2 characters").max(50, "State must be less than 50 characters").regex(/^[a-zA-Z\s\-'\.]+$/, "State can only contain letters, spaces, hyphens, apostrophes, and periods").optional(),
  zipCode: z.string().regex(/^[a-zA-Z0-9\s\-]{3,10}$/, "Please enter a valid postal code (3-10 alphanumeric characters)").optional(),
  country: z.string().min(2, "Country must be at least 2 characters").max(60, "Country must be less than 60 characters").regex(/^[a-zA-Z\s\-'\.]+$/, "Country can only contain letters, spaces, hyphens, apostrophes, and periods").optional(),
});

export const insertPaymentGatewaySchema = createInsertSchema(
  paymentGateways,
).pick({
  name: true,
  type: true,
  isActive: true,
  isDefault: true,
  config: true,
  testMode: true,
});

export const insertLanguageSchema = createInsertSchema(languages).pick({
  code: true,
  name: true,
  isActive: true,
  isDefault: true,
});

export const insertTranslationSchema = createInsertSchema(translations).pick({
  languageId: true,
  namespace: true,
  key: true,
  value: true,
});

// Create type exports
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertCategory = z.infer<typeof insertCategorySchema>;
export type Category = typeof categories.$inferSelect;

export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof products.$inferSelect;

export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof orders.$inferSelect;

export type InsertOrderItem = z.infer<typeof insertOrderItemSchema>;
export type OrderItem = typeof orderItems.$inferSelect;

export type InsertReview = z.infer<typeof insertReviewSchema>;
export type Review = typeof reviews.$inferSelect;

export type InsertWishlist = z.infer<typeof insertWishlistSchema>;
export type Wishlist = typeof wishlists.$inferSelect;

export type InsertCart = z.infer<typeof insertCartSchema>;
export type Cart = typeof carts.$inferSelect;

export type InsertCartItem = z.infer<typeof insertCartItemSchema>;
export type CartItem = typeof cartItems.$inferSelect;

export type InsertCoupon = z.infer<typeof insertCouponSchema>;
export type Coupon = typeof coupons.$inferSelect;

export type InsertVendor = z.infer<typeof insertVendorSchema>;
export type Vendor = typeof vendors.$inferSelect;

export type InsertPaymentGateway = z.infer<typeof insertPaymentGatewaySchema>;
export type PaymentGateway = typeof paymentGateways.$inferSelect;

export type InsertLanguage = z.infer<typeof insertLanguageSchema>;
export type Language = typeof languages.$inferSelect;

export type InsertTranslation = z.infer<typeof insertTranslationSchema>;
export type Translation = typeof translations.$inferSelect;



// Inventory schemas
export const insertInventoryLocationSchema = createInsertSchema(inventoryLocations).pick({
  vendorId: true,
  name: true,
  address: true,
  city: true,
  state: true,
  zipCode: true,
  country: true,
  type: true,
  isActive: true,
});

export const insertInventorySchema = createInsertSchema(inventory).pick({
  productId: true,
  variantId: true,
  vendorId: true,
  locationId: true,
  currentStock: true,
  reservedStock: true,
  availableStock: true,
  minimumStock: true,
  maximumStock: true,
  reorderPoint: true,
  unitCost: true,
  supplierName: true,
  supplierSku: true,
});

export const insertStockMovementSchema = createInsertSchema(stockMovements).pick({
  inventoryId: true,
  vendorId: true,
  movementType: true,
  quantity: true,
  previousStock: true,
  newStock: true,
  unitCost: true,
  reference: true,
  reason: true,
  notes: true,
  userId: true,
});

export const insertLowStockAlertSchema = createInsertSchema(lowStockAlerts).pick({
  inventoryId: true,
  vendorId: true,
  alertType: true,
  isActive: true,
  acknowledged: true,
  acknowledgedBy: true,
});

export const insertVendorRevenueSchema = createInsertSchema(vendorRevenue).pick({
  vendorId: true,
  productId: true,
  orderId: true,
  grossRevenue: true,
  commissionRate: true,
  commissionAmount: true,
  netRevenue: true,
  recordDate: true,
});

// Insert schemas for Make.com Integration System
export const insertMakeIntegrationSchema = createInsertSchema(makeIntegrations).pick({
  name: true,
  type: true,
  description: true,
  webhookUrl: true,
  secretKey: true,
  apiUrl: true,
  apiKey: true,
  authMethod: true,
  headers: true,
  dbConnectionString: true,
  dbType: true,
  triggerEvents: true,
  syncFrequency: true,
  isRealTimeSync: true,
  isActive: true,
  settings: true,
});

export const insertMakeAutomationSchema = createInsertSchema(makeAutomations).pick({
  integrationId: true,
  name: true,
  description: true,
  triggerType: true,
  conditions: true,
  actions: true,
  isActive: true,
});

export const insertInventoryFieldMappingSchema = createInsertSchema(inventoryFieldMappings).pick({
  integrationId: true,
  sourceField: true,
  sourceType: true,
  destinationField: true,
  destinationType: true,
  transformRule: true,
  defaultValue: true,
  isRequired: true,
  validationRules: true,
});

export const insertInventorySyncQueueSchema = createInsertSchema(inventorySyncQueue).pick({
  integrationId: true,
  itemType: true,
  itemId: true,
  operation: true,
  sourceData: true,
  priority: true,
  maxRetries: true,
  scheduledAt: true,
});

export const insertInventoryConflictSchema = createInsertSchema(inventoryConflicts).pick({
  integrationId: true,
  itemType: true,
  itemId: true,
  fieldName: true,
  sourceValue: true,
  destinationValue: true,
  sourceTimestamp: true,
  destinationTimestamp: true,
  conflictReason: true,
  metadata: true,
});

export const insertMakeExecutionLogSchema = createInsertSchema(makeExecutionLogs).pick({
  integrationId: true,
  executionType: true,
  status: true,
  requestPayload: true,
  responseData: true,
  executionTime: true,
  itemsProcessed: true,
  itemsSuccess: true,
  itemsFailed: true,
  errorMessage: true,
  errorDetails: true,
  httpStatusCode: true,
});

export const insertInventorySyncStatusSchema = createInsertSchema(inventorySyncStatus).pick({
  integrationId: true,
  totalItems: true,
  syncedItems: true,
  failedItems: true,
  conflictItems: true,
  lastSyncDuration: true,
  averageSyncDuration: true,
  syncHealth: true,
  currentStatus: true,
  statusMessage: true,
});

export type InsertInventoryLocation = z.infer<typeof insertInventoryLocationSchema>;
export type InventoryLocation = typeof inventoryLocations.$inferSelect;



// Type exports for comprehensive inventory management system
export type InsertInventory = z.infer<typeof insertInventorySchema>;
export type Inventory = typeof inventory.$inferSelect;

export type InsertStockMovement = z.infer<typeof insertStockMovementSchema>;
export type StockMovement = typeof stockMovements.$inferSelect;

export type InsertLowStockAlert = z.infer<typeof insertLowStockAlertSchema>;
export type LowStockAlert = typeof lowStockAlerts.$inferSelect;

export type InsertVendorRevenue = z.infer<typeof insertVendorRevenueSchema>;
export type VendorRevenue = typeof vendorRevenue.$inferSelect;

// Make.com Integration System Types
export type InsertMakeIntegration = z.infer<typeof insertMakeIntegrationSchema>;
export type MakeIntegration = typeof makeIntegrations.$inferSelect;

export type InsertMakeAutomation = z.infer<typeof insertMakeAutomationSchema>;
export type MakeAutomation = typeof makeAutomations.$inferSelect;

export type InsertInventoryFieldMapping = z.infer<typeof insertInventoryFieldMappingSchema>;
export type InventoryFieldMapping = typeof inventoryFieldMappings.$inferSelect;

export type InsertInventorySyncQueue = z.infer<typeof insertInventorySyncQueueSchema>;
export type InventorySyncQueue = typeof inventorySyncQueue.$inferSelect;

export type InsertInventoryConflict = z.infer<typeof insertInventoryConflictSchema>;
export type InventoryConflict = typeof inventoryConflicts.$inferSelect;

export type InsertMakeExecutionLog = z.infer<typeof insertMakeExecutionLogSchema>;
export type MakeExecutionLog = typeof makeExecutionLogs.$inferSelect;

export type InsertInventorySyncStatus = z.infer<typeof insertInventorySyncStatusSchema>;
export type InventorySyncStatus = typeof inventorySyncStatus.$inferSelect;

// Vendor Payment Settings table
export const vendorPaymentSettings = pgTable("vendor_payment_settings", {
  id: serial("id").primaryKey(),
  vendorId: integer("vendor_id").references(() => vendors.id).notNull(),
  cashOnDeliveryEnabled: boolean("cash_on_delivery_enabled").default(true),
  onlinePaymentEnabled: boolean("online_payment_enabled").default(true),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Payment Transactions table for tracking all payments
export const paymentTransactions = pgTable("payment_transactions", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").references(() => orders.id).notNull(),
  vendorId: integer("vendor_id").references(() => vendors.id).notNull(),
  customerId: integer("customer_id").references(() => users.id),
  productId: integer("product_id").references(() => products.id).notNull(),
  transactionId: text("transaction_id").unique(),
  paymentMethod: text("payment_method").notNull(), // 'cod', 'online'
  paymentStatus: text("payment_status").default("pending"), // 'pending', 'completed', 'failed', 'refunded'
  amount: doublePrecision("amount").notNull(),
  vendorAmount: doublePrecision("vendor_amount").notNull(), // Amount after commission
  commissionAmount: doublePrecision("commission_amount").notNull(),
  commissionRate: doublePrecision("commission_rate").notNull(),
  currency: text("currency").default("INR"),
  paymentGateway: text("payment_gateway"), // 'stripe', 'paypal', etc.
  gatewayTransactionId: text("gateway_transaction_id"),
  paymentDate: timestamp("payment_date"),
  settlementDate: timestamp("settlement_date"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Store Settings table for global store configurations
export const store_settings = pgTable("store_settings", {
  id: serial("id").primaryKey(),
  allowGuestCheckout: boolean("allow_guest_checkout").default(true),
  minimumOrderValue: integer("minimum_order_value").default(100),
  catalogView: integer("catalog_view").default(1), // 1: grid, 2: list
  isVisible: integer("is_visible").default(0), // 1: visible, 0: hidden
});

// Admin Order Settings table for order-related configurations
export const admin_order_setting = pgTable("admin_order_setting", {
  id: serial("id").primaryKey(),
  cancelBefore: varchar("cancel_before", { length: 50 }).default("0"),
  cancellationDescription: text("cancellation_description"),
  refundsWithinHours: integer("refunds_within_hours").default(0),
  logo: varchar("logo", { length: 255 }),
  // Match your payload
  storeName: text("website_name").default("My E-Commerce Store"),
  storeEmail: text("footer_email"),
  storePhoneNumber: text("store_phone_number"),
  storeWebsiteUrl: text("website_domain"),
  storeAddress: text("store_address"),
  footer: text("footer"),
});


// Commission Settings table for global and vendor-specific commission rates
export const commissionSettings = pgTable("commission_settings", {
  id: serial("id").primaryKey(),
  vendorId: integer("vendor_id").references(() => vendors.id), // null for global settings
  commissionRate: doublePrecision("commission_rate").notNull(),
  effectiveFrom: timestamp("effective_from").defaultNow().notNull(),
  effectiveTo: timestamp("effective_to"), // null means currently active
  isActive: boolean("is_active").default(true),
  reason: text("reason"), // reason for commission change
  createdBy: integer("created_by").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Commission History table for tracking all commission changes
export const commissionHistory = pgTable("commission_history", {
  id: serial("id").primaryKey(),
  vendorId: integer("vendor_id").references(() => vendors.id), // null for global changes
  oldRate: doublePrecision("old_rate"),
  newRate: doublePrecision("new_rate").notNull(),
  changeReason: text("change_reason"),
  affectedTransactions: integer("affected_transactions").default(0),
  changedBy: integer("changed_by").references(() => users.id).notNull(),
  changeDate: timestamp("change_date").defaultNow(),
});

// Site Settings table
export const siteSettings = pgTable("site_settings", {
  id: serial("id").primaryKey(),
  key: varchar("key", { length: 100 }).notNull().unique(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Site Configuration table - for branding and app configuration
export const siteConfig = pgTable("site_config", {
  id: serial("id").primaryKey(),
  siteName: text("site_name").default("StyleHub"),
  siteTagline: text("site_tagline").default("Your Premium Fashion Destination"),
  siteLogo: text("site_logo"),
  
  storeDescription: text("storeDescription").default("Discover the latest trends in fashion and accessories at StyleHub."),
  storeOwnerName: text("storeOwnerName").default("StyleHub Team"),
  businessRegistrationNumber: text("businessRegistrationNumber").default("1234567890"),
  adminPanelName: text("admin_panel_name").default("StyleHub Admin"),

  adminLogo: text("admin_logo"),
  vendorPanelName: text("vendor_panel_name").default("StyleHub Vendor"),
  vendorLogo: text("vendor_logo"),
  favicon: text("favicon"),
  primaryColor: text("primary_color").default("#3B82F6"),
  secondaryColor: text("secondary_color").default("#1E40AF"),
  footerText: text("footer_text").default("© 2025 StyleHub. All rights reserved."),
  contactEmail: text("contact_email"),
  contactPhone: text("contact_phone"),
  address: text("address"),
  socialMedia: jsonb("social_media"), // {facebook, twitter, instagram, linkedin}
  seoMetaTitle: text("seo_meta_title"),
  seoMetaDescription: text("seo_meta_description"),
  isMaintenanceMode: boolean("is_maintenance_mode").default(false),
  maintenanceMessage: text("maintenance_message"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Vendor Earnings table - tracks earnings from each order
export const vendorEarnings = pgTable("vendor_earnings", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").references(() => orders.id).notNull(),
  vendorId: integer("vendor_id").references(() => vendors.id).notNull(),
  productId: integer("product_id").references(() => products.id).notNull(),
  orderItemId: integer("order_item_id").references(() => orderItems.id).notNull(),
  grossAmount: doublePrecision("gross_amount").notNull(), // Total product price
  commissionRate: doublePrecision("commission_rate").notNull(),
  commissionAmount: doublePrecision("commission_amount").notNull(),
  netAmount: doublePrecision("net_amount").notNull(), // Amount vendor receives
  status: text("status").default("pending"), // pending, ready_for_payout, paid, hold
  earnedAt: timestamp("earned_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Vendor Payouts table - tracks admin payments to vendors
export const vendorPayouts = pgTable("vendor_payouts", {
  id: serial("id").primaryKey(),
  vendorId: integer("vendor_id").references(() => vendors.id).notNull(),
  payoutPeriodStart: timestamp("payout_period_start").notNull(),
  payoutPeriodEnd: timestamp("payout_period_end").notNull(),
  totalEarnings: doublePrecision("total_earnings").notNull(),
  totalCommission: doublePrecision("total_commission").notNull(),
  payoutAmount: doublePrecision("payout_amount").notNull(),
  status: text("status").default("pending"), // pending, processing, completed, failed, cancelled
  paymentMethod: text("payment_method").notNull(), // bank_transfer, paypal, etc.
  transactionReference: text("transaction_reference"),
  bankDetails: jsonb("bank_details"), // Snapshot of bank details at time of payout
  notes: text("notes"),
  processedBy: integer("processed_by").references(() => users.id),
  processedAt: timestamp("processed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Payout Items table - links earnings to payouts
export const payoutItems = pgTable("payout_items", {
  id: serial("id").primaryKey(),
  payoutId: integer("payout_id").references(() => vendorPayouts.id).notNull(),
  earningId: integer("earning_id").references(() => vendorEarnings.id).notNull(),
  amount: doublePrecision("amount").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertVendorPaymentSettingsSchema = createInsertSchema(vendorPaymentSettings).pick({
  vendorId: true,
  cashOnDeliveryEnabled: true,
  onlinePaymentEnabled: true,
});

export const insertPaymentTransactionSchema = createInsertSchema(paymentTransactions).pick({
  orderId: true,
  vendorId: true,
  customerId: true,
  productId: true,
  transactionId: true,
  paymentMethod: true,
  paymentStatus: true,
  amount: true,
  vendorAmount: true,
  commissionAmount: true,
  commissionRate: true,
  currency: true,
  paymentGateway: true,
  gatewayTransactionId: true,
  paymentDate: true,
  settlementDate: true,
  notes: true,
});

export const insertCommissionSettingsSchema = createInsertSchema(commissionSettings).pick({
  vendorId: true,
  commissionRate: true,
  effectiveFrom: true,
  effectiveTo: true,
  reason: true,
  createdBy: true,
});

export const insertCommissionHistorySchema = createInsertSchema(commissionHistory).pick({
  vendorId: true,
  oldRate: true,
  newRate: true,
  changeReason: true,
  changedBy: true,
});

export const insertSiteSettingsSchema = createInsertSchema(siteSettings).pick({
  key: true,
  value: true,
});

export const insertSiteConfigSchema = createInsertSchema(siteConfig).omit({
  id: true,
  updatedAt: true,
});

export const insertVendorEarningsSchema = createInsertSchema(vendorEarnings).pick({
  orderId: true,
  vendorId: true,
  productId: true,
  orderItemId: true,
  grossAmount: true,
  commissionRate: true,
  commissionAmount: true,
  netAmount: true,
  status: true,
  earnedAt: true,
});

export const insertVendorPayoutsSchema = createInsertSchema(vendorPayouts).pick({
  vendorId: true,
  payoutPeriodStart: true,
  payoutPeriodEnd: true,
  totalEarnings: true,
  totalCommission: true,
  payoutAmount: true,
  status: true,
  paymentMethod: true,
  transactionReference: true,
  bankDetails: true,
  notes: true,
  processedBy: true,
  processedAt: true,
});

export const insertPayoutItemsSchema = createInsertSchema(payoutItems).pick({
  payoutId: true,
  earningId: true,
  amount: true,
});

// Type exports
export type InsertCommissionSettings = z.infer<typeof insertCommissionSettingsSchema>;
export type CommissionSettings = typeof commissionSettings.$inferSelect;

export type InsertCommissionHistory = z.infer<typeof insertCommissionHistorySchema>;
export type CommissionHistory = typeof commissionHistory.$inferSelect;

export type InsertSiteSettings = z.infer<typeof insertSiteSettingsSchema>;
export type SiteSettings = typeof siteSettings.$inferSelect;

export type InsertSiteConfig = z.infer<typeof insertSiteConfigSchema>;
export type SiteConfig = typeof siteConfig.$inferSelect;

export type InsertVendorEarnings = z.infer<typeof insertVendorEarningsSchema>;
export type VendorEarnings = typeof vendorEarnings.$inferSelect;

export type InsertVendorPayouts = z.infer<typeof insertVendorPayoutsSchema>;
export type VendorPayouts = typeof vendorPayouts.$inferSelect;

export type InsertPayoutItems = z.infer<typeof insertPayoutItemsSchema>;
export type PayoutItems = typeof payoutItems.$inferSelect;

// Shipping Carriers table
export const shippingCarriers = pgTable("shipping_carriers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  code: text("code").notNull().unique(), // e.g., 'fedex', 'ups', 'dhl', 'usps'
  trackingUrlTemplate: text("tracking_url_template"), // e.g., 'https://www.fedex.com/fedextrack/?tracknumbers={tracking_number}'
  logo: text("logo"),
  isActive: boolean("is_active").default(true),
  apiConfig: jsonb("api_config"), // API credentials and endpoints
  supportedServices: text("supported_services").array(), // e.g., ['standard', 'express', 'overnight']
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Shipping Methods table
export const shippingMethods = pgTable("shipping_methods", {
  id: serial("id").primaryKey(),
  carrierId: integer("carrier_id").references(() => shippingCarriers.id),
  name: text("name").notNull(), // e.g., "Standard Delivery", "Express Shipping"
  code: text("code").notNull().unique(), // e.g., 'standard', 'express', 'overnight'
  description: text("description"),
  estimatedDays: integer("estimated_days").notNull(), // delivery time in days
  minDays: integer("min_days"), // minimum delivery days
  maxDays: integer("max_days"), // maximum delivery days
  baseCost: doublePrecision("base_cost").default(0), // base shipping cost
  costPerKg: doublePrecision("cost_per_kg").default(0), // additional cost per kg
  freeShippingThreshold: doublePrecision("free_shipping_threshold"), // minimum order for free shipping
  maxWeight: doublePrecision("max_weight"), // maximum weight in kg
  maxDimensions: jsonb("max_dimensions"), // {length, width, height} in cm
  availableRegions: text("available_regions").array(), // countries/regions where available
  isActive: boolean("is_active").default(true),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Shipping Zones table
export const shippingZones = pgTable("shipping_zones", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(), // e.g., "Domestic", "International", "Europe"
  countries: text("countries").array(), // array of country codes
  states: text("states").array(), // array of state codes (for countries like US, India)
  postalCodes: text("postal_codes").array(), // specific postal code ranges
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Shipping Zone Methods table (many-to-many relationship)
export const shippingZoneMethods = pgTable("shipping_zone_methods", {
  id: serial("id").primaryKey(),
  zoneId: integer("zone_id").references(() => shippingZones.id).notNull(),
  methodId: integer("method_id").references(() => shippingMethods.id).notNull(),
  cost: doublePrecision("cost").notNull(),
  freeShippingThreshold: doublePrecision("free_shipping_threshold"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Shipping Addresses table
export const shippingAddresses = pgTable("shipping_addresses", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  company: text("company"),
  address1: text("address1").notNull(),
  address2: text("address2"),
  city: text("city").notNull(),
  state: text("state").notNull(),
  postalCode: text("postal_code").notNull(),
  country: text("country").notNull(),
  phone: text("phone"),
  isDefault: boolean("is_default").default(false),
  addressType: text("address_type").default("home"), // home, office, other
  instructions: text("instructions"), // delivery instructions
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Order Shipments table
export const orderShipments = pgTable("order_shipments", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").references(() => orders.id).notNull(),
  vendorId: integer("vendor_id").references(() => vendors.id).notNull(),
  carrierId: integer("carrier_id").references(() => shippingCarriers.id),
  methodId: integer("method_id").references(() => shippingMethods.id).notNull(),
  trackingNumber: text("tracking_number"),
  shippingCost: doublePrecision("shipping_cost").notNull(),
  weight: doublePrecision("weight"), // total weight in kg
  dimensions: jsonb("dimensions"), // {length, width, height, unit}
  packageType: text("package_type").default("box"), // box, envelope, tube, etc.
  shippingAddress: jsonb("shipping_address").notNull(), // snapshot of address at shipping time
  status: text("status").default("pending"), // pending, processing, shipped, in_transit, delivered, returned, cancelled
  shippedAt: timestamp("shipped_at"),
  estimatedDeliveryAt: timestamp("estimated_delivery_at"),
  deliveredAt: timestamp("delivered_at"),
  returnedAt: timestamp("returned_at"),
  shippingLabel: text("shipping_label"), // URL to shipping label
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Shipment Items table
export const shipmentItems = pgTable("shipment_items", {
  id: serial("id").primaryKey(),
  shipmentId: integer("shipment_id").references(() => orderShipments.id).notNull(),
  orderItemId: integer("order_item_id").references(() => orderItems.id).notNull(),
  quantity: integer("quantity").notNull(),
  weight: doublePrecision("weight"), // individual item weight
  createdAt: timestamp("created_at").defaultNow(),
});

// Tracking Events table
export const trackingEvents = pgTable("tracking_events", {
  id: serial("id").primaryKey(),
  shipmentId: integer("shipment_id").references(() => orderShipments.id).notNull(),
  status: text("status").notNull(), // picked_up, in_transit, out_for_delivery, delivered, exception
  description: text("description").notNull(),
  location: text("location"), // city, state, country
  eventDate: timestamp("event_date").notNull(),
  aftershipId: text("aftership_id"), // AfterShip tracking ID
  carrierCode: text("carrier_code"), // carrier code from AfterShip
  checkpointData: jsonb("checkpoint_data"), // raw AfterShip checkpoint data
  createdAt: timestamp("created_at").defaultNow(),
});

// AfterShip Trackings table for external shipment tracking
export const aftershipTrackings = pgTable("aftership_trackings", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").references(() => orders.id).notNull(),
  shipmentId: integer("shipment_id").references(() => orderShipments.id),
  aftershipId: text("aftership_id").notNull().unique(), // AfterShip tracking ID
  trackingNumber: text("tracking_number").notNull(),
  slug: text("slug").notNull(), // carrier slug in AfterShip
  carrierName: text("carrier_name"),
  tag: text("tag"), // InfoReceived, InTransit, OutForDelivery, Delivered, etc.
  subtag: text("subtag"), // more specific status
  subtag_message: text("subtag_message"),
  title: text("title"),
  origin_country_iso3: text("origin_country_iso3"),
  destination_country_iso3: text("destination_country_iso3"),
  shipment_package_count: integer("shipment_package_count").default(1),
  shipment_type: text("shipment_type"),
  delivery_time: integer("delivery_time"), // estimated delivery time in days
  expected_delivery: timestamp("expected_delivery"),
  order_promised_delivery_date: timestamp("order_promised_delivery_date"),
  delivery_type: text("delivery_type"),
  pickup_location: text("pickup_location"),
  pickup_note: text("pickup_note"),
  courier_tracking_link: text("courier_tracking_link"),
  courier_redirect_link: text("courier_redirect_link"),
  first_attempted_at: timestamp("first_attempted_at"),
  order_date: timestamp("order_date"),
  delivered_at: timestamp("delivered_at"),
  signed_by: text("signed_by"),
  source: text("source").default("api"),
  tag_updated_at: timestamp("tag_updated_at"),
  checkpoints: jsonb("checkpoints"), // array of tracking checkpoints
  last_updated_at: timestamp("last_updated_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Shipping Rules table (for automatic shipping calculation)
export const shippingRules = pgTable("shipping_rules", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  conditions: jsonb("conditions").notNull(), // weight, price, category, vendor conditions
  action: jsonb("action").notNull(), // discount, free shipping, method restriction
  priority: integer("priority").default(0), // higher number = higher priority
  isActive: boolean("is_active").default(true),
  validFrom: timestamp("valid_from"),
  validTo: timestamp("valid_to"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Vendor Shipping Settings table
export const vendorShippingSettings = pgTable("vendor_shipping_settings", {
  id: serial("id").primaryKey(),
  vendorId: integer("vendor_id").references(() => vendors.id).notNull(),
  processingDays: integer("processing_days").default(1), // days to process order before shipping
  shippingFrom: jsonb("shipping_from").notNull(), // warehouse/fulfillment address
  allowedMethods: integer("allowed_methods").array(), // array of shipping method IDs
  freeShippingThreshold: doublePrecision("free_shipping_threshold"),
  defaultPackageType: text("default_package_type").default("box"),
  handlingFee: doublePrecision("handling_fee").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Add shipping-related columns to existing orders table
export const orderShippingInfo = pgTable("order_shipping_info", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").references(() => orders.id).notNull(),
  shippingMethodId: integer("shipping_method_id").references(() => shippingMethods.id),
  shippingZoneId: integer("shipping_zone_id").references(() => shippingZones.id),
  shippingAddressId: integer("shipping_address_id").references(() => shippingAddresses.id),
  shippingCost: doublePrecision("shipping_cost").notNull(),
  estimatedDeliveryDate: timestamp("estimated_delivery_date"),
  specialInstructions: text("special_instructions"),
  requiresSignature: boolean("requires_signature").default(false),
  isGift: boolean("is_gift").default(false),
  giftMessage: text("gift_message"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Create insert schemas for shipping tables
export const insertShippingCarrierSchema = createInsertSchema(shippingCarriers).pick({
  name: true,
  code: true,
  trackingUrlTemplate: true,
  logo: true,
  isActive: true,
  apiConfig: true,
  supportedServices: true,
});

export const insertShippingMethodSchema = createInsertSchema(shippingMethods).pick({
  carrierId: true,
  name: true,
  code: true,
  description: true,
  estimatedDays: true,
  minDays: true,
  maxDays: true,
  baseCost: true,
  costPerKg: true,
  freeShippingThreshold: true,
  maxWeight: true,
  maxDimensions: true,
  availableRegions: true,
  isActive: true,
  sortOrder: true,
});

export const insertShippingZoneSchema = createInsertSchema(shippingZones).pick({
  name: true,
  countries: true,
  states: true,
  postalCodes: true,
  isActive: true,
});

export const insertShippingZoneMethodSchema = createInsertSchema(shippingZoneMethods).pick({
  zoneId: true,
  methodId: true,
  cost: true,
  freeShippingThreshold: true,
  isActive: true,
});

export const insertShippingAddressSchema = createInsertSchema(shippingAddresses).pick({
  userId: true,
  firstName: true,
  lastName: true,
  company: true,
  address1: true,
  address2: true,
  city: true,
  state: true,
  postalCode: true,
  country: true,
  phone: true,
  isDefault: true,
  addressType: true,
  instructions: true,
});

export const insertOrderShipmentSchema = createInsertSchema(orderShipments).pick({
  orderId: true,
  vendorId: true,
  carrierId: true,
  methodId: true,
  trackingNumber: true,
  shippingCost: true,
  weight: true,
  dimensions: true,
  packageType: true,
  shippingAddress: true,
  status: true,
  shippedAt: true,
  estimatedDeliveryAt: true,
  deliveredAt: true,
  returnedAt: true,
  shippingLabel: true,
  notes: true,
});

export const insertShipmentItemSchema = createInsertSchema(shipmentItems).pick({
  shipmentId: true,
  orderItemId: true,
  quantity: true,
  weight: true,
});

export const insertTrackingEventSchema = createInsertSchema(trackingEvents).pick({
  shipmentId: true,
  status: true,
  description: true,
  location: true,
  eventDate: true,
  aftershipId: true,
  carrierCode: true,
  checkpointData: true,
});

export const insertShippingRuleSchema = createInsertSchema(shippingRules).pick({
  name: true,
  conditions: true,
  action: true,
  priority: true,
  isActive: true,
  validFrom: true,
  validTo: true,
});

export const insertVendorShippingSettingsSchema = createInsertSchema(vendorShippingSettings).pick({
  vendorId: true,
  processingDays: true,
  shippingFrom: true,
  allowedMethods: true,
  freeShippingThreshold: true,
  defaultPackageType: true,
  handlingFee: true,
  isActive: true,
});

export const insertOrderShippingInfoSchema = createInsertSchema(orderShippingInfo).pick({
  orderId: true,
  shippingMethodId: true,
  shippingZoneId: true,
  shippingAddressId: true,
  shippingCost: true,
  estimatedDeliveryDate: true,
  specialInstructions: true,
  requiresSignature: true,
  isGift: true,
  giftMessage: true,
});

// Type exports for shipping
export type InsertShippingCarrier = z.infer<typeof insertShippingCarrierSchema>;
export type ShippingCarrier = typeof shippingCarriers.$inferSelect;

export type InsertShippingMethod = z.infer<typeof insertShippingMethodSchema>;
export type ShippingMethod = typeof shippingMethods.$inferSelect;

export type InsertShippingZone = z.infer<typeof insertShippingZoneSchema>;
export type ShippingZone = typeof shippingZones.$inferSelect;

export type InsertShippingZoneMethod = z.infer<typeof insertShippingZoneMethodSchema>;
export type ShippingZoneMethod = typeof shippingZoneMethods.$inferSelect;

export type InsertShippingAddress = z.infer<typeof insertShippingAddressSchema>;
export type ShippingAddress = typeof shippingAddresses.$inferSelect;

export type InsertOrderShipment = z.infer<typeof insertOrderShipmentSchema>;
export type OrderShipment = typeof orderShipments.$inferSelect;

export type InsertShipmentItem = z.infer<typeof insertShipmentItemSchema>;
export type ShipmentItem = typeof shipmentItems.$inferSelect;

export type InsertTrackingEvent = z.infer<typeof insertTrackingEventSchema>;
export type TrackingEvent = typeof trackingEvents.$inferSelect;

export type InsertShippingRule = z.infer<typeof insertShippingRuleSchema>;
export type ShippingRule = typeof shippingRules.$inferSelect;

export type InsertVendorShippingSettings = z.infer<typeof insertVendorShippingSettingsSchema>;
export type VendorShippingSettings = typeof vendorShippingSettings.$inferSelect;

export type InsertOrderShippingInfo = z.infer<typeof insertOrderShippingInfoSchema>;
export type OrderShippingInfo = typeof orderShippingInfo.$inferSelect;

// Shipping relations
export const shippingCarriersRelations = relations(shippingCarriers, ({ many }) => ({
  methods: many(shippingMethods),
  shipments: many(orderShipments),
}));

export const shippingMethodsRelations = relations(shippingMethods, ({ one, many }) => ({
  carrier: one(shippingCarriers, {
    fields: [shippingMethods.carrierId],
    references: [shippingCarriers.id],
  }),
  zoneMethods: many(shippingZoneMethods),
  shipments: many(orderShipments),
  orderShippingInfo: many(orderShippingInfo),
}));

export const shippingZonesRelations = relations(shippingZones, ({ many }) => ({
  zoneMethods: many(shippingZoneMethods),
  orderShippingInfo: many(orderShippingInfo),
}));

export const shippingZoneMethodsRelations = relations(shippingZoneMethods, ({ one }) => ({
  zone: one(shippingZones, {
    fields: [shippingZoneMethods.zoneId],
    references: [shippingZones.id],
  }),
  method: one(shippingMethods, {
    fields: [shippingZoneMethods.methodId],
    references: [shippingMethods.id],
  }),
}));

export const shippingAddressesRelations = relations(shippingAddresses, ({ one, many }) => ({
  user: one(users, {
    fields: [shippingAddresses.userId],
    references: [users.id],
  }),
  orderShippingInfo: many(orderShippingInfo),
}));

export const orderShipmentsRelations = relations(orderShipments, ({ one, many }) => ({
  order: one(orders, {
    fields: [orderShipments.orderId],
    references: [orders.id],
  }),
  vendor: one(vendors, {
    fields: [orderShipments.vendorId],
    references: [vendors.id],
  }),
  carrier: one(shippingCarriers, {
    fields: [orderShipments.carrierId],
    references: [shippingCarriers.id],
  }),
  method: one(shippingMethods, {
    fields: [orderShipments.methodId],
    references: [shippingMethods.id],
  }),
  items: many(shipmentItems),
  trackingEvents: many(trackingEvents),
}));

export const shipmentItemsRelations = relations(shipmentItems, ({ one }) => ({
  shipment: one(orderShipments, {
    fields: [shipmentItems.shipmentId],
    references: [orderShipments.id],
  }),
  orderItem: one(orderItems, {
    fields: [shipmentItems.orderItemId],
    references: [orderItems.id],
  }),
}));

export const trackingEventsRelations = relations(trackingEvents, ({ one }) => ({
  shipment: one(orderShipments, {
    fields: [trackingEvents.shipmentId],
    references: [orderShipments.id],
  }),
}));

export const vendorShippingSettingsRelations = relations(vendorShippingSettings, ({ one }) => ({
  vendor: one(vendors, {
    fields: [vendorShippingSettings.vendorId],
    references: [vendors.id],
  }),
}));

export const orderShippingInfoRelations = relations(orderShippingInfo, ({ one }) => ({
  order: one(orders, {
    fields: [orderShippingInfo.orderId],
    references: [orders.id],
  }),
  shippingMethod: one(shippingMethods, {
    fields: [orderShippingInfo.shippingMethodId],
    references: [shippingMethods.id],
  }),
  shippingZone: one(shippingZones, {
    fields: [orderShippingInfo.shippingZoneId],
    references: [shippingZones.id],
  }),
  shippingAddress: one(shippingAddresses, {
    fields: [orderShippingInfo.shippingAddressId],
    references: [shippingAddresses.id],
  }),
}));

export const aftershipTrackingsRelations = relations(aftershipTrackings, ({ one }) => ({
  order: one(orders, {
    fields: [aftershipTrackings.orderId],
    references: [orders.id],
  }),
  shipment: one(orderShipments, {
    fields: [aftershipTrackings.shipmentId],
    references: [orderShipments.id],
  }),
}));

// Insert Schemas for AfterShip
export const insertAftershipTrackingSchema = createInsertSchema(aftershipTrackings).pick({
  orderId: true,
  shipmentId: true,
  trackingNumber: true,
  slug: true,
  carrierName: true,
  tag: true,
  subtag: true,
  subtag_message: true,
  title: true,
  origin_country_iso3: true,
  destination_country_iso3: true,
  shipment_package_count: true,
  shipment_type: true,
  delivery_time: true,
  expected_delivery: true,
  order_promised_delivery_date: true,
  delivery_type: true,
  pickup_location: true,
  pickup_note: true,
  courier_tracking_link: true,
  courier_redirect_link: true,
  first_attempted_at: true,
  order_date: true,
  delivered_at: true,
  signed_by: true,
  source: true,
  tag_updated_at: true,
  checkpoints: true,
  last_updated_at: true,
});

export const insertAftershipTrackingEventSchema = createInsertSchema(trackingEvents).pick({
  shipmentId: true,
  status: true,
  description: true,
  location: true,
  eventDate: true,
  aftershipId: true,
  carrierCode: true,
  checkpointData: true,
});

export type InsertAftershipTracking = z.infer<typeof insertAftershipTrackingSchema>;
export type InsertAftershipTrackingEvent = z.infer<typeof insertAftershipTrackingEventSchema>;
export type SelectAftershipTracking = typeof aftershipTrackings.$inferSelect;
export type SelectTrackingEvent = typeof trackingEvents.$inferSelect;

// Admin Notifications table
export const adminNotifications = pgTable("admin_notifications", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  message: text("message").notNull(),
  type: text("type").notNull(), // order, vendor, product, user, system, low_stock, payment
  category: text("category").notNull(), // success, warning, error, info
  priority: text("priority").default("medium"), // low, medium, high, urgent
  isRead: boolean("is_read").default(false),
  isArchived: boolean("is_archived").default(false),
  
  // Reference data
  relatedEntityType: text("related_entity_type"), // order, vendor, product, user
  relatedEntityId: integer("related_entity_id"),
  relatedData: jsonb("related_data"), // Additional contextual data
  
  // Actions
  actionRequired: boolean("action_required").default(false),
  actionUrl: text("action_url"), // URL to handle the notification
  actionLabel: text("action_label"), // Button text for action
  
  // System info
  source: text("source").default("system"), // system, webhook, manual
  triggeredBy: integer("triggered_by").references(() => users.id), // User who triggered the event
  
  createdAt: timestamp("created_at").defaultNow(),
  readAt: timestamp("read_at"),
  archivedAt: timestamp("archived_at"),
});

// Regional Settings table
export const regionalSettings = pgTable("regional_settings", {
  id: serial("id").primaryKey(),
  // Location & Language
  defaultCountry: text("default_country").default("US"),
  defaultLanguage: text("default_language").default("en"),
  supportedLanguages: text("supported_languages").array().default(sql`ARRAY['en']::text[]`),
  timezone: text("timezone").default("America/New_York"),
  
  // Currency & Financial
  defaultCurrency: text("default_currency").default("USD"),
  enableMultiCurrency: boolean("enable_multi_currency").default(false),
  supportedCurrencies: text("supported_currencies").array().default(sql`ARRAY['USD']::text[]`),
  currencyDisplayFormat: text("currency_display_format").default("$#,##0.00"),
  
  // Format Settings
  dateFormat: text("date_format").default("MM/DD/YYYY"),
  timeFormat: text("time_format").default("12"),
  numberFormat: text("number_format").default("1,234.56"),
  addressFormat: text("address_format").default("us"),
  
  // Measurement Units
  measurementUnit: text("measurement_unit").default("imperial"),
  weightUnit: text("weight_unit").default("lbs"),
  dimensionUnit: text("dimension_unit").default("inches"),
  temperatureUnit: text("temperature_unit").default("fahrenheit"),
  
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Notification Relations
export const adminNotificationRelations = relations(adminNotifications, ({ one }) => ({
  triggeredByUser: one(users, {
    fields: [adminNotifications.triggeredBy],
    references: [users.id],
  }),
}));

// Insert schema for notifications
export const insertAdminNotificationSchema = createInsertSchema(adminNotifications).omit({
  id: true,
  createdAt: true,
  readAt: true,
  archivedAt: true,
});

export const insertRegionalSettingsSchema = createInsertSchema(regionalSettings).omit({
  id: true,
  updatedAt: true,
});

export type InsertAdminNotification = z.infer<typeof insertAdminNotificationSchema>;
export type AdminNotification = typeof adminNotifications.$inferSelect;

export type InsertRegionalSettings = z.infer<typeof insertRegionalSettingsSchema>;
export type RegionalSettings = typeof regionalSettings.$inferSelect;