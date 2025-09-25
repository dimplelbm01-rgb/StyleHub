import { Router } from "express";
import { storage } from "../storage";

const router = Router();

// Middleware to check if user is admin
const isAdmin = (req: any, res: any, next: any) => {
  if (req.user && req.user.role === "admin") {
    return next();
  }
  res.status(403).json({ message: "Admin access required" });
};

// Get site configuration
router.get("/", async (req, res) => {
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

// Update site configuration (admin only)
router.put("/", isAdmin, async (req, res) => {
  try {
    const validatedData = updateSiteConfigSchema.parse(req.body);
    
    // Check if config exists, if not create it
    let config = await storage.getSiteConfig();
    if (!config) {
      config = await storage.createSiteConfig(validatedData);
    } else {
      config = await storage.updateSiteConfig(validatedData);
    }
    
    res.json(config);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ 
        message: "Validation error", 
        errors: error.errors 
      });
    }
    console.error("Error updating site configuration:", error);
    res.status(500).json({ message: "Failed to update site configuration" });
  }
});

export default router;