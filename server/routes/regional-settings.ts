
import { Router } from "express";
import { storage } from "../storage";
import { z } from "zod";

const router = Router();

// Regional settings schema
const regionalSettingsSchema = z.object({
  // Location & Language
  defaultCountry: z.string().min(1, "Default country is required"),
  defaultLanguage: z.string().min(1, "Default language is required"),
  supportedLanguages: z.array(z.string()).min(1, "At least one language must be supported"),
  timezone: z.string().min(1, "Timezone is required"),
  
  // Currency & Financial
  defaultCurrency: z.string().min(1, "Default currency is required"),
  enableMultiCurrency: z.boolean(),
  supportedCurrencies: z.array(z.string()),
  currencyDisplayFormat: z.string().min(1, "Currency display format is required"),
  
  // Format Settings
  dateFormat: z.string().min(1, "Date format is required"),
  timeFormat: z.string().min(1, "Time format is required"),
  numberFormat: z.string().min(1, "Number format is required"),
  addressFormat: z.string().min(1, "Address format is required"),
  
  // Measurement Units
  measurementUnit: z.string().min(1, "Measurement unit is required"),
  weightUnit: z.string().min(1, "Weight unit is required"),
  dimensionUnit: z.string().min(1, "Dimension unit is required"),
  temperatureUnit: z.string().min(1, "Temperature unit is required"),
});

// Middleware to check if user is admin
const isAdmin = (req: any, res: any, next: any) => {
  if (req.user && req.user.role === "admin") {
    return next();
  }
  res.status(403).json({ message: "Admin access required" });
};

// Get regional settings
router.get("/", async (req, res) => {
  try {
    const settings = await storage.getRegionalSettings();
    if (!settings) {
      // Return default settings if none exist
      const defaultSettings = {
        defaultCountry: "US",
        defaultLanguage: "en",
        supportedLanguages: ["en"],
        timezone: "America/New_York",
        defaultCurrency: "USD",
        enableMultiCurrency: false,
        supportedCurrencies: ["USD"],
        currencyDisplayFormat: "$#,##0.00",
        dateFormat: "MM/DD/YYYY",
        timeFormat: "12",
        numberFormat: "1,234.56",
        addressFormat: "us",
        measurementUnit: "imperial",
        weightUnit: "lbs",
        dimensionUnit: "inches",
        temperatureUnit: "fahrenheit",
      };
      return res.json(defaultSettings);
    }
    res.json(settings);
  } catch (error) {
    console.error("Error fetching regional settings:", error);
    res.status(500).json({ message: "Failed to fetch regional settings" });
  }
});

// Update regional settings (admin only)
router.put("/", isAdmin, async (req, res) => {
  try {
    console.log("Received regional settings update request:", req.body);
    const validatedData = regionalSettingsSchema.parse(req.body);
    console.log("Validated data:", validatedData);
    
    // Check if settings exist, if not create them
    let settings = await storage.getRegionalSettings();
    if (!settings) {
      console.log("No existing settings found, creating new ones");
      settings = await storage.createRegionalSettings(validatedData);
    } else {
      console.log("Updating existing settings");
      settings = await storage.updateRegionalSettings(validatedData);
    }
    
    console.log("Settings saved successfully:", settings);
    res.json(settings);
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error("Validation error:", error.errors);
      return res.status(400).json({ 
        message: "Validation error", 
        errors: error.errors 
      });
    }
    console.error("Error updating regional settings:", error);
    res.status(500).json({ 
      message: "Failed to update regional settings",
      error: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

export default router;
