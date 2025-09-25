import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import express from "express";
import path from "path";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { z } from "zod";
import { db, pool } from "./db";
import { eq, and, desc, sql } from "drizzle-orm";
import {
  insertProductSchema,
  insertReviewSchema,
  insertCategorySchema,
  insertCouponSchema,
  insertVendorSchema,
  insertPaymentGatewaySchema,
  insertLanguageSchema,
  insertTranslationSchema,
  insertCommissionSettingsSchema,
  insertCommissionHistorySchema,
  shippingCarriers,
  shippingMethods,
  shippingZones,
  shippingZoneMethods,
  shippingAddresses,
  orderShipments,
  shipmentItems,
  trackingEvents,
  shippingRules,
  vendorShippingSettings,
  orderShippingInfo,
  aftershipTrackings,
  productVariants,
  store_settings,
  admin_order_setting,
} from "@shared/schema";

import {
  calculateProductStock,
  getProductDisplayPrice,
  isProductInStock,
  checkStockAvailability,
  reduceStock,
  type ProductWithVariants,
} from "@shared/stock-utils";

// Middleware to check if user is authenticated
const isAuthenticated = (req: Request, res: Response, next: Function) => {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ message: "Unauthorized" });
};

// Middleware to check if user is admin
const isAdmin = (req: Request, res: Response, next: Function) => {
  if (req.isAuthenticated() && req.user.role === "admin") {
    return next();
  }
  res.status(403).json({ message: "Forbidden" });
};

// Middleware to check if user is vendor
const isVendor = (req: Request, res: Response, next: Function) => {
  if (req.isAuthenticated() && req.user.role === "vendor") {
    return next();
  }
  res.status(403).json({ message: "Forbidden" });
};

//adding function for order status details

async function buildOrderStatusDetails(
  currentValue: string | null,
  status: string | null
) {
  let statusHistory: Record<string, string> = {};

  // Parse existing JSON if present
  if (currentValue) {
    try {
      statusHistory = JSON.parse(currentValue) as Record<string, string>;
    } catch {
      statusHistory = {};
    }
  }

  // Append/Update status with current timestamp
  statusHistory[status] = new Date().toISOString();
  console.log(statusHistory);
  // Return as JSON string
  return JSON.stringify(statusHistory);
}


// Helper function to process payment completion and create vendor earnings
async function processPaymentCompletion(orderId: number, paymentData?: any) {
  try {
    console.log(`Processing payment completion for order ${orderId}...`);

    // Get the order first to verify it exists and get total amount
    const order = await storage.getOrder(orderId);
    if (!order) {
      console.error(`Order ${orderId} not found`);
      return;
    }

    // Get order items to create payment transaction records for each vendor
    const orderItems = await storage.getOrderItems(orderId);

    for (const item of orderItems) {
      // Get product details to find vendor
      const product = await storage.getProduct(item.productId);

      if (product && product.vendorId) {
        // Get commission rate for this vendor (default to 5% if not found)
        const commissionSettings = await storage.getCommissionSettings();
        const vendorCommissionSetting = commissionSettings.find(
          (s) => s.vendorId === product.vendorId && s.isActive,
        );
        const globalCommissionSetting = commissionSettings.find(
          (s) => s.vendorId === null && s.isActive,
        );

        const commissionRate =
          vendorCommissionSetting?.commissionRate ||
          globalCommissionSetting?.commissionRate ||
          5.0;

        const grossAmount = item.price * item.quantity;
        const commissionAmount = grossAmount * (commissionRate / 100);
        const vendorAmount = grossAmount - commissionAmount;

        // Create payment transaction record for this vendor
        const paymentTransaction = await storage.createPaymentTransaction({
          orderId: orderId,
          vendorId: product.vendorId,
          customerId: order.userId,
          productId: item.productId,
          transactionId:
            paymentData?.transactionId || `txn_${Date.now()}_${item.id}`,
          paymentMethod: paymentData?.paymentMethod || "stripe",
          paymentStatus: "completed",
          amount: grossAmount,
          vendorAmount: vendorAmount,
          commissionAmount: commissionAmount,
          commissionRate: commissionRate,
          currency: "INR",
          paymentGateway: paymentData?.paymentMethod || "stripe",
          gatewayTransactionId: paymentData?.transactionId,
          paymentDate: new Date(),
          notes: `Payment for order ${orderId}, product ${product.name}`,
        });

        console.log(
          `Created payment transaction record: ${paymentTransaction.id} for vendor ${product.vendorId}`,
        );
      }
    }

    // Update order status to paid and processing
    const updatedOrder = await storage.updateOrder(orderId, {
      paymentStatus: "paid",
      status: "processing",
    });

    if (!updatedOrder) {
      console.error(`Failed to update order ${orderId} payment status`);
      return;
    }

    console.log(`Order ${orderId} payment status updated to paid`);

    // Create vendor earnings for products that don't already have them
    for (const item of orderItems) {
      const product = await storage.getProduct(item.productId);

      if (product && product.vendorId) {
        // Check if vendor earning already exists for this order item
        const existingEarnings = await storage.getVendorEarnings(
          product.vendorId,
          {},
        );
        const existingEarning = existingEarnings.find(
          (e) => e.orderId === orderId && e.orderItemId === item.id,
        );

        if (!existingEarning) {
          // Get commission rate for this vendor (default to 5% if not found)
          const commissionSettings = await storage.getCommissionSettings();
          const vendorCommissionSetting = commissionSettings.find(
            (s) => s.vendorId === product.vendorId && s.isActive,
          );
          const globalCommissionSetting = commissionSettings.find(
            (s) => s.vendorId === null && s.isActive,
          );

          const commissionRate =
            vendorCommissionSetting?.commissionRate ||
            globalCommissionSetting?.commissionRate ||
            5.0;

          const grossAmount = item.price * item.quantity;
          const commissionAmount = grossAmount * (commissionRate / 100);
          const netAmount = grossAmount - commissionAmount;

          // Create vendor earning with pending status until delivery
          await storage.createVendorEarning({
            orderId: orderId,
            vendorId: product.vendorId,
            productId: item.productId,
            orderItemId: item.id,
            grossAmount,
            commissionRate,
            commissionAmount,
            netAmount,
            status: "pending",
            earnedAt: new Date(),
          });

          console.log(
            `Created vendor earning: Vendor ${product.vendorId}, Product ${item.productId}, Gross: $${grossAmount}, Commission: ${commissionRate}%, Net: $${netAmount}`,
          );

          // Record commission history
          await storage.createCommissionHistory({
            vendorId: product.vendorId,
            newRate: commissionRate,
            changeReason: `Order ${orderId} commission calculation`,
            changedBy: 1, // System user
          });
        } else {
          console.log(
            `Vendor earning already exists for order ${orderId}, item ${item.id}`,
          );
        }
      }
    }

    console.log(`Payment completion processing finished for order ${orderId}`);
  } catch (error) {
    console.error(
      `Error processing payment completion for order ${orderId}:`,
      error,
    );
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup auth routes
  await setupAuth(app);

  // Import and use routers
  const usersRouter = (await import("./routes/users")).default;
  console.log("userRouter", usersRouter)
  app.use("/api/admin/users", usersRouter);

  const adminAnalyticsRouter = (await import("./routes/admin-analytics"))
    .default;
  app.use("/api/admin", adminAnalyticsRouter);

  const customerAnalyticsRouter = (await import("./routes/admin-analytics"))
    .default;
  app.use("/api/admin/customer-analytics", customerAnalyticsRouter);

  const regional = (await import("./routes/regional-settings")).default;
  app.use("/api/regional-settings", regional);

  const productsettigs = (await import("./routes/product-settings")).default;
  app.use("/api/admin/settings/products", productsettigs);
  const publicproductsettigs = (
    await import("./routes/public-product-settings")
  ).default;
  app.use("/api/public/product-settings", publicproductsettigs);

  // Change password endpoint with enhanced validation
  app.post("/api/change-password", isAuthenticated, async (req, res) => {
    try {
      const { currentPassword, newPassword, confirmPassword } = req.body;

      // Basic field validation
      if (!currentPassword || !newPassword) {
        return res.status(400).json({
          message: "Current password and new password are required",
          field: !currentPassword ? "currentPassword" : "newPassword",
        });
      }

      // Confirm password validation if provided
      if (confirmPassword && newPassword !== confirmPassword) {
        return res.status(400).json({
          message: "New password and confirm password do not match",
          field: "confirmPassword",
        });
      }

      const user = req.user!;

      // Import password functions
      const { comparePasswords, hashPassword, validatePassword } = await import(
        "./auth"
      );

      // Verify current password
      const isCurrentPasswordValid = await comparePasswords(
        currentPassword,
        user.password,
      );
      if (!isCurrentPasswordValid) {
        return res.status(400).json({
          message: "Current password is incorrect",
          field: "currentPassword",
        });
      }

      // Check if new password is same as current password
      const isSamePassword = await comparePasswords(newPassword, user.password);
      if (isSamePassword) {
        return res.status(400).json({
          message: "New password must be different from current password",
          field: "newPassword",
        });
      }

      // Validate new password strength
      const passwordValidation = validatePassword(newPassword);
      if (!passwordValidation.isValid) {
        return res.status(400).json({
          message: "Password does not meet requirements",
          field: "newPassword",
          errors: passwordValidation.errors,
        });
      }

      // Hash new password
      const hashedNewPassword = await hashPassword(newPassword);

      // Update password in database
      await storage.updateUser(user.id, { password: hashedNewPassword });

      // Log password change for security
      console.log(
        `Password changed for user: ${user.username} (ID: ${user.id}) at ${new Date().toISOString()}`,
      );

      res.json({
        message: "Password changed successfully",
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error("Change password error:", error);
      res.status(500).json({ message: "Failed to change password" });
    }
  });

  // CRITICAL FIX: Vendor products endpoint MUST be before any global admin middleware
  app.get("/api/admin/vendor-products", async (req, res) => {
    try {
      const products = await storage.getProducts({ includeAllStatuses: true });
      const vendors = await storage.getVendors();
      console.log("🔍 All products:", products);

      // Filter to only vendor products and include vendor information
      const vendorProducts = products
        .filter((product) => product.vendorId !== null)
        .map((product) => {
          const vendor = vendors.find((v) => v.id === product.vendorId);
          return {
            ...product,
            vendorName: vendor ? vendor.name : "Unknown Vendor",
          };
        })
        // Sort pending requests at the top
        .sort((a, b) => {
          if (a.approvalStatus === "pending" && b.approvalStatus !== "pending")
            return -1;
          if (a.approvalStatus !== "pending" && b.approvalStatus === "pending")
            return 1;
          return 0;
        });

      console.log(
        `✅ FOUND ${vendorProducts.length} vendor products:`,
        vendorProducts.map((p) => ({
          id: p.id,
          name: p.name,
          status: p.approvalStatus,
          vendor: p.vendorName,
        })),
      );
      res.json(vendorProducts);
    } catch (error) {
      console.error("❌ Error fetching vendor products:", error);
      res.status(500).json({ message: "Failed to fetch vendor products" });
    }
  });

  // API Routes
  // Categories
  app.get("/api/categories", async (req, res) => {
    try {
      const withHierarchy = req.query.withHierarchy === "true";

      if (withHierarchy) {
        // Return categories with full nested hierarchy for mega menu
        const categories = await storage.getAllCategoriesWithHierarchy();
        res.json(categories);
      } else {
        // Return flat parent categories for other uses
        const categories = await storage.getParentCategories();
        res.json(categories);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  // Get subcategories by parent category ID
  app.get("/api/categories/:parentId/subcategories", async (req, res) => {
    try {
      const parentId = parseInt(req.params.parentId);
      if (isNaN(parentId)) {
        return res.status(400).json({ message: "Invalid parent category ID" });
      }

      const subcategories = await storage.getSubcategories({ parentId });
      res.json(subcategories);
    } catch (error) {
      console.error("Error fetching subcategories:", error);
      res.status(500).json({ message: "Failed to fetch subcategories" });
    }
  });

  // Get detail categories by parent subcategory ID
  app.get(
    "/api/subcategories/:parentId/detail-categories",
    async (req, res) => {
      try {
        const parentId = parseInt(req.params.parentId);
        if (isNaN(parentId)) {
          return res.status(400).json({ message: "Invalid subcategory ID" });
        }

        const detailCategories = await storage.getSubcategories({ parentId });
        res.json(detailCategories);
      } catch (error) {
        console.error("Error fetching detail categories:", error);
        res.status(500).json({ message: "Failed to fetch detail categories" });
      }
    },
  );

  // Subcategories route must come before the slug route to avoid conflicts
  app.get("/api/categories/subcategories", async (req, res) => {
    try {
      const { parentId, search, categoryId } = req.query;

      // Handle both parentId and categoryId parameters for flexibility
      const selectedParentId = parentId || categoryId;
      // let subcategories = await storage.getSubcategories({
      //   parentId: parentId ? parseInt(parentId as string) : undefined,
      //   search: search as string,
      // });
      let subcategories = await storage.getSubcategories({
        parentId: selectedParentId
          ? parseInt(selectedParentId as string)
          : undefined,
        search: search as string,
      });
      res.json(subcategories);
    } catch (error) {
      console.error("Error fetching subcategories:", error);
      res.status(500).json({ message: "Failed to fetch subcategories" });
    }
  });

  app.get("/api/categories/:slug", async (req, res) => {
    try {
      const category = await storage.getCategoryBySlug(req.params.slug);
      if (!category) {
        return res.status(404).json({ message: "Category not found" });
      }
      res.json(category);
    } catch (error) {
      console.error("Error fetching category:", error);
      res.status(500).json({ message: "Failed to fetch category" });
    }
  });
  app.get("/api/admin/deatilscategories", async (req, res) => {
    try {
      // For admin interface, return all categories for hierarchy management
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching categories:", error);
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });
  // Admin Category Routes
  app.get("/api/admin/categories", isAdmin, async (req, res) => {
    try {
      // For admin interface, return all categories for hierarchy management
      const categories = await storage.getParentCategories();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching categories:", error);
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  app.get("/api/admin/categories/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid category ID" });
      }

      const category = await storage.getCategory(id);
      if (!category) {
        return res.status(404).json({ message: "Category not found" });
      }

      res.json(category);
    } catch (error) {
      console.error("Error fetching category by ID:", error);
      res.status(500).json({ message: "Failed to fetch category" });
    }
  });

  app.post("/api/admin/categories", isAdmin, async (req, res) => {
    try {
      const categoryData = { ...req.body };
      // Parse and validate the data using the insert schema
      const validatedData = insertCategorySchema.parse(categoryData);

      const category = await storage.createCategory(validatedData);
      res.status(201).json(category);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      console.error("Error creating category:", error);
      res.status(500).json({ message: "Failed to create category" });
    }
  });

  app.put("/api/admin/categories/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid category ID" });
      }

      const category = await storage.getCategory(id);
      if (!category) {
        return res.status(404).json({ message: "Category not found" });
      }

      const categoryData = { ...req.body };
      // Parse and validate the data using the partial insert schema
      const validatedData = insertCategorySchema.partial().parse(categoryData);

      const updatedCategory = await storage.updateCategory(id, validatedData);
      res.json(updatedCategory);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      console.error("Error updating category:", error);
      res.status(500).json({ message: "Failed to update category" });
    }
  });

  app.delete("/api/admin/categories/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid category ID" });
      }

      const category = await storage.getCategory(id);
      if (!category) {
        return res.status(404).json({ message: "Category not found" });
      }

      const success = await storage.deleteCategory(id);
      if (success) {
        res.status(204).send();
      } else {
        res.status(500).json({ message: "Failed to delete category" });
      }
    } catch (error) {
      console.error("Error deleting category:", error);
      res.status(500).json({ message: "Failed to delete category" });
    }
  });

  // Subcategory Routes - extend existing categories endpoint for parent filtering

  app.get("/api/admin/subcategories", isAdmin, async (req, res) => {
    try {
      const { parentId, search } = req.query;

      let subcategories = await storage.getSubcategories({
        parentId: parentId ? parseInt(parentId as string) : undefined,
        search: search as string,
      });

      res.json(subcategories);
    } catch (error) {
      console.error("Error fetching subcategories:", error);
      res.status(500).json({ message: "Failed to fetch subcategories" });
    }
  });

  app.post("/api/admin/subcategories", isAdmin, async (req, res) => {
    try {
      const { name, description, parentId, image } = req.body;

      if (!name || !parentId) {
        return res
          .status(400)
          .json({ message: "Name and parent category are required" });
      }

      // Generate slug from name
      const slug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

      const subcategory = await storage.createCategory({
        name,
        slug,
        description: description || null,
        image: image || null,
        level: 2,
        parentId: parseInt(parentId),
      });

      res.status(201).json(subcategory);
    } catch (error) {
      console.error("Error creating subcategory:", error);
      res.status(500).json({ message: "Failed to create subcategory" });
    }
  });

  app.put("/api/admin/subcategories/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid subcategory ID" });
      }

      const subcategory = await storage.getCategory(id);
      if (!subcategory) {
        return res.status(404).json({ message: "Subcategory not found" });
      }

      const subcategoryData = insertCategorySchema.partial().parse(req.body);

      // Generate slug from name if name is provided
      if (subcategoryData.name) {
        subcategoryData.slug = subcategoryData.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");
      }

      const updatedSubcategory = await storage.updateCategory(
        id,
        subcategoryData,
      );
      res.json(updatedSubcategory);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      console.error("Error updating subcategory:", error);
      res.status(500).json({ message: "Failed to update subcategory" });
    }
  });

  app.delete("/api/admin/subcategories/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid subcategory ID" });
      }

      const subcategory = await storage.getCategory(id);
      if (!subcategory) {
        return res.status(404).json({ message: "Subcategory not found" });
      }

      const success = await storage.deleteCategory(id);
      if (success) {
        res.json({ message: "Subcategory deleted successfully" });
      } else {
        res.status(500).json({ message: "Failed to delete subcategory" });
      }
    } catch (error) {
      console.error("Error deleting subcategory:", error);
      res.status(500).json({ message: "Failed to delete subcategory" });
    }
  });

  // Import bulk subcategories endpoint
  app.post("/api/admin/subcategories/import", isAdmin, async (req, res) => {
    try {
      const { parentId, subcategories } = req.body;

      if (!parentId || !subcategories || !Array.isArray(subcategories)) {
        return res.status(400).json({
          message: "Parent category ID and subcategories array are required",
        });
      }

      if (subcategories.length === 0) {
        return res.status(400).json({
          message: "No subcategories provided for import",
        });
      }

      // Validate parent category exists
      const parentCategory = await storage.getCategory(parseInt(parentId));
      if (!parentCategory) {
        return res.status(404).json({ message: "Parent category not found" });
      }

      const results = [];
      let imported = 0;
      let errors = [];

      for (const subcategoryData of subcategories) {
        try {
          if (!subcategoryData.name || !subcategoryData.name.trim()) {
            errors.push(`Skipping subcategory with empty name`);
            continue;
          }

          // Generate slug from name
          const slug = subcategoryData.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");

          // Check if subcategory with same name already exists under this parent
          const existingSubcategories = await storage.getSubcategories({
            parentId: parseInt(parentId),
          });

          const nameExists = existingSubcategories.some(
            (sub) =>
              sub.name.toLowerCase() === subcategoryData.name.toLowerCase(),
          );

          if (nameExists) {
            errors.push(
              `Subcategory "${subcategoryData.name}" already exists under this category`,
            );
            continue;
          }

          const newSubcategory = await storage.createCategory({
            name: subcategoryData.name.trim(),
            slug: slug,
            description: subcategoryData.description?.trim() || null,
            image: subcategoryData.image?.trim() || null,
            level: 2,
            parentId: parseInt(parentId),
          });

          results.push(newSubcategory);
          imported++;
        } catch (itemError) {
          console.error(
            `Error importing subcategory "${subcategoryData.name}":`,
            itemError,
          );
          errors.push(
            `Failed to import "${subcategoryData.name}": ${itemError.message}`,
          );
        }
      }

      res.json({
        message: `Successfully imported ${imported} subcategories`,
        imported: imported,
        total: subcategories.length,
        errors: errors.length > 0 ? errors : undefined,
        subcategories: results,
      });
    } catch (error) {
      console.error("Error importing subcategories:", error);
      res.status(500).json({
        message: "Failed to import subcategories",
        error: error.message,
      });
    }
  });

  // Import bulk detail categories endpoint
  app.post("/api/admin/detail-categories/import", isAdmin, async (req, res) => {
    try {
      const { parentId, detailCategories } = req.body;

      if (!parentId || !detailCategories || !Array.isArray(detailCategories)) {
        return res.status(400).json({
          message:
            "Parent subcategory ID and detail categories array are required",
        });
      }

      if (detailCategories.length === 0) {
        return res.status(400).json({
          message: "No detail categories provided for import",
        });
      }

      // Validate parent subcategory exists
      const parentSubcategory = await storage.getCategory(parseInt(parentId));
      if (!parentSubcategory || parentSubcategory.level !== 2) {
        return res
          .status(404)
          .json({ message: "Parent subcategory not found" });
      }

      const results = [];
      let imported = 0;
      let errors = [];

      for (const detailCategoryData of detailCategories) {
        try {
          if (!detailCategoryData.name || !detailCategoryData.name.trim()) {
            errors.push(`Skipping detail category with empty name`);
            continue;
          }

          // Generate slug from name
          const slug = detailCategoryData.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");

          // Check if detail category with same name already exists under this parent
          const existingDetailCategories = await storage.getSubcategories({
            parentId: parseInt(parentId),
          });

          const nameExists = existingDetailCategories.some(
            (detail) =>
              detail.name.toLowerCase() ===
              detailCategoryData.name.toLowerCase(),
          );

          if (nameExists) {
            errors.push(
              `Detail category "${detailCategoryData.name}" already exists under this subcategory`,
            );
            continue;
          }

          const newDetailCategory = await storage.createCategory({
            name: detailCategoryData.name.trim(),
            slug: slug,
            description: detailCategoryData.description?.trim() || null,
            image: detailCategoryData.image?.trim() || null,
            level: 3,
            parentId: parseInt(parentId),
          });

          results.push(newDetailCategory);
          imported++;
        } catch (itemError) {
          console.error(
            `Error importing detail category "${detailCategoryData.name}":`,
            itemError,
          );
          errors.push(
            `Failed to import "${detailCategoryData.name}": ${itemError.message}`,
          );
        }
      }

      res.json({
        message: `Successfully imported ${imported} detail categories`,
        imported: imported,
        total: detailCategories.length,
        errors: errors.length > 0 ? errors : undefined,
        detailCategories: results,
      });
    } catch (error) {
      console.error("Error importing detail categories:", error);
      res.status(500).json({
        message: "Failed to import detail categories",
        error: error.message,
      });
    }
  });

  // Search autocomplete endpoint
  app.get("/api/search/autocomplete", async (req, res) => {
    try {
      const { q } = req.query;
      const query = (q as string)?.trim();

      if (!query || query.length < 2) {
        return res.json([]);
      }

      // Get product suggestions based on name and description
      const products = await storage.getProductsWithFallback({
        search: query,
        limit: 8,
        featured: undefined,
        categoryId: undefined,
        subcategoryId: undefined,
        detailCategoryId: undefined,
        offset: undefined,
        minPrice: undefined,
        maxPrice: undefined,
        sort: undefined,
        isNew: undefined,
        sale: undefined,
        discount: undefined,
        discountRange: undefined,
        gender: undefined,
        minRating: undefined,
      });

      // Extract unique product names and categories for suggestions
      const suggestions = [];
      const seen = new Set();

      // Add product name suggestions
      for (const product of products.slice(0, 5)) {
        if (!seen.has(product.name.toLowerCase())) {
          suggestions.push({
            type: "product",
            value: product.name,
            label: product.name,
            id: product.id,
          });
          seen.add(product.name.toLowerCase());
        }
      }

      // Add category suggestions if query matches category names
      const categories = await storage.getCategories();
      for (const category of categories) {
        if (
          category.name.toLowerCase().includes(query.toLowerCase()) &&
          suggestions.length < 8
        ) {
          if (!seen.has(category.name.toLowerCase())) {
            suggestions.push({
              type: "category",
              value: category.name,
              label: `${category.name} (Category)`,
              id: category.id,
            });
            seen.add(category.name.toLowerCase());
          }
        }
      }

      res.json(suggestions);
    } catch (error) {
      console.error("Error in search autocomplete:", error);
      res.status(500).json({ message: "Search autocomplete failed" });
    }
  });

  // Admin Global Search endpoint
  app.get("/api/admin/global-search", isAdmin, async (req, res) => {
    try {
      const { q } = req.query;
      const query = q ? (q as string).trim() : "";

      if (!query || query.length < 2) {
        return res.json({
          results: [],
          message:
            query.length > 0 && query.length < 2
              ? "Query must be at least 2 characters long"
              : "No search query provided",
        });
      }

      const results = [];
      const limit = 5; // Limit per category

      // Search Products
      try {
        const products = await storage.getProducts({ search: query, limit });
        for (const product of products.slice(0, limit)) {
          results.push({
            id: product.id,
            name: product.name,
            type: "product",
            url: `/admin/products/edit/${product.id}`,
            price: product.price,
            image: Array.isArray(product.images) ? product.images[0] : null,
          });
        }
      } catch (error) {
        console.error("Error searching products:", error);
      }

      // Search Orders
      try {
        const orders = await storage.getOrders();
        const filteredOrders = orders
          .filter(
            (order) =>
              order.id.toString().includes(query) ||
              order.status.toLowerCase().includes(query.toLowerCase()),
          )
          .slice(0, limit);

        for (const order of filteredOrders) {
          results.push({
            id: order.id,
            name: `Order #${order.id}`,
            type: "order",
            url: `/admin/orders/${order.id}`,
            total: order.total,
            status: order.status,
            createdAt: order.createdAt,
          });
        }
      } catch (error) {
        console.error("Error searching orders:", error);
      }

      // Search Users (Customers)
      try {
        const users = await storage.getUsers();
        console.log(`Global search: Found ${users.length} total users`);

        const filteredUsers = users
          .filter((user) => {
            // Only include customers in global search, not admin users
            if (user.role !== "customer") return false;

            const searchableFields = [
              user.username || "",
              user.email || "",
              user.firstName || "",
              user.lastName || "",
              // Also search full name combinations
              user.firstName && user.lastName
                ? `${user.firstName} ${user.lastName}`
                : "",
              user.lastName && user.firstName
                ? `${user.lastName} ${user.firstName}`
                : "",
              // Search partial matches
              user.firstName || "",
              user.lastName || "",
            ].filter((field) => field.trim() !== ""); // Remove empty fields

            const matchFound = searchableFields.some((field) =>
              field.toLowerCase().includes(query.toLowerCase()),
            );

            if (matchFound) {
              console.log(`Global search: Found matching user:`, {
                id: user.id,
                username: user.username,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                searchableFields,
              });
            }

            return matchFound;
          })
          .slice(0, limit);

        console.log(
          `Global search: Filtered to ${filteredUsers.length} matching customers`,
        );

        for (const user of filteredUsers) {
          const displayName =
            user.firstName && user.lastName
              ? `${user.firstName} ${user.lastName}`
              : user.firstName ||
              user.lastName ||
              user.username ||
              user.email ||
              "Unknown User";

          results.push({
            id: user.id,
            name: displayName,
            type: "user",
            url: `/admin/customers/${user.id}`,
            email: user.email,
            role: user.role,
            username: user.username,
          });
        }
      } catch (error) {
        console.error("Error searching users:", error);
      }

      // Search Categories
      try {
        const categories = await storage.getCategories();
        const filteredCategories = categories
          .filter(
            (category) =>
              category.name.toLowerCase().includes(query.toLowerCase()) ||
              category.slug.toLowerCase().includes(query.toLowerCase()),
          )
          .slice(0, limit);

        for (const category of filteredCategories) {
          results.push({
            id: category.id,
            name: category.name,
            type: "category",
            url: `/admin/categories/edit/${category.id}`,
            slug: category.slug,
            level: category.level,
          });
        }
      } catch (error) {
        console.error("Error searching categories:", error);
      }

      res.json({ results });
    } catch (error) {
      console.error("Error in global search:", error);
      res.status(500).json({
        message: "Global search failed",
        results: [],
      });
    }
  });

  // Products
  app.get("/api/products", async (req, res) => {
    try {
      // Process categoryId parameter, which could be a comma-separated string or array
      let categoryIdParam;
      if (req.query.categoryId) {
        if (Array.isArray(req.query.categoryId)) {
          // Handle array of category IDs
          categoryIdParam = req.query.categoryId.map((id) =>
            parseInt(id as string),
          );
        } else {
          // Handle single category ID or comma-separated string
          const categoryStr = req.query.categoryId as string;
          if (categoryStr.includes(',')) {
            categoryIdParam = categoryStr.split(',').map(id => parseInt(id.trim()));
          } else {
            categoryIdParam = parseInt(categoryStr);
          }
        }
      }

      // Process subcategory parameter
      let subcategoryIdParam;
      if (req.query.subcategoryId) {
        if (Array.isArray(req.query.subcategoryId)) {
          subcategoryIdParam = req.query.subcategoryId.map((id) =>
            parseInt(id as string),
          );
        } else {
          const subcategoryStr = req.query.subcategoryId as string;
          if (subcategoryStr.includes(',')) {
            subcategoryIdParam = subcategoryStr.split(',').map(id => parseInt(id.trim()));
          } else {
            subcategoryIdParam = parseInt(subcategoryStr);
          }
        }
      }

      // Process detail category parameter
      let detailCategoryIdParam;
      if (req.query.detailCategoryId) {
        if (Array.isArray(req.query.detailCategoryId)) {
          detailCategoryIdParam = req.query.detailCategoryId.map((id) =>
            parseInt(id as string),
          );
        } else {
          const detailCategoryStr = req.query.detailCategoryId as string;
          if (detailCategoryStr.includes(',')) {
            detailCategoryIdParam = detailCategoryStr.split(',').map(id => parseInt(id.trim()));
          } else {
            detailCategoryIdParam = parseInt(detailCategoryStr);
          }
        }
      }

      // Parse discount range parameter - handle nested object in URL
      let discountRangeParam;
      if (req.query["discountRange[min]"] && req.query["discountRange[max]"]) {
        const min = parseInt(req.query["discountRange[min]"] as string);
        const max = parseInt(req.query["discountRange[max]"] as string);
        if (!isNaN(min) && !isNaN(max)) {
          discountRangeParam = { min, max };
        }
      } else if (req.query.discountRange) {
        const discountRangeStr = req.query.discountRange as string;

        // Handle different discount range formats
        if (discountRangeStr.includes("-")) {
          // Handle "10-25" format
          const [min, max] = discountRangeStr
            .split("-")
            .map((num) => parseInt(num.replace("%", "")));
          if (!isNaN(min) && !isNaN(max)) {
            discountRangeParam = { min, max };
          }
        } else {
          try {
            // Try to parse as JSON object
            discountRangeParam = JSON.parse(discountRangeStr);
          } catch (e) {
            // If parsing fails, ignore the parameter
            discountRangeParam = undefined;
          }
        }
      }

      const options = {
        featured: req.query.featured
          ? req.query.featured === "true"
          : undefined,
        categoryId: categoryIdParam,
        subcategoryId: subcategoryIdParam,
        detailCategoryId: detailCategoryIdParam,
        limit: req.query.limit
          ? parseInt(req.query.limit as string)
          : undefined,
        offset: req.query.offset
          ? parseInt(req.query.offset as string)
          : undefined,
        search: req.query.search as string | undefined,
        minPrice: req.query.minPrice
          ? parseFloat(req.query.minPrice as string)
          : undefined,
        maxPrice: req.query.maxPrice
          ? parseFloat(req.query.maxPrice as string)
          : undefined,
        minRating: req.query.minRating
          ? parseInt(req.query.minRating as string)
          : undefined,
        sort: req.query.sort as string | undefined,
        isNew: req.query.isNew === "true" ? true : undefined,
        sale: req.query.sale === "true" ? true : undefined,
        discount: req.query.discount === "true" ? true : undefined,
        discountRange: discountRangeParam,
        gender: req.query.gender as string | string[] | undefined,
      };

      // Debug log to confirm filters being applied
      console.log("Filtering products with options:", options);

      if (categoryIdParam) {
        console.log("Category filter applied:", categoryIdParam);
      }
      if (subcategoryIdParam) {
        console.log("Subcategory filter applied:", subcategoryIdParam);
      }
      if (detailCategoryIdParam) {
        console.log("Detail category filter applied:", detailCategoryIdParam);
      }

      try {
        let products;

        // Handle discount range filtering with raw SQL if discountRange is present
        if (
          discountRangeParam &&
          discountRangeParam.min !== undefined &&
          discountRangeParam.max !== undefined
        ) {
          console.log("Processing discount range filter:", discountRangeParam);
          const { min, max } = discountRangeParam;

          try {
            // Build base query conditions
            let whereClause = "WHERE approval_status = 'approved'";
            const queryParams: any[] = [];
            let paramIndex = 1;

            if (categoryIdParam) {
              whereClause += ` AND category_id = $${paramIndex}`;
              queryParams.push(categoryIdParam);
              paramIndex++;
            }

            if (subcategoryIdParam) {
              whereClause += ` AND subcategory_id = $${paramIndex}`;
              queryParams.push(subcategoryIdParam);
              paramIndex++;
            }

            if (detailCategoryIdParam) {
              whereClause += ` AND detail_category_id = $${paramIndex}`;
              queryParams.push(detailCategoryIdParam);
              paramIndex++;
            }

            // Add discount range filtering with proper null checks
            whereClause += ` AND compare_price IS NOT NULL AND price IS NOT NULL AND compare_price > price AND ROUND(((compare_price - price) / compare_price) * 100) >= $${paramIndex} AND ROUND(((compare_price - price) / compare_price) * 100) <= $${paramIndex + 1}`;
            queryParams.push(min, max);
            paramIndex += 2;

            const query = `
              SELECT * FROM products 
              ${whereClause}
              ORDER BY created_at DESC
              ${options.limit ? `LIMIT $${paramIndex}` : ""}
            `;

            if (options.limit) {
              queryParams.push(options.limit);
            }

            console.log("Executing discount range query:", query);
            console.log("With parameters:", queryParams);

            const result = await pool.query(query, queryParams);
            products = result.rows.map((row: any) => ({
              id: row.id,
              name: row.name,
              slug: row.slug,
              description: row.description,
              price: row.price,
              comparePrice: row.compare_price,
              categoryId: row.category_id,
              subcategoryId: row.subcategory_id,
              detailCategoryId: row.detail_category_id,
              images: row.images,
              stock: row.stock,
              sku: row.sku,
              featured: row.featured,
              isNew: row.is_new,
              rating: row.rating,
              numReviews: row.num_reviews,
              vendorId: row.vendor_id,
              approvalStatus: row.approval_status,
              createdAt: row.created_at,
              updatedAt: row.updated_at,
            }));

            console.log(
              `Discount range filter found ${products.length} products`,
            );
          } catch (sqlError) {
            console.error("Error in discount range SQL query:", sqlError);
            // Fallback to regular storage method if SQL fails
            const optionsWithoutDiscountRange = { ...options };
            delete optionsWithoutDiscountRange.discountRange;
            products = await storage.getProducts(optionsWithoutDiscountRange);
          }
        } else {
          // Use regular storage method for other filters
          const optionsWithoutDiscountRange = { ...options };
          delete optionsWithoutDiscountRange.discountRange;
          products = await storage.getProducts(optionsWithoutDiscountRange);
        }

        // CRITICAL: Filter out products that are not approved for public view
        const approvedProducts = products.filter((product) => {
          // Show admin-added products (no vendorId) OR vendor products that are approved
          return (
            product.vendorId === null || product.approvalStatus === "approved"
          );
        });

        // Enhance products with variant-based stock information
        const productsWithStockInfo = await Promise.all(
          approvedProducts.map(async (product) => {
            try {
              const variants = await storage.getProductVariants(product.id);
              const productWithVariants = { ...product, variants };

              const stockInfo = calculateProductStock(productWithVariants);
              const priceInfo = getProductDisplayPrice(productWithVariants);
              const inStock = isProductInStock(productWithVariants);

              return {
                ...product,
                stockInfo,
                priceInfo,
                inStock,
                displayStock: stockInfo.availableStock,
                hasVariants: stockInfo.hasVariants,
                variants: variants.length > 0 ? variants : undefined,
              };
            } catch (error) {
              console.error(
                `Error calculating stock for product ${product.id}:`,
                error,
              );
              // Fallback to original product data
              return {
                ...product,
                stockInfo: {
                  totalStock: product.stock || 0,
                  availableStock: product.stock || 0,
                  hasVariants: false,
                  variants: [],
                },
                priceInfo: {
                  displayPrice: product.price,
                  priceRange: null,
                  hasVariantPricing: false,
                },
                inStock: (product.stock || 0) > 0,
                displayStock: product.stock || 0,
                hasVariants: false,
              };
            }
          }),
        );

        console.log(
          `Filtered ${products.length} total products to ${productsWithStockInfo.length} approved products with stock info for public view`,
        );
        res.json(productsWithStockInfo);
      } catch (dbError: any) {
        // If we get a column does not exist error, fall back to basic fields
        if (
          dbError.message &&
          dbError.message.includes('column "variants" does not exist')
        ) {
          console.warn(
            "Database schema doesn't have variant columns yet, using fallback query",
          );

          // Get basic products without the new fields
          const fallbackProducts =
            await storage.getProductsWithFallback(options);

          // Return the products with empty values for the new fields
          res.json(
            fallbackProducts.map((product) => ({
              ...product,
              variants: null,
              productId: null,
            })),
          );
        } else {
          // Re-throw any other errors
          throw dbError;
        }
      }
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  // Get available sizes from product variants based on category filters
  app.get("/api/available-sizes", async (req, res) => {
    try {
      // Process category parameters
      let categoryIdParam;
      if (Array.isArray(req.query.categoryId)) {
        categoryIdParam = req.query.categoryId.map((id) =>
          parseInt(id as string),
        );
      } else if (req.query.categoryId) {
        categoryIdParam = parseInt(req.query.categoryId as string);
      }

      // Process subcategory parameter
      let subcategoryIdParam;
      if (Array.isArray(req.query.subcategoryId)) {
        subcategoryIdParam = req.query.subcategoryId.map((id) =>
          parseInt(id as string),
        );
      } else if (req.query.subcategoryId) {
        subcategoryIdParam = parseInt(req.query.subcategoryId as string);
      }

      // Process detail category parameter
      let detailCategoryIdParam;
      if (Array.isArray(req.query.detailCategoryId)) {
        detailCategoryIdParam = req.query.detailCategoryId.map((id) =>
          parseInt(id as string),
        );
      } else if (req.query.detailCategoryId) {
        detailCategoryIdParam = parseInt(req.query.detailCategoryId as string);
      }

      const availableSizes = await storage.getAvailableSizes({
        categoryId: categoryIdParam,
        subcategoryId: subcategoryIdParam,
        detailCategoryId: detailCategoryIdParam,
      });

      res.json(availableSizes);
    } catch (error) {
      console.error("Error fetching available sizes:", error);
      res.status(500).json({ message: "Failed to fetch available sizes" });
    }
  });

  app.get("/api/products/featured", async (req, res) => {
    try {
      try {
        // Try to get featured products with all columns
        const products = await storage.getProducts({
          featured: true,
          limit: 8,
        });

        // CRITICAL: Filter featured products to only show approved ones
        const approvedProducts = products.filter((product) => {
          return (
            product.vendorId === null || product.approvalStatus === "approved"
          );
        });

        console.log(
          `Featured products: ${products.length} total, ${approvedProducts.length} approved for display`,
        );
        res.json(approvedProducts);
      } catch (dbError: any) {
        // If we get a column does not exist error, fall back to basic fields
        if (
          dbError.message &&
          dbError.message.includes('column "variants" does not exist')
        ) {
          console.warn(
            "Database schema doesn't have variant columns yet, using fallback query for featured products",
          );

          // Get basic products without the new fields
          const fallbackProducts = await storage.getProductsWithFallback({
            featured: true,
            limit: 8,
          });

          // Return the products with empty values for the new fields
          res.json(
            fallbackProducts.map((product) => ({
              ...product,
              variants: null,
              productId: null,
            })),
          );
        } else {
          // Re-throw any other errors
          throw dbError;
        }
      }
    } catch (error) {
      console.error("Error fetching featured products:", error);
      res.status(500).json({ message: "Failed to fetch featured products" });
    }
  });

  // Get product by ID endpoint with variant-based stock calculation
  app.get("/api/products/id/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid product ID" });
      }

      const productWithVariants = await storage.getProductWithVariants(id);
      if (!productWithVariants) {
        return res.status(404).json({ message: "Product not found" });
      }

      // CRITICAL: Check if vendor product is approved for public view
      if (
        productWithVariants.vendorId !== null &&
        productWithVariants.approvalStatus !== "approved"
      ) {
        return res.status(404).json({ message: "Product not found" });
      }

      // Calculate dynamic stock information
      const stockInfo = calculateProductStock(productWithVariants);
      const priceInfo = getProductDisplayPrice(productWithVariants);
      const inStock = isProductInStock(productWithVariants);

      // Return product with calculated stock and price information
      res.json({
        ...productWithVariants,
        stockInfo,
        priceInfo,
        inStock,
        displayStock: stockInfo.availableStock,
        hasVariants: stockInfo.hasVariants,
      });
    } catch (error) {
      console.error("Error fetching product by ID:", error);
      res.status(500).json({ message: "Failed to fetch product" });
    }
  });

  // Get product by slug endpoint with variant-based stock calculation
  app.get("/api/products/:slug", async (req, res) => {
    try {
      const product = await storage.getProductBySlug(req.params.slug);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }

      // CRITICAL: Check if vendor product is approved for public view
      if (product.vendorId !== null && product.approvalStatus !== "approved") {
        return res.status(404).json({ message: "Product not found" });
      }

      // Get variants for this product
      const variants = await storage.getProductVariants(product.id);
      const productWithVariants = { ...product, variants };

      // Calculate dynamic stock information
      const stockInfo = calculateProductStock(productWithVariants);
      const priceInfo = getProductDisplayPrice(productWithVariants);
      const inStock = isProductInStock(productWithVariants);

      // Return product with calculated stock and price information
      res.json({
        ...productWithVariants,
        stockInfo,
        priceInfo,
        inStock,
        displayStock: stockInfo.availableStock,
        hasVariants: stockInfo.hasVariants,
      });
    } catch (error) {
      console.error("Error fetching product by slug:", error);
      res.status(500).json({ message: "Failed to fetch product" });
    }
  });

  // Product variant management endpoints
  app.get("/api/products/:productId/variants", async (req, res) => {
    try {
      const productId = parseInt(req.params.productId);
      if (isNaN(productId)) {
        return res.status(400).json({ message: "Invalid product ID" });
      }

      const variants = await storage.getProductVariants(productId);
      res.json(variants);
    } catch (error) {
      console.error("Error fetching product variants:", error);
      res.status(500).json({ message: "Failed to fetch variants" });
    }
  });

  app.post(
    "/api/products/:productId/variants",
    isAuthenticated,
    async (req, res) => {
      try {
        const productId = parseInt(req.params.productId);
        if (isNaN(productId)) {
          return res.status(400).json({ message: "Invalid product ID" });
        }

        const product = await storage.getProduct(productId);
        if (!product) {
          return res.status(404).json({ message: "Product not found" });
        }

        // Check if user can modify this product
        if (req.user.role !== "admin" && product.vendorId !== req.user.id) {
          return res.status(403).json({ message: "Forbidden" });
        }

        const variantData = {
          productId,
          ...req.body,
        };

        const variant = await storage.createProductVariant(variantData);
        res.status(201).json(variant);
      } catch (error) {
        console.error("Error creating product variant:", error);
        res.status(500).json({ message: "Failed to create variant" });
      }
    },
  );

  app.put("/api/variants/:variantId", isAuthenticated, async (req, res) => {
    try {
      const variantId = parseInt(req.params.variantId);
      if (isNaN(variantId)) {
        return res.status(400).json({ message: "Invalid variant ID" });
      }

      const variants = await storage.getProductVariants(0); // Get all variants to find this one
      const variant = variants.find((v) => v.id === variantId);
      if (!variant) {
        return res.status(404).json({ message: "Variant not found" });
      }

      const product = await storage.getProduct(variant.productId);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }

      // Check if user can modify this product
      if (req.user.role !== "admin" && product.vendorId !== req.user.id) {
        return res.status(403).json({ message: "Forbidden" });
      }

      const updatedVariant = await storage.updateProductVariant(
        variantId,
        req.body,
      );
      res.json(updatedVariant);
    } catch (error) {
      console.error("Error updating product variant:", error);
      res.status(500).json({ message: "Failed to update variant" });
    }
  });

  app.delete("/api/variants/:variantId", isAuthenticated, async (req, res) => {
    try {
      const variantId = parseInt(req.params.variantId);
      if (isNaN(variantId)) {
        return res.status(400).json({ message: "Invalid variant ID" });
      }

      const variants = await storage.getProductVariants(0); // Get all variants to find this one
      const variant = variants.find((v) => v.id === variantId);
      if (!variant) {
        return res.status(404).json({ message: "Variant not found" });
      }

      const product = await storage.getProduct(variant.productId);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }

      // Check if user can modify this product
      if (req.user.role !== "admin" && product.vendorId !== req.user.id) {
        return res.status(403).json({ message: "Forbidden" });
      }

      const success = await storage.deleteProductVariant(variantId);
      if (success) {
        res.json({ message: "Variant deleted successfully" });
      } else {
        res.status(500).json({ message: "Failed to delete variant" });
      }
    } catch (error) {
      console.error("Error deleting product variant:", error);
      res.status(500).json({ message: "Failed to delete variant" });
    }
  });

  // Stock management endpoints
  app.get("/api/products/:productId/stock", async (req, res) => {
    try {
      const productId = parseInt(req.params.productId);
      if (isNaN(productId)) {
        return res.status(400).json({ message: "Invalid product ID" });
      }

      const productWithVariants =
        await storage.getProductWithVariants(productId);
      if (!productWithVariants) {
        return res.status(404).json({ message: "Product not found" });
      }

      const stockInfo = calculateProductStock(productWithVariants);
      res.json(stockInfo);
    } catch (error) {
      console.error("Error fetching product stock:", error);
      res.status(500).json({ message: "Failed to fetch stock information" });
    }
  });

  // Admin inventory stock movement endpoint
  app.post("/api/admin/inventory/stock-movement", isAdmin, async (req, res) => {
    try {
      const { inventoryId, movementType, quantity, reason } = req.body;

      if (!inventoryId || !movementType || !quantity) {
        return res.status(400).json({
          message: "Inventory ID, movement type, and quantity are required",
        });
      }

      // Get the product
      const product = await storage.getProduct(inventoryId);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }

      let newStock = product.stock || 0;
      const previousStock = newStock;

      // Calculate new stock based on movement type
      switch (movementType) {
        case "add":
          newStock += quantity;
          break;
        case "subtract":
          newStock = Math.max(0, newStock - quantity);
          break;
        case "set":
          newStock = Math.max(0, quantity);
          break;
        default:
          return res.status(400).json({ message: "Invalid movement type" });
      }

      // Update product stock
      await storage.updateProduct(inventoryId, { stock: newStock });

      // Log the stock movement (you can create a stock_movements table later)
      console.log(
        `Stock movement: Product ${inventoryId} - ${movementType} ${quantity} (${previousStock} -> ${newStock}). Reason: ${reason}`,
      );

      res.json({
        success: true,
        message: "Stock updated successfully",
        previousStock,
        newStock,
        movement: {
          type: movementType,
          quantity,
          reason,
        },
      });
    } catch (error) {
      console.error("Error updating stock:", error);
      res.status(500).json({ message: "Failed to update stock" });
    }
  });

  // Admin variant stock movement endpoint
  app.post(
    "/api/admin/inventory/variant-stock-movement",
    isAdmin,
    async (req, res) => {
      try {
        const { productId, variantUpdates, reason } = req.body;

        if (!productId || !variantUpdates || !Array.isArray(variantUpdates)) {
          return res.status(400).json({
            message: "Product ID and variant updates array are required",
          });
        }

        // Get the product
        const product = await storage.getProduct(productId);
        if (!product) {
          return res.status(404).json({ message: "Product not found" });
        }

        // Get current variants
        const variants = await storage.getProductVariants(productId);
        const results = [];

        // Process each variant update
        for (const update of variantUpdates) {
          const { variantId, quantity, operation } = update;

          const variant = variants.find((v) => v.id === variantId);
          if (!variant) {
            results.push({
              variantId,
              success: false,
              error: "Variant not found",
            });
            continue;
          }

          let newStock = variant.stock || 0;
          const previousStock = newStock;

          // Calculate new stock based on operation
          switch (operation) {
            case "add":
              newStock += quantity;
              break;
            case "subtract":
              newStock = Math.max(0, newStock - quantity);
              break;
            case "set":
              newStock = Math.max(0, quantity);
              break;
            default:
              results.push({
                variantId,
                success: false,
                error: "Invalid operation type",
              });
              continue;
          }

          try {
            // Update variant stock
            await storage.updateProductVariant(variantId, { stock: newStock });

            results.push({
              variantId,
              success: true,
              previousStock,
              newStock,
              operation,
              quantity,
            });

            console.log(
              `Variant stock movement: Product ${productId}, Variant ${variantId} - ${operation} ${quantity} (${previousStock} -> ${newStock}). Reason: ${reason}`,
            );
          } catch (error) {
            results.push({
              variantId,
              success: false,
              error: error.message,
            });
          }
        }

        res.json({
          success: true,
          message: "Variant stock updates processed",
          results,
          reason,
        });
      } catch (error) {
        console.error("Error updating variant stock:", error);
        res.status(500).json({ message: "Failed to update variant stock" });
      }
    },
  );

  app.put(
    "/api/variants/:variantId/stock",
    isAuthenticated,
    async (req, res) => {
      try {
        const variantId = parseInt(req.params.variantId);
        const { stock } = req.body;

        if (isNaN(variantId) || typeof stock !== "number" || stock < 0) {
          return res
            .status(400)
            .json({ message: "Invalid variant ID or stock value" });
        }

        const variants = await storage.getProductVariants(0); // Get all variants to find this one
        const variant = variants.find((v) => v.id === variantId);
        if (!variant) {
          return res.status(404).json({ message: "Variant not found" });
        }

        const product = await storage.getProduct(variant.productId);
        if (!product) {
          return res.status(404).json({ message: "Product not found" });
        }

        // Check if user can modify this product
        if (req.user.role !== "admin" && product.vendorId !== req.user.id) {
          return res.status(403).json({ message: "Forbidden" });
        }

        const success = await storage.updateVariantStock(variantId, stock);
        if (success) {
          res.json({ message: "Stock updated successfully", stock });
        } else {
          res.status(500).json({ message: "Failed to update stock" });
        }
      } catch (error) {
        console.error("Error updating variant stock:", error);
        res.status(500).json({ message: "Failed to update stock" });
      }
    },
  );

  // Get available discount ranges endpoint
  app.get("/api/available-discounts", async (req, res) => {
    try {
      // Define the discount ranges we want to support
      const discountRanges = [
        { label: "5-10% Off", min: 5, max: 10 },
        { label: "10-25% Off", min: 10, max: 25 },
        { label: "25-50% Off", min: 25, max: 50 },
        { label: "50%+ Off", min: 50, max: 100 },
      ];

      const availableRanges = [];

      // Check each range using raw SQL to avoid Drizzle query issues
      for (const range of discountRanges) {
        try {
          const result = await pool.query(
            `
            SELECT COUNT(*) as count
            FROM products 
            WHERE approval_status = 'approved'
              AND compare_price > price
              AND ROUND(((compare_price - price) / compare_price) * 100) >= $1
              AND ROUND(((compare_price - price) / compare_price) * 100) <= $2
            LIMIT 1
          `,
            [range.min, range.max],
          );

          if (parseInt(result.rows[0].count) > 0) {
            availableRanges.push(range);
          }
        } catch (error) {
          console.error(
            `Error checking discount range ${range.min}-${range.max}:`,
            error,
          );
        }
      }

      res.json(availableRanges);
    } catch (error) {
      console.error("Error fetching available discount ranges:", error);
      res.status(500).json({ message: "Failed to fetch discount ranges" });
    }
  });

  // CSV Import endpoint for products
  app.post("/api/admin/products/import", isAdmin, async (req, res) => {
    try {
      const { products } = req.body;

      if (!products || !Array.isArray(products)) {
        return res.status(400).json({ message: "Invalid products data" });
      }

      console.log(`Starting import of ${products.length} products`);

      const {
        generateSlug,
        generateUniqueSlug,
        generateMetaTitle,
        generateMetaDescription,
      } = await import("../shared/utils");

      let imported = 0;
      const errors = [];
      const importedProducts = [];

      for (const productData of products) {
        try {
          // Validate required fields
          if (
            !productData.name ||
            productData.price === undefined ||
            productData.price === null
          ) {
            errors.push(
              `Product missing required fields: ${productData.name || "Unknown"} - name and price are required`,
            );
            continue;
          }

          // Convert price to number
          productData.price = parseFloat(productData.price);
          if (isNaN(productData.price)) {
            errors.push(`Invalid price for product: ${productData.name}`);
            continue;
          }

          // Auto-generate slug if not provided
          if (!productData.slug) {
            const baseSlug = generateSlug(productData.name);
            const existingProducts = await storage.getProducts({
              includeAllStatuses: true,
            });
            const existingSlugs = existingProducts.map((p: any) => p.slug);
            productData.slug = generateUniqueSlug(baseSlug, existingSlugs);
          }

          // Auto-generate meta fields if not provided
          if (!productData.metaTitle) {
            let categoryName;
            if (productData.categoryId) {
              const category = await storage.getCategory(
                productData.categoryId,
              );
              categoryName = category?.name;
            }
            productData.metaTitle = generateMetaTitle(
              productData.name,
              categoryName,
            );
          }

          if (!productData.metaDescription) {
            productData.metaDescription = generateMetaDescription(
              productData.name,
              productData.description,
              productData.price,
            );
          }

          // Set default values
          productData.stock = parseInt(productData.stock) || 0;
          productData.featured =
            productData.featured === true || productData.featured === "true";
          productData.isNew =
            productData.isNew === true || productData.isNew === "true";
          productData.approvalStatus = productData.vendorId
            ? "pending"
            : "approved";

          // Create the product
          console.log(`Creating product: ${productData.name}`);
          const createdProduct = await storage.createProduct(productData);
          importedProducts.push(createdProduct);

          // Handle variants if they exist
          if (
            productData.variants &&
            Array.isArray(productData.variants) &&
            productData.variants.length > 0
          ) {
            console.log(
              `Creating ${productData.variants.length} variants for product: ${productData.name}`,
            );

            for (const variant of productData.variants) {
              try {
                const variantData = {
                  productId: createdProduct.id,
                  name: variant.color || "Default",
                  price: parseFloat(variant.price) || createdProduct.price,
                  stock: parseInt(variant.stock) || 0,
                  sku: variant.sku || "",
                  size: variant.size || "",
                  color: variant.color || "",
                  images: variant.images || [],
                  options: [
                    variant.size || "",
                    (
                      parseFloat(variant.price) || createdProduct.price
                    ).toString(),
                    (parseInt(variant.stock) || 0).toString(),
                    variant.sku || "",
                  ],
                };

                await storage.createProductVariant(variantData);
                console.log(
                  `Created variant for ${productData.name}: ${variant.color} ${variant.size}`,
                );
              } catch (variantError) {
                console.error(
                  `Error creating variant for ${productData.name}:`,
                  variantError,
                );
                errors.push(
                  `Failed to create variant for ${productData.name}: ${variantError.message}`,
                );
              }
            }
          }

          imported++;
          console.log(
            `Successfully imported product: ${productData.name} (${imported}/${products.length})`,
          );
        } catch (error) {
          console.error(`Error importing product ${productData.name}:`, error);
          errors.push(`Failed to import ${productData.name}: ${error.message}`);
        }
      }

      console.log(
        `Import completed: ${imported} products imported, ${errors.length} errors`,
      );

      res.json({
        imported,
        total: products.length,
        errors: errors.length > 0 ? errors.slice(0, 10) : undefined, // Limit errors to first 10
        products: importedProducts.map((p) => ({ id: p.id, name: p.name })),
      });
    } catch (error) {
      console.error("Error importing products:", error);
      res
        .status(500)
        .json({ message: "Failed to import products", error: error.message });
    }
  });

  // Admin routes for products
  app.post("/api/admin/products", isAdmin, async (req, res) => {
    try {
      const {
        generateSlug,
        generateUniqueSlug,
        generateMetaTitle,
        generateMetaDescription,
      } = await import("../shared/utils");

      let productData = { ...req.body };
      console.log("FORM DATA ", productData);

      // Auto-generate slug if not provided
      if (!productData.slug && productData.name) {
        const baseSlug = generateSlug(productData.name);
        // Get existing slugs to ensure uniqueness
        const existingProducts = await storage.getProducts();
        const existingSlugs = existingProducts.map((p: any) => p.slug);
        productData.slug = generateUniqueSlug(baseSlug, existingSlugs);
      }

      // Auto-generate meta title if not provided
      if (!productData.metaTitle && productData.name) {
        let categoryName;
        if (productData.categoryId) {
          const category = await storage.getCategory(productData.categoryId);
          categoryName = category?.name;
        }
        productData.metaTitle = generateMetaTitle(
          productData.name,
          categoryName,
        );
      }

      // Auto-generate meta description if not provided
      if (!productData.metaDescription && productData.name) {
        productData.metaDescription = generateMetaDescription(
          productData.name,
          productData.description,
          productData.price,
        );
      }

      if (!productData.productId) {
        const { generateProductId } = await import("../client/src/lib/utils");
        productData.productId = generateProductId();
      }

      // Set approval status based on vendor assignment
      // If admin assigns product to vendor, it needs approval
      // If admin creates product without vendor, it's admin-managed (approved)
      if (productData.vendorId) {
        productData.approvalStatus = "pending"; // Vendor-assigned products need approval
      } else {
        productData.approvalStatus = "approved"; // Admin products are approved
      }

      // Parse and validate the data
      const validatedData = insertProductSchema.parse(productData);

      try {
        const product = await storage.createProduct(validatedData);
        res.status(201).json(product);
      } catch (dbError) {
        if (dbError.message && dbError.message.includes("column")) {
          console.warn(
            "Database schema issue detected, removing non-essential fields",
          );

          const minimalProductData = {
            name: productData.name,
            slug: productData.slug,
            price: productData.price,
            description: productData.description || null,
            categoryId: productData.categoryId || null,
            vendorId: productData.vendorId || null,
            stock: productData.stock || 0,
            images: productData.images || [],
            featured: productData.featured || false,
            isNew: productData.isNew || false,
            comparePrice: productData.comparePrice || null,
            sku: productData.sku || null,
            metaTitle: productData.metaTitle || null,
            metaDescription: productData.metaDescription || null,
            approvalStatus:
              productData.approvalStatus ||
              (productData.vendorId ? "pending" : "approved"),
          };

          const product = await storage.createProduct(minimalProductData);
          res.status(201).json(product);
        } else {
          throw dbError;
        }
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      console.error("Error creating product:", error);
      res.status(500).json({ message: "Failed to create product" });
    }
  });

  app.put("/api/admin/products/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const product = await storage.getProduct(id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }

      let productData = { ...req.body };
      console.log("FORM DATA ", productData);

      // Handle variants if present
      if (productData.variants && Array.isArray(productData.variants)) {
        console.log(
          "Variants data:",
          productData.variants,
          typeof productData.variants,
        );

        // Format variants for database storage
        const variantsToInsert = productData.variants.map((variant: any) => {
          const variantPrice =
            parseFloat(variant.price) || parseFloat(productData.price) || 0;
          const variantStock = parseInt(variant.stock) || 0;
          const variantSku = variant.sku || "";
          const variantSize = variant.size || "";
          const variantColor = variant.color || "";
          const variantImages = Array.isArray(variant.images)
            ? variant.images
            : [];

          return {
            productId: id,
            name: variantColor || "Default",
            price: variantPrice,
            stock: variantStock,
            sku: variantSku,
            size: variantSize,
            color: variantColor,
            images: variantImages,
            options: [
              variantSize,
              variantPrice.toString(),
              variantStock.toString(),
              variantSku,
            ],
          };
        });

        console.log("Inserting variants:", variantsToInsert);

        // Delete existing variants for this product
        await db
          .delete(productVariants)
          .where(eq(productVariants.productId, id));

        // Insert new variants
        if (variantsToInsert.length > 0) {
          const insertedVariants = await db
            .insert(productVariants)
            .values(variantsToInsert)
            .returning();
          console.log(
            "Successfully inserted variants for product:",
            id,
            "Data:",
            insertedVariants,
          );
        }
      }

      // Parse and validate the data
      const validatedData = insertProductSchema.partial().parse(productData);

      try {
        const updatedProduct = await storage.updateProduct(id, validatedData);
        res.json(updatedProduct);
      } catch (dbError) {
        if (dbError.message && dbError.message.includes("column")) {
          console.warn(
            "Database schema issue detected, removing non-essential fields",
          );

          const minimalProductData = {
            name: productData.name,
            slug: productData.slug,
            price: productData.price,
            description: productData.description || null,
            categoryId: productData.categoryId || null,
            subcategoryId: productData.subcategoryId || null,
            detailCategoryId: productData.detailCategoryId || null,
            stock: productData.stock || 0,
            images: productData.images || [],
            featured: productData.featured || false,
            isNew: productData.isNew || false,
            comparePrice: productData.comparePrice || null,
            sku: productData.sku || null,
            metaTitle: productData.metaTitle || null,
            metaDescription: productData.metaDescription || null,
          };

          const updatedProduct = await storage.updateProduct(
            id,
            minimalProductData,
          );
          res.json(updatedProduct);
        } else {
          throw dbError;
        }
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      console.error("Error updating product:", error);
      res.status(500).json({ message: "Failed to update product" });
    }
  });

  app.delete("/api/admin/products/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const product = await storage.getProduct(id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }

      const deleted = await storage.deleteProduct(id);
      if (deleted) {
        res.status(200).json({ message: "Product deleted successfully" });
      } else {
        res.status(500).json({ message: "Failed to delete product" });
      }
    } catch (error) {
      console.error("Error deleting product:", error);
      res.status(500).json({ message: "Failed to delete product" });
    }
  });

  // Admin products endpoint - shows ALL products including admin-created ones
  // Get single admin product endpoint
  app.get("/api/admin/products/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid product ID" });
      }

      const product = await storage.getProduct(id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }

      // Get variants for this product
      const variants = await storage.getProductVariants(id);

      const productWithVariants = {
        ...product,
        variants: variants.length > 0 ? variants : [],
      };

      res.json(productWithVariants);
    } catch (error) {
      console.error("Error fetching admin product:", error);
      res.status(500).json({ message: "Failed to fetch product" });
    }
  });

  app.get("/api/admin/products", isAdmin, async (req, res) => {
    try {
      const products = await storage.getProducts();
      console.log(
        `Admin products endpoint: Found ${products.length} total products (including admin-created)`,
      );
      const productsWithVariants = await Promise.all(
        products.map(async (product) => {
          const variants = await storage.getProductVariants(product.id);
          return {
            ...product,
            variants: variants.length > 0 ? variants : [],
          };
        }),
      );
      console.log(
        `Admin products endpoint: Found ${productsWithVariants.length} total products (including admin-created)`,
      );
      res.json(productsWithVariants);
    } catch (error) {
      console.error("Error fetching admin products:", error);
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });
  app.get("/api/admin/dashboard/products", isAdmin, async (req, res) => {
    try {
      const products = await storage.getProducts();
      console.log(
        `Admin products endpoint: Found ${products.length} total products (including admin-created)`,
      );
      // const productsWithVariants = await Promise.all(
      //   products.map(async (product) => {
      //     const variants = await storage.getProductVariants(product.id);
      //     return {
      //       ...product,
      //       variants: variants.length > 0 ? variants : [],
      //     };
      //   }),
      // );
      // console.log(
      //   `Admin products endpoint: Found ${productsWithVariants.length} total products (including admin-created)`,
      // );
      res.json(products);
    } catch (error) {
      console.error("Error fetching admin products:", error);
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  // Admin product variants endpoint
  app.get("/api/admin/product-variants", isAdmin, async (req, res) => {
    try {
      const { productId } = req.query;

      if (productId) {
        // Get variants for specific product
        const variants = await storage.getProductVariants(
          parseInt(productId as string),
        );
        res.json(variants);
      } else {
        // Get all variants with product information
        const products = await storage.getProducts();
        const allVariants = [];

        for (const product of products) {
          const variants = await storage.getProductVariants(product.id);
          for (const variant of variants) {
            allVariants.push({
              ...variant,
              productName: product.name,
              productSlug: product.slug,
            });
          }
        }

        console.log(
          `Admin product variants: Found ${allVariants.length} total variants`,
        );
        res.json(allVariants);
      }
    } catch (error) {
      console.error("Error fetching product variants:", error);
      res.status(500).json({ message: "Failed to fetch product variants" });
    }
  });

  // Reviews
  app.get("/api/products/:id/reviews", async (req, res) => {
    try {
      const productId = parseInt(req.params.id);
      const reviews = await storage.getReviews(productId);

      // Add user names to reviews
      const reviewsWithUserNames = await Promise.all(
        reviews.map(async (review) => {
          const user = await storage.getUser(review.userId);
          return {
            ...review,
            userName: user ? user.username : "Unknown User",
          };
        }),
      );

      res.json(reviewsWithUserNames);
    } catch (error) {
      console.error("Error fetching reviews:", error);
      res.status(500).json({ message: "Failed to fetch reviews" });
    }
  });

  // Product variants endpoint
  app.get("/api/products/:id/variants", async (req, res) => {
    try {
      const productId = parseInt(req.params.id);
      if (isNaN(productId)) {
        return res.status(400).json({ message: "Invalid product ID" });
      }

      const variants = await storage.getProductVariants(productId);
      res.json(variants);
    } catch (error) {
      console.error("Error fetching product variants:", error);
      res.status(500).json({ message: "Failed to fetch product variants" });
    }
  });

  app.post("/api/products/:id/reviews", isAuthenticated, async (req, res) => {
    try {
      const productId = parseInt(req.params.id);
      const product = await storage.getProduct(productId);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }

      const reviewData = insertReviewSchema.parse({
        ...req.body,
        userId: req.user.id,
        productId,
      });

      const review = await storage.createReview(reviewData);
      res.status(201).json(review);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      console.error("Error creating review:", error);
      res.status(500).json({ message: "Failed to create review" });
    }
  });

  // Wishlist
  app.get("/api/wishlist", isAuthenticated, async (req, res) => {
    try {
      const wishlistItems = await storage.getWishlistItems(req.user.id);

      // Get product details for each wishlist item
      // const productPromises = wishlistItems.map(async (item) => {
      //   const product = await storage.getProduct(item.productId);
      //   return product;
      // });
      const productPromises = await Promise.all(
        wishlistItems.map(async (item) => {
          try {
            const variants = await storage.getProductVariants(item.productId);
            const product = await storage.getProduct(item.productId);
            const productWithVariants = { ...product, variants };

            const stockInfo = calculateProductStock(productWithVariants);
            const priceInfo = getProductDisplayPrice(productWithVariants);
            const inStock = isProductInStock(productWithVariants);

            return {
              ...product,
              stockInfo,
              priceInfo,
              inStock,
              displayStock: stockInfo.availableStock,
              hasVariants: stockInfo.hasVariants,
              variants: variants.length > 0 ? variants : undefined,
            };
          } catch (error) {
            console.error(
              `Error calculating stock for product ${product.id}:`,
              error,
            );
            // Fallback to original product data
            return {
              ...product,
              stockInfo: {
                totalStock: product.stock || 0,
                availableStock: product.stock || 0,
                hasVariants: false,
                variants: [],
              },
              priceInfo: {
                displayPrice: product.price,
                priceRange: null,
                hasVariantPricing: false,
              },
              inStock: (product.stock || 0) > 0,
              displayStock: product.stock || 0,
              hasVariants: false,
            };
          }
        }),
      );

      const products = await Promise.all(productPromises);
      res.json(products.filter(Boolean)); // Filter out any undefined products
    } catch (error) {
      console.error("Error fetching wishlist:", error);
      res.status(500).json({ message: "Failed to fetch wishlist" });
    }
  });

  app.post("/api/wishlist", isAuthenticated, async (req, res) => {
    try {
      const { productId } = req.body;
      if (!productId) {
        return res.status(400).json({ message: "Product ID is required" });
      }

      const product = await storage.getProduct(parseInt(productId));
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }

      const wishlistItem = await storage.createWishlistItem({
        userId: req.user.id,
        productId: parseInt(productId),
      });

      res.status(201).json(wishlistItem);
    } catch (error) {
      console.error("Error adding to wishlist:", error);
      res.status(500).json({ message: "Failed to add to wishlist" });
    }
  });

  app.delete("/api/wishlist/:id", isAuthenticated, async (req, res) => {
    try {
      const productId = parseInt(req.params.id);
      await storage.deleteWishlistItem(req.user.id, productId);
      res.status(204).send();
    } catch (error) {
      console.error("Error removing from wishlist:", error);
      res.status(500).json({ message: "Failed to remove from wishlist" });
    }
  });

  // Cart
  app.get("/api/cart", async (req, res) => {
    try {
      let userId = null;
      let sessionId = req.sessionID;

      if (req.isAuthenticated()) {
        userId = req.user.id;
      }

      let cart = await storage.getCart(userId, sessionId);

      if (!cart) {
        // Create a new cart if none exists
        cart = await storage.createCart({
          userId,
          sessionId,
        });
      }

      const cartItems = await storage.getCartItems(cart.id);

      // Get product details for each cart item with variant-specific pricing
      const { calculateVariantPrice } = await import("../shared/stock-utils");

      const itemsWithProducts = await Promise.all(
        cartItems.map(async (item) => {
          const product = await storage.getProduct(item.productId);
          if (!product) return null;

          // Calculate variant-specific price for this cart item
          let itemPrice = product.price;
          let itemComparePrice = product.comparePrice;
          let variantImage = Array.isArray(product.images)
            ? product.images[0]
            : null;

          // Type-safe variant processing
          const productWithVariants = product as any; // Cast to avoid TypeScript issues
          if (
            productWithVariants.variants &&
            Array.isArray(productWithVariants.variants) &&
            productWithVariants.variants.length > 0 &&
            (item.variantColor || item.variantSize)
          ) {
            const variantPricing = calculateVariantPrice(
              productWithVariants,
              item.variantColor,
              item.variantSize,
            );
            itemPrice = variantPricing.price;
            itemComparePrice =
              variantPricing.comparePrice || product.comparePrice;
            const variant = productWithVariants.variants.find((v) => {
              const matchColor = item.variantColor
                ? v.color === item.variantColor
                : true;
              const imagematch = v.images.length > 0;
              return matchColor && imagematch;
            });

            console.log("VARIENT ", variant);
            if (variant) {
              if (Array.isArray(variant.images) && variant.images.length > 0) {
                variantImage = variant.images[0];
              }
            }
          }

          return {
            id: item.id,
            productId: item.productId,
            quantity: item.quantity,
            variantColor: item.variantColor || null,
            variantSize: item.variantSize || null,
            variantImage: variantImage || null,
            product: {
              ...product,
              // Override price with variant-specific pricing for cart display
              price: itemPrice,
              comparePrice: itemComparePrice,
            },
          };
        }),
      );

      res.json({
        id: cart.id,
        items: itemsWithProducts.filter(
          (item) => item !== null && item.product,
        ), // Filter out any null items or items with missing products
      });
    } catch (error) {
      console.error("Error fetching cart:", error);
      res.status(500).json({ message: "Failed to fetch cart" });
    }
  });

  app.post("/api/cart", isAuthenticated, async (req, res) => {
    try {
      const { productId, quantity, variantColor, variantSize } = req.body;

      if (!productId || !quantity) {
        return res
          .status(400)
          .json({ message: "Product ID and quantity are required" });
      }

      const product = await storage.getProduct(parseInt(productId));
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }

      // Calculate variant-specific stock and price
      const { calculateVariantStock, calculateVariantPrice } = await import(
        "../shared/stock-utils"
      );

      let availableStock = product.stock || 0;
      let itemPrice = product.price;

      // Type-safe variant processing for cart addition
      const productWithVariants = product as any; // Cast to avoid TypeScript issues
      if (
        productWithVariants.variants &&
        Array.isArray(productWithVariants.variants) &&
        productWithVariants.variants.length > 0
      ) {
        if (variantColor || variantSize) {
          // Check if the exact variant combination exists
          const matchingVariant = productWithVariants.variants.find(
            (variant: any) => {
              const colorMatch =
                !variantColor ||
                variant.name === variantColor ||
                variant.color === variantColor;
              const sizeMatch =
                !variantSize ||
                variant.size === variantSize ||
                (variant.options && variant.options[0] === variantSize);
              return colorMatch && sizeMatch && variant.isActive !== false;
            },
          );

          if (!matchingVariant && variantColor && variantSize) {
            // Check what variants are actually available for better error messaging
            const availableVariants = productWithVariants.variants
              .filter((v: any) => v.isActive !== false)
              .map((v: any) => `${v.color || v.name} (${v.size || "One Size"})`)
              .join(", ");

            return res.status(400).json({
              message: `This variant combination is not available. Available options: ${availableVariants}`,
            });
          }

          // Calculate variant-specific stock
          availableStock = calculateVariantStock(
            productWithVariants,
            variantColor,
            variantSize,
          );

          // Calculate variant-specific price
          const variantPricing = calculateVariantPrice(
            productWithVariants,
            variantColor,
            variantSize,
          );
          itemPrice = variantPricing.price;
        } else {
          // If no variant selected but variants exist, use total stock across all variants
          availableStock = calculateVariantStock(productWithVariants);
        }
      }

      // Check if product/variant is in stock
      if (availableStock <= 0) {
        return res.status(400).json({ message: "Product is out of stock" });
      }

      // Check if requested quantity is available
      if (parseInt(quantity) > availableStock) {
        return res.status(400).json({
          message: `Only ${availableStock} items available in stock`,
        });
      }

      let userId = null;
      let sessionId = req.sessionID;

      if (req.isAuthenticated()) {
        userId = req.user.id;
      }

      let cart = await storage.getCart(userId, sessionId);

      if (!cart) {
        // Create a new cart if none exists
        cart = await storage.createCart({
          userId,
          sessionId,
        });
      }

      // Check if we're adding a product with the same variant (if any)
      // If so, we'll update the quantity rather than adding a new item
      const cartItems = await storage.getCartItems(cart.id);
      const existingItem = cartItems.find(
        (item) =>
          item.productId === parseInt(productId) &&
          item.variantColor === variantColor &&
          item.variantSize === variantSize,
      );

      let cartItem;
      if (existingItem) {
        // Check if total quantity would exceed available stock
        const totalQuantity = existingItem.quantity + parseInt(quantity);
        if (totalQuantity > availableStock) {
          return res.status(400).json({
            message: `Cannot add items. Only ${availableStock} items available in stock`,
          });
        }

        // Update quantity of existing item with the same variant
        cartItem = await storage.updateCartItem(existingItem.id, totalQuantity);
      } else {
        // Add new cart item with variant information
        cartItem = await storage.addCartItem({
          cartId: cart.id,
          productId: parseInt(productId),
          quantity: parseInt(quantity),
          variantColor,
          variantSize,
        });
      }

      res.status(201).json(cartItem);
    } catch (error) {
      console.error("Error adding to cart:", error);
      res.status(500).json({ message: "Failed to add to cart" });
    }
  });

  app.put("/api/cart/:id", isAuthenticated, async (req, res) => {
    try {
      const cartItemId = parseInt(req.params.id);
      const { quantity } = req.body;

      if (!quantity || quantity <= 0) {
        return res.status(400).json({ message: "Valid quantity is required" });
      }

      // Get user's cart first
      let userId = null;
      let sessionId = req.sessionID;

      if (req.isAuthenticated()) {
        userId = req.user.id;
      }

      const cart = await storage.getCart(userId, sessionId);
      if (!cart) {
        return res.status(404).json({ message: "Cart not found" });
      }

      // Get cart items and find the specific cart item
      const cartItems = await storage.getCartItems(cart.id);
      const cartItem = cartItems.find((item) => item.id === cartItemId);

      if (!cartItem) {
        return res.status(404).json({ message: "Cart item not found" });
      }

      // Get product to check stock with variant support
      const product = await storage.getProduct(cartItem.productId);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }

      // Calculate available stock considering variants
      const { calculateVariantStock } = await import("../shared/stock-utils");
      const productWithVariants = product as any;

      let availableStock = product.stock || 0;
      if (
        productWithVariants.variants &&
        Array.isArray(productWithVariants.variants) &&
        productWithVariants.variants.length > 0 &&
        (cartItem.variantColor || cartItem.variantSize)
      ) {
        availableStock = calculateVariantStock(
          productWithVariants,
          cartItem.variantColor,
          cartItem.variantSize,
        );
      }

      // Check if product/variant is in stock
      if (availableStock <= 0) {
        return res.status(400).json({ message: "Product is out of stock" });
      }

      // Check if requested quantity is available
      if (parseInt(quantity) > availableStock) {
        return res.status(400).json({
          message: `Only ${availableStock} items available in stock`,
        });
      }

      const updatedItem = await storage.updateCartItem(
        cartItemId,
        parseInt(quantity),
      );

      if (!updatedItem) {
        return res.status(404).json({ message: "Failed to update cart item" });
      }

      res.json(updatedItem);
    } catch (error) {
      console.error("Error updating cart item:", error);
      res.status(500).json({ message: "Failed to update cart item" });
    }
  });

  app.delete("/api/cart/:id", isAuthenticated, async (req, res) => {
    try {
      const cartItemId = parseInt(req.params.id);

      // Get user's cart first
      let userId = null;
      let sessionId = req.sessionID;

      if (req.isAuthenticated()) {
        userId = req.user.id;
      }

      const cart = await storage.getCart(userId, sessionId);
      if (!cart) {
        return res.status(404).json({ message: "Cart not found" });
      }

      // Get cart items and verify the item belongs to this cart
      const cartItems = await storage.getCartItems(cart.id);
      const cartItem = cartItems.find((item) => item.id === cartItemId);

      if (!cartItem) {
        return res.status(404).json({ message: "Cart item not found" });
      }

      await storage.deleteCartItem(cartItemId);
      res.status(204).send();
    } catch (error) {
      console.error("Error removing from cart:", error);
      res.status(500).json({ message: "Failed to remove from cart" });
    }
  });

  app.delete("/api/cart", isAuthenticated, async (req, res) => {
    try {
      let userId = null;
      let sessionId = req.sessionID;

      if (req.isAuthenticated()) {
        userId = req.user.id;
      }

      const cart = await storage.getCart(userId, sessionId);

      if (cart) {
        await storage.clearCart(cart.id);
      }

      res.status(204).send();
    } catch (error) {
      console.error("Error clearing cart:", error);
      res.status(500).json({ message: "Failed to clear cart" });
    }
  });

  // Orders
  app.get("/api/orders", isAuthenticated, async (req, res) => {
    try {
      const orders = await storage.getOrders(req.user.id);
      res.json(orders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  app.get("/api/orders/:id", isAuthenticated, async (req, res) => {
    try {
      const orderId = parseInt(req.params.id);
      const order = await storage.getOrder(orderId);

      if (
        !order ||
        (order.userId !== req.user.id && req.user.role !== "admin")
      ) {
        return res.status(404).json({ message: "Order not found" });
      }

      const orderItems = await storage.getOrderItems(orderId);

      // Get product details for each order item
      const itemsWithProducts = await Promise.all(
        orderItems.map(async (item) => {
          const product = await storage.getProduct(item.productId);
          return {
            ...item,
            product,
          };
        }),
      );

      res.json({
        ...order,
        items: itemsWithProducts,
      });
    } catch (error) {
      console.error("Error fetching order:", error);
      res.status(500).json({ message: "Failed to fetch order" });
    }
  });
  app.get("/api/orders/:id/items", isAuthenticated, async (req, res) => {
    try {
      const orderId = parseInt(req.params.id);

      // Get the order first to check authorization
      const order = await storage.getOrder(orderId);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }

      // Check if user owns the order or is admin
      if (order.userId !== req.user.id && req.user.role !== "admin") {
        return res.status(403).json({ message: "Access denied" });
      }

      const orderItems = await storage.getOrderItems(orderId);

      // Get product details for each order item
      const itemsWithProducts = await Promise.all(
        orderItems.map(async (item) => {
          const product = await storage.getProduct(item.productId);
          return {
            ...item,
            product,
          };
        }),
      );

      res.json(itemsWithProducts);
    } catch (error) {
      console.error("Error fetching order items:", error);
      res.status(500).json({ message: "Failed to fetch order items" });
    }
  });

  app.post("/api/orders", isAuthenticated, async (req, res) => {
    try {
      const {
        shippingAddress,
        paymentMethod,
        subtotal,
        discount,
        shipping,
        tax,
        total,
        couponId,
      } = req.body;

      if (!shippingAddress || !paymentMethod) {
        return res.status(400).json({
          message: "Shipping address and payment method are required",
        });
      }

      // First try to get cart by userId, if not found try sessionId
      let cart = await storage.getCart(req.user.id, null);
      console.log(`Looking for cart for user ${req.user.id}:`, cart);

      if (!cart) {
        // Try to get cart by sessionId if user cart doesn't exist
        cart = await storage.getCart(null, req.sessionID);
        console.log(`Looking for cart by session ${req.sessionID}:`, cart);

        // If we found a session cart, associate it with the user
        if (cart && cart.userId === null) {
          console.log(
            `Updating cart ${cart.id} to associate with user ${req.user.id}`,
          );
          await storage.updateCart(cart.id, { userId: req.user.id });
          cart = await storage.getCart(req.user.id, null);
        }
      }

      if (!cart) {
        console.log(
          `No cart found for user ${req.user.id} or session ${req.sessionID}`,
        );
        return res.status(400).json({ message: "Cart is empty" });
      }

      console.log(`Found cart ${cart.id}, getting items...`);
      const cartItems = await storage.getCartItems(cart.id);
      console.log(`Cart items:`, cartItems);

      if (cartItems.length === 0) {
        return res.status(400).json({ message: "Cart is empty" });
      }

      // Calculate the subtotal from items (in case client-side values are missing)
      let calculatedSubtotal = 0;
      for (const item of cartItems) {
        const product = await storage.getProduct(item.productId);
        if (product) {
          calculatedSubtotal += product.price * item.quantity;
        }
      }

      // Use provided values or calculate them if not provided
      const finalSubtotal = subtotal || calculatedSubtotal;
      const finalDiscount = discount || 0;
      const finalTax = tax || finalSubtotal * 0.08;
      const finalShipping =
        shipping !== undefined ? shipping : finalSubtotal > 50 ? 0 : 5.99;
      const finalTotal =
        total || finalSubtotal - finalDiscount + finalTax + finalShipping;

      // Create order with paid status to simulate instant payment
      const order = await storage.createOrder({
        userId: req.user.id,
        status: "processing",
        subtotal: finalSubtotal,
        discount: finalDiscount,
        shipping: finalShipping,
        tax: finalTax,
        total: finalTotal,
        shippingAddress,
        paymentMethod,
        paymentStatus: "paid", // Set as paid immediately to simulate successful payment
        couponId: couponId || null,
      });

      // Create order items with variant information and update product stock
      for (const item of cartItems) {
        const product = await storage.getProduct(item.productId);
        if (product) {
          // Create order item with variant information if available
          await storage.createOrderItem({
            orderId: order.id,
            productId: item.productId,
            quantity: item.quantity,
            price: product.price,
            variantColor: item.variantColor || null,
            variantSize: item.variantSize || null,
          });

          // Update product stock by subtracting the ordered quantity
          const newStock = Math.max(0, product.stock - item.quantity);
          await storage.updateProduct(item.productId, { stock: newStock });

          console.log(
            `Updated stock for product ${item.productId} from ${product.stock} to ${newStock}`,
          );
        }
      }

      // Process vendor earnings based on payment method
      if (paymentMethod === "cash_on_delivery") {
        console.log(
          `Order ${order.id} created with COD, setting status to pending payment...`,
        );
        // For COD, set order status to pending and don't process earnings yet
        await storage.updateOrder(order.id, {
          paymentStatus: "pending",
          status: "confirmed",
        });
      } else {
        console.log(
          `Order ${order.id} created with paid status, processing vendor earnings...`,
        );
        await processPaymentCompletion(order.id);
      }

      // Clear cart after successful order creation
      console.log(`=== ATTEMPTING TO CLEAR CART ${cart.id} ===`);
      try {
        const cartCleared = await storage.clearCart(cart.id);
        console.log(
          `=== CART ${cart.id} CLEARED SUCCESSFULLY: ${cartCleared} ===`,
        );
      } catch (clearError) {
        console.error(
          `=== FAILED TO CLEAR CART ${cart.id}:`,
          clearError,
          "===",
        );
      }

      res.status(201).json(order);
    } catch (error) {
      console.error("Error creating order:", error);
      res.status(500).json({ message: "Failed to create order" });
    }
  });

  // Admin routes for orders
  app.get("/api/admin/orders", isAdmin, async (req, res) => {
    try {
      const orders = await storage.getOrders();
      const result = await db.execute(sql`SELECT SUM(price) as total FROM order_items`);
      // console.log("bahubali_items", result.rows[0].total);
      const total_Income = result.rows[0].total;

      // Enhance orders with user information
      const ordersWithUserInfo = await Promise.all(
        orders.map(async (order) => {
          if (order.userId) {
            try {
              const user = await storage.getUser(order.userId);
              return {
                ...order,
                total_Income,
                userFirstName: user?.firstName || null,
                userEmail: user?.email || null,
              };
            } catch (error) {
              console.error(`Error fetching user ${order.userId}:`, error);
              return {
                ...order,
                total_Income,
                userFirstName: null,
                userEmail: null,
              };
            }
          } else {
            return {
              ...order,
              total_Income,
              userFirstName: null,
              userEmail: null,
            };
          }
        }),
      );

      res.json(ordersWithUserInfo);
    } catch (error) {
      console.error("Error fetching orders:", error);
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  // Admin create order endpoint
  app.post("/api/admin/orders", isAdmin, async (req, res) => {
    try {
      const {
        customerId,
        customerEmail,
        customerName,
        shippingAddress,
        paymentMethod,
        items,
        subtotal,
        tax,
        shipping,
        total,
        notes,
        status = "processing",
        paymentStatus = "paid",
      } = req.body;

      // Validate required fields
      if (!shippingAddress || !items || items.length === 0) {
        return res.status(400).json({
          message: "Shipping address and order items are required",
        });
      }

      // Validate items
      for (const item of items) {
        if (!item.productId || item.quantity <= 0) {
          return res.status(400).json({
            message: "All items must have a valid product and quantity",
          });
        }

        // Check if product exists
        const product = await storage.getProduct(parseInt(item.productId));
        if (!product) {
          return res.status(400).json({
            message: `Product with ID ${item.productId} not found`,
          });
        }
      }

      // Create user if customerId is provided but doesn't exist
      let userId = null;
      if (customerId && customerId !== "") {
        const existingUser = await storage.getUser(parseInt(customerId));
        if (existingUser) {
          userId = parseInt(customerId);
        }
      }

      // If no existing user but we have customer info, create a guest order
      const orderData = {
        userId: userId,
        status: status,
        subtotal: subtotal || 0,
        discount: 0,
        shipping: shipping || 0,
        tax: tax || 0,
        total: total || 0,
        shippingAddress: shippingAddress,
        paymentMethod: paymentMethod || "stripe",
        paymentStatus: paymentStatus,
        couponId: null,
      };

      // Create the order
      const order = await storage.createOrder(orderData);

      // Create order items
      for (const item of items) {
        const product = await storage.getProduct(parseInt(item.productId));

        await storage.createOrderItem({
          orderId: order.id,
          productId: parseInt(item.productId),
          quantity: parseInt(item.quantity),
          price: parseFloat(item.price),
          variantColor: null,
          variantSize: null,
        });

        // Update product stock
        if (product && product.stock >= item.quantity) {
          const newStock = product.stock - item.quantity;
          await storage.updateProduct(parseInt(item.productId), {
            stock: newStock,
          });
        }
      }

      // Process vendor earnings if payment is completed
      if (paymentStatus === "paid") {
        await processPaymentCompletion(order.id);
      }

      // Add customer info to response
      const orderResponse = {
        ...order,
        customerName,
        customerEmail,
        notes,
      };

      console.log(
        `Admin created order ${order.id} for ${customerName || "Guest"}`,
      );

      res.status(201).json(orderResponse);
    } catch (error) {
      console.error("Error creating admin order:", error);
      res.status(500).json({ message: "Failed to create order" });
    }
  });

  app.get("/api/admin/orders/:id", isAdmin, async (req, res) => {
    try {
      const orderId = parseInt(req.params.id);
      const order = await storage.getOrder(orderId);

      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }

      res.json(order);
    } catch (error) {
      console.error("Error fetching order details:", error);
      res.status(500).json({ message: "Failed to fetch order details" });
    }
  });

  app.get("/api/admin/orders/:id/items", isAdmin, async (req, res) => {
    try {
      const orderId = parseInt(req.params.id);
      const orderItems = await storage.getOrderItems(orderId);

      res.json(orderItems);
    } catch (error) {
      console.error("Error fetching order items:", error);
      res.status(500).json({ message: "Failed to fetch order items" });
    }
  });

  // Get all order items with product details (for filtering)
  app.get("/api/admin/order-items", isAdmin, async (req, res) => {
    try {
      // Get all orders first
      const orders = await storage.getOrders();
      const allOrderItems = [];

      // For each order, get its items and include product details
      for (const order of orders) {
        const orderItems = await storage.getOrderItems(order.id);

        // Enhance each item with product details
        for (const item of orderItems) {
          const product = await storage.getProduct(item.productId);
          allOrderItems.push({
            ...item,
            product: product,
          });
        }
      }

      res.json(allOrderItems);
    } catch (error) {
      console.error("Error fetching all order items:", error);
      res.status(500).json({ message: "Failed to fetch order items" });
    }
  });

  app.patch("/api/admin/orders/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { status, paymentStatus } = req.body;

      const order = await storage.getOrder(id);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      console.log("order4", order)
      const detailsResponse = await buildOrderStatusDetails(order.orderStatusDetails, status);

      const previousStatus = order.status;
      const updatedOrder = await storage.updateOrder(id, {
        status,
        paymentStatus,
        orderStatusDetails: detailsResponse
      });

      // Create vendor earnings when order is delivered or processing (if not already created)
      if (
        (status === "delivered" || status === "processing") &&
        previousStatus !== status
      ) {
        console.log(
          `Order ${id} status changed to ${status}, creating vendor earnings...`,
        );

        // Get order items
        const orderItems = await storage.getOrderItems(id);

        for (const item of orderItems) {
          // Get product details to find vendor
          const product = await storage.getProduct(item.productId);

          if (product && product.vendorId) {
            // Get commission rate for this vendor (default to 5% if not found)
            const commissionSettings = await storage.getCommissionSettings();
            const vendorCommissionSetting = commissionSettings.find(
              (s) => s.vendorId === product.vendorId && s.isActive,
            );
            const globalCommissionSetting = commissionSettings.find(
              (s) => s.vendorId === null && s.isActive,
            );

            const commissionRate =
              vendorCommissionSetting?.commissionRate ||
              globalCommissionSetting?.commissionRate ||
              5.0;

            const grossAmount = item.price * item.quantity;
            const commissionAmount = grossAmount * (commissionRate / 100);
            const netAmount = grossAmount - commissionAmount;

            // Create vendor earning with pending status until delivery
            await storage.createVendorEarning({
              orderId: id,
              vendorId: product.vendorId,
              productId: item.productId,
              orderItemId: item.id,
              grossAmount,
              commissionRate,
              commissionAmount,
              netAmount,
              status: "pending",
              earnedAt: new Date(),
            });

            console.log(
              `Created vendor earning: Vendor ${product.vendorId}, Product ${item.productId}, Gross: $${grossAmount}, Commission: ${commissionRate}%, Net: $${netAmount}`,
            );
          }
        }
      }

      // Update vendor earnings status when order is delivered
      if (status === "delivered" && previousStatus !== "delivered") {
        console.log(
          `Order ${id} delivered, updating vendor earnings status to available...`,
        );

        // Get order items to update vendor earnings
        const orderItems = await storage.getOrderItems(id);

        for (const item of orderItems) {
          // Get product details to find vendor
          const product = await storage.getProduct(item.productId);

          if (product && product.vendorId) {
            // Update vendor earning status to available
            await storage.updateVendorEarningStatus(
              id,
              product.vendorId,
              item.productId,
              "available",
            );
            console.log(
              `Updated vendor earning status to available for order ${id}, vendor ${product.vendorId}, product ${item.productId}`,
            );
          }
        }
      }

      res.json(updatedOrder);
    } catch (error) {
      console.error("Error updating order:", error);
      res.status(500).json({ message: "Failed to update order" });
    }
  });

  // Add endpoint for updating order payment status (for client-side completion)
  app.patch(
    "/api/orders/:id/payment-status",
    isAuthenticated,
    async (req, res) => {
      try {
        const id = parseInt(req.params.id);
        const { status, paymentStatus } = req.body;

        const order = await storage.getOrder(id);
        if (!order) {
          return res.status(404).json({ message: "Order not found" });
        }

        // Verify the order belongs to the authenticated user
        if (order.userId !== req.user.id) {
          return res
            .status(403)
            .json({ message: "Not authorized to update this order" });
        }

        const updatedOrder = await storage.updateOrder(id, {
          status,
          paymentStatus,
        });

        // If payment is completed, process vendor earnings
        if (paymentStatus === "paid" && order.paymentStatus !== "paid") {
          await processPaymentCompletion(id);
        }

        res.json(updatedOrder);
      } catch (error) {
        console.error("Error updating order payment status:", error);
        res
          .status(500)
          .json({ message: "Failed to update order payment status" });
      }
    },
  );



  // Cancel order endpoint (admin only)
  app.patch("/api/admin/orders/:id/cancel", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const reason = req.body?.reason;
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid order ID" });
      }

      const order = await storage.getOrder(id);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      // Check if order can be cancelled
      if (order.status === "Delivered") {
        return res.status(400).json({
          message: "Cannot cancel delivered orders",
        });
      }

      if (order.status === "Cancelled") {
        return res.status(400).json({
          message: "Order is already cancelled",
        });
      }
      const orderStatus = order?.status

      const detailsResponse = await buildOrderStatusDetails(order.orderStatusDetails, "Cancelled");

      // Update order status to cancelled
      const updatedOrder = await storage.updateOrder(id, {
        status: "Cancelled",
        reason: reason,
        orderStatusDetails: detailsResponse,
        paymentStatus:
          order.paymentStatus === "paid" ? "refunded" : order.paymentStatus,
      });

      if (!updatedOrder) {
        return res.status(500).json({ message: "Failed to cancel order" });
      }

      // If order was paid, we might want to initiate refund process here
      // This would depend on your payment gateway integration

      res.json({
        message: "Order cancelled successfully",
        order: updatedOrder,
      });
    } catch (error) {
      console.error("Error cancelling order:", error);
      res.status(500).json({ message: "Failed to cancel order" });
    }
  });

  // Send invoice email endpoint (admin only)
  app.post("/api/admin/orders/:id/send-invoice", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { email } = req.body;

      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid order ID" });
      }

      if (!email || typeof email !== "string") {
        return res
          .status(400)
          .json({ message: "Valid email address is required" });
      }

      // Basic email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ message: "Invalid email format" });
      }

      const order = await storage.getOrder(id);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }

      // Get order items
      const orderItems = await storage.getOrderItems(id);
      if (!orderItems || orderItems.length === 0) {
        return res.status(404).json({ message: "Order items not found" });
      }

      // Generate invoice HTML
      const generateInvoiceEmailHTML = (order: any, orderItems: any[]) => {
        const subtotal = orderItems.reduce(
          (sum, item) => sum + item.price * item.quantity,
          0,
        );
        const taxRate = 0.19; // 19% VAT
        const taxAmount = subtotal * taxRate;
        const total = subtotal + taxAmount;

        const formatPrice = (price: number) => {
          return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            minimumFractionDigits: 2,
          }).format(price);
        };

        const formatDate = (dateString: string) => {
          return new Date(dateString).toLocaleDateString("en-IN", {
            year: "numeric",
            month: "long",
            day: "numeric",
          });
        };

        const itemsHTML = orderItems
          .map(
            (item) => `
          <tr style="border-bottom: 1px solid #e5e7eb;">
            <td style="padding: 12px 8px; text-align: left;">Product #${item.productId}</td>
            <td style="padding: 12px 8px; text-align: center;">${item.variantSize || "N/A"}</td>
            <td style="padding: 12px 8px; text-align: center;">${item.variantColor || "N/A"}</td>
            <td style="padding: 12px 8px; text-align: center;">${item.quantity}</td>
            <td style="padding: 12px 8px; text-align: right;">${formatPrice(item.price)}</td>
            <td style="padding: 12px 8px; text-align: right; font-weight: 600;">${formatPrice(item.price * item.quantity)}</td>
          </tr>
        `,
          )
          .join("");

        return `
          <!DOCTYPE html>
          <html>
            <head>
              <meta charset="utf-8">
              <title>Invoice #${order.id} - Stylehub</title>
              <style>
                body { 
                  font-family: Arial, sans-serif; 
                  margin: 0; 
                  padding: 20px;
                  color: #111827;
                  background: #f9fafb;
                }
                .container {
                  max-width: 800px;
                  margin: 0 auto;
                  background: white;
                  padding: 40px;
                  border-radius: 8px;
                  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
                }
                .header {
                  display: flex;
                  justify-content: space-between;
                  align-items: flex-start;
                  margin-bottom: 40px;
                  border-bottom: 2px solid #dc2626;
                  padding-bottom: 20px;
                }
                .logo {
                  display: flex;
                  align-items: center;
                  gap: 12px;
                }
                .logo-icon {
                  width: 32px;
                  height: 32px;
                  background-color: #dc2626;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                }
                .company-name {
                  font-size: 18px;
                  font-weight: bold;
                  color: #111827;
                }
                .website {
                  font-size: 14px;
                  color: #6b7280;
                }
                .invoice-title {
                  font-size: 32px;
                  font-weight: bold;
                  color: #111827;
                  margin-bottom: 8px;
                }
                .invoice-date {
                  color: #6b7280;
                }
                .info-section {
                  display: flex;
                  justify-content: space-between;
                  margin-bottom: 40px;
                }
                .info-block h3 {
                  font-weight: 600;
                  margin-bottom: 8px;
                  color: #111827;
                }
                .info-block p {
                  margin: 4px 0;
                  color: #6b7280;
                  font-size: 14px;
                }
                .items-table {
                  width: 100%;
                  border-collapse: collapse;
                  margin-bottom: 30px;
                }
                .items-table th {
                  background-color: #fef2f2;
                  padding: 12px 8px;
                  text-align: left;
                  font-weight: 600;
                  color: #111827;
                  border-bottom: 2px solid #e5e7eb;
                }
                .items-table th:nth-child(2),
                .items-table th:nth-child(3),
                .items-table th:nth-child(4) {
                  text-align: center;
                }
                .items-table th:nth-child(5),
                .items-table th:nth-child(6) {
                  text-align: right;
                }
                .items-table td {
                  color: #111827;
                  font-size: 14px;
                }
                .totals {
                  display: flex;
                  justify-content: flex-end;
                  margin-bottom: 40px;
                }
                .totals-table {
                  width: 320px;
                }
                .totals-row {
                  display: flex;
                  justify-content: space-between;
                  margin-bottom: 8px;
                  font-size: 14px;
                }
                .totals-row.total {
                  font-weight: bold;
                  font-size: 18px;
                  padding-top: 12px;
                  border-top: 2px solid #111827;
                  margin-top: 12px;
                }
                .footer {
                  display: flex;
                  justify-content: space-between;
                  padding-top: 30px;
                  border-top: 1px solid #e5e7eb;
                }
                .footer-section h3 {
                  font-weight: 600;
                  margin-bottom: 8px;
                  color: #111827;
                }
                .footer-section p {
                  font-size: 12px;
                  color: #6b7280;
                  margin: 2px 0;
                }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="header">
                  <div class="logo">
                    <div class="logo-icon">
                      <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 2px;">
                        <div style="width: 6px; height: 6px; background-color: white;"></div>
                        <div style="width: 6px; height: 6px; background-color: white;"></div>
                        <div style="width: 6px; height: 6px; background-color: white;"></div>
                        <div style="width: 6px; height: 6px; background-color: white;"></div>
                      </div>
                    </div>
                    <div>
                      <div class="company-name">Stylehub</div>
                      <div class="website">www.stylehub.com</div>
                    </div>
                  </div>
                  <div style="text-align: right;">
                    <div class="invoice-title">INVOICE</div>
                    <div class="invoice-date">${formatDate(order.createdAt)}</div>
                  </div>
                </div>

                <div class="info-section">
                  <div class="info-block">
                    <h3>Store Address</h3>
                    <p>Main street, Number 0678,<br>South Mountain, YK</p>
                    <p>(+43) 123 456 7890</p>
                    <br>
                    <h3>Invoice Number</h3>
                    <p>INV-${order.id.toString().padStart(6, "0")}</p>
                  </div>
                  <div class="info-block">
                    <h3>To:</h3>
                    <p>Customer #${order.userId || "Guest"}</p>
                    <p style="white-space: pre-line; margin-top: 4px;">${order.shippingAddress}</p>
                    <br>
                    <h3>Total Due:</h3>
                    <p style="font-size: 20px; font-weight: bold; color: #111827;">${formatPrice(order.total)}</p>
                  </div>
                </div>

                <table class="items-table">
                  <thead>
                    <tr>
                      <th>ITEM DESCRIPTION</th>
                      <th>SIZE</th>
                      <th>COLOR</th>
                      <th>QTY</th>
                      <th>UNIT PRICE</th>
                      <th>TOTAL</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${itemsHTML}
                  </tbody>
                </table>

                <div class="totals">
                  <div class="totals-table">
                    <div class="totals-row">
                      <span>SUBTOTAL</span>
                      <span>${formatPrice(subtotal)}</span>
                    </div>
                    <div class="totals-row">
                      <span>Tax Vat 19%</span>
                      <span>${formatPrice(taxAmount)}</span>
                    </div>
                    <div class="totals-row total">
                      <span>TOTAL DUE</span>
                      <span>${formatPrice(total)}</span>
                    </div>
                  </div>
                </div>

                <div class="footer">
                  <div class="footer-section">
                    <h3>Payment Method</h3>
                    <p style="text-transform: capitalize;">${order.paymentMethod}</p>
                    <p>hello@stylehub.com</p>
                  </div>
                  <div class="footer-section">
                    <h3>Terms & Conditions</h3>
                    <p>Thank you for your business! This invoice is automatically generated.</p>
                    <p>For any queries, please contact our support team.</p>
                  </div>
                </div>
              </div>
            </body>
          </html>
        `;
      };

      // Import email functionality
      const { sendEmail } = await import("./email");

      // Generate and send invoice email
      const invoiceHTML = generateInvoiceEmailHTML(order, orderItems);

      const emailParams = {
        to: email,
        from: process.env.SENDGRID_FROM_EMAIL || "admin@yopmail.com",
        subject: `Invoice #${order.id} - Stylehub`,
        html: invoiceHTML,
        text: `
          Invoice #${order.id} - Stylehub
          
          Thank you for your order! Please find your invoice attached.
          
          Order ID: #${order.id}
          Order Date: ${new Date(order.createdAt).toLocaleDateString()}
          Total Amount: ₹${order.total}
          
          For any questions, please contact our support team.
          
          Best regards,
          Stylehub Team
        `,
      };

      const emailSent = await sendEmail(emailParams);

      if (emailSent) {
        res.json({
          message: "Invoice sent successfully",
          email: email,
          note: !process.env.SENDGRID_API_KEY
            ? "Email service not configured - invoice generated successfully"
            : undefined,
        });
      } else {
        res.status(500).json({
          message:
            "Failed to send invoice email. Please check email configuration.",
        });
      }
    } catch (error) {
      console.error("Error sending invoice email:", error);
      res.status(500).json({ message: "Failed to send invoice email" });
    }
  });

  // Add a simple payment completion endpoint for testing
  app.post(
    "/api/orders/:id/complete-payment",
    isAuthenticated,
    async (req, res) => {
      try {
        const orderIdParam = req.params.id;
        if (!orderIdParam || orderIdParam === "undefined") {
          return res.status(400).json({ message: "Invalid order ID" });
        }

        const orderId = parseInt(orderIdParam);
        if (isNaN(orderId)) {
          return res.status(400).json({ message: "Invalid order ID format" });
        }

        const order = await storage.getOrder(orderId);
        if (!order) {
          return res.status(404).json({ message: "Order not found" });
        }

        // Verify the order belongs to the authenticated user
        if (order.userId !== req.user!.id) {
          return res.status(403).json({
            message: "Not authorized to complete payment for this order",
          });
        }

        // Simulate payment completion - in real app this would be called by payment gateway
        await processPaymentCompletion(orderId);

        res.json({
          message: "Payment completed successfully",
          orderId: orderId,
          status: "paid",
        });
      } catch (error) {
        console.error("Error completing payment:", error);
        res.status(500).json({ message: "Failed to complete payment" });
      }
    },
  );

  // Add admin endpoint to fetch review data
  app.get("/api/admin/reviews", isAdmin, async (req, res) => {
    try {
      const reviews = await storage.getReviews();

      // Enrich reviews with user and product data
      const enrichedReviews = await Promise.all(
        reviews.map(async (review) => {
          try {
            const [user, product] = await Promise.all([
              storage.getUser(review.userId),
              storage.getProduct(review.productId),
            ]);

            return {
              ...review,
              user: user
                ? {
                  id: user.id,
                  username: user.username,
                  email: user.email,
                  firstName: user.firstName,
                  lastName: user.lastName,
                }
                : null,
              product: product
                ? {
                  id: product.id,
                  name: product.name,
                  images: product.images || [],
                }
                : null,
            };
          } catch (err) {
            console.error(`Error enriching review ${review.id}:`, err);
            return {
              ...review,
              user: null,
              product: null,
            };
          }
        }),
      );

      res.json(enrichedReviews);
    } catch (error) {
      console.error("Error fetching reviews:", error);
      res.status(500).json({ message: "Failed to fetch reviews" });
    }
  });

  // Admin endpoint to update or delete reviews
  app.patch("/api/admin/reviews/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      // Note: This would require adding an updateReview method to your storage interface
      // For now, we'll just return a not implemented response
      res.status(501).json({ message: "Update review not implemented yet" });
    } catch (error) {
      console.error("Error updating review:", error);
      res.status(500).json({ message: "Failed to update review" });
    }
  });

  app.delete("/api/admin/reviews/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      // Note: This would require adding a deleteReview method to your storage interface
      // For now, we'll just return a not implemented response
      res.status(501).json({ message: "Delete review not implemented yet" });
    } catch (error) {
      console.error("Error deleting review:", error);
      res.status(500).json({ message: "Failed to delete review" });
    }
  });

  // Coupon routes (public)
  app.get("/api/coupons", async (req, res) => {
    try {
      const coupons = await storage.getCoupons();
      res.json(coupons);
    } catch (error) {
      console.error("Error fetching coupons:", error);
      res.status(500).json({ message: "Failed to fetch coupons" });
    }
  });

  // Admin coupon routes
  app.get("/api/admin/coupons", isAdmin, async (req, res) => {
    try {
      const coupons = await storage.getCoupons();
      res.json(coupons);
    } catch (error) {
      console.error("Error fetching coupons:", error);
      res.status(500).json({ message: "Failed to fetch coupons" });
    }
  });

  app.get("/api/coupons/validate", async (req, res) => {
    try {
      const { code, productId, total } = req.query;

      // Validate using Zod
      try {
        const validationSchema = z.object({
          code: z.string().min(1, "Coupon code is required"),
          productId: z
            .string()
            .optional()
            .transform((val) => (val ? parseInt(val) : undefined)),
          total: z
            .string()
            .optional()
            .transform((val) => (val ? parseFloat(val) : undefined)),
        });

        const validatedData = validationSchema.parse(req.query);

        const coupon = await storage.validateCoupon(
          validatedData.code,
          validatedData.productId,
          validatedData.total,
        );

        if (!coupon) {
          return res.status(400).json({ message: "Invalid coupon" });
        }

        res.json(coupon);
      } catch (validationError) {
        if (validationError instanceof z.ZodError) {
          return res.status(400).json({
            message: validationError.errors[0].message,
          });
        }
        throw validationError;
      }
    } catch (error) {
      console.error("Error validating coupon:", error);
      res.status(500).json({ message: "Failed to validate coupon" });
    }
  });

  app.get("/api/coupons/:code", async (req, res) => {
    try {
      const { code } = req.params;

      if (!code) {
        return res.status(400).json({ message: "Coupon code is required" });
      }

      const coupon = await storage.getCouponByCode(code);

      if (!coupon) {
        return res.status(404).json({ message: "Coupon not found" });
      }

      res.json(coupon);
    } catch (error) {
      console.error("Error fetching coupon:", error);
      res.status(500).json({ message: "Failed to fetch coupon" });
    }
  });

  app.post("/api/coupons/apply", isAuthenticated, async (req, res) => {
    try {
      // Validate using Zod
      try {
        const validationSchema = z.object({
          couponId: z.number({
            required_error: "Coupon ID is required",
            invalid_type_error: "Coupon ID must be a number",
          }),
        });

        const validatedData = validationSchema.parse(req.body);

        const success = await storage.applyCoupon(validatedData.couponId);

        if (!success) {
          return res.status(400).json({ message: "Failed to apply coupon" });
        }

        res.json({ message: "Coupon applied successfully" });
      } catch (validationError) {
        if (validationError instanceof z.ZodError) {
          return res.status(400).json({
            message: validationError.errors[0].message,
          });
        }
        throw validationError;
      }
    } catch (error) {
      console.error("Error applying coupon:", error);
      res.status(500).json({ message: "Failed to apply coupon" });
    }
  });

  // Admin coupon routes
  app.get("/api/admin/coupons", isAdmin, async (req, res) => {
    try {
      const coupons = await storage.getCoupons();
      res.json(coupons);
    } catch (error) {
      console.error("Error fetching coupons:", error);
      res.status(500).json({ message: "Failed to fetch coupons" });
    }
  });

  app.get("/api/admin/coupons/:id", isAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const couponId = parseInt(id);

      if (isNaN(couponId)) {
        return res.status(400).json({ message: "Invalid coupon ID" });
      }

      const coupon = await storage.getCoupon(couponId);

      if (!coupon) {
        return res.status(404).json({ message: "Coupon not found" });
      }

      res.json(coupon);
    } catch (error) {
      console.error("Error fetching coupon:", error);
      res.status(500).json({ message: "Failed to fetch coupon" });
    }
  });

  app.post("/api/admin/coupons", isAdmin, async (req, res) => {
    try {
      const couponData = req.body;

      // Parse and validate the data using the insert schema
      try {
        const validatedData = insertCouponSchema.parse(couponData);

        // Check if coupon code already exists
        const existingCoupon = await storage.getCouponByCode(
          validatedData.code,
        );
        if (existingCoupon) {
          return res
            .status(400)
            .json({ message: "Coupon code already exists" });
        }

        const coupon = await storage.createCoupon(validatedData);
        res.status(201).json(coupon);
      } catch (validationError) {
        if (validationError instanceof z.ZodError) {
          return res.status(400).json({
            message: validationError.errors[0].message,
          });
        }
        throw validationError;
      }
    } catch (error) {
      console.error("Error creating coupon:", error);
      res.status(500).json({ message: "Failed to create coupon" });
    }
  });

  app.put("/api/admin/coupons/:id", isAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const couponId = parseInt(id);
      const couponData = req.body;

      if (isNaN(couponId)) {
        return res.status(400).json({ message: "Invalid coupon ID" });
      }

      // Check if coupon exists
      const existingCoupon = await storage.getCoupon(couponId);
      if (!existingCoupon) {
        return res.status(404).json({ message: "Coupon not found" });
      }

      try {
        // Parse and validate the data using the partial insert schema
        const validatedData = insertCouponSchema.partial().parse(couponData);

        // If updating code, check if it already exists
        if (validatedData.code && validatedData.code !== existingCoupon.code) {
          const codeExists = await storage.getCouponByCode(validatedData.code);
          if (codeExists) {
            return res
              .status(400)
              .json({ message: "Coupon code already exists" });
          }
        }

        const updatedCoupon = await storage.updateCoupon(
          couponId,
          validatedData,
        );
        res.json(updatedCoupon);
      } catch (validationError) {
        if (validationError instanceof z.ZodError) {
          return res.status(400).json({
            message: validationError.errors[0].message,
          });
        }
        throw validationError;
      }
    } catch (error) {
      console.error("Error updating coupon:", error);
      res.status(500).json({ message: "Failed to update coupon" });
    }
  });

  app.delete("/api/admin/coupons/:id", isAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const couponId = parseInt(id);

      if (isNaN(couponId)) {
        return res.status(400).json({ message: "Invalid coupon ID" });
      }

      const success = await storage.deleteCoupon(couponId);

      if (!success) {
        return res.status(404).json({ message: "Coupon not found" });
      }

      res.json({ message: "Coupon deleted successfully" });
    } catch (error) {
      console.error("Error deleting coupon:", error);
      res.status(500).json({ message: "Failed to delete coupon" });
    }
  });

  // Vendor routes
  app.get("/api/vendors", async (req, res) => {
    try {
      const vendors = await storage.getVendors();
      res.json(vendors);
    } catch (error) {
      console.error("Error fetching vendors:", error);
      res.status(500).json({ message: "Failed to fetch vendors" });
    }
  });

  app.get("/api/vendors/:slug", async (req, res) => {
    try {
      const vendor = await storage.getVendorBySlug(req.params.slug);
      if (!vendor) {
        return res.status(404).json({ message: "Vendor not found" });
      }
      res.json(vendor);
    } catch (error) {
      console.error("Error fetching vendor:", error);
      res.status(500).json({ message: "Failed to fetch vendor" });
    }
  });

  // Admin Vendor Routes
  app.get("/api/admin/vendors", isAdmin, async (req, res) => {
    try {
      const vendors = await storage.getVendors();
      res.json(vendors);
    } catch (error) {
      console.error("Error fetching vendors:", error);
      res.status(500).json({ message: "Failed to fetch vendors" });
    }
  });

  app.get("/api/admin/vendors/slug/:slug", isAdmin, async (req, res) => {
    try {
      const vendor = await storage.getVendorBySlug(req.params.slug);
      if (!vendor) {
        return res.status(404).json({ message: "Vendor not found" });
      }
      res.json(vendor);
    } catch (error) {
      console.error("Error fetching vendor by slug:", error);
      res.status(500).json({ message: "Failed to fetch vendor" });
    }
  });

  app.get("/api/admin/vendors/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid vendor ID" });
      }

      const vendor = await storage.getVendor(id);
      if (!vendor) {
        return res.status(404).json({ message: "Vendor not found" });
      }
      const user = await storage.getUserByEmail(vendor.email);

      res.json({
        ...vendor,
        username: user?.username,
        password: user?.password,
      });
    } catch (error) {
      console.error("Error fetching vendor by ID:", error);
      res.status(500).json({ message: "Failed to fetch vendor" });
    }
  });

  app.post("/api/admin/vendors", isAdmin, async (req, res) => {
    try {
      const { username, password, ...vendorData } = req.body;

      // Validate required fields for vendor user account
      if (!username || !password) {
        return res
          .status(400)
          .json({ message: "Username and password are required" });
      }

      // Check if username already exists
      const users = await storage.getUsers();
      const existingUser = users.find((user) => user.username === username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }

      // Auto-generate slug from vendor name if not provided
      if (!vendorData.slug && vendorData.name) {
        vendorData.slug = vendorData.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "");
      }

      // Parse and validate the vendor data using the insert schema
      const validatedVendorData = insertVendorSchema.parse(vendorData);

      // Create the vendor first
      const vendor = await storage.createVendor(validatedVendorData);

      // Create user account for the vendor
      const { hashPassword } = await import("./auth");
      const hashedPassword = await hashPassword(password);

      const vendorUser = await storage.createUser({
        username,
        password: hashedPassword,
        email: vendorData.email,
        role: "vendor",
      });

      res.status(201).json({
        vendor,
        message: "Vendor and user account created successfully",
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      console.error("Error creating vendor:", error);
      res.status(500).json({ message: "Failed to create vendor" });
    }
  });

  app.put("/api/admin/vendors/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid vendor ID" });
      }

      const vendor = await storage.getVendor(id);
      if (!vendor) {
        return res.status(404).json({ message: "Vendor not found" });
      }

      const vendorData = { ...req.body };
      // Parse and validate the data using the partial insert schema
      const validatedData = insertVendorSchema.partial().parse(vendorData);

      const updatedVendor = await storage.updateVendor(id, validatedData);

      // Also update the associated user account to maintain synchronization
      if (updatedVendor) {
        // Find the user account associated with this vendor
        const users = await storage.getUsers();
        const vendorUser = users.find(
          (u) => u.email === vendor.email || u.email === validatedData.email,
        );

        if (vendorUser) {
          const userUpdates: any = {};

          // Update email if changed
          if (validatedData.email && validatedData.email !== vendorUser.email) {
            userUpdates.email = validatedData.email;
          }

          // Update name if changed
          if (
            validatedData.name &&
            validatedData.name !== vendorUser.firstName
          ) {
            userUpdates.firstName = validatedData.name;
          }

          // Update other fields
          if (validatedData.phone) userUpdates.phone = validatedData.phone;
          if (validatedData.address)
            userUpdates.address = validatedData.address;
          if (validatedData.city) userUpdates.city = validatedData.city;
          if (validatedData.state) userUpdates.state = validatedData.state;
          if (validatedData.zipCode)
            userUpdates.zipCode = validatedData.zipCode;
          if (validatedData.country)
            userUpdates.country = validatedData.country;

          // Apply user updates if there are any
          if (Object.keys(userUpdates).length > 0) {
            await storage.updateUser(vendorUser.id, userUpdates);
            console.log(
              `User account synchronized with admin vendor update for: ${vendor.name} (ID: ${vendor.id})`,
            );
          }
        }
      }

      // Log the update for tracking purposes
      console.log(
        `Vendor profile updated by admin: ${vendor.name} (ID: ${vendor.id})`,
      );

      res.json(updatedVendor);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      console.error("Error updating vendor:", error);
      res.status(500).json({ message: "Failed to update vendor" });
    }
  });

  app.delete("/api/admin/vendors/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid vendor ID" });
      }

      const vendor = await storage.getVendor(id);
      if (!vendor) {
        return res.status(404).json({ message: "Vendor not found" });
      }

      const success = await storage.deleteVendor(id);
      if (success) {
        res.status(204).send();
      } else {
        res.status(500).json({ message: "Failed to delete vendor" });
      }
    } catch (error) {
      console.error("Error deleting vendor:", error);
      res.status(500).json({ message: "Failed to delete vendor" });
    }
  });

  // Payment Gateway Routes
  // Public endpoint for active payment gateways
  app.get("/api/payment-gateways", async (req, res) => {
    try {
      // Only return active payment gateways
      const paymentGateways = await storage.getActivePaymentGateways();

      // For security, filter out sensitive config data
      const safeGateways = paymentGateways.map((gateway) => ({
        id: gateway.id,
        name: gateway.name,
        type: gateway.type,
        isDefault: gateway.isDefault,
        // Only expose public keys, not secret keys
        publicConfig:
          gateway.type === "stripe"
            ? { publicKey: gateway.config.publicKey }
            : gateway.type === "paypal"
              ? { clientId: gateway.config.clientId }
              : gateway.type === "razorpay"
                ? { keyId: gateway.config.keyId }
                : gateway.type === "flutterwave"
                  ? { publicKey: gateway.config.publicKey }
                  : {},
      }));

      res.json(safeGateways);
    } catch (error) {
      console.error("Error fetching payment gateways:", error);
      res.status(500).json({ message: "Failed to fetch payment gateways" });
    }
  });

  app.get("/api/admin/payment-gateways", isAdmin, async (req, res) => {
    try {
      const paymentGateways = await storage.getPaymentGateways();
      res.json(paymentGateways);
    } catch (error) {
      console.error("Error fetching payment gateways:", error);
      res.status(500).json({ message: "Failed to fetch payment gateways" });
    }
  });

  app.get("/api/admin/payment-gateways/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid payment gateway ID" });
      }

      const paymentGateway = await storage.getPaymentGateway(id);
      if (!paymentGateway) {
        return res.status(404).json({ message: "Payment gateway not found" });
      }

      res.json(paymentGateway);
    } catch (error) {
      console.error("Error fetching payment gateway:", error);
      res.status(500).json({ message: "Failed to fetch payment gateway" });
    }
  });

  app.post("/api/admin/payment-gateways", isAdmin, async (req, res) => {
    try {
      const gatewayData = { ...req.body };

      // Parse and validate the data using the insert schema
      const validatedData = insertPaymentGatewaySchema.parse(gatewayData);

      const paymentGateway = await storage.createPaymentGateway(validatedData);
      res.status(201).json(paymentGateway);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      console.error("Error creating payment gateway:", error);
      res.status(500).json({ message: "Failed to create payment gateway" });
    }
  });

  app.put("/api/admin/payment-gateways/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid payment gateway ID" });
      }

      const paymentGateway = await storage.getPaymentGateway(id);
      if (!paymentGateway) {
        return res.status(404).json({ message: "Payment gateway not found" });
      }

      const gatewayData = { ...req.body };
      // Parse and validate the data using the partial insert schema
      const validatedData = insertPaymentGatewaySchema
        .partial()
        .parse(gatewayData);

      const updatedPaymentGateway = await storage.updatePaymentGateway(
        id,
        validatedData,
      );
      res.json(updatedPaymentGateway);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      console.error("Error updating payment gateway:", error);
      res.status(500).json({ message: "Failed to update payment gateway" });
    }
  });

  app.delete("/api/admin/payment-gateways/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid payment gateway ID" });
      }

      const paymentGateway = await storage.getPaymentGateway(id);
      if (!paymentGateway) {
        return res.status(404).json({ message: "Payment gateway not found" });
      }

      const success = await storage.deletePaymentGateway(id);
      if (success) {
        res.status(204).send();
      } else {
        res.status(500).json({ message: "Failed to delete payment gateway" });
      }
    } catch (error) {
      console.error("Error deleting payment gateway:", error);
      res.status(500).json({ message: "Failed to delete payment gateway" });
    }
  });

  app.post(
    "/api/admin/payment-gateways/:id/set-default",
    isAdmin,
    async (req, res) => {
      try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
          return res
            .status(400)
            .json({ message: "Invalid payment gateway ID" });
        }

        const paymentGateway = await storage.getPaymentGateway(id);
        if (!paymentGateway) {
          return res.status(404).json({ message: "Payment gateway not found" });
        }

        const success = await storage.setDefaultPaymentGateway(id);
        if (success) {
          res.json({ message: "Default payment gateway set successfully" });
        } else {
          res
            .status(500)
            .json({ message: "Failed to set default payment gateway" });
        }
      } catch (error) {
        console.error("Error setting default payment gateway:", error);
        res
          .status(500)
          .json({ message: "Failed to set default payment gateway" });
      }
    },
  );

  // Languages and Translations Endpoints
  // Get all languages
  app.get("/api/languages", async (req, res) => {
    try {
      const languages = await storage.getLanguages();
      res.json(languages);
    } catch (error) {
      console.error("Error fetching languages:", error);
      res.status(500).json({ message: "Failed to fetch languages" });
    }
  });

  // Get active language by code
  app.get("/api/languages/code/:code", async (req, res) => {
    try {
      const language = await storage.getLanguageByCode(req.params.code);
      if (!language) {
        return res.status(404).json({ message: "Language not found" });
      }
      res.json(language);
    } catch (error) {
      console.error(`Error fetching language ${req.params.code}:`, error);
      res.status(500).json({ message: "Failed to fetch language" });
    }
  });

  // Get default language
  app.get("/api/languages/default", async (req, res) => {
    try {
      const language = await storage.getDefaultLanguage();
      if (!language) {
        return res.status(404).json({ message: "No default language found" });
      }
      res.json(language);
    } catch (error) {
      console.error("Error fetching default language:", error);
      res.status(500).json({ message: "Failed to fetch default language" });
    }
  });

  // Get translations for a language
  app.get("/api/languages/:languageId/translations", async (req, res) => {
    try {
      const languageId = parseInt(req.params.languageId);
      const namespace = req.query.namespace as string;
      const translations = await storage.getTranslations(languageId, namespace);
      res.json(translations);
    } catch (error) {
      console.error(
        `Error fetching translations for language ${req.params.languageId}:`,
        error,
      );
      res.status(500).json({ message: "Failed to fetch translations" });
    }
  });

  // Admin routes for language management
  app.post("/api/admin/languages", isAdmin, async (req, res) => {
    try {
      const result = insertLanguageSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ errors: result.error.format() });
      }
      const newLanguage = await storage.createLanguage(result.data);
      res.status(201).json(newLanguage);
    } catch (error) {
      console.error("Error creating language:", error);
      res.status(500).json({ message: "Failed to create language" });
    }
  });
  // Get all languages
  app.get("/api/admin/languages", async (req, res) => {
    try {
      const languages = await storage.getLanguages();
      res.json(languages);
    } catch (error) {
      console.error("Error fetching languages:", error);
      res.status(500).json({ message: "Failed to fetch languages" });
    }
  });

  app.put("/api/admin/languages/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updatedLanguage = await storage.updateLanguage(id, req.body);
      if (!updatedLanguage) {
        return res.status(404).json({ message: "Language not found" });
      }
      res.json(updatedLanguage);
    } catch (error) {
      console.error(`Error updating language ${req.params.id}:`, error);
      res.status(500).json({ message: "Failed to update language" });
    }
  });

  app.delete("/api/admin/languages/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.deleteLanguage(id);
      if (!success) {
        return res
          .status(404)
          .json({ message: "Language not found or cannot be deleted" });
      }
      res.status(204).end();
    } catch (error) {
      console.error(`Error deleting language ${req.params.id}:`, error);
      res.status(500).json({ message: "Failed to delete language" });
    }
  });

  app.post(
    "/api/admin/languages/:id/set-default",
    isAdmin,
    async (req, res) => {
      try {
        const id = parseInt(req.params.id);
        const success = await storage.setDefaultLanguage(id);
        if (!success) {
          return res.status(404).json({ message: "Language not found" });
        }
        res.json({ success: true });
      } catch (error) {
        console.error(
          `Error setting default language ${req.params.id}:`,
          error,
        );
        res.status(500).json({ message: "Failed to set default language" });
      }
    },
  );

  // Admin vendor product approvals
  app.get("/api/admin/vendor-products", async (req, res) => {
    try {
      const products = await storage.getProducts();
      // Filter to show only vendor products (exclude admin-added products)
      const vendorProducts = products.filter(
        (product) => product.vendorId !== null,
      );
      console.log(
        `Found ${vendorProducts.length} vendor products for approval:`,
        vendorProducts.map((p) => ({
          id: p.id,
          name: p.name,
          status: p.approvalStatus,
        })),
      );
      res.json(vendorProducts);
    } catch (error) {
      console.error("Error fetching vendor products:", error);
      res.status(500).json({ message: "Failed to fetch vendor products" });
    }
  });

  // Update vendor product approval status
  app.patch(
    "/api/admin/vendor-products/:id",
    isAuthenticated,
    async (req, res) => {
      try {
        // Check if user is admin
        if (!req.user || req.user.role !== "admin") {
          return res.status(403).json({ message: "Admin access required" });
        }

        const productId = parseInt(req.params.id);
        const { approvalStatus, approvalNotes } = req.body;

        // Validate approval status
        const validStatuses = ["pending", "approved", "rejected"];
        if (!validStatuses.includes(approvalStatus)) {
          return res.status(400).json({ message: "Invalid approval status" });
        }

        const product = await storage.getProduct(productId);
        if (!product) {
          return res.status(404).json({ message: "Product not found" });
        }

        // Ensure this is a vendor product
        if (!product.vendorId) {
          return res
            .status(400)
            .json({ message: "This is not a vendor product" });
        }

        const updatedProduct = await storage.updateProduct(productId, {
          approvalStatus,
          approvalNotes,
        });

        if (!updatedProduct) {
          return res
            .status(500)
            .json({ message: "Failed to update product status" });
        }

        res.json(updatedProduct);
      } catch (error) {
        console.error("Error updating vendor product status:", error);
        res.status(500).json({ message: "Failed to update product status" });
      }
    },
  );

  // Translation management routes
  app.post(
    "/api/admin/languages/:languageId/translations",
    isAdmin,
    async (req, res) => {
      try {
        const languageId = parseInt(req.params.languageId);
        const translation = { ...req.body, languageId };
        const result = insertTranslationSchema.safeParse(translation);
        if (!result.success) {
          return res.status(400).json({ errors: result.error.format() });
        }
        const newTranslation = await storage.createTranslation(result.data);
        res.status(201).json(newTranslation);
      } catch (error) {
        console.error(
          `Error creating translation for language ${req.params.languageId}:`,
          error,
        );
        res.status(500).json({ message: "Failed to create translation" });
      }
    },
  );

  app.put("/api/admin/translations/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updatedTranslation = await storage.updateTranslation(id, req.body);
      if (!updatedTranslation) {
        return res.status(404).json({ message: "Translation not found" });
      }
      res.json(updatedTranslation);
    } catch (error) {
      console.error(`Error updating translation ${req.params.id}:`, error);
      res.status(500).json({ message: "Failed to update translation" });
    }
  });

  app.delete("/api/admin/translations/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.deleteTranslation(id);
      if (!success) {
        return res.status(404).json({ message: "Translation not found" });
      }
      res.status(204).end();
    } catch (error) {
      console.error(`Error deleting translation ${req.params.id}:`, error);
      res.status(500).json({ message: "Failed to delete translation" });
    }
  });

  app.post(
    "/api/admin/languages/:languageId/import",
    isAdmin,
    async (req, res) => {
      try {
        const languageId = parseInt(req.params.languageId);
        if (!Array.isArray(req.body)) {
          return res
            .status(400)
            .json({ message: "Request body must be an array of translations" });
        }
        const translations = await storage.importTranslations(
          languageId,
          req.body,
        );
        res.status(201).json(translations);
      } catch (error) {
        console.error(
          `Error importing translations for language ${req.params.languageId}:`,
          error,
        );
        res.status(500).json({ message: "Failed to import translations" });
      }
    },
  );

  // Payment Processing Endpoints
  // Initialize payment based on the selected payment method
  app.post("/api/payment/initialize", isAuthenticated, async (req, res) => {
    try {
      const { paymentMethod, amount, orderId } = req.body;

      if (!paymentMethod || !amount || !orderId) {
        return res.status(400).json({
          message: "Payment method, amount, and order ID are required",
        });
      }

      // Get the payment gateway configuration
      const paymentGateway =
        await storage.getPaymentGatewayByType(paymentMethod);

      if (!paymentGateway) {
        return res.status(404).json({
          message: `Payment gateway '${paymentMethod}' not found`,
        });
      }

      if (!paymentGateway.isActive) {
        return res.status(400).json({
          message: `Payment gateway '${paymentMethod}' is not active`,
        });
      }

      // Process based on gateway type
      if (paymentMethod === "stripe") {
        // Create a payment intent for Stripe
        const { default: Stripe } = await import("stripe");
        const stripe = new Stripe(paymentGateway.config.secretKey);

        const paymentIntent = await stripe.paymentIntents.create({
          amount: Math.round(amount * 100), // Convert to cents
          currency: "usd",
          metadata: { orderId },
        });

        return res.json({
          provider: "stripe",
          clientSecret: paymentIntent.client_secret,
        });
      } else if (paymentMethod === "paypal") {
        // Initialize PayPal payment
        return res.json({
          provider: "paypal",
          clientId: paymentGateway.config.clientId,
          orderId: orderId,
        });
      } else if (paymentMethod === "razorpay") {
        // Initialize Razorpay payment
        return res.json({
          provider: "razorpay",
          keyId: paymentGateway.config.keyId,
          orderId: orderId,
          amount: amount,
        });
      } else if (paymentMethod === "flutterwave") {
        // Initialize Flutterwave payment
        return res.json({
          provider: "flutterwave",
          publicKey: paymentGateway.config.publicKey,
          orderId: orderId,
        });
      } else if (paymentMethod === "cash_on_delivery") {
        // For COD, just mark the order as pending payment
        // Update the order status
        await storage.updateOrder(orderId, {
          paymentStatus: "pending",
          status: "processing",
        });

        return res.json({
          provider: "cash_on_delivery",
          success: true,
          message: "Order placed successfully with cash on delivery",
        });
      } else {
        return res.status(400).json({
          message: `Unsupported payment method: ${paymentMethod}`,
        });
      }
    } catch (error) {
      console.error("Error initializing payment:", error);
      res.status(500).json({ message: "Failed to initialize payment" });
    }
  });

  // Webhook to handle payment status updates from payment gateways
  app.post("/api/payment/webhook/:provider", async (req, res) => {
    try {
      const { provider } = req.params;
      const eventData = req.body;

      // Get the payment gateway configuration
      const paymentGateway = await storage.getPaymentGatewayByType(provider);

      if (!paymentGateway) {
        return res
          .status(404)
          .json({ message: `Payment gateway '${provider}' not found` });
      }

      // Process webhook based on provider
      if (provider === "stripe") {
        // Validate Stripe signature
        const { default: Stripe } = await import("stripe");
        const stripe = new Stripe(paymentGateway.config.secretKey);
        const webhookSecret = paymentGateway.config.webhookSecret;

        try {
          const event = stripe.webhooks.constructEvent(
            req.body,
            req.headers["stripe-signature"],
            webhookSecret,
          );

          // Handle the event
          if (event.type === "payment_intent.succeeded") {
            const paymentIntent = event.data.object;
            const orderId = paymentIntent.metadata.orderId;

            // Update order status to paid and process vendor earnings
            await processPaymentCompletion(parseInt(orderId), {
              paymentMethod: "stripe",
              transactionId: paymentIntent.id,
              amount: paymentIntent.amount / 100, // Convert from cents
              currency: paymentIntent.currency,
              status: paymentIntent.status,
            });
          }

          res.json({ received: true });
        } catch (err) {
          console.error("Stripe webhook error:", err);
          return res.status(400).send(`Webhook Error: ${err.message}`);
        }
      } else if (provider === "paypal") {
        // Validate PayPal webhook
        // Implementation depends on PayPal SDK
        res.json({ received: true });
      } else if (provider === "razorpay" || provider === "flutterwave") {
        // Handle other providers' webhooks
        res.json({ received: true });
      } else {
        return res
          .status(400)
          .json({ message: `Unsupported provider: ${provider}` });
      }
    } catch (error) {
      console.error("Error processing payment webhook:", error);
      res.status(500).json({ message: "Failed to process payment webhook" });
    }
  });

  // Verify payment status
  app.get("/api/payment/status/:orderId", isAuthenticated, async (req, res) => {
    try {
      const orderId = parseInt(req.params.orderId);

      if (isNaN(orderId)) {
        return res.status(400).json({ message: "Invalid order ID" });
      }

      const order = await storage.getOrder(orderId);

      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }

      // Check if the order belongs to the current user
      if (order.userId !== req.user.id) {
        return res
          .status(403)
          .json({ message: "You do not have permission to view this order" });
      }

      res.json({
        orderId: order.id,
        paymentStatus: order.paymentStatus,
        orderStatus: order.status,
      });
    } catch (error) {
      console.error("Error checking payment status:", error);
      res.status(500).json({ message: "Failed to check payment status" });
    }
  });

  // Manual payment completion endpoint for testing (admin only)
  app.post(
    "/api/admin/orders/:id/complete-payment",
    isAdmin,
    async (req, res) => {
      try {
        const orderId = parseInt(req.params.id);
        const { paymentMethod = "manual", transactionId } = req.body;

        if (isNaN(orderId)) {
          return res.status(400).json({ message: "Invalid order ID" });
        }

        const order = await storage.getOrder(orderId);
        if (!order) {
          return res.status(404).json({ message: "Order not found" });
        }

        if (order.paymentStatus === "paid") {
          return res.status(400).json({ message: "Order is already paid" });
        }

        // Process payment completion
        await processPaymentCompletion(orderId, {
          paymentMethod,
          transactionId: transactionId || `manual_${Date.now()}`,
          amount: order.total,
          status: "completed",
        });

        res.json({
          message: "Payment completed successfully",
          orderId: orderId,
          paymentStatus: "paid",
        });
      } catch (error) {
        console.error("Error completing payment manually:", error);
        res.status(500).json({ message: "Failed to complete payment" });
      }
    },
  );

  // Bulk mark orders as shipped endpoint
  app.post("/api/admin/orders/bulk-mark-shipped", isAdmin, async (req, res) => {
    try {
      const { orderIds } = req.body;

      if (!Array.isArray(orderIds) || orderIds.length === 0) {
        return res.status(400).json({ message: "Order IDs array is required" });
      }

      const results = [];
      const errors = [];

      for (const orderId of orderIds) {
        try {
          const order = await storage.getOrder(orderId);
          if (!order) {
            errors.push({ orderId, error: "Order not found" });
            continue;
          }

          // Update order status to shipped
          const updatedOrder = await storage.updateOrder(orderId, {
            status: "Shipped",
          });

          if (updatedOrder) {
            results.push({ orderId, status: "success" });

            // Create shipment record if it doesn't exist
            try {
              const existingShipment = await db
                .select()
                .from(orderShipments)
                .where(eq(orderShipments.orderId, orderId))
                .limit(1);

              if (existingShipment.length === 0) {
                // Get default shipping carrier and method
                const [defaultCarrier] = await db
                  .select()
                  .from(shippingCarriers)
                  .where(eq(shippingCarriers.isActive, true))
                  .limit(1);

                const [defaultMethod] = await db
                  .select()
                  .from(shippingMethods)
                  .where(eq(shippingMethods.isActive, true))
                  .limit(1);

                // Create shipment record
                await db.insert(orderShipments).values({
                  orderId: orderId,
                  vendorId: null, // Admin shipment
                  status: "shipped",
                  shippingCost: order.shipping || 0,
                  weight: null,
                  dimensions: null,
                  carrierId: defaultCarrier?.id || 1,
                  methodId: defaultMethod?.id || 1,
                  trackingNumber: null,
                  shippedAt: new Date(),
                  estimatedDeliveryAt: null,
                  deliveredAt: null,
                  notes: "Bulk marked as shipped by admin",
                  createdAt: new Date(),
                  updatedAt: new Date(),
                });
              }
            } catch (shipmentError) {
              console.error(
                `Failed to create shipment for order ${orderId}:`,
                shipmentError,
              );
            }
          } else {
            errors.push({ orderId, error: "Failed to update order" });
          }
        } catch (error) {
          console.error(`Error processing order ${orderId}:`, error);
          errors.push({ orderId, error: error.message });
        }
      }

      res.json({
        message: `Successfully marked ${results.length} orders as shipped`,
        success: results,
        errors: errors,
        totalProcessed: orderIds.length,
        successCount: results.length,
        errorCount: errors.length,
      });
    } catch (error) {
      console.error("Error in bulk mark as shipped:", error);
      res.status(500).json({ message: "Failed to mark orders as shipped" });
    }
  });

  // Site Settings Routes
  // Get all site settings
  app.get("/api/settings", async (req, res) => {
    try {
      const settings = await storage.getAllSiteSettings();
      res.json(settings);
    } catch (error) {
      console.error("Error fetching site settings:", error);
      res.status(500).json({ message: "Failed to fetch site settings" });
    }
  });

  // Get site setting by key
  app.get("/api/settings/:key", async (req, res) => {
    try {
      const setting = await storage.getSiteSettings(req.params.key);
      if (!setting) {
        return res.status(404).json({ message: "Setting not found" });
      }
      res.json(setting);
    } catch (error) {
      console.error("Error fetching site setting:", error);
      res.status(500).json({ message: "Failed to fetch site setting" });
    }
  });

  // Update site setting (admin only)
  app.put("/api/admin/settings/:key", isAdmin, async (req, res) => {
    try {
      const { key } = req.params;
      const { value } = req.body;

      if (!value) {
        return res.status(400).json({ message: "Value is required" });
      }

      const updatedSetting = await storage.updateSiteSettings(key, value);
      res.json(updatedSetting);
    } catch (error) {
      console.error("Error updating site setting:", error);
      res.status(500).json({ message: "Failed to update site setting" });
    }
  });

  // Vendor Dashboard API Routes

  // Get vendor's products
  app.get("/api/vendor/products", isVendor, async (req, res) => {
    try {
      const user = req.user;

      // Find vendor profile by email using efficient method
      const vendor = await storage.getVendorByEmail(user.email);

      if (!vendor) {
        return res.status(404).json({ message: "Vendor profile not found" });
      }

      // Get products for this vendor using vendor ID filter
      const vendorProducts = await storage.getProducts({
        vendorId: vendor.id,
        includeAllStatuses: true,
      });

      res.json(vendorProducts);
    } catch (error) {
      console.error("Error fetching vendor products:", error);
      res.status(500).json({ message: "Failed to fetch vendor products" });
    }
  });

  // Get vendor profile
  app.get("/api/vendor/profile", isVendor, async (req, res) => {
    try {
      const user = req.user;

      // Find vendor profile by email using efficient method
      const vendor = await storage.getVendorByEmail(user.email);

      if (!vendor) {
        return res.status(404).json({ message: "Vendor profile not found" });
      }

      res.json(vendor);
    } catch (error) {
      console.error("Error fetching vendor profile:", error);
      res.status(500).json({ message: "Failed to fetch vendor profile" });
    }
  });

  // Update vendor profile
  app.put("/api/vendor/profile", isVendor, async (req, res) => {
    try {
      const user = req.user;

      if (!user) {
        return res.status(401).json({ message: "Authentication required" });
      }

      // Find vendor profile by email
      const vendors = await storage.getVendors();
      const vendor = vendors.find((v) => v.email === user.email);

      if (!vendor) {
        return res.status(404).json({ message: "Vendor profile not found" });
      }

      const vendorData = { ...req.body };

      try {
        const validatedData = insertVendorSchema.partial().parse(vendorData);

        // Update vendor profile
        const updatedVendor = await storage.updateVendor(
          vendor.id,
          validatedData,
        );

        // Also update the associated user account if email or name changes
        const userUpdates: any = {};
        if (validatedData.email && validatedData.email !== user.email) {
          userUpdates.email = validatedData.email;
        }

        // If the vendor updates their name, update the user's firstName
        if (validatedData.name) {
          userUpdates.firstName = validatedData.name;
        }

        // Update phone in user account if provided
        if (validatedData.phone) {
          userUpdates.phone = validatedData.phone;
        }

        // Update address fields in user account
        if (validatedData.address) userUpdates.address = validatedData.address;
        if (validatedData.city) userUpdates.city = validatedData.city;
        if (validatedData.state) userUpdates.state = validatedData.state;
        if (validatedData.zipCode) userUpdates.zipCode = validatedData.zipCode;
        if (validatedData.country) userUpdates.country = validatedData.country;

        // Update user account if there are changes
        if (Object.keys(userUpdates).length > 0) {
          await storage.updateUser(user.id, userUpdates);
          console.log(
            `User account synchronized with vendor profile updates for vendor: ${vendor.name} (ID: ${vendor.id})`,
          );
        }

        // Log the update for admin tracking
        console.log(
          `Vendor profile updated by vendor: ${vendor.name} (ID: ${vendor.id})`,
        );

        res.json(updatedVendor);
      } catch (validationError) {
        if (validationError instanceof z.ZodError) {
          return res.status(400).json({
            message: "Validation error",
            errors: validationError.errors,
          });
        }
        throw validationError;
      }
    } catch (error) {
      console.error("Error updating vendor profile:", error);
      res.status(500).json({ message: "Failed to update vendor profile" });
    }
  });

  // Add a product as a vendor
  app.post("/api/vendor/products", isVendor, async (req, res) => {
    try {
      const {
        generateSlug,
        generateUniqueSlug,
        generateMetaTitle,
        generateMetaDescription,
      } = await import("../shared/utils");
      const user = req.user;

      // Find vendor profile by email
      const vendors = await storage.getVendors();
      const vendor = vendors.find((v) => v.email === user.email);

      if (!vendor) {
        return res.status(404).json({ message: "Vendor profile not found" });
      }

      let productData = {
        ...req.body,
        vendorId: vendor.id,
        approvalStatus: "pending", // Set new vendor products to pending approval
      };

      // Auto-generate slug if not provided
      if (!productData.slug && productData.name) {
        const baseSlug = generateSlug(productData.name);
        // Get existing slugs to ensure uniqueness
        const existingProducts = await storage.getProducts();
        const existingSlugs = existingProducts.map((p: any) => p.slug);
        productData.slug = generateUniqueSlug(baseSlug, existingSlugs);
      }

      // Auto-generate meta title if not provided
      if (!productData.metaTitle && productData.name) {
        let categoryName;
        if (productData.categoryId) {
          const category = await storage.getCategory(productData.categoryId);
          categoryName = category?.name;
        }
        productData.metaTitle = generateMetaTitle(
          productData.name,
          categoryName,
        );
      }

      // Auto-generate meta description if not provided
      if (!productData.metaDescription && productData.name) {
        productData.metaDescription = generateMetaDescription(
          productData.name,
          productData.description,
          productData.price,
        );
      }

      const validatedData = insertProductSchema.parse(productData);

      const product = await storage.createProduct(validatedData);
      res.status(201).json(product);
    } catch (error) {
      console.error("Error creating product:", error);
      res.status(500).json({ message: "Failed to create product" });
    }
  });

  // Update a product as a vendor
  app.put("/api/vendor/products/:id", isVendor, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid product ID" });
      }

      const user = req.user;

      // Find vendor profile by email
      const vendors = await storage.getVendors();
      const vendor = vendors.find((v) => v.email === user.email);

      if (!vendor) {
        return res.status(404).json({ message: "Vendor profile not found" });
      }

      // Get the product to verify ownership
      const product = await storage.getProduct(id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }

      // Verify the product belongs to this vendor
      if (product.vendorId !== vendor.id) {
        return res
          .status(403)
          .json({ message: "Not authorized to update this product" });
      }

      let productData = { ...req.body };

      try {
        console.log("FORM DATA ", productData);

        // Handle variants if present
        if (productData.variants && Array.isArray(productData.variants)) {
          console.log(
            "Variants data:",
            productData.variants,
            typeof productData.variants,
          );

          // Format variants for database storage
          const variantsToInsert = productData.variants.map((variant: any) => {
            const variantPrice =
              parseFloat(variant.price) || parseFloat(productData.price) || 0;
            const variantStock = parseInt(variant.stock) || 0;
            const variantSku = variant.sku || "";
            const variantSize = variant.size || "";
            const variantColor = variant.color || "";
            const variantImages = Array.isArray(variant.images)
              ? variant.images
              : [];

            return {
              productId: id,
              name: variantColor || "Default",
              price: variantPrice,
              stock: variantStock,
              sku: variantSku,
              size: variantSize,
              color: variantColor,
              images: variantImages,
              options: [
                variantSize,
                variantPrice.toString(),
                variantStock.toString(),
                variantSku,
              ],
            };
          });

          console.log("Inserting variants:", variantsToInsert);

          // Delete existing variants for this product
          await db
            .delete(productVariants)
            .where(eq(productVariants.productId, id));

          // Insert new variants
          if (variantsToInsert.length > 0) {
            const insertedVariants = await db
              .insert(productVariants)
              .values(variantsToInsert)
              .returning();
            console.log(
              "Successfully inserted variants for product:",
              id,
              "Data:",
              insertedVariants,
            );
          }
        }

        // Parse and validate the data
        const validatedData = insertProductSchema.partial().parse(productData);

        const updatedProduct = await storage.updateProduct(id, validatedData);
        res.json(updatedProduct);
      } catch (dbError) {
        if (dbError.message && dbError.message.includes("column")) {
          console.warn(
            "Database schema issue detected, removing non-essential fields",
          );
          // Fallback to minimal update when schema issues occur
          const minimalProductData = {
            name: productData.name,
            slug: productData.slug,
            price: productData.price,
            description: productData.description || null,
            categoryId: productData.categoryId || null,
            stock: productData.stock || 0,
            images: productData.images || [],
            featured: productData.featured || false,
            isNew: productData.isNew || false,
            comparePrice: productData.comparePrice || null,
            sku: productData.sku || null,
          };

          const updatedProduct = await storage.updateProduct(
            id,
            minimalProductData,
          );
          res.json(updatedProduct);
        } else {
          throw dbError;
        }
      }
    } catch (error) {
      console.error("Error updating product:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      res.status(500).json({ message: "Failed to update product" });
    }
  });

  // Delete a product as a vendor
  app.delete("/api/vendor/products/:id", isVendor, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid product ID" });
      }

      const user = req.user;

      // Find vendor profile by email
      const vendors = await storage.getVendors();
      const vendor = vendors.find((v) => v.email === user.email);

      if (!vendor) {
        return res.status(404).json({ message: "Vendor profile not found" });
      }

      // Get the product to verify ownership
      const product = await storage.getProduct(id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }

      // Verify the product belongs to this vendor
      if (product.vendorId !== vendor.id) {
        return res
          .status(403)
          .json({ message: "Not authorized to delete this product" });
      }

      const isDeleted = await storage.deleteProduct(id);
      if (!isDeleted) {
        return res.status(500).json({ message: "Failed to delete product" });
      }

      res.status(204).send();
    } catch (error) {
      console.error("Error deleting product:", error);
      res.status(500).json({ message: "Failed to delete product" });
    }
  });

  // Re-request approval for a product
  app.post(
    "/api/vendor/products/:id/request-approval",
    isVendor,
    async (req, res) => {
      try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
          return res.status(400).json({ message: "Invalid product ID" });
        }

        const user = req.user;

        // Find vendor profile by email
        const vendors = await storage.getVendors();
        const vendor = vendors.find((v) => v.email === user.email);

        if (!vendor) {
          return res.status(404).json({ message: "Vendor profile not found" });
        }

        // Get the product to verify ownership
        const product = await storage.getProduct(id);
        if (!product) {
          return res.status(404).json({ message: "Product not found" });
        }

        // Verify the product belongs to this vendor
        if (product.vendorId !== vendor.id) {
          return res
            .status(403)
            .json({ message: "Not authorized to update this product" });
        }

        // Only allow re-request for rejected products
        if (product.approvalStatus !== "rejected") {
          return res.status(400).json({
            message: "Only rejected products can be re-submitted for approval",
          });
        }

        // Update product status to pending and clear rejection notes
        const updatedProduct = await storage.updateProduct(id, {
          approvalStatus: "pending",
          approvalNotes: null, // Clear previous rejection reason
        });

        console.log(
          `Product ${id} re-submitted for approval by vendor ${vendor.id}`,
        );
        res.json(updatedProduct);
      } catch (error) {
        console.error("Error re-requesting approval:", error);
        res.status(500).json({ message: "Failed to request approval" });
      }
    },
  );

  // Get vendor's orders
  app.get("/api/vendor/orders", isVendor, async (req, res) => {
    try {
      const user = req.user!;

      // Find vendor profile by email
      const vendors = await storage.getVendors();
      const vendor = vendors.find((v) => v.email === user.email);

      if (!vendor) {
        return res.status(404).json({ message: "Vendor profile not found" });
      }

      // Get all orders with customer information
      const allOrders = await storage.getOrders();
      const vendorProducts = await storage.getProducts();
      const vendorProductIds = vendorProducts
        .filter((product) => product.vendorId === vendor.id)
        .map((product) => product.id);

      // Get all order items
      const vendorOrders = [];

      for (const order of allOrders) {
        const orderItems = await storage.getOrderItems(order.id);
        const hasVendorProduct = orderItems.some((item) =>
          vendorProductIds.includes(item.productId),
        );

        if (hasVendorProduct) {
          // Get customer information for this order
          const customer = await storage.getUser(order.userId);

          // Filter only items from this vendor and include product names
          const vendorItems = orderItems.filter((item) =>
            vendorProductIds.includes(item.productId),
          );

          // Add product names to items
          const itemsWithProducts = await Promise.all(
            vendorItems.map(async (item) => {
              const product = await storage.getProduct(item.productId);
              return {
                ...item,
                productName: product?.name || "Unknown Product",
              };
            }),
          );

          vendorOrders.push({
            ...order,
            customerName: customer
              ? `${customer.firstName || ""} ${customer.lastName || ""}`.trim() ||
              customer.username
              : "Unknown Customer",
            customerEmail: customer ? customer.email : "No email",
            customerFirstName: customer?.firstName,
            customerLastName: customer?.lastName,
            items: itemsWithProducts,
          });
        }
      }

      res.json(vendorOrders);
    } catch (error) {
      console.error("Error fetching vendor orders:", error);
      res.status(500).json({ message: "Failed to fetch vendor orders" });
    }
  });

  // Get specific vendor order details
  app.get("/api/vendor/orders/:id", isVendor, async (req, res) => {
    try {
      const orderId = parseInt(req.params.id);
      const user = req.user;

      // Find vendor profile by email
      const vendors = await storage.getVendors();
      const vendor = vendors.find((v) => v.email === user.email);

      if (!vendor) {
        return res.status(404).json({ message: "Vendor profile not found" });
      }

      // Get the specific order
      const order = await storage.getOrder(orderId);

      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }

      // Get vendor's products
      const vendorProducts = await storage.getProducts();
      const vendorProductIds = vendorProducts
        .filter((product) => product.vendorId === vendor.id)
        .map((product) => product.id);

      // Get order items for this order
      const orderItems = await storage.getOrderItems(orderId);
      const vendorItems = orderItems.filter((item) =>
        vendorProductIds.includes(item.productId),
      );

      // Check if vendor has any items in this order
      if (vendorItems.length === 0) {
        return res
          .status(403)
          .json({ message: "You don't have permission to view this order" });
      }

      res.json({
        ...order,
        items: vendorItems,
      });
    } catch (error) {
      console.error("Error fetching vendor order details:", error);
      res.status(500).json({ message: "Failed to fetch vendor order details" });
    }
  });

  // Get specific vendor order items
  app.get("/api/vendor/orders/:id/items", isVendor, async (req, res) => {
    try {
      const orderId = parseInt(req.params.id);
      const user = req.user;

      // Find vendor profile by email
      const vendors = await storage.getVendors();
      const vendor = vendors.find((v) => v.email === user.email);

      if (!vendor) {
        return res.status(404).json({ message: "Vendor profile not found" });
      }

      // Get vendor's products
      const vendorProducts = await storage.getProducts();
      const vendorProductIds = vendorProducts
        .filter((product) => product.vendorId === vendor.id)
        .map((product) => product.id);

      // Get order items for this order
      const orderItems = await storage.getOrderItems(orderId);
      const vendorItems = orderItems.filter((item) =>
        vendorProductIds.includes(item.productId),
      );

      // Get product details for each item
      const itemsWithProducts = await Promise.all(
        vendorItems.map(async (item) => {
          const product = await storage.getProduct(item.productId);
          return {
            ...item,
            product,
          };
        }),
      );

      res.json(itemsWithProducts);
    } catch (error) {
      console.error("Error fetching vendor order items:", error);
      res.status(500).json({ message: "Failed to fetch vendor order items" });
    }
  });

  // Update vendor order status
  app.patch("/api/vendor/orders/:id", isVendor, async (req, res) => {
    try {
      const orderId = parseInt(req.params.id);
      const { status } = req.body;
      const user = req.user;

      if (!status) {
        return res.status(400).json({ message: "Status is required" });
      }

      // Validate status
      const validStatuses = [
        "Order Placed",
        "Processing",
        "Shipped",
        "Out for Delivery",
        "Delivered",
      ];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }

      // Find vendor profile by email
      const vendors = await storage.getVendors();
      const vendor = vendors.find((v) => v.email === user.email);

      if (!vendor) {
        return res.status(404).json({ message: "Vendor profile not found" });
      }

      // Get the specific order
      const order = await storage.getOrder(orderId);

      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }

      // Get vendor's products
      const vendorProducts = await storage.getProducts();
      const vendorProductIds = vendorProducts
        .filter((product) => product.vendorId === vendor.id)
        .map((product) => product.id);

      // Get order items for this order
      const orderItems = await storage.getOrderItems(orderId);
      const vendorItems = orderItems.filter((item) =>
        vendorProductIds.includes(item.productId),
      );

      // Check if vendor has any items in this order
      if (vendorItems.length === 0) {
        return res
          .status(403)
          .json({ message: "You don't have permission to update this order" });
      }

      // Update order status
      console.log(
        `Updating order ${orderId} status from ${order.status} to ${status}`,
      );
      const updatedOrder = await storage.updateOrder(orderId, { status });

      if (!updatedOrder) {
        console.error(`Failed to update order ${orderId} status`);
        return res
          .status(500)
          .json({ message: "Failed to update order status" });
      }

      // If status is changed to "shipped", create a shipment record for vendor shipping module
      if (status === "shipped" && order.status !== "shipped") {
        try {
          console.log(
            `Creating shipment record for order ${orderId} vendor ${vendor.id}`,
          );

          // Check if shipment already exists
          const existingShipment = await db
            .select()
            .from(orderShipments)
            .where(
              and(
                eq(orderShipments.orderId, orderId),
                eq(orderShipments.vendorId, vendor.id),
              ),
            )
            .limit(1);

          if (existingShipment.length === 0) {
            // Get default shipping carrier and method from database
            const [defaultCarrier] = await db
              .select()
              .from(shippingCarriers)
              .where(eq(shippingCarriers.isActive, true))
              .limit(1);

            const [defaultMethod] = await db
              .select()
              .from(shippingMethods)
              .where(eq(shippingMethods.isActive, true))
              .limit(1);

            // Create new shipment record
            const [newShipment] = await db
              .insert(orderShipments)
              .values({
                orderId: orderId,
                vendorId: vendor.id,
                status: "processing",
                shippingCost: 0,
                weight: null,
                dimensions: null,
                carrierId: defaultCarrier?.id || 1,
                methodId: defaultMethod?.id || 1,
                trackingNumber: null,
                shippedAt: null,
                estimatedDeliveryAt: null,
                deliveredAt: null,
                notes: null,
                createdAt: new Date(),
                updatedAt: new Date(),
              })
              .returning();

            console.log(
              `Created shipment record ${newShipment.id} for order ${orderId}`,
            );

            // Create shipment items for each order item
            for (const item of vendorItems) {
              await db.insert(shipmentItems).values({
                shipmentId: newShipment.id,
                orderItemId: item.id,
                quantity: item.quantity,
              });
            }

            console.log(
              `Created shipment items for shipment ${newShipment.id}`,
            );
          }
        } catch (shipmentError) {
          console.error(
            `Failed to create shipment for order ${orderId}:`,
            shipmentError,
          );
          // Don't fail the main request, just log the error
        }
      }

      // Update vendor earnings status when order is delivered
      if (status === "Delivered" && order.status !== "Delivered") {
        console.log(
          `Order ${orderId} delivered, updating vendor earnings status to available...`,
        );

        // Get order items to update vendor earnings
        const orderItems = await storage.getOrderItems(orderId);

        for (const item of orderItems) {
          // Get product details to find vendor
          const product = await storage.getProduct(item.productId);

          if (product && product.vendorId === vendor.id) {
            // Update vendor earning status to available
            const updated = await storage.updateVendorEarningStatus(
              orderId,
              product.vendorId,
              item.productId,
              "available",
            );
            console.log(
              `Updated vendor earning status to available for order ${orderId}, vendor ${product.vendorId}, product ${item.productId}. Success: ${updated}`,
            );
          }
        }
      }

      // Order status is now synchronized across all interfaces
      // The main order status has been updated and will be reflected everywhere
      console.log(
        `Order status synchronization completed for order ${orderId}`,
      );

      // Force cache invalidation and verify status consistency
      const verificationOrder = await storage.getOrder(orderId);
      console.log(
        `Order ${orderId} status successfully updated to ${updatedOrder.status}. Verification: ${verificationOrder?.status}`,
      );

      // Ensure response reflects actual database state
      res.json({
        ...verificationOrder,
        items: vendorItems,
      });
    } catch (error) {
      console.error("Error updating vendor order status:", error);
      res.status(500).json({ message: "Failed to update order status" });
    }
  });

  // Vendor Payment Routes
  app.post("/api/vendor/payouts", isVendor, async (req, res) => {
    try {
      const { amount } = req.body;
      const vendorId = req.user.id;

      if (!amount || amount <= 0) {
        return res.status(400).json({ message: "Invalid payout amount" });
      }

      // Simulate payout request creation
      const payout = {
        id: Date.now(),
        vendorId,
        amount,
        status: "pending",
        requestedAt: new Date(),
        processingFee: amount * 0.03, // 3% processing fee
        netAmount: amount * 0.97,
      };

      res.status(201).json({
        message: "Payout request submitted successfully",
        payout,
      });
    } catch (error) {
      console.error("Error requesting payout:", error);
      res.status(500).json({ message: "Failed to request payout" });
    }
  });

  app.put("/api/vendor/payment-method", isVendor, async (req, res) => {
    try {
      const { paymentMethod } = req.body;
      const vendorId = req.user.id;

      if (!paymentMethod || !paymentMethod.type) {
        return res.status(400).json({ message: "Invalid payment method data" });
      }

      // Find vendor profile by email
      const vendors = await storage.getVendors();
      const vendor = vendors.find((v) => v.email === req.user.email);

      if (!vendor) {
        return res.status(404).json({ message: "Vendor profile not found" });
      }

      // Update vendor payment method (store as website field temporarily)
      const updatedProfile = await storage.updateVendor(vendor.id, {
        website: JSON.stringify(paymentMethod),
      });

      res.json({
        message: "Payment method updated successfully",
        paymentMethod: paymentMethod,
      });
    } catch (error) {
      console.error("Error updating payment method:", error);
      res.status(500).json({ message: "Failed to update payment method" });
    }
  });

  app.put("/api/vendor/payout-schedule", isVendor, async (req, res) => {
    try {
      const { schedule } = req.body;
      const vendorId = req.user.id;

      if (!schedule || !schedule.frequency) {
        return res.status(400).json({ message: "Invalid schedule data" });
      }

      // Find vendor profile by email
      const vendors = await storage.getVendors();
      const vendor = vendors.find((v) => v.email === req.user.email);

      if (!vendor) {
        return res.status(404).json({ message: "Vendor profile not found" });
      }

      // Update vendor payout schedule (store as description field temporarily)
      const updatedProfile = await storage.updateVendor(vendor.id, {
        description: JSON.stringify(schedule),
      });

      res.json({
        message: "Payout schedule updated successfully",
        schedule: schedule,
      });
    } catch (error) {
      console.error("Error updating payout schedule:", error);
      res.status(500).json({ message: "Failed to update payout schedule" });
    }
  });

  app.put("/api/vendor/payment-options", isVendor, async (req, res) => {
    try {
      const { options } = req.body;
      const vendorId = req.user.id;

      if (!options) {
        return res
          .status(400)
          .json({ message: "Invalid payment options data" });
      }

      // Find vendor profile by email
      const vendors = await storage.getVendors();
      const vendor = vendors.find((v) => v.email === req.user.email);

      if (!vendor) {
        return res.status(404).json({ message: "Vendor profile not found" });
      }

      // Update vendor payment options (store in a dedicated field or extend schema)
      // For now, we'll store it as a JSON string in the business_type field
      const updatedProfile = await storage.updateVendor(vendor.id, {
        business_type: JSON.stringify(options),
      });

      res.json({
        message: "Payment options updated successfully",
        options: options,
      });
    } catch (error) {
      console.error("Error updating payment options:", error);
      res.status(500).json({ message: "Failed to update payment options" });
    }
  });

  // Update order shipping details
  app.put("/api/vendor/orders/:id/shipping", isVendor, async (req, res) => {
    const orderId = parseInt(req.params.id);
    console.log("=== SHIPPING UPDATE START ===");
    console.log("Order ID:", orderId);
    console.log("Request body:", req.body);

    try {
      // Simple validation and update
      const updateData: any = {};
      if (req.body.trackingNumber)
        updateData.trackingNumber = String(req.body.trackingNumber);
      if (req.body.shippingMethod)
        updateData.shippingMethod = String(req.body.shippingMethod);
      if (req.body.status) updateData.status = String(req.body.status);
      if (req.body.estimatedDelivery)
        updateData.estimatedDelivery = String(req.body.estimatedDelivery);

      console.log("Clean update data:", updateData);

      // Update the order
      await storage.updateOrder(orderId, updateData);

      console.log("=== UPDATE SUCCESSFUL ===");

      // Send simple success response
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end('{"success":true,"message":"Updated successfully"}');
    } catch (error) {
      console.error("=== UPDATE FAILED ===", error);
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end('{"success":false,"message":"Update failed"}');
    }
  });

  // Vendor customer management endpoints
  app.get("/api/vendor/customers", isVendor, async (req, res) => {
    try {
      // Find vendor profile by email
      const vendors = await storage.getVendors();
      const vendor = vendors.find((v) => v.email === req.user!.email);

      if (!vendor) {
        console.log(`Vendor not found for email: ${req.user!.email}`);
        console.log(
          `Available vendors:`,
          vendors.map((v) => ({ id: v.id, email: v.email })),
        );
        return res.status(404).json({ message: "Vendor profile not found" });
      }

      console.log(`Found vendor: ${vendor.id} for email: ${vendor.email}`);
      // Get all customers who have ordered from this vendor
      const customers = await storage.getVendorCustomers(vendor.id);
      console.log(
        `Fetched ${customers.length} customers for vendor ${vendor.id}`,
      );
      res.json(customers);
    } catch (error) {
      console.error("Error fetching vendor customers:", error);
      res.status(500).json({ message: "Failed to fetch customers" });
    }
  });

  // Vendor reviews management endpoints
  app.get("/api/vendor/reviews", isVendor, async (req, res) => {
    try {
      // Find vendor profile by email
      const vendors = await storage.getVendors();
      const vendor = vendors.find((v) => v.email === req.user!.email);

      if (!vendor) {
        console.log(`Vendor not found for email: ${req.user!.email}`);
        console.log(
          `Available vendors:`,
          vendors.map((v) => ({ id: v.id, email: v.email })),
        );
        return res.status(404).json({ message: "Vendor profile not found" });
      }

      console.log(`Found vendor: ${vendor.id} for email: ${vendor.email}`);
      // Get all reviews for this vendor's products
      const reviews = await storage.getVendorReviews(vendor.id);
      console.log(`Fetched ${reviews.length} reviews for vendor ${vendor.id}`);
      res.json(reviews);
    } catch (error) {
      console.error("Error fetching vendor reviews:", error);
      res.status(500).json({ message: "Failed to fetch reviews" });
    }
  });

  app.get(
    "/api/vendor/customers/:customerId/orders",
    isVendor,
    async (req, res) => {
      try {
        const customerId = parseInt(req.params.customerId);

        // Find vendor profile by email
        const vendors = await storage.getVendors();
        const vendor = vendors.find((v) => v.email === req.user.email);

        if (!vendor) {
          return res.status(404).json({ message: "Vendor profile not found" });
        }

        // Get customer orders for this vendor
        const orders = await storage.getCustomerOrdersForVendor(
          customerId,
          vendor.id,
        );
        res.json(orders);
      } catch (error) {
        console.error("Error fetching customer orders:", error);
        res.status(500).json({ message: "Failed to fetch customer orders" });
      }
    },
  );

  app.get("/api/vendor/payment-transactions", isVendor, async (req, res) => {
    try {
      const { status, search, limit = 50 } = req.query;

      // Find vendor profile by email
      const vendors = await storage.getVendors();
      const vendor = vendors.find((v) => v.email === req.user.email);

      if (!vendor) {
        return res.status(404).json({ message: "Vendor profile not found" });
      }

      // Get vendor orders to calculate payment transactions
      const orders = await storage.getOrders();
      const vendorOrders = [];

      for (const order of orders) {
        const orderItems = await storage.getOrderItems(order.id);
        const vendorItems = [];

        for (const item of orderItems) {
          const product = await storage.getProduct(item.productId);
          if (product && product.vendorId === vendor.id) {
            vendorItems.push({
              ...item,
              product,
            });
          }
        }

        if (vendorItems.length > 0) {
          vendorOrders.push({
            ...order,
            items: vendorItems,
          });
        }
      }

      let transactions = vendorOrders.map((order) => {
        const vendorTotal = order.items.reduce(
          (sum, item) => sum + item.price * item.quantity,
          0,
        );
        return {
          id: `order_${order.id}`,
          orderId: order.id,
          type: "order_payment",
          amount: vendorTotal * 0.85, // 85% vendor share
          grossAmount: vendorTotal,
          platformFee: vendorTotal * 0.15,
          status: order.paymentStatus || "pending",
          date: order.createdAt,
          description: `Payment for Order #${order.id}`,
          customerName: "Customer", // You can enhance this with actual customer data
        };
      });

      // Apply filters
      if (status && status !== "all") {
        transactions = transactions.filter((t) => t.status === status);
      }

      if (search) {
        const searchLower = search.toString().toLowerCase();
        transactions = transactions.filter(
          (t) =>
            t.description.toLowerCase().includes(searchLower) ||
            t.customerName.toLowerCase().includes(searchLower) ||
            t.orderId.toString().includes(searchLower),
        );
      }

      // Sort by date (newest first)
      transactions.sort((a, b) => {
        const dateA = a.date ? new Date(a.date).getTime() : 0;
        const dateB = b.date ? new Date(b.date).getTime() : 0;
        return dateB - dateA;
      });

      // Apply limit
      const limitNum = parseInt(limit.toString());
      if (limitNum > 0) {
        transactions = transactions.slice(0, limitNum);
      }

      res.json(transactions);
    } catch (error) {
      console.error("Error fetching payment transactions:", error);
      res.status(500).json({ message: "Failed to fetch payment transactions" });
    }
  });

  // Vendor Payment Settings Routes
  app.get("/api/vendor/payment-settings", isVendor, async (req, res) => {
    try {
      // Find vendor profile by email
      const vendors = await storage.getVendors();
      const vendor = vendors.find((v) => v.email === req.user.email);

      if (!vendor) {
        return res.status(404).json({ message: "Vendor profile not found" });
      }

      // Check if payment settings exist for this vendor
      const paymentSettings = await storage.getVendorPaymentSettings(vendor.id);

      if (!paymentSettings) {
        // Create default settings if they don't exist
        const defaultSettings = {
          vendorId: vendor.id,
          cashOnDeliveryEnabled: true,
          onlinePaymentEnabled: true,
        };
        const createdSettings =
          await storage.createVendorPaymentSettings(defaultSettings);
        return res.json(createdSettings);
      }

      res.json(paymentSettings);
    } catch (error) {
      console.error("Error fetching vendor payment settings:", error);
      res.status(500).json({ message: "Failed to fetch payment settings" });
    }
  });

  app.put("/api/vendor/payment-settings", isVendor, async (req, res) => {
    try {
      const { cashOnDeliveryEnabled, onlinePaymentEnabled } = req.body;

      // Find vendor profile by email
      const vendors = await storage.getVendors();
      const vendor = vendors.find((v) => v.email === req.user.email);

      if (!vendor) {
        return res.status(404).json({ message: "Vendor profile not found" });
      }

      // Update or create payment settings
      const settingsData = {
        vendorId: vendor.id,
        cashOnDeliveryEnabled: cashOnDeliveryEnabled ?? true,
        onlinePaymentEnabled: onlinePaymentEnabled ?? true,
      };

      const updatedSettings = await storage.updateVendorPaymentSettings(
        vendor.id,
        settingsData,
      );
      res.json(updatedSettings);
    } catch (error) {
      console.error("Error updating vendor payment settings:", error);
      res.status(500).json({ message: "Failed to update payment settings" });
    }
  });

  // Admin Inventory Management Routes

  // Get all inventory with filtering and sorting
  app.get("/api/admin/inventory", isAdmin, async (req, res) => {
    try {
      const {
        search = "",
        vendor = "all",
        category = "all",
        stockStatus = "all",
        sortField = "lastUpdated",
        sortDirection = "desc",
        page = "1",
        limit = "25",
      } = req.query;

      console.log("🔍 Fetching inventory data...");

      // Get all products with their inventory information
      const products = await storage.getProducts({ includeAllStatuses: true });
      console.log(`📦 Found ${products.length} total products`);

      // Get all vendors and categories for filtering
      const vendors = await storage.getVendors();
      const categories = await storage.getCategories();
      console.log(
        `👥 Found ${vendors.length} vendors and ${categories.length} categories`,
      );

      // Transform products to inventory format with proper nested structure and variant support
      const inventoryPromises = products.map(async (product) => {
        const vendor = vendors.find((v) => v.id === product.vendorId);
        const category = categories.find((c) => c.id === product.categoryId);

        // Process product variants and calculate total variant stock
        let totalVariantStock = 0;
        let hasVariants = false;
        const variants = await storage.getProductVariants(product.id);

        if (variants.length > 0) {
          hasVariants = true;
          // Calculate total stock across all variants
          totalVariantStock = variants.reduce((total, variant) => {
            return total + (variant.stock || 0);
          }, 0);
        }

        // Use variant total stock if variants exist, otherwise use product stock
        const calculatedStock = hasVariants
          ? totalVariantStock
          : product.stock || 0;

        // Create the inventory item with nested product, vendor, and category objects
        const inventoryItem = {
          id: product.id,
          productId: product.id,
          vendorId: product.vendorId,
          categoryId: product.categoryId,
          currentStock: calculatedStock,
          reservedStock: 0,
          availableStock: calculatedStock,
          minimumStock: 10,
          maximumStock: 1000,
          reorderPoint: 20,
          unitCost: product.price * 0.7,
          supplierSku: product.sku || `SUP-${product.id}`,
          locationId: 1,
          lastUpdated: product.updatedAt || product.createdAt,
          hasVariants: hasVariants,
          variantCount: variants.length,
          // Nested product object with category, vendor, and variants
          product: {
            id: product.id,
            name: product.name,
            sku: product.sku || `SKU-${product.id}`,
            price: product.price,
            comparePrice: product.comparePrice,
            images: product.images || [],
            categoryId: product.categoryId,
            stock: product.stock || 0,
            variants: variants,
            hasVariants: hasVariants,
            totalVariantStock: totalVariantStock,
            category: category
              ? {
                id: category.id,
                name: category.name,
                slug: category.slug,
              }
              : {
                id: 0,
                name: "Uncategorized",
                slug: "uncategorized",
              },
            vendor: vendor
              ? {
                id: vendor.id,
                name: vendor.name,
                email: vendor.email,
                logo: vendor.logo,
                commissionRate: vendor.commissionRate || 15,
              }
              : {
                id: 0,
                name: "Admin",
                email: "admin@stylehub.com",
                logo: null,
                commissionRate: 0,
              },
          },
          // Root level vendor object for compatibility
          vendor: vendor
            ? {
              id: vendor.id,
              name: vendor.name,
              email: vendor.email,
              logo: vendor.logo,
              commissionRate: vendor.commissionRate || 15,
            }
            : {
              id: 0,
              name: "Admin",
              email: "admin@stylehub.com",
              logo: null,
              commissionRate: 0,
            },
          // Location object
          location: {
            id: 1,
            name: "Main Warehouse",
            type: "warehouse",
          },
        };

        console.log(
          `📋 Processed inventory item: ${product.name} (Vendor: ${inventoryItem.vendor.name}) - ${hasVariants ? `${variants.length} variants, ${totalVariantStock} total stock` : `${calculatedStock} stock`}`,
        );

        return inventoryItem;
      });

      // Wait for all promises to resolve
      let inventoryData = await Promise.all(inventoryPromises);

      console.log(
        `✅ Transformed ${inventoryData.length} products to inventory format`,
      );

      // Apply filters
      if (search && search.trim() !== "") {
        const searchLower = search.toLowerCase();
        inventoryData = inventoryData.filter(
          (item) =>
            item.product?.name?.toLowerCase().includes(searchLower) ||
            item.product?.sku?.toLowerCase().includes(searchLower) ||
            item.supplierSku?.toLowerCase().includes(searchLower),
        );
        console.log(`🔍 After search filter: ${inventoryData.length} items`);
      }

      if (vendor !== "all") {
        const vendorId = parseInt(vendor);
        inventoryData = inventoryData.filter(
          (item) => item.vendorId === vendorId,
        );
        console.log(`👥 After vendor filter: ${inventoryData.length} items`);
      }

      if (category !== "all") {
        const categoryId = parseInt(category);
        inventoryData = inventoryData.filter(
          (item) => item.product?.categoryId === categoryId,
        );
        console.log(`📂 After category filter: ${inventoryData.length} items`);
      }

      if (stockStatus !== "all") {
        inventoryData = inventoryData.filter((item) => {
          switch (stockStatus) {
            case "in-stock":
              return item.currentStock > 0;
            case "out-of-stock":
              return item.currentStock === 0;
            case "low-stock":
              return (
                item.currentStock > 0 && item.currentStock <= item.reorderPoint
              );
            default:
              return true;
          }
        });
        console.log(
          `📊 After stock status filter: ${inventoryData.length} items`,
        );
      }

      // Apply sorting
      inventoryData.sort((a, b) => {
        let aValue = a[sortField];
        let bValue = b[sortField];

        if (sortField === "lastUpdated") {
          aValue = new Date(aValue).getTime();
          bValue = new Date(bValue).getTime();
        }

        if (sortDirection === "desc") {
          return bValue > aValue ? 1 : -1;
        } else {
          return aValue > bValue ? 1 : -1;
        }
      });

      // Apply pagination
      const pageNum = parseInt(page);
      const limitNum = parseInt(limit);
      const startIndex = (pageNum - 1) * limitNum;
      const paginatedData = inventoryData.slice(
        startIndex,
        startIndex + limitNum,
      );

      console.log(
        `📄 Returning page ${pageNum} with ${paginatedData.length} items`,
      );

      res.json({
        data: paginatedData,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total: inventoryData.length,
          totalPages: Math.ceil(inventoryData.length / limitNum),
        },
      });
    } catch (error) {
      console.error("❌ Error fetching inventory:", error);
      res.status(500).json({ message: "Failed to fetch inventory" });
    }
  });
  // Get inventory locations
  app.get("/api/admin/inventory-locations", isAdmin, async (req, res) => {
    try {
      const locations = [
        {
          id: 1,
          name: "Main Warehouse",
          address: "123 Main St",
          isActive: true,
        },
        {
          id: 2,
          name: "Secondary Storage",
          address: "456 Oak Ave",
          isActive: true,
        },
        {
          id: 3,
          name: "Retail Store",
          address: "789 Pine Rd",
          isActive: false,
        },
      ];
      res.json(locations);
    } catch (error) {
      console.error("Error fetching inventory locations:", error);
      res.status(500).json({ message: "Failed to fetch inventory locations" });
    }
  });

  // Get specific inventory item
  app.get("/api/admin/inventory/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const product = await storage.getProduct(id);

      if (!product) {
        return res.status(404).json({ message: "Inventory item not found" });
      }

      const vendors = await storage.getVendors();
      const categories = await storage.getCategories();

      const vendor = vendors.find((v) => v.id === product.vendorId);
      const category = categories.find((c) => c.id === product.categoryId);

      // Process product variants and calculate total variant stock
      let variants = [];
      let totalVariantStock = 0;
      let hasVariants = false;

      try {
        if (product.variants && typeof product.variants === "object") {
          if (Array.isArray(product.variants)) {
            variants = product.variants;
          } else if (
            product.variants.data &&
            Array.isArray(product.variants.data)
          ) {
            variants = product.variants.data;
          }

          if (variants.length > 0) {
            hasVariants = true;
            // Calculate total stock across all variants
            totalVariantStock = variants.reduce((total, variant) => {
              return total + (variant.stock || 0);
            }, 0);
          }
        }
      } catch (error) {
        console.warn(
          `Error processing variants for product ${product.id}:`,
          error,
        );
        variants = [];
      }

      // Use variant total stock if variants exist, otherwise use product stock
      const calculatedStock = hasVariants
        ? totalVariantStock
        : product.stock || 0;

      const inventoryItem = {
        id: product.id,
        productId: product.id,
        productName: product.name,
        sku: product.sku || `SKU-${product.id}`,
        vendorId: product.vendorId,
        vendorName: vendor?.name || "Admin",
        categoryId: product.categoryId,
        categoryName: category?.name || "Uncategorized",
        currentStock: calculatedStock,
        reservedStock: 0,
        availableStock: calculatedStock,
        minimumStock: 10,
        maximumStock: 1000,
        reorderPoint: 20,
        unitCost: product.price * 0.7,
        supplierName: vendor?.name || "Direct",
        supplierSku: product.sku || `SUP-${product.id}`,
        locationId: 1,
        locationName: "Main Warehouse",
        lastUpdated: product.updatedAt || product.createdAt,
        status: calculatedStock > 0 ? "in_stock" : "out_of_stock",
        hasVariants: hasVariants,
        variantCount: variants.length,
        // Include detailed product information with variants
        product: {
          id: product.id,
          name: product.name,
          sku: product.sku || `SKU-${product.id}`,
          price: product.price,
          comparePrice: product.comparePrice,
          images: product.images || [],
          stock: product.stock || 0,
          variants: variants,
          hasVariants: hasVariants,
          totalVariantStock: totalVariantStock,
          category: category
            ? {
              id: category.id,
              name: category.name,
              slug: category.slug,
            }
            : {
              id: 0,
              name: "Uncategorized",
              slug: "uncategorized",
            },
          vendor: vendor
            ? {
              id: vendor.id,
              name: vendor.name,
              email: vendor.email,
              logo: vendor.logo,
              commissionRate: vendor.commissionRate || 15,
            }
            : {
              id: 0,
              name: "Admin",
              email: "admin@stylehub.com",
              logo: null,
              commissionRate: 0,
            },
        },
        // Variant details for inventory management
        variants: variants.map((variant) => ({
          id:
            variant.id ||
            `${product.id}-${variant.color || "default"}-${variant.size || "default"}`,
          color: variant.color,
          size: variant.size,
          stock: variant.stock || 0,
          price: variant.price || product.price,
          sku:
            variant.sku ||
            `${product.sku || product.id}-${variant.color || "def"}-${variant.size || "def"}`,
          images: variant.images || [],
        })),
      };

      res.json(inventoryItem);
    } catch (error) {
      console.error("Error fetching inventory item:", error);
      res.status(500).json({ message: "Failed to fetch inventory item" });
    }
  });

  // Update inventory item
  app.put("/api/admin/inventory/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const {
        currentStock,
        minimumStock,
        maximumStock,
        reorderPoint,
        unitCost,
        supplierName,
        supplierSku,
      } = req.body;

      const product = await storage.getProduct(id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }

      // Update product stock
      const updatedProduct = await storage.updateProduct(id, {
        stock: currentStock,
      });

      if (!updatedProduct) {
        return res.status(500).json({ message: "Failed to update inventory" });
      }

      res.json({
        message: "Inventory updated successfully",
        product: updatedProduct,
      });
    } catch (error) {
      console.error("Error updating inventory:", error);
      res.status(500).json({ message: "Failed to update inventory" });
    }
  });

  // Bulk update inventory
  app.post("/api/admin/inventory/bulk-update", isAdmin, async (req, res) => {
    try {
      const { inventoryIds, operation, value } = req.body;

      if (!Array.isArray(inventoryIds) || inventoryIds.length === 0) {
        return res.status(400).json({ message: "Invalid inventory IDs" });
      }

      const results = [];
      const errors = [];

      for (const id of inventoryIds) {
        try {
          const product = await storage.getProduct(id);
          if (!product) {
            errors.push({ id, error: "Product not found" });
            continue;
          }

          let updateData = {};
          switch (operation) {
            case "adjust_stock":
              updateData = {
                stock: Math.max(0, (product.stock || 0) + (value || 0)),
              };
              break;
            case "set_stock":
              updateData = { stock: Math.max(0, value || 0) };
              break;
            default:
              errors.push({ id, error: "Invalid operation" });
              continue;
          }

          const updatedProduct = await storage.updateProduct(id, updateData);
          if (updatedProduct) {
            results.push({ id, success: true });
          } else {
            errors.push({ id, error: "Failed to update" });
          }
        } catch (error) {
          errors.push({ id, error: error.message });
        }
      }

      res.json({
        message: `Bulk update completed. ${results.length} items updated.`,
        results,
        errors: errors.length > 0 ? errors : undefined,
      });
    } catch (error) {
      console.error("Error in bulk inventory update:", error);
      res.status(500).json({ message: "Failed to perform bulk update" });
    }
  });

  // Commission Settings API Routes

  // Get all commission settings
  app.get("/api/admin/commission-settings", isAdmin, async (req, res) => {
    try {
      const commissionSettings = await storage.getCommissionSettings();
      res.json(commissionSettings);
    } catch (error) {
      console.error("Error fetching commission settings:", error);
      res.status(500).json({ message: "Failed to fetch commission settings" });
    }
  });

  // Get commission history
  app.get("/api/admin/commission-history", isAdmin, async (req, res) => {
    try {
      const commissionHistory = await storage.getCommissionHistory();
      res.json(commissionHistory);
    } catch (error) {
      console.error("Error fetching commission history:", error);
      res.status(500).json({ message: "Failed to fetch commission history" });
    }
  });

  // Get all vendors for commission settings
  app.get("/api/admin/vendors", isAdmin, async (req, res) => {
    try {
      const vendors = await storage.getVendors();
      res.json(vendors);
    } catch (error) {
      console.error("Error fetching vendors:", error);
      res.status(500).json({ message: "Failed to fetch vendors" });
    }
  });

  // Update commission settings
  app.post("/api/admin/commission-settings", isAdmin, async (req, res) => {
    try {
      const { vendorId, commissionRate, reason } = req.body;

      // Validate input
      if (
        typeof commissionRate !== "number" ||
        commissionRate < 0 ||
        commissionRate > 100
      ) {
        return res
          .status(400)
          .json({ message: "Commission rate must be between 0 and 100" });
      }

      // Get current commission setting to record old rate
      const currentSettings = await storage.getCommissionSettings();
      const currentSetting = currentSettings.find(
        (s) => s.vendorId === (vendorId || null) && s.isActive,
      );

      // Create new commission setting
      const newCommissionData = {
        vendorId: vendorId || null,
        commissionRate,
        reason: reason || "Commission rate update",
        createdBy: req.user.id,
      };

      const newCommissionSetting =
        await storage.createCommissionSettings(newCommissionData);

      // If there was a previous setting, deactivate it
      if (currentSetting) {
        await storage.updateCommissionSettings(currentSetting.id, {
          isActive: false,
          effectiveTo: new Date(),
        });
      }

      // Create commission history record
      const historyData = {
        vendorId: vendorId || null,
        oldRate: currentSetting?.commissionRate || null,
        newRate: commissionRate,
        changeReason: reason || "Commission rate update",
        changedBy: req.user.id,
      };

      await storage.createCommissionHistory(historyData);

      res.status(201).json(newCommissionSetting);
    } catch (error) {
      console.error("Error updating commission settings:", error);
      res.status(500).json({ message: "Failed to update commission settings" });
    }
  });

  // Vendor earnings and payout routes
  app.get("/api/vendor/earnings", isVendor, async (req, res) => {
    try {
      const { status, period, limit = 50 } = req.query;
      console.log(
        "Vendor earnings request - User:",
        req.user?.email,
        "Query:",
        req.query,
      );

      // Find vendor profile by email
      const vendors = await storage.getVendors();
      const vendor = vendors.find((v) => v.email === req.user?.email);
      console.log("Found vendor:", vendor?.id, vendor?.name);

      if (!vendor) {
        console.log("Vendor not found for email:", req.user?.email);
        return res.status(404).json({ message: "Vendor profile not found" });
      }

      // Get only earnings from delivered orders for payout eligibility
      const earnings = await storage.getVendorDeliveredEarnings(vendor.id);
      console.log("Retrieved earnings count:", earnings.length);

      // Apply status filter if provided
      let filteredEarnings = earnings;
      if (status && status !== "all") {
        filteredEarnings = earnings.filter(
          (earning) => earning.status === status,
        );
        console.log(
          `Filtered for status '${status}':`,
          filteredEarnings.length,
          "earnings",
        );
      } else {
        console.log("No status filter applied, returning all earnings");
      }

      // Apply limit
      const limitNum = parseInt(limit as string);
      if (limitNum && limitNum > 0) {
        filteredEarnings = filteredEarnings.slice(0, limitNum);
      }

      console.log("Sending filtered earnings count:", filteredEarnings.length);
      res.json(filteredEarnings);
    } catch (error) {
      console.error("Error fetching vendor earnings:", error);
      res.status(500).json({ message: "Failed to fetch earnings" });
    }
  });

  // Get detailed vendor earnings with order and product information
  app.get("/api/vendor/earnings/detailed", isVendor, async (req, res) => {
    try {
      const { status, orderStatus, limit = 50 } = req.query;

      // Find vendor profile by email
      const vendors = await storage.getVendors();
      const vendor = vendors.find((v) => v.email === req.user.email);

      if (!vendor) {
        return res.status(404).json({ message: "Vendor profile not found" });
      }

      // Get detailed earnings with order and product information
      let detailedEarnings = await storage.getVendorDetailedEarnings(vendor.id);

      // Apply filters
      if (status && status !== "all") {
        detailedEarnings = detailedEarnings.filter(
          (earning) => earning.status === status,
        );
      }

      if (orderStatus && orderStatus !== "all") {
        detailedEarnings = detailedEarnings.filter(
          (earning) => earning.orderStatus === orderStatus,
        );
      }

      // Apply limit
      const limitNum = parseInt(limit as string);
      if (limitNum && limitNum > 0) {
        detailedEarnings = detailedEarnings.slice(0, limitNum);
      }

      res.json(detailedEarnings);
    } catch (error) {
      console.error("Error fetching detailed vendor earnings:", error);
      res.status(500).json({ message: "Failed to fetch detailed earnings" });
    }
  });

  app.get("/api/vendor/payouts", isVendor, async (req, res) => {
    try {
      const { status, limit = 50 } = req.query;

      // Find vendor profile by email
      const vendors = await storage.getVendors();
      const vendor = vendors.find((v) => v.email === req.user.email);

      if (!vendor) {
        return res.status(404).json({ message: "Vendor profile not found" });
      }

      const payouts = await storage.getVendorPayouts(vendor.id, {
        status: status as string,
        limit: parseInt(limit as string),
      });

      res.json(payouts);
    } catch (error) {
      console.error("Error fetching vendor payouts:", error);
      res.status(500).json({ message: "Failed to fetch payouts" });
    }
  });

  app.post("/api/vendor/payout-request", isVendor, async (req, res) => {
    try {
      const { amount, notes } = req.body;

      // Find vendor profile by email
      const vendors = await storage.getVendors();
      const vendor = vendors.find((v) => v.email === req.user.email);

      if (!vendor) {
        return res.status(404).json({ message: "Vendor profile not found" });
      }

      // Check available balance
      const availableBalance = await storage.getVendorAvailableBalance(
        vendor.id,
      );

      if (amount > availableBalance) {
        return res.status(400).json({
          message: "Insufficient balance for payout request",
          availableBalance,
        });
      }

      // Proceed with payout request without minimum amount check

      const payoutRequest = await storage.createPayoutRequest(vendor.id, {
        amount,
        notes,
        paymentMethod: vendor.bankName ? "bank_transfer" : "manual",
      });

      res.json(payoutRequest);
    } catch (error) {
      console.error("Error creating payout request:", error);
      res.status(500).json({ message: "Failed to create payout request" });
    }
  });

  // Admin payout management routes
  app.get("/api/admin/payouts", isAdmin, async (req, res) => {
    try {
      const { status, vendorId, limit = 100 } = req.query;

      const payouts = await storage.getAllPayouts({
        status: status as string,
        vendorId: vendorId ? parseInt(vendorId as string) : undefined,
        limit: parseInt(limit as string),
      });

      // Enhance payouts with vendor information including current bank details
      const enhancedPayouts = await Promise.all(
        payouts.map(async (payout) => {
          const vendor = await storage.getVendor(payout.vendorId);
          return {
            ...payout,
            vendor: vendor
              ? {
                id: vendor.id,
                name: vendor.name,
                email: vendor.email,
                // Fetch current bank details from vendor's profile form
                bankName: vendor.bankName,
                accountNumber: vendor.accountNumber,
                IFSCCode: vendor.IFSCCode,
                accountHolderName: vendor.accountHolderName,
              }
              : undefined,
            // Remove stored bankDetails as we now fetch from vendor profile
            bankDetails: undefined,
          };
        }),
      );

      res.json(enhancedPayouts);
    } catch (error) {
      console.error("Error fetching admin payouts:", error);
      res.status(500).json({ message: "Failed to fetch payouts" });
    }
  });

  // Process payout request (approve/reject)
  app.put("/api/admin/payouts/:id/process", isAdmin, async (req, res) => {
    try {
      const payoutId = parseInt(req.params.id);
      const { action, transactionReference, notes } = req.body;

      if (!action || !["approve", "reject"].includes(action)) {
        return res
          .status(400)
          .json({ message: "Invalid action. Must be 'approve' or 'reject'" });
      }

      if (action === "approve" && !transactionReference) {
        return res
          .status(400)
          .json({ message: "Transaction reference is required for approval" });
      }

      // Get the payout request
      const payouts = await storage.getAllPayouts({ limit: 1000 });
      const payout = payouts.find((p) => p.id === payoutId);

      if (!payout) {
        return res.status(404).json({ message: "Payout request not found" });
      }

      if (payout.status !== "pending") {
        return res
          .status(400)
          .json({ message: "Only pending payout requests can be processed" });
      }

      let updatedPayout;
      if (action === "approve") {
        // Process approval
        updatedPayout = await storage.processPayout(payoutId, {
          transactionReference,
          notes,
          processedBy: req.user!.id,
        });

        // Update vendor earnings status to paid
        const earnings = await storage.getVendorEarnings(payout.vendorId);
        const availableEarnings = earnings.filter(
          (e) => e.status === "available",
        );

        let remainingAmount = payout.payoutAmount;
        for (const earning of availableEarnings) {
          if (remainingAmount <= 0) break;

          const amountToPay = Math.min(earning.netAmount, remainingAmount);
          await storage.updateVendorEarning(earning.id, { status: "paid" });

          // Create payout item record
          await storage.createPayoutItem({
            payoutId: updatedPayout.id,
            earningId: earning.id,
            amount: amountToPay,
          });

          remainingAmount -= amountToPay;
        }
      } else {
        // Process rejection
        const rejectionData = {
          status: "failed",
          notes: notes || "Payout request rejected by admin",
          processedBy: req.user!.id,
          processedAt: new Date(),
        };

        updatedPayout = await storage.updateVendorPayout(
          payoutId,
          rejectionData,
        );
      }

      res.json({
        message: `Payout request ${action}d successfully`,
        payout: updatedPayout,
      });
    } catch (error) {
      console.error("Error processing payout:", error);
      res.status(500).json({ message: "Failed to process payout request" });
    }
  });

  // Get payout details with items
  app.get("/api/admin/payouts/:id", isAdmin, async (req, res) => {
    try {
      const payoutId = parseInt(req.params.id);

      const payouts = await storage.getAllPayouts({ limit: 1000 });
      const payout = payouts.find((p) => p.id === payoutId);

      if (!payout) {
        return res.status(404).json({ message: "Payout not found" });
      }

      // Get vendor information with current bank details
      const vendor = await storage.getVendor(payout.vendorId);

      // Get payout items
      const payoutItems = await storage.getPayoutItems(payoutId);

      const detailedPayout = {
        ...payout,
        vendor: vendor
          ? {
            id: vendor.id,
            name: vendor.name,
            email: vendor.email,
            // Fetch current bank details from vendor's profile form
            bankName: vendor.bankName,
            accountNumber: vendor.accountNumber,
            IFSCCode: vendor.IFSCCode,
            accountHolderName: vendor.accountHolderName,
          }
          : undefined,
        items: payoutItems,
        // Remove bankDetails field as we now fetch from vendor profile
        bankDetails: undefined,
      };

      res.json(detailedPayout);
    } catch (error) {
      console.error("Error fetching payout details:", error);
      res.status(500).json({ message: "Failed to fetch payout details" });
    }
  });

  // Get payout statistics for admin dashboard
  app.get("/api/admin/payout-stats", isAdmin, async (req, res) => {
    try {
      const payouts = await storage.getAllPayouts({ limit: 1000 });

      const stats = payouts.reduce(
        (acc, payout) => {
          switch (payout.status) {
            case "pending":
              acc.totalPending++;
              acc.totalPendingAmount += payout.payoutAmount;
              break;
            case "processing":
              acc.totalProcessing++;
              acc.totalProcessingAmount += payout.payoutAmount;
              break;
            case "completed":
              acc.totalCompleted++;
              acc.totalCompletedAmount += payout.payoutAmount;
              break;
            case "failed":
              acc.totalFailed++;
              acc.totalFailedAmount += payout.payoutAmount;
              break;
          }
          return acc;
        },
        {
          totalPending: 0,
          totalProcessing: 0,
          totalCompleted: 0,
          totalFailed: 0,
          totalPendingAmount: 0,
          totalProcessingAmount: 0,
          totalCompletedAmount: 0,
          totalFailedAmount: 0,
        },
      );

      res.json(stats);
    } catch (error) {
      console.error("Error fetching payout stats:", error);
      res.status(500).json({ message: "Failed to fetch payout statistics" });
    }
  });

  app.put("/api/admin/payouts/:payoutId/process", isAdmin, async (req, res) => {
    try {
      const payoutId = parseInt(req.params.payoutId);
      const { transactionReference, notes } = req.body;

      const payout = await storage.processPayout(payoutId, {
        transactionReference,
        notes,
        processedBy: req.user.id,
      });

      res.json(payout);
    } catch (error) {
      console.error("Error processing payout:", error);
      res.status(500).json({ message: "Failed to process payout" });
    }
  });

  // Update user profile endpoint
  app.put("/api/user/profile", isAuthenticated, async (req, res) => {
    try {
      const user = req.user!;
      const updateData = req.body;

      // Update user profile
      const updatedUser = await storage.updateUser(user.id, updateData);

      if (!updatedUser) {
        return res.status(404).json({ message: "User not found" });
      }

      // Remove password from response
      const { password, ...userWithoutPassword } = updatedUser;
      res.json(userWithoutPassword);
    } catch (error) {
      console.error("Error updating user profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  app.get("/api/admin/vendor-earnings", isAdmin, async (req, res) => {
    try {
      const { vendorId, status, period, limit = 100 } = req.query;

      const earnings = await storage.getAllVendorEarnings({
        vendorId: vendorId ? parseInt(vendorId as string) : undefined,
        status: status as string,
        period: period as string,
        limit: parseInt(limit as string),
      });

      res.json(earnings);
    } catch (error) {
      console.error("Error fetching vendor earnings:", error);
      res.status(500).json({ message: "Failed to fetch vendor earnings" });
    }
  });

  // ============= MAKE.COM INTEGRATION ROUTES =============

  // Get all Make.com integrations
  app.get("/api/admin/make-integrations", isAdmin, async (req, res) => {
    try {
      const integrations = await storage.getMakeIntegrations();
      res.json(integrations);
    } catch (error) {
      console.error("Error fetching Make.com integrations:", error);
      res.status(500).json({ message: "Failed to fetch integrations" });
    }
  });

  // Get specific Make.com integration
  app.get("/api/admin/make-integrations/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid integration ID" });
      }

      const integration = await storage.getMakeIntegration(id);
      if (!integration) {
        return res.status(404).json({ message: "Integration not found" });
      }

      res.json(integration);
    } catch (error) {
      console.error("Error fetching Make.com integration:", error);
      res.status(500).json({ message: "Failed to fetch integration" });
    }
  });

  // Create new Make.com integration
  app.post("/api/admin/make-integrations", isAdmin, async (req, res) => {
    try {
      const { name, webhookUrl, secretKey, triggerEvents, description } =
        req.body;

      if (!name || !webhookUrl) {
        return res
          .status(400)
          .json({ message: "Name and webhook URL are required" });
      }

      const integrationData = {
        name,
        webhookUrl,
        secretKey: secretKey || null,
        triggerEvents: triggerEvents || [],
        description: description || null,
        isActive: true,
        status: "Active",
      };

      const integration = await storage.createMakeIntegration(integrationData);
      res.status(201).json(integration);
    } catch (error) {
      console.error("Error creating Make.com integration:", error);
      res.status(500).json({ message: "Failed to create integration" });
    }
  });

  // Update Make.com integration
  app.put("/api/admin/make-integrations/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid integration ID" });
      }

      const integration = await storage.getMakeIntegration(id);
      if (!integration) {
        return res.status(404).json({ message: "Integration not found" });
      }

      const updateData = req.body;
      const updatedIntegration = await storage.updateMakeIntegration(
        id,
        updateData,
      );

      if (!updatedIntegration) {
        return res
          .status(500)
          .json({ message: "Failed to update integration" });
      }

      res.json(updatedIntegration);
    } catch (error) {
      console.error("Error updating Make.com integration:", error);
      res.status(500).json({ message: "Failed to update integration" });
    }
  });

  // Delete Make.com integration
  app.delete("/api/admin/make-integrations/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid integration ID" });
      }

      const success = await storage.deleteMakeIntegration(id);
      if (!success) {
        return res.status(404).json({ message: "Integration not found" });
      }

      res.json({ message: "Integration deleted successfully" });
    } catch (error) {
      console.error("Error deleting Make.com integration:", error);
      res.status(500).json({ message: "Failed to delete integration" });
    }
  });

  // Get Make.com execution logs
  app.get("/api/admin/make-executions", isAdmin, async (req, res) => {
    try {
      const { integrationId, limit = 100 } = req.query;

      const executions = await storage.getMakeExecutions(
        integrationId ? parseInt(integrationId as string) : undefined,
      );

      res.json(executions.slice(0, parseInt(limit as string)));
    } catch (error) {
      console.error("Error fetching Make.com executions:", error);
      res.status(500).json({ message: "Failed to fetch executions" });
    }
  });

  // Test Make.com webhook
  app.post(
    "/api/admin/make-integrations/:id/test",
    isAdmin,
    async (req, res) => {
      try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
          return res.status(400).json({ message: "Invalid integration ID" });
        }

        const integration = await storage.getMakeIntegration(id);
        if (!integration) {
          return res.status(404).json({ message: "Integration not found" });
        }

        // Import the webhook trigger function
        const { triggerMakeWebhook } = await import("./make-webhooks");

        // Send test webhook
        await triggerMakeWebhook("test_event", {
          message: "This is a test webhook from the admin panel",
          timestamp: new Date().toISOString(),
          integrationId: id,
        });

        res.json({ message: "Test webhook sent successfully" });
      } catch (error) {
        console.error("Error testing Make.com webhook:", error);
        res.status(500).json({ message: "Failed to send test webhook" });
      }
    },
  );

  // ============= SHIPPING MANAGEMENT ROUTES =============

  // Admin Shipping Carriers Routes
  app.get("/api/admin/shipping/carriers", isAdmin, async (req, res) => {
    try {
      const carriers = await db
        .select()
        .from(shippingCarriers)
        .orderBy(shippingCarriers.name);
      res.json(carriers);
    } catch (error) {
      console.error("Error fetching carriers:", error);
      res.status(500).json({ message: "Failed to fetch carriers" });
    }
  });

  app.post("/api/admin/shipping/carriers", isAdmin, async (req, res) => {
    try {
      const { name, code, trackingUrlTemplate, isActive, supportedServices } =
        req.body;

      const [carrier] = await db
        .insert(shippingCarriers)
        .values({
          name,
          code,
          trackingUrlTemplate,
          isActive,
          supportedServices,
        })
        .returning();

      res.json(carrier);
    } catch (error) {
      console.error("Error creating carrier:", error);
      res.status(500).json({ message: "Failed to create carrier" });
    }
  });

  app.put("/api/admin/shipping/carriers/:id", isAdmin, async (req, res) => {
    try {
      const carrierId = parseInt(req.params.id);
      const updateData = req.body;

      const [updatedCarrier] = await db
        .update(shippingCarriers)
        .set({ ...updateData, updatedAt: new Date() })
        .where(eq(shippingCarriers.id, carrierId))
        .returning();

      if (!updatedCarrier) {
        return res.status(404).json({ message: "Carrier not found" });
      }

      res.json(updatedCarrier);
    } catch (error) {
      console.error("Error updating carrier:", error);
      res.status(500).json({ message: "Failed to update carrier" });
    }
  });

  // Admin Shipping Methods Routes
  app.get("/api/admin/shipping/methods", isAdmin, async (req, res) => {
    try {
      const methods = await db
        .select({
          id: shippingMethods.id,
          carrierId: shippingMethods.carrierId,
          name: shippingMethods.name,
          code: shippingMethods.code,
          description: shippingMethods.description,
          estimatedDays: shippingMethods.estimatedDays,
          minDays: shippingMethods.minDays,
          maxDays: shippingMethods.maxDays,
          baseCost: shippingMethods.baseCost,
          costPerKg: shippingMethods.costPerKg,
          freeShippingThreshold: shippingMethods.freeShippingThreshold,
          maxWeight: shippingMethods.maxWeight,
          isActive: shippingMethods.isActive,
          carrier: {
            id: shippingCarriers.id,
            name: shippingCarriers.name,
            code: shippingCarriers.code,
          },
        })
        .from(shippingMethods)
        .leftJoin(
          shippingCarriers,
          eq(shippingMethods.carrierId, shippingCarriers.id),
        )
        .orderBy(shippingMethods.sortOrder, shippingMethods.name);

      res.json(methods);
    } catch (error) {
      console.error("Error fetching shipping methods:", error);
      res.status(500).json({ message: "Failed to fetch shipping methods" });
    }
  });

  app.post("/api/admin/shipping/methods", isAdmin, async (req, res) => {
    try {
      const methodData = req.body;

      const [method] = await db
        .insert(shippingMethods)
        .values(methodData)
        .returning();
      res.json(method);
    } catch (error) {
      console.error("Error creating shipping method:", error);
      res.status(500).json({ message: "Failed to create shipping method" });
    }
  });

  app.put("/api/admin/shipping/methods/:id", isAdmin, async (req, res) => {
    try {
      const methodId = parseInt(req.params.id);
      const updateData = req.body;

      const [updatedMethod] = await db
        .update(shippingMethods)
        .set({ ...updateData, updatedAt: new Date() })
        .where(eq(shippingMethods.id, methodId))
        .returning();

      if (!updatedMethod) {
        return res.status(404).json({ message: "Shipping method not found" });
      }

      res.json(updatedMethod);
    } catch (error) {
      console.error("Error updating shipping method:", error);
      res.status(500).json({ message: "Failed to update shipping method" });
    }
  });

  // Admin Shipping Zones Routes
  app.get("/api/admin/shipping/zones", isAdmin, async (req, res) => {
    try {
      const zones = await db
        .select()
        .from(shippingZones)
        .orderBy(shippingZones.name);
      res.json(zones);
    } catch (error) {
      console.error("Error fetching shipping zones:", error);
      res.status(500).json({ message: "Failed to fetch shipping zones" });
    }
  });

  app.post("/api/admin/shipping/zones", isAdmin, async (req, res) => {
    try {
      const zoneData = req.body;

      const [zone] = await db
        .insert(shippingZones)
        .values(zoneData)
        .returning();
      res.json(zone);
    } catch (error) {
      console.error("Error creating shipping zone:", error);
      res.status(500).json({ message: "Failed to create shipping zone" });
    }
  });

  // Shipping Stats for Admin Dashboard
  app.get("/api/admin/shipping/stats", isAdmin, async (req, res) => {
    try {
      const [shipmentsCount] = await db
        .select({ count: sql<number>`count(*)` })
        .from(orderShipments);

      const stats = {
        totalShipments: shipmentsCount?.count || 0,
        activeCarriers: await db
          .select({ count: sql<number>`count(*)` })
          .from(shippingCarriers)
          .where(eq(shippingCarriers.isActive, true))
          .then((result) => result[0]?.count || 0),
        activeMethods: await db
          .select({ count: sql<number>`count(*)` })
          .from(shippingMethods)
          .where(eq(shippingMethods.isActive, true))
          .then((result) => result[0]?.count || 0),
        activeZones: await db
          .select({ count: sql<number>`count(*)` })
          .from(shippingZones)
          .where(eq(shippingZones.isActive, true))
          .then((result) => result[0]?.count || 0),
      };

      res.json(stats);
    } catch (error) {
      console.error("Error fetching shipping stats:", error);
      res.status(500).json({ message: "Failed to fetch shipping stats" });
    }
  });

  // Vendor Shipping Routes
  app.get("/api/vendor/shipping/orders", isVendor, async (req, res) => {
    try {
      const vendorId = req.user?.vendorId;
      if (!vendorId) {
        return res.status(403).json({ message: "Vendor access required" });
      }

      const { status, limit = 50, offset = 0 } = req.query;

      let query = db
        .select({
          id: orderShipments.id,
          orderId: orderShipments.orderId,
          trackingNumber: orderShipments.trackingNumber,
          status: orderShipments.status,
          shippingCost: orderShipments.shippingCost,
          weight: orderShipments.weight,
          shippedAt: orderShipments.shippedAt,
          estimatedDeliveryAt: orderShipments.estimatedDeliveryAt,
          deliveredAt: orderShipments.deliveredAt,
          createdAt: orderShipments.createdAt,
          carrier: {
            name: shippingCarriers.name,
            code: shippingCarriers.code,
          },
          method: {
            name: shippingMethods.name,
            estimatedDays: shippingMethods.estimatedDays,
          },
        })
        .from(orderShipments)
        .leftJoin(
          shippingCarriers,
          eq(orderShipments.carrierId, shippingCarriers.id),
        )
        .leftJoin(
          shippingMethods,
          eq(orderShipments.methodId, shippingMethods.id),
        )
        .where(eq(orderShipments.vendorId, vendorId))
        .limit(parseInt(limit as string))
        .offset(parseInt(offset as string))
        .orderBy(desc(orderShipments.createdAt));

      if (status) {
        query = query.where(eq(orderShipments.status, status as string));
      }

      const shipments = await query;
      res.json(shipments);
    } catch (error) {
      console.error("Error fetching vendor shipments:", error);
      res.status(500).json({ message: "Failed to fetch shipments" });
    }
  });

  // Generate tracking number for vendor shipment
  app.post(
    "/api/vendor/shipments/:id/generate-tracking",
    isVendor,
    async (req, res) => {
      try {
        const shipmentId = parseInt(req.params.id);
        const { carrierId, methodId, weight, shippingCost, notes } = req.body;

        // Find vendor profile by email
        const vendors = await storage.getVendors();
        const vendor = vendors.find((v) => v.email === req.user.email);

        if (!vendor) {
          return res.status(404).json({ message: "Vendor profile not found" });
        }

        // Check if shipment exists and belongs to vendor
        const existingShipment = await db
          .select()
          .from(orderShipments)
          .where(
            and(
              eq(orderShipments.id, shipmentId),
              eq(orderShipments.vendorId, vendor.id),
            ),
          )
          .limit(1);

        if (existingShipment.length === 0) {
          return res.status(404).json({ message: "Shipment not found" });
        }

        // Generate tracking number (vendor-generated format)
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 9999)
          .toString()
          .padStart(4, "0");
        const trackingNumber = `VTK${vendor.id}${timestamp}${random}`;

        // Update shipment with tracking details
        const [updatedShipment] = await db
          .update(orderShipments)
          .set({
            trackingNumber,
            carrierId,
            methodId,
            weight,
            shippingCost,
            notes,
            status: "shipped",
            shippedAt: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(orderShipments.id, shipmentId))
          .returning();

        res.json({
          message: "Tracking number generated successfully",
          shipment: updatedShipment,
          trackingNumber,
        });
      } catch (error) {
        console.error("Error generating tracking number:", error);
        res.status(500).json({ message: "Failed to generate tracking number" });
      }
    },
  );

  app.put(
    "/api/vendor/orders/:orderId/shipping",
    isVendor,
    async (req, res) => {
      try {
        const orderId = parseInt(req.params.orderId);
        const vendorId = req.user?.vendorId;
        const {
          trackingNumber,
          status,
          notes,
          carrierId,
          methodId,
          shippedAt,
        } = req.body;

        if (!vendorId) {
          return res.status(403).json({ message: "Vendor access required" });
        }

        // Check if shipment exists for this vendor
        const existingShipment = await db
          .select()
          .from(orderShipments)
          .where(
            and(
              eq(orderShipments.orderId, orderId),
              eq(orderShipments.vendorId, vendorId),
            ),
          )
          .limit(1);

        if (existingShipment.length === 0) {
          return res.status(404).json({ message: "Shipment not found" });
        }

        const updateData: any = {};
        if (trackingNumber) updateData.trackingNumber = trackingNumber;
        if (status) updateData.status = status;
        if (notes) updateData.notes = notes;
        if (carrierId) updateData.carrierId = carrierId;
        if (methodId) updateData.methodId = methodId;
        if (shippedAt) updateData.shippedAt = new Date(shippedAt);
        updateData.updatedAt = new Date();

        const [updatedShipment] = await db
          .update(orderShipments)
          .set(updateData)
          .where(eq(orderShipments.id, existingShipment[0].id))
          .returning();

        // Create tracking event
        if (status) {
          await db.insert(trackingEvents).values({
            shipmentId: updatedShipment.id,
            status,
            description: notes || `Status updated to ${status}`,
            eventDate: new Date(),
            isPublic: true,
          });
        }

        res.json(updatedShipment);
      } catch (error) {
        console.error("Error updating shipment:", error);
        res.status(500).json({ message: "Failed to update shipment" });
      }
    },
  );

  // Customer Tracking Routes
  app.get("/api/tracking/:trackingNumber", async (req, res) => {
    try {
      const trackingNumber = req.params.trackingNumber;

      const shipment = await db
        .select({
          id: orderShipments.id,
          orderId: orderShipments.orderId,
          trackingNumber: orderShipments.trackingNumber,
          status: orderShipments.status,
          shippedAt: orderShipments.shippedAt,
          estimatedDeliveryAt: orderShipments.estimatedDeliveryAt,
          deliveredAt: orderShipments.deliveredAt,
          carrier: {
            name: shippingCarriers.name,
            trackingUrlTemplate: shippingCarriers.trackingUrlTemplate,
          },
          method: {
            name: shippingMethods.name,
            estimatedDays: shippingMethods.estimatedDays,
          },
        })
        .from(orderShipments)
        .leftJoin(
          shippingCarriers,
          eq(orderShipments.carrierId, shippingCarriers.id),
        )
        .leftJoin(
          shippingMethods,
          eq(orderShipments.methodId, shippingMethods.id),
        )
        .where(eq(orderShipments.trackingNumber, trackingNumber))
        .limit(1);

      if (!shipment.length) {
        return res.status(404).json({ message: "Tracking number not found" });
      }

      // Get tracking events
      const events = await db
        .select()
        .from(trackingEvents)
        .where(
          and(
            eq(trackingEvents.shipmentId, shipment[0].id),
            eq(trackingEvents.isPublic, true),
          ),
        )
        .orderBy(desc(trackingEvents.eventDate));

      res.json({
        shipment: shipment[0],
        events,
      });
    } catch (error) {
      console.error("Error tracking shipment:", error);
      res.status(500).json({ message: "Failed to track shipment" });
    }
  });

  // Shipping Calculator Route
  app.post("/api/shipping/calculate", async (req, res) => {
    try {
      const { items, destination, weight } = req.body;

      // Basic shipping calculation logic
      const availableMethods = await db
        .select()
        .from(shippingMethods)
        .where(eq(shippingMethods.isActive, true))
        .orderBy(shippingMethods.sortOrder);

      const calculatedMethods = availableMethods.map((method) => {
        let cost = method.baseCost || 0;

        if (weight && method.costPerKg) {
          cost += weight * method.costPerKg;
        }

        // Check free shipping threshold
        const subtotal = items.reduce(
          (sum: number, item: any) => sum + item.price * item.quantity,
          0,
        );
        if (
          method.freeShippingThreshold &&
          subtotal >= method.freeShippingThreshold
        ) {
          cost = 0;
        }

        return {
          id: method.id,
          name: method.name,
          description: method.description,
          cost,
          estimatedDays: method.estimatedDays,
          minDays: method.minDays,
          maxDays: method.maxDays,
        };
      });

      res.json(calculatedMethods);
    } catch (error) {
      console.error("Error calculating shipping:", error);
      res.status(500).json({ message: "Failed to calculate shipping" });
    }
  });

  // AfterShip tracking API routes
  app.post(
    "/api/tracking/create",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const { orderId, trackingNumber, carrierSlug, title } = req.body;

        // Import AfterShip service
        const { aftershipService } = await import("./aftership");

        const trackingData = await aftershipService.createTracking({
          tracking_number: trackingNumber,
          slug: carrierSlug,
          title: title || `Order #${orderId}`,
          order_id: orderId.toString(),
        });

        // Find shipment for this order
        const shipment = await db
          .select()
          .from(orderShipments)
          .where(eq(orderShipments.orderId, orderId))
          .limit(1);

        await aftershipService.saveTrackingToDatabase(
          orderId,
          shipment[0]?.id || null,
          trackingData,
        );

        res.json({ success: true, tracking: trackingData });
      } catch (error) {
        console.error("Error creating tracking:", error);
        res.status(500).json({ message: "Failed to create tracking" });
      }
    },
  );

  app.get(
    "/api/tracking/:orderId",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orderId = parseInt(req.params.orderId);

        // Import AfterShip service
        const { aftershipService } = await import("./aftership");

        const tracking =
          await aftershipService.getTrackingFromDatabase(orderId);

        if (!tracking) {
          return res.status(404).json({ message: "Tracking not found" });
        }

        res.json(tracking);
      } catch (error) {
        console.error("Error getting tracking:", error);
        res.status(500).json({ message: "Failed to get tracking" });
      }
    },
  );

  app.post(
    "/api/tracking/sync/:orderId",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orderId = parseInt(req.params.orderId);

        // Import AfterShip service
        const { aftershipService } = await import("./aftership");

        // Get existing tracking from database
        const existingTracking =
          await aftershipService.getTrackingFromDatabase(orderId);

        if (!existingTracking) {
          return res.status(404).json({ message: "Tracking not found" });
        }

        // Find shipment for this order
        const shipment = await db
          .select()
          .from(orderShipments)
          .where(eq(orderShipments.orderId, orderId))
          .limit(1);

        const trackingData = await aftershipService.syncTrackingData(
          existingTracking.slug,
          existingTracking.trackingNumber,
          orderId,
          shipment[0]?.id || null,
        );

        res.json({ success: true, tracking: trackingData });
      } catch (error) {
        console.error("Error syncing tracking:", error);
        res.status(500).json({ message: "Failed to sync tracking" });
      }
    },
  );

  app.post("/api/tracking/webhook", async (req: Request, res: Response) => {
    try {
      // Import AfterShip service
      const { aftershipService } = await import("./aftership");

      await aftershipService.handleWebhook(req.body);

      res.json({ success: true });
    } catch (error) {
      console.error("Error handling webhook:", error);
      res.status(500).json({ message: "Failed to handle webhook" });
    }
  });

  // Admin tracking management routes
  app.get(
    "/api/admin/tracking",
    isAdmin,
    async (req: Request, res: Response) => {
      try {
        const trackings = await db
          .select({
            id: aftershipTrackings.id,
            orderId: aftershipTrackings.orderId,
            trackingNumber: aftershipTrackings.trackingNumber,
            carrierName: aftershipTrackings.carrierName,
            tag: aftershipTrackings.tag,
            title: aftershipTrackings.title,
            expected_delivery: aftershipTrackings.expected_delivery,
            delivered_at: aftershipTrackings.delivered_at,
            last_updated_at: aftershipTrackings.last_updated_at,
          })
          .from(aftershipTrackings)
          .orderBy(aftershipTrackings.createdAt);

        res.json(trackings);
      } catch (error) {
        console.error("Error getting admin trackings:", error);
        res.status(500).json({ message: "Failed to get trackings" });
      }
    },
  );

  // Admin vendor analytics routes
  app.get(
    "/api/admin/vendor-analytics",
    isAdmin,
    async (req: Request, res: Response) => {
      try {
        const timeRange = (req.query.timeRange as string) || "30d";
        let dateFilter = "";

        switch (timeRange) {
          case "7d":
            dateFilter = "AND o.created_at >= NOW() - INTERVAL '7 days'";
            break;
          case "30d":
            dateFilter = "AND o.created_at >= NOW() - INTERVAL '30 days'";
            break;
          case "90d":
            dateFilter = "AND o.created_at >= NOW() - INTERVAL '90 days'";
            break;
          case "1y":
            dateFilter = "AND o.created_at >= NOW() - INTERVAL '1 year'";
            break;
        }

        // Get total and active vendor counts
        const vendorCounts = await db.execute(sql`
          SELECT 
            COUNT(*) as total_vendors,
            COUNT(CASE WHEN v.verification_status = 'verified' THEN 1 END) as active_vendors
          FROM vendors v
        `);

        // Get vendor performance metrics using correct schema
        const vendorMetrics = await db.execute(sql`
          SELECT 
            v.id,
            v.name,
            v.email,
            v.verification_status,
            v.created_at as joined_at,
            COUNT(DISTINCT o.id) as total_orders,
            COALESCE(SUM(CASE WHEN oi.product_id IN (
              SELECT p.id FROM products p WHERE p.vendor_id = v.id
            ) THEN oi.price * oi.quantity ELSE 0 END), 0) as total_revenue,
            COALESCE(AVG(CASE WHEN oi.product_id IN (
              SELECT p.id FROM products p WHERE p.vendor_id = v.id
            ) THEN oi.price * oi.quantity END), 0) as average_order_value,
            COALESCE(
              COUNT(CASE WHEN o.status = 'Delivered' THEN 1 END)::float / 
              NULLIF(COUNT(CASE WHEN o.status IN ('Processing', 'Shipped', 'Delivered') THEN 1 END), 0), 
              0.85
            ) as on_time_delivery_rate,
            COALESCE(AVG(r.rating), 4.5) as quality_score,
            MAX(o.created_at) as last_order_date
          FROM vendors v
          LEFT JOIN products p ON v.id = p.vendor_id
          LEFT JOIN order_items oi ON p.id = oi.product_id
          LEFT JOIN orders o ON oi.order_id = o.id ${sql.raw(dateFilter)}
          LEFT JOIN reviews r ON r.product_id = p.id ${sql.raw(dateFilter.replace("o.created_at", "r.created_at"))}
          GROUP BY v.id, v.name, v.email, v.verification_status, v.created_at
          ORDER BY total_revenue DESC, total_orders DESC
        `);

        const totalVendors = Number(vendorCounts.rows[0]?.total_vendors || 0);
        const activeVendors = Number(vendorCounts.rows[0]?.active_vendors || 0);

        // Calculate averages
        const averageOnTimeDelivery =
          vendorMetrics.rows.length > 0
            ? vendorMetrics.rows.reduce(
              (sum, vendor) => sum + Number(vendor.on_time_delivery_rate),
              0,
            ) / vendorMetrics.rows.length
            : 0.85;

        const averageQualityScore =
          vendorMetrics.rows.length > 0
            ? vendorMetrics.rows.reduce(
              (sum, vendor) => sum + Number(vendor.quality_score),
              0,
            ) / vendorMetrics.rows.length
            : 4.5;

        // Get top 5 performers
        const topPerformers = vendorMetrics.rows.slice(0, 5).map((vendor) => ({
          id: Number(vendor.id),
          name: vendor.name,
          email: vendor.email,
          totalOrders: Number(vendor.total_orders),
          totalRevenue: Number(vendor.total_revenue),
          averageOrderValue: Number(vendor.average_order_value),
          onTimeDeliveryRate: Number(vendor.on_time_delivery_rate),
          qualityScore: Number(vendor.quality_score),
          isActive: vendor.verification_status === "verified",
          joinedAt: vendor.joined_at,
          lastOrderDate: vendor.last_order_date,
        }));

        res.json({
          totalVendors,
          activeVendors,
          averageOnTimeDelivery,
          averageQualityScore,
          topPerformers,
        });
      } catch (error) {
        console.error("Error getting vendor analytics:", error);
        res.status(500).json({ message: "Failed to get vendor analytics" });
      }
    },
  );

  // Admin detailed vendor list for export
  app.get(
    "/api/admin/vendors/detailed",
    isAdmin,
    async (req: Request, res: Response) => {
      try {
        const timeRange = (req.query.timeRange as string) || "30d";
        console.log(`Fetching detailed vendors for time range: ${timeRange}`);

        let dateFilter = "";

        switch (timeRange) {
          case "7d":
            dateFilter = "AND o.created_at >= NOW() - INTERVAL '7 days'";
            break;
          case "30d":
            dateFilter = "AND o.created_at >= NOW() - INTERVAL '30 days'";
            break;
          case "90d":
            dateFilter = "AND o.created_at >= NOW() - INTERVAL '90 days'";
            break;
          case "1y":
            dateFilter = "AND o.created_at >= NOW() - INTERVAL '1 year'";
            break;
        }

        const vendorDetails = await db.execute(sql`
          SELECT 
            v.id,
            v.name,
            v.email,
            v.phone,
            v.address,
            v.city,
            v.state,
            v.verification_status,
            v.created_at as joined_at,
            COUNT(DISTINCT o.id) as total_orders,
            COALESCE(SUM(CASE WHEN oi.product_id IN (
              SELECT p.id FROM products p WHERE p.vendor_id = v.id
            ) THEN oi.price * oi.quantity ELSE 0 END), 0) as total_revenue,
            COALESCE(AVG(CASE WHEN oi.product_id IN (
              SELECT p.id FROM products p WHERE p.vendor_id = v.id
            ) THEN oi.price * oi.quantity END), 0) as average_order_value,
            COALESCE(
              COUNT(CASE WHEN o.status = 'Delivered' THEN 1 END)::float / 
              NULLIF(COUNT(CASE WHEN o.status IN ('Processing', 'Shipped', 'Delivered') THEN 1 END), 0), 
              0.85
            ) as on_time_delivery_rate,
            COALESCE(AVG(r.rating), 4.5) as quality_score,
            MAX(o.created_at) as last_order_date
          FROM vendors v
          LEFT JOIN products p ON v.id = p.vendor_id
          LEFT JOIN order_items oi ON p.id = oi.product_id
          LEFT JOIN orders o ON oi.order_id = o.id ${sql.raw(dateFilter)}
          LEFT JOIN reviews r ON r.product_id = p.id ${sql.raw(dateFilter.replace("o.created_at", "r.created_at"))}
          GROUP BY v.id, v.name, v.email, v.phone, v.address, v.city, v.state, v.verification_status, v.created_at
          ORDER BY v.name ASC
        `);

        const formattedVendors = vendorDetails.rows.map((vendor) => ({
          id: Number(vendor.id),
          name: vendor.name,
          email: vendor.email,
          phone: vendor.phone,
          address: vendor.address,
          city: vendor.city,
          state: vendor.state,
          location:
            vendor.city && vendor.state
              ? `${vendor.city}, ${vendor.state}`
              : vendor.address,
          verificationStatus: vendor.verification_status,
          totalOrders: Number(vendor.total_orders),
          totalRevenue: Number(vendor.total_revenue),
          averageOrderValue: Number(vendor.average_order_value),
          onTimeDeliveryRate: Number(vendor.on_time_delivery_rate),
          qualityScore: Number(vendor.quality_score),
          isActive: vendor.verification_status === "verified",
          joinedAt: vendor.joined_at,
          lastOrderDate: vendor.last_order_date,
        }));

        console.log(
          `Successfully fetched ${formattedVendors.length} detailed vendors`,
        );
        res.json(formattedVendors);
      } catch (error) {
        console.error("Error getting detailed vendor list:", error);
        res.status(500).json({ message: "Failed to get vendor details" });
      }
    },
  );

  // Vendor tracking routes
  app.get(
    "/api/vendor/tracking",
    isVendor,
    async (req: Request, res: Response) => {
      try {
        const vendorId = (req.user as any).vendorId;

        const trackings = await db
          .select({
            id: aftershipTrackings.id,
            orderId: aftershipTrackings.orderId,
            trackingNumber: aftershipTrackings.trackingNumber,
            carrierName: aftershipTrackings.carrierName,
            tag: aftershipTrackings.tag,
            title: aftershipTrackings.title,
            expected_delivery: aftershipTrackings.expected_delivery,
            delivered_at: aftershipTrackings.delivered_at,
            last_updated_at: aftershipTrackings.last_updated_at,
          })
          .from(aftershipTrackings)
          .innerJoin(orders, eq(aftershipTrackings.orderId, orders.id))
          .innerJoin(orderItems, eq(orders.id, orderItems.orderId))
          .innerJoin(products, eq(orderItems.productId, products.id))
          .where(eq(products.vendorId, vendorId))
          .orderBy(aftershipTrackings.createdAt);

        res.json(trackings);
      } catch (error) {
        console.error("Error getting vendor trackings:", error);
        res.status(500).json({ message: "Failed to get trackings" });
      }
    },
  );

  // Admin comprehensive vendor performance metrics
  app.get(
    "/api/admin/vendor-performance-metrics",
    isAdmin,
    async (req: Request, res: Response) => {
      try {
        const timeRange = (req.query.timeRange as string) || "30d";
        let dateFilter = "";

        switch (timeRange) {
          case "7d":
            dateFilter = "AND o.created_at >= NOW() - INTERVAL '7 days'";
            break;
          case "30d":
            dateFilter = "AND o.created_at >= NOW() - INTERVAL '30 days'";
            break;
          case "90d":
            dateFilter = "AND o.created_at >= NOW() - INTERVAL '90 days'";
            break;
          case "1y":
            dateFilter = "AND o.created_at >= NOW() - INTERVAL '1 year'";
            break;
        }

        // Calculate comprehensive performance metrics
        const performanceMetrics = await db.execute(sql`
          WITH vendor_performance AS (
            SELECT 
              v.id,
              v.name,
              v.verification_status,
              COUNT(DISTINCT o.id) as total_orders,
              COALESCE(SUM(CASE WHEN oi.product_id IN (
                SELECT p.id FROM products p WHERE p.vendor_id = v.id
              ) THEN oi.price * oi.quantity ELSE 0 END), 0) as total_revenue,
              COUNT(CASE WHEN o.status = 'Delivered' THEN 1 END) as delivered_orders,
              COUNT(CASE WHEN o.status IN ('Processing', 'Shipped', 'Delivered') THEN 1 END) as processed_orders,
              AVG(CASE WHEN r.rating IS NOT NULL THEN r.rating ELSE 4.5 END) as avg_rating,
              COUNT(CASE WHEN o.payment_status = 'pending' THEN 1 END) as pending_payments,
              COUNT(CASE WHEN v.verification_status = 'expired' THEN 1 END) as expired_contracts
            FROM vendors v
            LEFT JOIN products p ON v.id = p.vendor_id
            LEFT JOIN order_items oi ON p.id = oi.product_id
            LEFT JOIN orders o ON oi.order_id = o.id ${sql.raw(dateFilter)}
            LEFT JOIN reviews r ON r.product_id = p.id ${sql.raw(dateFilter.replace("o.created_at", "r.created_at"))}
            GROUP BY v.id, v.name, v.verification_status
          )
          SELECT 
            COUNT(DISTINCT vp.id) as total_vendors,
            COUNT(CASE WHEN vp.verification_status = 'verified' THEN 1 END) as active_vendors,
            AVG(CASE WHEN vp.processed_orders > 0 THEN vp.delivered_orders::float / vp.processed_orders ELSE 0.85 END) as avg_on_time_delivery,
            AVG(vp.avg_rating) as avg_quality_score,
            COALESCE((
              SELECT SUM(
                CASE WHEN c.discount_type = 'percentage' 
                THEN (oi.price * oi.quantity * c.discount_value / 100)
                ELSE c.discount_value 
                END
              )
              FROM coupons c
              JOIN orders o ON o.coupon_id = c.id
              JOIN order_items oi ON o.id = oi.order_id
              WHERE 1=1 ${sql.raw(dateFilter)}
            ), 0) as total_cost_savings,
            COUNT(CASE WHEN vp.verification_status = 'expired' OR vp.verification_status = 'pending' THEN 1 END) as contracts_needing_renewal,
            COUNT(CASE WHEN vp.avg_rating < 3.5 OR (vp.processed_orders > 0 AND vp.delivered_orders::float / vp.processed_orders < 0.7) THEN 1 END) as performance_alerts,
            SUM(vp.pending_payments) as outstanding_payments,
            COUNT(CASE WHEN vp.verification_status = 'expired' THEN 1 END) as expiring_contracts,
            COUNT(CASE WHEN vp.verification_status = 'suspended' THEN 1 END) as compliance_issues
          FROM vendor_performance vp
        `);

        const metrics = performanceMetrics.rows[0];

        res.json({
          totalVendors: Number(metrics?.total_vendors || 0),
          activeVendors: Number(metrics?.active_vendors || 0),
          averageOnTimeDelivery: Number(metrics?.avg_on_time_delivery || 0.85),
          averageQualityScore: Number(metrics?.avg_quality_score || 4.5),
          totalCostSavings: Number(metrics?.total_cost_savings || 0),
          contractRenewals: Number(metrics?.contracts_needing_renewal || 0),
          performanceAlerts: Number(metrics?.performance_alerts || 0),
          outstandingPayments: Number(metrics?.outstanding_payments || 0),
          expiringContracts: Number(metrics?.expiring_contracts || 0),
          complianceIssues: Number(metrics?.compliance_issues || 0),
        });
      } catch (error) {
        console.error("Error getting vendor performance metrics:", error);
        res.status(500).json({ message: "Failed to get performance metrics" });
      }
    },
  );

  // Site Configuration Routes
  app.get("/api/site-config", async (req, res) => {
    try {
      const config = await storage.getSiteConfig();
      if (!config) {
        // Return default configuration if none exists
        const defaultConfig = {
          siteName: "StyleHub",
          siteTagline: "Your Premium Fashion Destination",
          adminPanelName: "StyleHub Admin",
          vendorPanelName: "StyleHub Vendor",
          primaryColor: "#3B82F6",
          secondaryColor: "#1E40AF",
          footerText: "© 2025 StyleHub. All rights reserved.",
          isMaintenanceMode: false,
        };
        return res.json(defaultConfig);
      }
      res.json(config);
    } catch (error) {
      console.error("Error fetching site configuration:", error);
      res.status(500).json({ message: "Failed to fetch site configuration" });
    }
  });

  app.put("/api/site-config", isAdmin, async (req, res) => {
    try {
      // Check if config exists, if not create it
      let config = await storage.getSiteConfig();
      if (!config) {
        config = await storage.createSiteConfig(req.body);
      } else {
        config = await storage.updateSiteConfig(req.body);
      }

      res.json(config);
    } catch (error) {
      console.error("Error updating site configuration:", error);
      res.status(500).json({ message: "Failed to update site configuration" });
    }
  });

  // Image upload route
  const { uploadMiddleware, handleImageUpload } = await import("./uploads");
  app.post("/api/upload/image", isAdmin, uploadMiddleware, handleImageUpload);

  // Serve uploaded files statically
  app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

  // Make.com Integration API Routes

  // Get all Make.com integrations
  app.get("/api/admin/make-integrations", isAdmin, async (req, res) => {
    try {
      const integrations = await storage.getMakeIntegrations();
      res.json(integrations);
    } catch (error) {
      console.error("Error fetching Make.com integrations:", error);
      res.status(500).json({ message: "Failed to fetch integrations" });
    }
  });

  // Get specific Make.com integration
  app.get("/api/admin/make-integrations/:id", isAdmin, async (req, res) => {
    try {
      const integrationId = parseInt(req.params.id);
      const integration = await storage.getMakeIntegration(integrationId);

      if (!integration) {
        return res.status(404).json({ message: "Integration not found" });
      }

      res.json(integration);
    } catch (error) {
      console.error("Error fetching Make.com integration:", error);
      res.status(500).json({ message: "Failed to fetch integration" });
    }
  });

  // Create new Make.com integration
  app.post("/api/admin/make-integrations", isAdmin, async (req, res) => {
    try {
      const {
        name,
        description,
        webhookUrl,
        secretKey,
        triggerEvents,
        isActive,
      } = req.body;

      if (!name || !webhookUrl) {
        return res
          .status(400)
          .json({ message: "Name and webhook URL are required" });
      }

      const integration = await storage.createMakeIntegration({
        name,
        description: description || null,
        webhookUrl,
        secretKey: secretKey || null,
        triggerEvents: triggerEvents || [],
        isActive: isActive !== false,
      });

      res.status(201).json(integration);
    } catch (error) {
      console.error("Error creating Make.com integration:", error);
      res.status(500).json({ message: "Failed to create integration" });
    }
  });

  // Update Make.com integration
  app.put("/api/admin/make-integrations/:id", isAdmin, async (req, res) => {
    try {
      const integrationId = parseInt(req.params.id);
      const updateData = req.body;

      const integration = await storage.updateMakeIntegration(
        integrationId,
        updateData,
      );

      if (!integration) {
        return res.status(404).json({ message: "Integration not found" });
      }

      res.json(integration);
    } catch (error) {
      console.error("Error updating Make.com integration:", error);
      res.status(500).json({ message: "Failed to update integration" });
    }
  });

  // Delete Make.com integration
  app.delete("/api/admin/make-integrations/:id", isAdmin, async (req, res) => {
    try {
      const integrationId = parseInt(req.params.id);
      const success = await storage.deleteMakeIntegration(integrationId);

      if (!success) {
        return res.status(404).json({ message: "Integration not found" });
      }

      res.status(204).send();
    } catch (error) {
      console.error("Error deleting Make.com integration:", error);
      res.status(500).json({ message: "Failed to delete integration" });
    }
  });

  // Get execution logs for an integration
  app.get(
    "/api/admin/make-integrations/:id/logs",
    isAdmin,
    async (req, res) => {
      try {
        const integrationId = parseInt(req.params.id);
        const { limit = 50, offset = 0 } = req.query;

        const logs = await storage.getMakeExecutionLogs(integrationId, {
          limit: parseInt(limit as string),
          offset: parseInt(offset as string),
        });

        res.json(logs);
      } catch (error) {
        console.error("Error fetching execution logs:", error);
        res.status(500).json({ message: "Failed to fetch execution logs" });
      }
    },
  );

  // Get all execution logs
  app.get("/api/admin/make-execution-logs", isAdmin, async (req, res) => {
    try {
      const { limit = 100, offset = 0, status } = req.query;

      const logs = await storage.getAllMakeExecutionLogs({
        limit: parseInt(limit as string),
        offset: parseInt(offset as string),
        status: status as string,
      });

      res.json(logs);
    } catch (error) {
      console.error("Error fetching all execution logs:", error);
      res.status(500).json({ message: "Failed to fetch execution logs" });
    }
  });

  // Test Make.com integration
  app.post(
    "/api/admin/make-integrations/:id/test",
    isAdmin,
    async (req, res) => {
      try {
        const integrationId = parseInt(req.params.id);
        const testData = req.body.testData || {
          test: true,
          timestamp: new Date().toISOString(),
        };

        const integration = await storage.getMakeIntegration(integrationId);
        if (!integration) {
          return res.status(404).json({ message: "Integration not found" });
        }

        // Send test webhook
        try {
          const response = await fetch(integration.webhookUrl, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...(integration.secretKey && {
                "X-Secret-Key": integration.secretKey,
              }),
            },
            body: JSON.stringify({
              event: "test",
              data: testData,
              integrationId,
              timestamp: new Date().toISOString(),
            }),
          });

          const responseData = await response.text();

          // Log the test execution
          await storage.createMakeExecutionLog({
            integrationId,
            automationId: null, // Test execution
            status: response.ok ? "success" : "failed",
            payload: testData,
            response: responseData,
            errorMessage: response.ok
              ? null
              : `HTTP ${response.status}: ${response.statusText}`,
          });

          res.json({
            success: response.ok,
            status: response.status,
            statusText: response.statusText,
            response: responseData,
          });
        } catch (fetchError) {
          // Log the failed test execution
          await storage.createMakeExecutionLog({
            integrationId,
            automationId: null,
            status: "failed",
            payload: testData,
            response: null,
            errorMessage: fetchError.message,
          });

          res.status(500).json({
            success: false,
            error: fetchError.message,
          });
        }
      } catch (error) {
        console.error("Error testing Make.com integration:", error);
        res.status(500).json({ message: "Failed to test integration" });
      }
    },
  );

  // Webhook endpoint for Make.com to send data back
  app.post("/api/webhooks/make/:integrationId", async (req, res) => {
    try {
      const integrationId = parseInt(req.params.integrationId);
      const payload = req.body;

      const integration = await storage.getMakeIntegration(integrationId);
      if (!integration) {
        return res.status(404).json({ message: "Integration not found" });
      }

      // Verify secret key if provided
      if (integration.secretKey) {
        const providedSecret =
          req.headers["x-secret-key"] || req.headers["authorization"];
        if (providedSecret !== integration.secretKey) {
          return res.status(401).json({ message: "Invalid secret key" });
        }
      }

      // Log the incoming webhook
      await storage.createMakeExecutionLog({
        integrationId,
        automationId: null,
        status: "success",
        payload,
        response: "Webhook received successfully",
        errorMessage: null,
      });

      // Process the webhook data based on the payload
      if (payload.action === "update_order_status" && payload.orderId) {
        // Update order status
        await storage.updateOrderStatus(payload.orderId, payload.status);
      } else if (
        payload.action === "send_notification" &&
        payload.notification
      ) {
        // Handle notifications (could integrate with email service)
        console.log("Make.com notification:", payload.notification);
      } else if (payload.action === "update_inventory" && payload.productId) {
        // Update inventory levels
        await storage.updateProductStock(payload.productId, payload.stock);
      }

      res.json({ received: true, processed: true });
    } catch (error) {
      console.error("Error processing Make.com webhook:", error);

      // Log the error
      try {
        await storage.createMakeExecutionLog({
          integrationId: parseInt(req.params.integrationId),
          automationId: null,
          status: "failed",
          payload: req.body,
          response: null,
          errorMessage: error.message,
        });
      } catch (logError) {
        console.error("Error logging webhook failure:", logError);
      }

      res.status(500).json({ message: "Failed to process webhook" });
    }
  });

  // Helper function to trigger Make.com webhooks on specific events
  async function triggerMakeWebhook(eventType: string, data: any) {
    try {
      const integrations = await storage.getMakeIntegrations();

      const relevantIntegrations = integrations.filter(
        (integration) =>
          integration.isActive && integration.triggerEvents.includes(eventType),
      );

      for (const integration of relevantIntegrations) {
        try {
          const response = await fetch(integration.webhookUrl, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...(integration.secretKey && {
                "X-Secret-Key": integration.secretKey,
              }),
            },
            body: JSON.stringify({
              event: eventType,
              data,
              integrationId: integration.id,
              timestamp: new Date().toISOString(),
            }),
          });

          const responseData = await response.text();

          // Log the execution
          await storage.createMakeExecutionLog({
            integrationId: integration.id,
            automationId: null,
            status: response.ok ? "success" : "failed",
            payload: data,
            response: responseData,
            errorMessage: response.ok
              ? null
              : `HTTP ${response.status}: ${response.statusText}`,
          });
        } catch (webhookError) {
          console.error(
            `Error triggering webhook for integration ${integration.id}:`,
            webhookError,
          );

          // Log the error
          await storage.createMakeExecutionLog({
            integrationId: integration.id,
            automationId: null,
            status: "failed",
            payload: data,
            response: null,
            errorMessage: webhookError.message,
          });
        }
      }
    } catch (error) {
      console.error("Error in triggerMakeWebhook:", error);
    }
  }

  // ============= ADMIN NOTIFICATION ROUTES =============

  // Get all admin notifications
  app.get("/api/admin/notifications", isAdmin, async (req, res) => {
    try {
      const {
        isRead,
        isArchived,
        type,
        category,
        priority,
        limit = 50,
        offset = 0,
      } = req.query;

      const options = {
        isRead:
          isRead === "true" ? true : isRead === "false" ? false : undefined,
        isArchived:
          isArchived === "true"
            ? true
            : isArchived === "false"
              ? false
              : undefined,
        type: type as string,
        category: category as string,
        priority: priority as string,
        limit: parseInt(limit as string),
        offset: parseInt(offset as string),
      };

      const notifications = await storage.getAdminNotifications(options);
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching admin notifications:", error);
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  // Get notification count
  app.get("/api/admin/notifications/count", isAdmin, async (req, res) => {
    try {
      const count = await storage.getUnreadNotificationCount();
      res.json({ count });
    } catch (error) {
      console.error("Error getting notification count:", error);
      res.status(500).json({ message: "Failed to get notification count" });
    }
  });

  // Get specific notification
  app.get("/api/admin/notifications/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid notification ID" });
      }

      const notification = await storage.getAdminNotification(id);
      if (!notification) {
        return res.status(404).json({ message: "Notification not found" });
      }

      res.json(notification);
    } catch (error) {
      console.error("Error fetching notification:", error);
      res.status(500).json({ message: "Failed to fetch notification" });
    }
  });

  // Mark notification as read
  app.patch("/api/admin/notifications/:id/read", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid notification ID" });
      }

      const notification = await storage.markNotificationAsRead(id);
      if (!notification) {
        return res.status(404).json({ message: "Notification not found" });
      }

      res.json(notification);
    } catch (error) {
      console.error("Error marking notification as read:", error);
      res.status(500).json({ message: "Failed to mark notification as read" });
    }
  });

  // Mark notification as unread
  app.patch(
    "/api/admin/notifications/:id/unread",
    isAdmin,
    async (req, res) => {
      try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
          return res.status(400).json({ message: "Invalid notification ID" });
        }

        const notification = await storage.markNotificationAsUnread(id);
        if (!notification) {
          return res.status(404).json({ message: "Notification not found" });
        }

        res.json(notification);
      } catch (error) {
        console.error("Error marking notification as unread:", error);
        res
          .status(500)
          .json({ message: "Failed to mark notification as unread" });
      }
    },
  );

  // Archive notification
  app.patch(
    "/api/admin/notifications/:id/archive",
    isAdmin,
    async (req, res) => {
      try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
          return res.status(400).json({ message: "Invalid notification ID" });
        }

        const notification = await storage.archiveNotification(id);
        if (!notification) {
          return res.status(404).json({ message: "Notification not found" });
        }

        res.json(notification);
      } catch (error) {
        console.error("Error archiving notification:", error);
        res.status(500).json({ message: "Failed to archive notification" });
      }
    },
  );

  // Mark all notifications as read
  app.patch(
    "/api/admin/notifications/mark-all-read",
    isAdmin,
    async (req, res) => {
      try {
        const success = await storage.markAllNotificationsAsRead();
        res.json({ success });
      } catch (error) {
        console.error("Error marking all notifications as read:", error);
        res
          .status(500)
          .json({ message: "Failed to mark all notifications as read" });
      }
    },
  );

  // Delete notification
  app.delete("/api/admin/notifications/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid notification ID" });
      }

      const success = await storage.deleteAdminNotification(id);
      if (!success) {
        return res.status(404).json({ message: "Notification not found" });
      }

      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting notification:", error);
      res.status(500).json({ message: "Failed to delete notification" });
    }
  });
  app.get(
    "/api/admin/activity",
    (req, res, next) => {
      // Use process.stdout.write for immediate output
      process.stdout.write(
        `\n🚨🚨🚨 ACTIVITY ROUTE ENTRY AT ${new Date().toISOString()} 🚨🚨🚨\n`,
      );
      console.log("🚨 ROUTE HIT - Before isAdmin middleware");
      console.log("🚨 User object:", req.user);
      console.log("🚨 Headers:", req.headers);
      next();
    },
    isAdmin,
    async (req, res) => {
      process.stdout.write(
        `\n🔥🔥🔥 ACTIVITY ROUTE AFTER ADMIN CHECK 🔥🔥🔥\n`,
      );
      console.log("🔥 === ACTIVITY ROUTE EXECUTING ===");
      console.log("🔥 User:", req.user?.username);
      console.log("🔥 User ID:", req.user?.id);
      console.log("🔥 Timestamp:", new Date().toISOString());
      console.log("🔥 Starting activity data fetch...");
      console.log("🔥 Request method:", req.method);
      console.log("🔥 Request path:", req.path);
      try {
        process.stdout.write("🔄 Starting try block for activity data\n");
        console.log("🔄 About to fetch orders and users...");

        // Get recent orders and users with proper error handling
        let recentOrders = [];
        let recentUsers = [];

        console.log("📦 About to call storage.getOrders()...");
        try {
          const allOrders = await storage.getOrders();
          process.stdout.write(
            `✅ Orders retrieved: ${allOrders.length} total\n`,
          );
          recentOrders = allOrders
            .sort(
              (a, b) =>
                new Date(b.createdAt).getTime() -
                new Date(a.createdAt).getTime(),
            )
            .slice(0, 10);
        } catch (orderError) {
          process.stdout.write(
            `❌ Error fetching orders: ${orderError.message}\n`,
          );
          console.warn("Error fetching recent orders:", orderError);
        }

        console.log("👥 About to call storage.getUsers()...");
        try {
          const allUsers = await storage.getUsers();
          process.stdout.write(
            `✅ Users retrieved: ${allUsers.length} total\n`,
          );
          recentUsers = allUsers
            .filter((user) => user.role === "customer")
            .sort(
              (a, b) =>
                new Date(b.createdAt).getTime() -
                new Date(a.createdAt).getTime(),
            )
            .slice(0, 5);
        } catch (userError) {
          console.warn("Error fetching recent users:", userError);
        }

        const activities = [];

        // Add order activities with async user lookup
        for (const order of recentOrders) {
          try {
            let customerName = "Customer";
            if (order.userId) {
              const user = await storage.getUser(order.userId);
              customerName = user?.firstName || user?.username || "Customer";
            }

            activities.push({
              user: customerName,
              action: "placed an order",
              details: `Order #${order.id} - $${order.total?.toFixed(2) || "0.00"}`,
              timestamp: order.createdAt,
              type: "order",
              amount: order.total?.toFixed(2) || "0.00",
            });
          } catch (error) {
            console.warn(`Error processing order ${order.id}:`, error);
          }
        }

        // Add signup activities
        recentUsers.forEach((user) => {
          activities.push({
            user: user.firstName || user.username || "New User",
            action: "created an account",
            details: "New customer registration",
            timestamp: user.createdAt,
            type: "signup",
          });
        });

        // Add product view activities (mock data)
        const mockProductViews = [
          { productName: "Premium Sneakers", views: 15 },
          { productName: "Summer Collection", views: 8 },
          { productName: "Designer Jacket", views: 12 },
        ];

        mockProductViews.forEach((view, index) => {
          const timestamp = new Date();
          timestamp.setMinutes(timestamp.getMinutes() - (index + 1) * 3);

          activities.push({
            user: "Anonymous User",
            action: "viewed product",
            details: `${view.productName} - ${view.views} views`,
            timestamp: timestamp.toISOString(),
            type: "product_view",
          });
        });

        // Sort by timestamp (most recent first)
        activities.sort(
          (a, b) =>
            new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
        );

        process.stdout.write(
          `\n🎉🎉🎉 ACTIVITY DATA READY! Total: ${activities.length} 🎉🎉🎉\n`,
        );
        console.log(
          "🔥 Activity data prepared successfully, returning",
          activities.length,
          "activities",
        );
        console.log("🔥 Sample activity:", activities[0] || "No activities");

        const result = activities.slice(0, 10);
        process.stdout.write(
          `📤 Sending response with ${result.length} activities\n`,
        );
        res.json(result);
      } catch (error) {
        process.stdout.write(`\n💥💥💥 ACTIVITY ROUTE ERROR 💥💥💥\n`);
        console.error("🔥 ERROR in activity route:", error);
        console.error("🔥 Error details:", error.message);
        console.error("🔥 Error stack:", error.stack);
        res.status(500).json({
          message: "Failed to fetch activity data",
          error: error.message,
        });
      }
    },
  );

  app.get("/api/admin/traffic", isAdmin, async (req, res) => {
    try {
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);

      // Get actual data from database
      let totalOrders = 0;
      let totalCustomers = 0;
      let totalProducts = 0;

      try {
        const orders = await storage.getOrders();
        const users = await storage.getUsers();
        const products = await storage.getProducts();

        totalOrders = orders.length;
        totalCustomers = users.filter(
          (user) => user.role === "customer",
        ).length;
        totalProducts = products.length;
      } catch (dataError) {
        console.warn("Error fetching base data for traffic:", dataError);
      }

      // Generate realistic traffic data based on actual data
      const baseVisitors = Math.max(totalCustomers * 3, 100);
      const basePageViews = Math.max(totalOrders * 5, 300);

      const trafficData = {
        todayVisitors: Math.floor(baseVisitors + Math.random() * 100),
        yesterdayVisitors: Math.floor(baseVisitors * 0.9 + Math.random() * 50),
        pageViews: Math.floor(basePageViews + Math.random() * 200),
        bounceRate: (Math.random() * 15 + 30).toFixed(1) + "%",
        avgSessionDuration: `${Math.floor(Math.random() * 3) + 2}:${Math.floor(
          Math.random() * 60,
        )
          .toString()
          .padStart(2, "0")}`,
        conversionRate: (Math.random() * 3 + 1.5).toFixed(2) + "%",
        newUsers: Math.floor(Math.random() * 50) + 20,
        returningUsers: Math.floor(Math.random() * 150) + 80,
        topPages: [
          {
            path: "/",
            views: Math.floor(Math.random() * 200) + 300,
            name: "Homepage",
          },
          {
            path: "/products",
            views: Math.floor(Math.random() * 150) + 200,
            name: "Products",
          },
          {
            path: "/categories",
            views: Math.floor(Math.random() * 100) + 120,
            name: "Categories",
          },
          {
            path: "/cart",
            views: Math.floor(Math.random() * 80) + 50,
            name: "Shopping Cart",
          },
          {
            path: "/checkout",
            views: Math.floor(Math.random() * 40) + 30,
            name: "Checkout",
          },
        ],
        topSources: [
          {
            source: "Direct",
            visits: Math.floor(Math.random() * 200) + 300,
            percentage: "45%",
          },
          {
            source: "Google",
            visits: Math.floor(Math.random() * 150) + 200,
            percentage: "30%",
          },
          {
            source: "Social Media",
            visits: Math.floor(Math.random() * 100) + 80,
            percentage: "15%",
          },
          {
            source: "Email",
            visits: Math.floor(Math.random() * 50) + 40,
            percentage: "10%",
          },
        ],
        deviceTypes: [
          {
            device: "Desktop",
            percentage: 45,
            users: Math.floor(Math.random() * 200) + 180,
          },
          {
            device: "Mobile",
            percentage: 40,
            users: Math.floor(Math.random() * 180) + 160,
          },
          {
            device: "Tablet",
            percentage: 15,
            users: Math.floor(Math.random() * 80) + 60,
          },
        ],
        hourlyVisits: Array.from({ length: 24 }, (_, hour) => ({
          hour: hour.toString().padStart(2, "0") + ":00",
          visits:
            Math.floor(Math.random() * 50) +
            (hour >= 9 && hour <= 17 ? 30 : 10),
        })),
      };

      res.json(trafficData);
    } catch (error) {
      console.error("Error fetching traffic data:", error);
      res.status(500).json({
        message: "Failed to fetch traffic data",
        error: error.message,
      });
    }
  });

  app.get("/api/admin/alerts", isAdmin, async (req, res) => {
    try {
      const alerts = [];

      // Check for low stock products
      try {
        const allProducts = await storage.getProducts();
        const lowStockProducts = allProducts.filter((product) => {
          const stock = product.stock || 0;
          return stock < 10 && stock >= 0; // Products with less than 10 items
        });

        if (lowStockProducts.length > 0) {
          alerts.push({
            id: "low-stock",
            severity: "warning",
            title: "Low Stock Alert",
            message: `${lowStockProducts.length} products have low stock levels`,
            type: "inventory",
            timestamp: new Date().toISOString(),
            count: lowStockProducts.length,
          });
        }

        // Check for out of stock products
        const outOfStockProducts = allProducts.filter(
          (product) => (product.stock || 0) === 0,
        );
        if (outOfStockProducts.length > 0) {
          alerts.push({
            id: "out-of-stock",
            severity: "critical",
            title: "Out of Stock",
            message: `${outOfStockProducts.length} products are out of stock`,
            type: "inventory",
            timestamp: new Date().toISOString(),
            count: outOfStockProducts.length,
          });
        }
      } catch (stockError) {
        console.warn("Error checking stock levels:", stockError);
      }

      // Check for pending orders
      try {
        const allOrders = await storage.getOrders();
        const pendingOrders = allOrders.filter(
          (order) =>
            order.status === "Order Placed" || order.status === "pending",
        );

        if (pendingOrders.length > 5) {
          alerts.push({
            id: "pending-orders",
            severity: "info",
            title: "Pending Orders",
            message: `${pendingOrders.length} orders require attention`,
            type: "orders",
            timestamp: new Date().toISOString(),
            count: pendingOrders.length,
          });
        }
      } catch (orderError) {
        console.warn("Error checking pending orders:", orderError);
      }

      // Check for failed payments (mock)
      const failedPayments = Math.floor(Math.random() * 3);
      if (failedPayments > 0) {
        alerts.push({
          id: "payment-failures",
          severity: "critical",
          title: "Payment Failures",
          message: `${failedPayments} payment(s) failed in the last hour`,
          type: "payment",
          timestamp: new Date().toISOString(),
          count: failedPayments,
        });
      }

      // Check system health (mock)
      const systemLoad = Math.random();
      if (systemLoad > 0.8) {
        alerts.push({
          id: "system-load",
          severity: "warning",
          title: "High System Load",
          message: "Server load is above normal levels",
          type: "system",
          timestamp: new Date().toISOString(),
          load: Math.round(systemLoad * 100),
        });
      }

      res.json(alerts);
    } catch (error) {
      console.error("Error fetching alerts:", error);
      res
        .status(500)
        .json({ message: "Failed to fetch alerts", error: error.message });
    }
  });

  app.get("/api/admin/active-customers", isAdmin, async (req, res) => {
    try {
      // Get recent activity to estimate active customers
      let recentOrders = 0;
      let totalCustomers = 0;

      try {
        const orders = await storage.getOrders();
        const users = await storage.getUsers();

        // Count orders from last 24 hours
        const last24Hours = new Date();
        last24Hours.setHours(last24Hours.getHours() - 24);

        recentOrders = orders.filter(
          (order) => new Date(order.createdAt) > last24Hours,
        ).length;

        totalCustomers = users.filter(
          (user) => user.role === "customer",
        ).length;
      } catch (dataError) {
        console.warn("Error fetching customer data:", dataError);
      }

      // Estimate active customers based on recent activity
      const baseActive = Math.max(Math.floor(recentOrders * 2), 5);
      const activeCount = Math.floor(baseActive + Math.random() * 20);
      const browsing = Math.floor(activeCount * 0.7);
      const shopping = Math.floor(activeCount * 0.2);
      const checking_out = Math.floor(activeCount * 0.1);

      res.json({
        total: activeCount,
        browsing: browsing,
        shopping: shopping,
        checking_out: checking_out,
        last_updated: new Date().toISOString(),
        recent_orders_24h: recentOrders,
        total_customers: totalCustomers,
        activity_breakdown: [
          {
            status: "Browsing",
            count: browsing,
            percentage: Math.round((browsing / activeCount) * 100),
          },
          {
            status: "Shopping",
            count: shopping,
            percentage: Math.round((shopping / activeCount) * 100),
          },
          {
            status: "Checkout",
            count: checking_out,
            percentage: Math.round((checking_out / activeCount) * 100),
          },
        ],
      });
    } catch (error) {
      console.error("Error fetching active customers:", error);
      res.status(500).json({
        message: "Failed to fetch active customers",
        error: error.message,
      });
    }
  });

  // Helper function to format time ago
  function formatTimeAgo(dateString: string): string {
    const now = new Date();
    const date = new Date(dateString);
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} min ago`;

    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24)
      return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;

    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
  }
  // ============= NOTIFICATION HELPER FUNCTIONS =============

  ///Inventory manangemnt =========================
  app.get(
    "/api/admin/revenue-chart",
    isAdmin,
    async (req: Request, res: Response) => {
      const user = (req as any).user;

      console.log(
        `🚨 REVENUE CHART ROUTE - User: ${user?.username || "Unknown"} at ${new Date().toISOString()}`,
      );

      try {
        const { period = "last_week" } = req.query;
        console.log(`📊 Revenue chart period: ${period}`);

        const orders = await storage.getOrders();
        console.log(`📦 Orders retrieved: ${orders.length} total`);

        const now = new Date();
        let currentStartDate = new Date();
        let previousStartDate = new Date();
        let previousEndDate = new Date();

        // Set date ranges based on selected period
        switch (period) {
          case "today":
            currentStartDate.setHours(0, 0, 0, 0);
            previousStartDate.setDate(now.getDate() - 1);
            previousStartDate.setHours(0, 0, 0, 0);
            previousEndDate.setDate(now.getDate() - 1);
            previousEndDate.setHours(23, 59, 59, 999);
            break;
          case "yesterday":
            currentStartDate.setDate(now.getDate() - 1);
            currentStartDate.setHours(0, 0, 0, 0);
            previousStartDate.setDate(now.getDate() - 2);
            previousStartDate.setHours(0, 0, 0, 0);
            previousEndDate.setDate(now.getDate() - 2);
            previousEndDate.setHours(23, 59, 59, 999);
            break;
          case "last_week":
            currentStartDate.setDate(now.getDate() - 7);
            previousStartDate.setDate(now.getDate() - 14);
            previousEndDate.setDate(now.getDate() - 7);
            break;
          case "last_month":
            currentStartDate.setMonth(now.getMonth() - 1);
            previousStartDate.setMonth(now.getMonth() - 2);
            previousEndDate.setMonth(now.getMonth() - 1);
            break;
          case "last_quarter":
            currentStartDate.setMonth(now.getMonth() - 3);
            previousStartDate.setMonth(now.getMonth() - 6);
            previousEndDate.setMonth(now.getMonth() - 3);
            break;
          case "last_year":
            currentStartDate.setFullYear(now.getFullYear() - 1);
            previousStartDate.setFullYear(now.getFullYear() - 2);
            previousEndDate.setFullYear(now.getFullYear() - 1);
            break;
          default:
            currentStartDate.setDate(now.getDate() - 7);
            previousStartDate.setDate(now.getDate() - 14);
            previousEndDate.setDate(now.getDate() - 7);
        }

        // Filter orders for current and previous periods
        const currentPeriodOrders = orders.filter((order: any) => {
          const orderDate = new Date(order.createdAt || "");
          return orderDate >= currentStartDate && orderDate <= now;
        });

        const previousPeriodOrders = orders.filter((order: any) => {
          const orderDate = new Date(order.createdAt || "");
          return orderDate >= previousStartDate && orderDate <= previousEndDate;
        });

        // Calculate revenue totals
        const currentRevenue = currentPeriodOrders.reduce(
          (sum: number, order: any) => sum + (order.total || 0),
          0,
        );
        const previousRevenue = previousPeriodOrders.reduce(
          (sum: number, order: any) => sum + (order.total || 0),
          0,
        );

        // Calculate percentage change
        const revenueChange =
          previousRevenue > 0
            ? ((currentRevenue - previousRevenue) / previousRevenue) * 100
            : currentRevenue > 0
              ? 100
              : 0;

        // Generate detailed chart data
        let chartData: { period: string; revenue: number }[] = [];

        const formatPeriod = (date: Date, periodType: string) => {
          switch (periodType) {
            case "today":
            case "yesterday":
              return date.toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
                hour12: false,
              });
            case "last_week":
              return date.toLocaleDateString("en-US", { weekday: "short" });
            case "last_month":
              return date.toLocaleDateString("en-US", { day: "2-digit" });
            case "last_quarter":
            case "last_year":
              return date.toLocaleDateString("en-US", { month: "short" });
            default:
              return date.toLocaleDateString("en-US", {
                month: "short",
                day: "2-digit",
              });
          }
        };

        // Create time-based chart data
        if (period === "today" || period === "yesterday") {
          // Hourly breakdown (every 4 hours)
          for (let hour = 0; hour < 24; hour += 4) {
            const periodStart = new Date(currentStartDate);
            periodStart.setHours(hour, 0, 0, 0);
            const periodEnd = new Date(periodStart);
            periodEnd.setHours(hour + 3, 59, 59, 999);

            const periodOrders = currentPeriodOrders.filter((order: any) => {
              const orderDate = new Date(order.createdAt || "");
              return orderDate >= periodStart && orderDate <= periodEnd;
            });

            const periodRevenue = periodOrders.reduce(
              (sum: number, order: any) => sum + (order.total || 0),
              0,
            );

            chartData.push({
              period: formatPeriod(periodStart, period as string),
              revenue: periodRevenue,
            });
          }
        } else if (period === "last_week") {
          // Daily breakdown for last week
          for (let day = 6; day >= 0; day--) {
            const periodDate = new Date(now);
            periodDate.setDate(now.getDate() - day);
            periodDate.setHours(0, 0, 0, 0);
            const periodEnd = new Date(periodDate);
            periodEnd.setHours(23, 59, 59, 999);

            const periodOrders = orders.filter((order: any) => {
              const orderDate = new Date(order.createdAt || "");
              return orderDate >= periodDate && orderDate <= periodEnd;
            });

            const periodRevenue = periodOrders.reduce(
              (sum: number, order: any) => sum + (order.total || 0),
              0,
            );

            chartData.push({
              period: formatPeriod(periodDate, period as string),
              revenue: periodRevenue,
            });
          }
        } else {
          // Weekly/Monthly breakdown for longer periods
          const periods =
            period === "last_month" ? 4 : period === "last_quarter" ? 3 : 12;

          for (let i = periods - 1; i >= 0; i--) {
            const periodStart = new Date(currentStartDate);
            const periodEnd = new Date(now);

            if (period === "last_month") {
              periodStart.setDate(currentStartDate.getDate() + i * 7);
              periodEnd.setDate(periodStart.getDate() + 6);
            } else if (period === "last_quarter") {
              periodStart.setMonth(currentStartDate.getMonth() + i);
              periodEnd.setMonth(periodStart.getMonth() + 1);
              periodEnd.setDate(0);
            } else {
              // last_year
              periodStart.setMonth(currentStartDate.getMonth() + i);
              periodEnd.setMonth(periodStart.getMonth() + 1);
              periodEnd.setDate(0);
            }

            const periodOrders = orders.filter((order: any) => {
              const orderDate = new Date(order.createdAt || "");
              return orderDate >= periodStart && orderDate <= periodEnd;
            });

            const periodRevenue = periodOrders.reduce(
              (sum: number, order: any) => sum + (order.total || 0),
              0,
            );

            chartData.push({
              period: formatPeriod(periodStart, period as string),
              revenue: periodRevenue,
            });
          }
        }

        // If no chart data, show current vs previous comparison
        if (chartData.length === 0 || chartData.every((d) => d.revenue === 0)) {
          chartData = [
            { period: "Previous", revenue: previousRevenue },
            { period: "Current", revenue: currentRevenue },
          ];
        }

        const responseData = {
          currentRevenue: Math.round(currentRevenue * 100) / 100,
          previousRevenue: Math.round(previousRevenue * 100) / 100,
          revenueChange: Math.round(revenueChange * 100) / 100,
          chartData,
          period,
          totalOrders: currentPeriodOrders.length,
          previousOrders: previousPeriodOrders.length,
        };

        console.log(
          `💰 Revenue data prepared: Current: $${responseData.currentRevenue}, Previous: $${responseData.previousRevenue}, Change: ${responseData.revenueChange}%`,
        );

        res.json(responseData);
      } catch (error) {
        console.error("❌ Error fetching revenue chart data:", error);
        res.status(500).json({
          error: "Failed to fetch revenue chart data",
          currentRevenue: 0,
          previousRevenue: 0,
          revenueChange: 0,
          chartData: [{ period: "No Data", revenue: 0 }],
        });
      }
    },
  );

  // Get stock movement analytics for last 24 hours
  app.get(
    "/api/admin/stock-movements",
    isAdmin,
    async (req: Request, res: Response) => {
      const user = (req as any).user;

      console.log(
        `📦 STOCK MOVEMENTS ROUTE - User: ${user?.username || "Unknown"} at ${new Date().toISOString()}`,
      );

      try {
        // Get current time and 24 hours ago
        const now = new Date();
        const last24Hours = new Date(now.getTime() - 24 * 60 * 60 * 1000);

        // Mock stock movement data (in a real app, this would come from stock_movements table)
        const stockMovements = {
          additions: Math.floor(Math.random() * 50) + 20,
          reductions: Math.floor(Math.random() * 80) + 40,
          adjustments: Math.floor(Math.random() * 15) + 5,
          transfers: Math.floor(Math.random() * 10) + 2,
          activeSKUs: 0,
          totalMovements: 0,
          recentMovements: [
            {
              id: 1,
              productName: "Sample Product 1",
              sku: "SKU001",
              movementType: "stock_in",
              quantity: 50,
              timestamp: new Date(
                now.getTime() - 2 * 60 * 60 * 1000,
              ).toISOString(),
              reason: "Purchase order received",
            },
            {
              id: 2,
              productName: "Sample Product 2",
              sku: "SKU002",
              movementType: "stock_out",
              quantity: -25,
              timestamp: new Date(
                now.getTime() - 4 * 60 * 60 * 1000,
              ).toISOString(),
              reason: "Order fulfillment",
            },
            {
              id: 3,
              productName: "Sample Product 3",
              sku: "SKU003",
              movementType: "adjustment",
              quantity: -5,
              timestamp: new Date(
                now.getTime() - 6 * 60 * 60 * 1000,
              ).toISOString(),
              reason: "Damage adjustment",
            },
          ],
        };

        // Try to get real inventory data if available
        try {
          const inventoryData = await storage.getProducts();
          stockMovements.activeSKUs = inventoryData.filter(
            (product) => (product.stock || 0) > 0,
          ).length;
        } catch (error) {
          console.warn(
            "Could not fetch inventory data for stock movements:",
            error,
          );
          stockMovements.activeSKUs = 150; // fallback
        }

        stockMovements.totalMovements =
          stockMovements.additions +
          stockMovements.reductions +
          stockMovements.adjustments;

        console.log(
          `📊 Stock movements data prepared: ${stockMovements.totalMovements} total movements`,
        );

        res.json(stockMovements);
      } catch (error) {
        console.error("❌ Error fetching stock movements:", error);
        res.status(500).json({
          error: "Failed to fetch stock movements",
          additions: 0,
          reductions: 0,
          adjustments: 0,
          activeSKUs: 0,
          totalMovements: 0,
          recentMovements: [],
        });
      }
    },
  );

  // Get inventory alerts and recommendations
  app.get(
    "/api/admin/inventory-alerts",
    isAdmin,
    async (req: Request, res: Response) => {
      const user = (req as any).user;

      console.log(
        `🚨 INVENTORY ALERTS ROUTE - User: ${user?.username || "Unknown"} at ${new Date().toISOString()}`,
      );

      try {
        let alerts = {
          criticalAlerts: {
            zeroStock: 0,
            belowMinimum: 0,
            overstock: 0,
          },
          reorderRecommendations: [],
          fastMovingProducts: [],
          categoryBreakdown: {},
        };

        // Try to get real inventory data
        try {
          const inventoryData = await storage.getProducts();

          // Calculate critical alerts
          alerts.criticalAlerts.zeroStock = inventoryData.filter(
            (product) => (product.stock || 0) === 0,
          ).length;
          alerts.criticalAlerts.belowMinimum = inventoryData.filter(
            (product) => {
              const stock = product.stock || 0;
              const minStock = 10; // default minimum
              return stock <= minStock && stock > 0;
            },
          ).length;
          alerts.criticalAlerts.overstock = inventoryData.filter((product) => {
            const stock = product.stock || 0;
            const minStock = 10;
            return stock > minStock * 5;
          }).length;

          // Get reorder recommendations
          alerts.reorderRecommendations = inventoryData
            .filter((product) => (product.stock || 0) <= 10)
            .slice(0, 5)
            .map((product) => ({
              id: product.id,
              name: product.name,
              sku: product.sku,
              currentStock: product.stock || 0,
              recommendedOrder: Math.max(50, 20),
            }));

          // Get fast-moving products (low stock items)
          alerts.fastMovingProducts = inventoryData
            .filter(
              (product) =>
                (product.stock || 0) < 20 && (product.stock || 0) > 0,
            )
            .slice(0, 5)
            .map((product) => ({
              id: product.id,
              name: product.name,
              sku: product.sku,
              currentStock: product.stock || 0,
              velocity: "High", // mock velocity
            }));
        } catch (error) {
          console.warn("Could not fetch inventory data for alerts:", error);
          // Provide mock data as fallback
          alerts.criticalAlerts = {
            zeroStock: 12,
            belowMinimum: 8,
            overstock: 3,
          };
        }

        console.log(
          `🚨 Inventory alerts prepared: ${alerts.criticalAlerts.zeroStock} zero stock, ${alerts.criticalAlerts.belowMinimum} below minimum`,
        );

        res.json(alerts);
      } catch (error) {
        console.error("❌ Error fetching inventory alerts:", error);
        res.status(500).json({
          error: "Failed to fetch inventory alerts",
          criticalAlerts: { zeroStock: 0, belowMinimum: 0, overstock: 0 },
          reorderRecommendations: [],
          fastMovingProducts: [],
          categoryBreakdown: {},
        });
      }
    },
  );

  // GET /api/admin/inventory-alerts
  app.get("/api/admin//inventory-alerts", isAdmin, async (req, res) => {
    try {
      console.log(
        `🚨 INVENTORY ALERTS ROUTE - User: ${req.user?.username} at ${new Date().toISOString()}`,
      );

      const products = await storage.getProducts();

      // Filter only approved products for alerts
      const approvedProducts = products.filter(
        (product) =>
          product.approvalStatus === "approved" || !product.approvalStatus,
      );

      console.log(
        `Filtered ${products.length} total products to ${approvedProducts.length} approved products for public view`,
      );

      // Get inventory for approved products
      const allInventory = await storage.getInventory();
      const inventory = allInventory.filter((inv) =>
        approvedProducts.some((product) => product.id === inv.productId),
      );

      const criticalAlerts = {
        zeroStock: inventory.filter((item) => item.currentStock === 0),
        belowMinimum: inventory.filter(
          (item) =>
            item.currentStock > 0 && item.currentStock <= item.minimumStock,
        ),
        overstock: inventory.filter(
          (item) => item.currentStock > item.minimumStock * 5,
        ),
      };

      const recommendations = {
        reorderSuggestions: criticalAlerts.belowMinimum.map((item) => ({
          productId: item.productId,
          currentStock: item.currentStock,
          minimumStock: item.minimumStock,
          suggestedOrderQuantity: Math.max(50, item.minimumStock * 2),
        })),
        fastMovingProducts: inventory
          .filter((item) => item.currentStock < item.minimumStock * 2)
          .slice(0, 10),
      };

      console.log(
        `🚨 Inventory alerts prepared: ${criticalAlerts.zeroStock.length} zero stock, ${criticalAlerts.belowMinimum.length} below minimum`,
      );

      res.json({
        criticalAlerts,
        recommendations,
        summary: {
          totalProducts: inventory.length,
          criticalCount:
            criticalAlerts.zeroStock.length +
            criticalAlerts.belowMinimum.length,
          healthyStock: inventory.filter(
            (item) => item.currentStock > item.minimumStock,
          ).length,
        },
      });
    } catch (error) {
      console.error("Error fetching inventory alerts:", error);
      res.status(500).json({ message: "Failed to fetch inventory alerts" });
    }
  });

  // GET /api/admin/inventory-trends
  app.get("/api/admin/inventory/trends", isAdmin, async (req, res) => {
    try {
      console.log(
        `📊 INVENTORY TRENDS ROUTE - User: ${req.user?.username} at ${new Date().toISOString()}`,
      );

      // Generate trend data for the last 30 days
      const trends = [];
      const today = new Date();

      for (let i = 29; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);

        // Simulate realistic data based on day patterns
        const dayOfWeek = date.getDay();
        const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

        const baseStockIn = isWeekend ? 15 : 35;
        const baseStockOut = isWeekend ? 25 : 65;
        const baseAdjustments = isWeekend ? 3 : 8;

        trends.push({
          date: date.toISOString().split("T")[0],
          displayDate: date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          }),
          stockIn: Math.floor(Math.random() * 20) + baseStockIn,
          stockOut: Math.floor(Math.random() * 30) + baseStockOut,
          adjustments: Math.floor(Math.random() * 10) + baseAdjustments,
        });
      }

      console.log(`📊 Generated ${trends.length} days of trend data`);

      res.json({
        trends,
        summary: {
          totalStockIn: trends.reduce((sum, day) => sum + day.stockIn, 0),
          totalStockOut: trends.reduce((sum, day) => sum + day.stockOut, 0),
          totalAdjustments: trends.reduce(
            (sum, day) => sum + day.adjustments,
            0,
          ),
          avgDailyStockIn: Math.round(
            trends.reduce((sum, day) => sum + day.stockIn, 0) / trends.length,
          ),
          avgDailyStockOut: Math.round(
            trends.reduce((sum, day) => sum + day.stockOut, 0) / trends.length,
          ),
        },
      });
    } catch (error) {
      console.error("Error fetching inventory trends:", error);
      res.status(500).json({ message: "Failed to fetch inventory trends" });
    }
  });

  app.post("/api/admin/store_setting", isAdmin, async (req, res) => {
    try {
      const userData = req.body;
      const storeSettingsData = {
        allowGuestCheckout: userData.guestCheckout,
        minimumOrderValue: Number(userData.minimumOrderValue),
        catalogView: userData.catalogView,
        isVisible: userData.visibleProduct,
      };

      const existing = await db.select().from(store_settings).limit(1);

      let savedSettings;
      if (existing.length > 0) {
        // Update the existing row (assuming primary key is 'id')
        const [updated] = await db
          .update(store_settings)
          .set(storeSettingsData)
          .where(eq(store_settings.id, existing[0].id))
          .returning();
        savedSettings = updated;

      } else {
        // Insert new row
        const [inserted] = await db
          .insert(store_settings)
          .values(storeSettingsData)
          .returning();
        savedSettings = inserted;
      }

      res.status(201).json(savedSettings);
    } catch (error) {
      console.error("Error store_setting:", error);
      res.status(500).json({ message: "Failed to save store settings" });
    }
  });

  app.get("/api/admin/get_store_setting", isAdmin, async (req, res) => {
    try {
      const record = await db.select().from(store_settings).limit(1);
      res.status(200).json(record);
    } catch (error) {
      console.error("Error get_store_setting:", error);
      res.status(500).json({ message: "Failed to get store settings" });
    }
  });

   app.get("/api/user/get_store_setting", async (req, res) => {
    try {
      const record = await db.select().from(store_settings).limit(1);
      res.status(200).json(record);
    } catch (error) {
      console.error("Error get_store_setting:", error);
      res.status(500).json({ message: "Failed to get store settings" });
    }
  });

  // Admin Order Settings

  app.post("/api/admin/order_setting", isAdmin, async (req, res) => {
  try {
    const {
      cancelBefore,
      cancellationDescription,
      refundsWithinHours,
      logo,
      storeName,
      storeEmail,
      storePhoneNumber,
      storeWebsiteUrl,
      storeAddress,
      footer,
    } = req.body;

    // Prepare data for DB
  const orderSettingData = {
  cancelBefore,
  cancellationDescription,
  refundsWithinHours: Number(refundsWithinHours),
  logo,
  storeName,
  storeEmail,
  storePhoneNumber,
  storeWebsiteUrl,
  storeAddress,
  footer,
};
// Check if a row already exists (only one row allowed)
    const existing = await db.select().from(admin_order_setting).limit(1);

    let savedSetting;
    if (existing.length > 0) {
      // Update existing row
      const [updated] = await db
        .update(admin_order_setting)
        .set(orderSettingData)
        .where(eq(admin_order_setting.id, existing[0].id))
        .returning();
      savedSetting = updated;
    } else {
      // Insert new row
      const [inserted] = await db
        .insert(admin_order_setting)
        .values(orderSettingData)
        .returning();
      savedSetting = inserted;
    }

    res.status(201).json(savedSetting);
  } catch (error) {
    console.error("Error saving admin order setting:", error);
    res.status(500).json({ message: "Failed to save admin order setting" });
  }
});

  app.get("/api/user/get_order_setting",  async (req, res) => {
    try {
      const record = await db.select().from(admin_order_setting).limit(1);    
      res.status(200).json(record);
    } catch (error) {
      console.error("Error get_order_setting:", error);
      res.status(500).json({ message: "Failed to get order setting" });
    }
  });

  // Helper function to create notifications for various events
  async function createNotification(data: {
    title: string;
    message: string;
    type: string;
    category: string;
    priority?: string;
    relatedEntityType?: string;
    relatedEntityId?: number;
    relatedData?: any;
    actionRequired?: boolean;
    actionUrl?: string;
    actionLabel?: string;
    triggeredBy?: number;
  }) {
    try {
      await storage.createAdminNotification({
        title: data.title,
        message: data.message,
        type: data.type,
        category: data.category,
        priority: data.priority || "medium",
        relatedEntityType: data.relatedEntityType,
        relatedEntityId: data.relatedEntityId,
        relatedData: data.relatedData,
        actionRequired: data.actionRequired || false,
        actionUrl: data.actionUrl,
        actionLabel: data.actionLabel,
        source: "system",
        triggeredBy: data.triggeredBy,
      });
    } catch (error) {
      console.error("Error creating notification:", error);
    }
  }

  // Integration points for existing workflow events

  // Wrap the existing order creation to trigger Make.com webhook and notifications
  const originalCreateOrder = storage.createOrder;
  storage.createOrder = async function (orderData: any) {
    const order = await originalCreateOrder.call(this, orderData);

    // Create notification for new order
    await createNotification({
      title: "New Order Placed",
      message: `Order #${order.id} has been placed${order.userId ? ` by customer ID ${order.userId}` : ""}`,
      type: "order",
      category: "info",
      priority: "high",
      relatedEntityType: "order",
      relatedEntityId: order.id,
      relatedData: {
        total: order.total,
        status: order.status,
        paymentStatus: order.paymentStatus,
      },
      actionRequired: true,
      actionUrl: `/admin/orders/${order.id}`,
      actionLabel: "View Order",
      triggeredBy: order.userId,
    });

    // Trigger Make.com webhook for order.created event
    await triggerMakeWebhook("order.created", {
      orderId: order.id,
      order,
      timestamp: new Date().toISOString(),
    });

    return order;
  };

  // Wrap product creation to create notifications
  const originalCreateProduct = storage.createProduct;
  storage.createProduct = async function (productData: any) {
    const product = await originalCreateProduct.call(this, productData);

    // Create notification for new product
    await createNotification({
      title: productData.vendorId
        ? "New Vendor Product Requires Approval"
        : "New Product Created",
      message: `Product "${product.name}" has been ${productData.vendorId ? "submitted for approval" : "created"}`,
      type: "product",
      category: productData.vendorId ? "warning" : "success",
      priority: productData.vendorId ? "high" : "medium",
      relatedEntityType: "product",
      relatedEntityId: product.id,
      relatedData: {
        name: product.name,
        price: product.price,
        vendorId: product.vendorId,
        approvalStatus: product.approvalStatus,
      },
      actionRequired: !!productData.vendorId,
      actionUrl: `/admin/products/edit/${product.id}`,
      actionLabel: productData.vendorId ? "Review Product" : "View Product",
    });

    return product;
  };

  // Wrap vendor creation to create notifications
  const originalCreateVendor = storage.createVendor;
  storage.createVendor = async function (vendorData: any) {
    const vendor = await originalCreateVendor.call(this, vendorData);

    // Create notification for new vendor
    await createNotification({
      title: "New Vendor Registered",
      message: `Vendor "${vendor.name}" has been registered and needs verification`,
      type: "vendor",
      category: "warning",
      priority: "high",
      relatedEntityType: "vendor",
      relatedEntityId: vendor.id,
      relatedData: {
        name: vendor.name,
        email: vendor.email,
        verificationStatus: vendor.verificationStatus,
      },
      actionRequired: true,
      actionUrl: `/admin/vendors/edit/${vendor.id}`,
      actionLabel: "Verify Vendor",
    });

    return vendor;
  };

  // Wrap user creation to create notifications for new customer registrations
  const originalCreateUser = storage.createUser;
  storage.createUser = async function (userData: any) {
    const user = await originalCreateUser.call(this, userData);

    // Only create notification for customer registrations (not admin users)
    if (user.role === "customer") {
      await createNotification({
        title: "New Customer Registered",
        message: `New customer "${user.firstName || user.username}" has registered`,
        type: "user",
        category: "info",
        priority: "low",
        relatedEntityType: "user",
        relatedEntityId: user.id,
        relatedData: {
          username: user.username,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
        },
        actionRequired: false,
        actionUrl: `/admin/users/${user.id}`,
        actionLabel: "View Customer",
      });
    }

    return user;
  };

  console.log("All routes setup complete");

  const httpServer = createServer(app);
  return httpServer;
}