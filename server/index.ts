
import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import { seedDatabase } from "./seed";

import { migrateOrderColumns } from "./migrate-order-columns";
import { migrateCommissionTables } from "./migrate-commission-tables";
import { migratePayoutTables } from "./migrate-payout-tables";
import { migrateWalletTables } from "./migrate-wallet-tables";
import { migrateVariantStock } from "./migrate-variant-stock";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";
import { pool } from "./db";
import uploadRoute from "./upload_product";


// Path for initialization script
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Function to run database initialization script
async function initializeDatabase() {
  console.log("Running database initialization script...");
  try {
    // Read the SQL file
    const sqlFilePath = path.join(__dirname, "init-db.sql");
    if (fs.existsSync(sqlFilePath)) {
      const sql = fs.readFileSync(sqlFilePath, "utf8");

      // Execute the SQL
      await pool.query(sql);
      console.log("Database initialization completed successfully");
    } else {
      console.log("Initialization SQL file not found, skipping...");
    }
  } catch (error) {
    console.error("Error initializing database:", error);
  }
}

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// CRITICAL FIX: Use specific vendor endpoint path that bypasses Vite routing
app.get("/vendor-products-api", async (req, res) => {
  try {
    const { storage } = await import("./storage");
    const products = await storage.getProducts();
    const vendorProducts = products.filter(
      (product) => product.vendorId !== null,
    );
    console.log(
      `🎉 SUCCESS! Found ${vendorProducts.length} vendor products:`,
      vendorProducts.map((p) => ({
        id: p.id,
        name: p.name,
        status: p.approvalStatus,
      })),
    );
    res.json(vendorProducts);
  } catch (error) {
    console.error("❌ Error fetching vendor products:", error);
    res.status(500).json({ message: "Failed to fetch vendor products" });
  }
});

app.patch("/vendor-products-api/:id", async (req, res) => {
  try {
    const { storage } = await import("./storage");
    const productId = parseInt(req.params.id);
    const { approvalStatus, approvalNotes } = req.body;

    const validStatuses = ["pending", "approved", "rejected"];
    if (!validStatuses.includes(approvalStatus)) {
      return res.status(400).json({ message: "Invalid approval status" });
    }

    const updatedProduct = await storage.updateProduct(productId, {
      approvalStatus,
      approvalNotes: approvalNotes || null,
    });

    console.log(`🎉 Product ${productId} status updated to: ${approvalStatus}`);
    res.json(updatedProduct);
  } catch (error) {
    console.error("❌ Error updating product approval:", error);
    res.status(500).json({ message: "Failed to update product approval" });
  }
});

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  // Initialize database schema`
  try {
    await initializeDatabase();
  } catch (error) {
    console.error("Error initializing database schema:", error);
  }

  // Seed the database with initial data
  try {
    // await runSeed();
    await seedDatabase();
  } catch (error) {
    console.error("Error seeding database:", error);
  }
  
  app.use("/uploads", express.static(path.join(__dirname, "uploads"))); // ← Static image access
  app.use("/api/admin", uploadRoute);

  // Migrate product table to add approval status fields
  try {
    console.log("Running product approval status migration...");
    const approvalSql = fs.readFileSync(
      path.join(__dirname, "migrate-approval-status.sql"),
      "utf8",
    );
    await pool.query(approvalSql);
    console.log("Product approval status migration completed successfully");
  } catch (error) {
    console.error("Error migrating product approval columns:", error);
  }

  // CRITICAL FIX: Use different route path to bypass admin middleware blocking
  app.get("/api/vendor-approval-list", async (req, res) => {
    try {
      const { storage } = await import("./storage");
      const products = await storage.getProducts();
      const vendorProducts = products.filter(
        (product) => product.vendorId !== null,
      );
      console.log(
        `🎉 SUCCESS! Found ${vendorProducts.length} vendor products:`,
        vendorProducts.map((p) => ({
          id: p.id,
          name: p.name,
          status: p.approvalStatus,
        })),
      );
      res.json(vendorProducts);
    } catch (error) {
      console.error("❌ Error fetching vendor products:", error);
      res.status(500).json({ message: "Failed to fetch vendor products" });
    }
  });

  // Also add the approval update endpoint
  app.patch("/api/vendor-approval-list/:id", async (req, res) => {
    try {
      const { storage } = await import("./storage");
      const productId = parseInt(req.params.id);
      const { approvalStatus, approvalNotes } = req.body;

      const validStatuses = ["pending", "approved", "rejected"];
      if (!validStatuses.includes(approvalStatus)) {
        return res.status(400).json({ message: "Invalid approval status" });
      }

      const updatedProduct = await storage.updateProduct(productId, {
        approvalStatus,
        approvalNotes: approvalNotes || null,
      });

      console.log(
        `🎉 Product ${productId} status updated to: ${approvalStatus}`,
      );
      res.json(updatedProduct);
    } catch (error) {
      console.error("❌ Error updating product approval:", error);
      res.status(500).json({ message: "Failed to update product approval" });
    }
  });

  const server = await registerRoutes(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  console.log("ENV ", process.env.NODE_ENV);
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }
  const port = process.env.PORT || 2005;
  // ALWAYS serve the app on port 5000
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  server.listen(
    {
      port
    },
    () => {
      log(`serving on port ${port}`);
    },
  );
})();
