import { Router } from "express";
import { storage } from "../storage";
import { z } from "zod";

const router = Router();

// Site configuration schema
const updateSiteConfigSchema = z.object({
  siteName: z.string().min(1, "Site name is required").optional(),
  siteTagline: z.string().optional(),
  siteLogo: z.string().url().optional().or(z.literal("")).optional(),
  adminPanelName: z.string().min(1, "Admin panel name is required").optional(),
  adminLogo: z.string().url().optional().or(z.literal("")).optional(),
  vendorPanelName: z.string().min(1, "Vendor panel name is required").optional(),
  vendorLogo: z.string().url().optional().or(z.literal("")).optional(),
  favicon: z.string().url().optional().or(z.literal("")).optional(),
  primaryColor: z
    .string()
    .regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, "Invalid color format")
    .optional(),
  secondaryColor: z
    .string()
    .regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, "Invalid color format")
    .optional(),
  footerText: z.string().optional(),
  // Contact Information
  primaryEmail: z.string().email().optional().or(z.literal("")).optional(),
  supportEmail: z.string().email().optional().or(z.literal("")).optional(),
  primaryPhone: z.string().optional(),
  secondaryPhone: z.string().optional(),
  faxNumber: z.string().optional(),
  businessAddress: z.string().optional(),
  returnAddress: z.string().optional(),
  // Legacy fields for backward compatibility
  contactEmail: z.string().email().optional().or(z.literal("")).optional(),
  contactPhone: z.string().optional(),
  address: z.string().optional(),
  seoMetaTitle: z.string().optional(),
  seoMetaDescription: z.string().optional(),
  isMaintenanceMode: z.boolean().optional(),
  maintenanceMessage: z.string().optional(),
});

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
        // Contact Information
        primaryEmail: "",
        supportEmail: "",
        primaryPhone: "",
        secondaryPhone: "",
        faxNumber: "",
        businessAddress: "",
        returnAddress: "",
        // Legacy fields
        contactEmail: "",
        contactPhone: "",
        address: "",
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