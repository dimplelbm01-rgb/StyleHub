import React, { useEffect, useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  FormField,
  FormLabel,
  FormError,
  FormHelp,
  FormMessage,
} from "@/components/ui/form-field";
import { FormControl } from "@/components/ui/form";
import {
  Globe,
  Save,
  ArrowLeft,
  MapPin,
  DollarSign,
  Clock,
  Ruler,
  Loader2,
  Eye,
  EyeOff,
} from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import {
  useRegionalSettings,
  useUpdateRegionalSettings,
} from "@/hooks/use-regional-settings";
import { Badge } from "@/components/ui/badge";

// Mock data for countries, languages, and timezones (replace with actual imports/data)
const countries = [
  { code: "US", name: "United States", flag: "🇺🇸" },
  { code: "CA", name: "Canada", flag: "🇨🇦" },
  { code: "GB", name: "United Kingdom", flag: "🇬🇧" },
  { code: "AU", name: "Australia", flag: "🇦🇺" },
  { code: "DE", name: "Germany", flag: "🇩🇪" },
  { code: "FR", name: "France", flag: "🇫🇷" },
  { code: "IN", name: "India", flag: "🇮🇳" },
  { code: "JP", name: "Japan", flag: "🇯🇵" },
  { code: "CN", name: "China", flag: "🇨🇳" },
  { code: "IT", name: "Italy", flag: "🇮🇹" },
  { code: "ES", name: "Spain", flag: "🇪🇸" },
  { code: "BR", name: "Brazil", flag: "🇧🇷" },
];

const languages = [
  { code: "en", name: "English", flag: "🇬🇧" },
  { code: "es", name: "Spanish", flag: "🇪🇸" },
  { code: "fr", name: "French", flag: "🇫🇷" },
  { code: "de", name: "German", flag: "🇩🇪" },
  { code: "it", name: "Italian", flag: "🇮🇹" },
  { code: "pt", name: "Portuguese", flag: "🇵🇹" },
  { code: "ru", name: "Russian", flag: "🇷🇺" },
  { code: "ja", name: "Japanese", flag: "🇯🇵" },
  { code: "zh", name: "Chinese", flag: "🇨🇳" },
  { code: "ar", name: "Arabic", flag: "🇸🇦" },
  { code: "hi", name: "Hindi", flag: "🇮🇳" },
];

const timezones = [
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Paris",
  "Asia/Tokyo",
  "Asia/Shanghai",
  "Asia/Kolkata",
  "Australia/Sydney",
  "UTC",
];

// Mock formatting functions (replace with actual implementations)
const formatCurrency = (amount) => `$${amount.toFixed(2)}`;
const formatDate = (date) => date.toLocaleDateString("en-US");
const formatTime = (date) => date.toLocaleTimeString("en-US");
const formatNumber = (num) => num.toLocaleString("en-US");

const regionalSchema = z.object({
  // Location & Language
  defaultCountry: z.string().min(1, "Default country is required"),
  defaultLanguage: z.string().min(1, "Default language is required"),
  supportedLanguages: z
    .array(z.string())
    .min(1, "At least one language must be supported"),
  timezone: z.string().min(1, "Timezone is required"),

  // Currency & Financial
  defaultCurrency: z.string().min(1, "Default currency is required"),
  enableMultiCurrency: z.boolean(),
  supportedCurrencies: z.array(z.string()),
  currencyDisplayFormat: z
    .string()
    .min(1, "Currency display format is required"),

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

type RegionalFormData = z.infer<typeof regionalSchema>;

const RegionalSettingsPage = () => {
  const { data: regionalSettings, isLoading, error } = useRegionalSettings();
  const updateRegionalSettings = useUpdateRegionalSettings();
  const [showPreview, setShowPreview] = useState(false);
  const { toast } = useToast();

  const form = useForm<RegionalFormData>({
    resolver: zodResolver(regionalSchema),
    defaultValues: {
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
    },
  });

  // Get current form values for preview
  const currentValues = form.watch();

  // Memoize preview values to avoid unnecessary recalculations
  const previewPrice = useMemo(
    () => 1234.56,
    [currentValues.defaultCurrency, currentValues.currencyDisplayFormat],
  );
  const previewDate = useMemo(
    () => new Date(),
    [
      currentValues.timezone,
      currentValues.dateFormat,
      currentValues.timeFormat,
    ],
  );
  const previewWeight = useMemo(() => 10, [currentValues.weightUnit]);

  // Update form when data is loaded
  useEffect(() => {
    if (regionalSettings) {
      form.reset(regionalSettings);
    }
  }, [regionalSettings, form]);

  const onSubmit = async (data: RegionalFormData) => {
    try {
      await updateRegionalSettings.mutateAsync(data);
      toast({
        title: "Success",
        description: "Regional settings updated successfully",
      });
      // Force a reload of the page to refresh all contexts
      window.location.reload();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update regional settings",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center text-red-600">
        <p>Error loading regional settings. Please try again.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/admin/settings">
            <Button variant="ghost" size="sm" className="admin-button">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Settings
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <Globe className="h-8 w-8 text-primary" />
            <div>
              <h1 className="admin-page-title">Regional Settings</h1>
              <p className="text-body-default text-text-secondary">
                Configure regional preferences and localization for your store
              </p>
            </div>
          </div>
        </div>
        {/* Live Preview Toggle */}
        <div className="flex justify-end mb-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => setShowPreview(!showPreview)}
            className="flex items-center gap-2"
          >
            {showPreview ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
            {showPreview ? "Hide Preview" : "Show Preview"}
          </Button>
        </div>
      </div>

      {/* Live Preview Panel */}
      {showPreview && (
        <Card className="bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-blue-800 flex items-center gap-2">
              <Eye className="h-5 w-5" />
              Live Preview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <h4 className="font-medium text-blue-700">Currency Format</h4>
                <p className="text-sm bg-white p-2 rounded border">
                  Price:{" "}
                  {currentValues.currencyDisplayFormat.replace(
                    "#,##0.00",
                    previewPrice.toLocaleString(),
                  )}
                </p>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium text-blue-700">
                  Date & Time Format
                </h4>
                <p className="text-sm bg-white p-2 rounded border">
                  Date:{" "}
                  {previewDate.toLocaleDateString("en-US", {
                    year: currentValues.dateFormat.includes("YYYY")
                      ? "numeric"
                      : "2-digit",
                    month: currentValues.dateFormat.includes("MM")
                      ? "2-digit"
                      : "short",
                    day: currentValues.dateFormat.includes("DD")
                      ? "2-digit"
                      : "numeric",
                  })}
                </p>
                <p className="text-sm bg-white p-2 rounded border">
                  Time:{" "}
                  {previewDate.toLocaleTimeString("en-US", {
                    hour12: currentValues.timeFormat === "12",
                  })}
                </p>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium text-blue-700">Measurements</h4>
                <p className="text-sm bg-white p-2 rounded border">
                  Weight: {previewWeight} {currentValues.weightUnit}
                </p>
                <p className="text-sm bg-white p-2 rounded border">
                  Temperature: 72°{" "}
                  {currentValues.temperatureUnit === "celsius" ? "C" : "F"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Location & Language Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Location & Language</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField>
              <FormLabel>Default Country</FormLabel>
              <FormControl>
                <Select
                  value={form.watch("defaultCountry")}
                  onValueChange={(value) => {
                    form.setValue("defaultCountry", value);
                    form.trigger("defaultCountry");
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="US">United States</SelectItem>
                    <SelectItem value="UK">United Kingdom</SelectItem>
                    <SelectItem value="CA">Canada</SelectItem>
                    <SelectItem value="AU">Australia</SelectItem>
                    <SelectItem value="IN">India</SelectItem>
                    <SelectItem value="DE">Germany</SelectItem>
                    <SelectItem value="FR">France</SelectItem>
                    <SelectItem value="ES">Spain</SelectItem>
                    <SelectItem value="IT">Italy</SelectItem>
                    <SelectItem value="JP">Japan</SelectItem>
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage>
                {form.formState.errors.defaultCountry?.message}
              </FormMessage>
            </FormField>

            <FormField>
              <FormLabel>Default Language</FormLabel>
              <FormControl>
                <Select
                  value={form.watch("defaultLanguage")}
                  onValueChange={(value) => {
                    form.setValue("defaultLanguage", value);
                    form.trigger("defaultLanguage");
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="es">Spanish</SelectItem>
                    <SelectItem value="fr">French</SelectItem>
                    <SelectItem value="de">German</SelectItem>
                    <SelectItem value="it">Italian</SelectItem>
                    <SelectItem value="pt">Portuguese</SelectItem>
                    <SelectItem value="ja">Japanese</SelectItem>
                    <SelectItem value="zh">Chinese</SelectItem>
                    <SelectItem value="ar">Arabic</SelectItem>
                    <SelectItem value="hi">Hindi</SelectItem>
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage>
                {form.formState.errors.defaultLanguage?.message}
              </FormMessage>
            </FormField>

            <FormField>
              <FormLabel>Timezone</FormLabel>
              <FormControl>
                <Select
                  value={form.watch("timezone")}
                  onValueChange={(value) => {
                    form.setValue("timezone", value);
                    form.trigger("timezone");
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="America/New_York">
                      Eastern Time (EST/EDT)
                    </SelectItem>
                    <SelectItem value="America/Chicago">
                      Central Time (CST/CDT)
                    </SelectItem>
                    <SelectItem value="America/Denver">
                      Mountain Time (MST/MDT)
                    </SelectItem>
                    <SelectItem value="America/Los_Angeles">
                      Pacific Time (PST/PDT)
                    </SelectItem>
                    <SelectItem value="Europe/London">
                      London (GMT/BST)
                    </SelectItem>
                    <SelectItem value="Europe/Paris">
                      Paris (CET/CEST)
                    </SelectItem>
                    <SelectItem value="Asia/Tokyo">Tokyo (JST)</SelectItem>
                    <SelectItem value="Asia/Shanghai">
                      Shanghai (CST)
                    </SelectItem>
                    <SelectItem value="Asia/Kolkata">India (IST)</SelectItem>
                    <SelectItem value="Australia/Sydney">
                      Sydney (AEDT/AEST)
                    </SelectItem>
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage>
                {form.formState.errors.timezone?.message}
              </FormMessage>
            </FormField>

            <div className="space-y-2">
              <FormLabel>Supported Languages</FormLabel>
              <div className="flex flex-wrap gap-2">
                {[
                  "en",
                  "es",
                  "fr",
                  "de",
                  "it",
                  "pt",
                  "ja",
                  "zh",
                  "ar",
                  "hi",
                ].map((lang) => (
                  <Badge
                    key={lang}
                    variant={
                      form.watch("supportedLanguages").includes(lang)
                        ? "default"
                        : "outline"
                    }
                    className="cursor-pointer"
                    onClick={() => {
                      const current = form.watch("supportedLanguages");
                      if (current.includes(lang)) {
                        if (current.length > 1) {
                          form.setValue(
                            "supportedLanguages",
                            current.filter((l) => l !== lang),
                          );
                        }
                      } else {
                        form.setValue("supportedLanguages", [...current, lang]);
                      }
                    }}
                  >
                    {lang.toUpperCase()}
                  </Badge>
                ))}
              </div>
              <FormHelp>Click to add/remove supported languages</FormHelp>
              <FormMessage>
                {form.formState.errors.supportedLanguages?.message}
              </FormMessage>
            </div>
          </CardContent>
        </Card>

        {/* Currency Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Currency & Financial</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField>
                <FormLabel>Default Currency</FormLabel>
                <FormControl>
                  <Select
                    value={form.watch("defaultCurrency")}
                    onValueChange={(value) => {
                      form.setValue("defaultCurrency", value);
                      form.trigger("defaultCurrency");
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USD">USD - US Dollar</SelectItem>
                      <SelectItem value="EUR">EUR - Euro</SelectItem>
                      <SelectItem value="GBP">GBP - British Pound</SelectItem>
                      <SelectItem value="JPY">JPY - Japanese Yen</SelectItem>
                      <SelectItem value="CAD">CAD - Canadian Dollar</SelectItem>
                      <SelectItem value="AUD">
                        AUD - Australian Dollar
                      </SelectItem>
                      <SelectItem value="INR">INR - Indian Rupee</SelectItem>
                      <SelectItem value="CNY">CNY - Chinese Yuan</SelectItem>
                    </SelectContent>
                  </Select>
                </FormControl>
                <FormMessage>
                  {form.formState.errors.defaultCurrency?.message}
                </FormMessage>
              </FormField>

              <FormField>
                <FormLabel>Currency Display Format</FormLabel>
                <FormControl>
                  <Select
                    value={form.watch("currencyDisplayFormat")}
                    onValueChange={(value) => {
                      form.setValue("currencyDisplayFormat", value);
                      form.trigger("currencyDisplayFormat");
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="$#,##0.00">$1,234.56</SelectItem>
                      <SelectItem value="€#,##0.00">€1,234.56</SelectItem>
                      <SelectItem value="£#,##0.00">£1,234.56</SelectItem>
                      <SelectItem value="¥#,##0">¥1,235</SelectItem>
                      <SelectItem value="₹#,##0.00">₹1,234.56</SelectItem>
                      <SelectItem value="#,##0.00 USD">1,234.56 USD</SelectItem>
                    </SelectContent>
                  </Select>
                </FormControl>
                <FormMessage>
                  {form.formState.errors.currencyDisplayFormat?.message}
                </FormMessage>
              </FormField>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <FormLabel>Enable Multi-Currency</FormLabel>
                <FormHelp>
                  Allow customers to view prices in different currencies
                </FormHelp>
              </div>
              <Switch
                checked={form.watch("enableMultiCurrency")}
                onCheckedChange={(checked) =>
                  form.setValue("enableMultiCurrency", checked)
                }
              />
            </div>

            {form.watch("enableMultiCurrency") && (
              <div className="space-y-2">
                <FormLabel>Supported Currencies</FormLabel>
                <div className="flex flex-wrap gap-2">
                  {["USD", "EUR", "GBP", "JPY", "CAD", "AUD", "INR", "CNY"].map(
                    (currency) => (
                      <Badge
                        key={currency}
                        variant={
                          form.watch("supportedCurrencies").includes(currency)
                            ? "default"
                            : "outline"
                        }
                        className="cursor-pointer"
                        onClick={() => {
                          const current = form.watch("supportedCurrencies");
                          if (current.includes(currency)) {
                            if (current.length > 1) {
                              form.setValue(
                                "supportedCurrencies",
                                current.filter((c) => c !== currency),
                              );
                            }
                          } else {
                            form.setValue("supportedCurrencies", [
                              ...current,
                              currency,
                            ]);
                          }
                        }}
                      >
                        {currency}
                      </Badge>
                    ),
                  )}
                </div>
                <FormHelp>Click to add/remove supported currencies</FormHelp>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Format Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Format Settings</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField>
              <FormLabel>Date Format</FormLabel>
              <FormControl>
                <Select
                  value={form.watch("dateFormat")}
                  onValueChange={(value) => {
                    form.setValue("dateFormat", value);
                    form.trigger("dateFormat");
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MM/DD/YYYY">MM/DD/YYYY (US)</SelectItem>
                    <SelectItem value="DD/MM/YYYY">
                      DD/MM/YYYY (UK/EU)
                    </SelectItem>
                    <SelectItem value="YYYY-MM-DD">YYYY-MM-DD (ISO)</SelectItem>
                    <SelectItem value="DD-MM-YYYY">DD-MM-YYYY</SelectItem>
                    <SelectItem value="MM-DD-YYYY">MM-DD-YYYY</SelectItem>
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage>
                {form.formState.errors.dateFormat?.message}
              </FormMessage>
            </FormField>

            <FormField>
              <FormLabel>Time Format</FormLabel>
              <FormControl>
                <Select
                  value={form.watch("timeFormat")}
                  onValueChange={(value) => {
                    form.setValue("timeFormat", value);
                    form.trigger("timeFormat");
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="12">12-hour (AM/PM)</SelectItem>
                    <SelectItem value="24">24-hour</SelectItem>
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage>
                {form.formState.errors.timeFormat?.message}
              </FormMessage>
            </FormField>

            <FormField>
              <FormLabel>Number Format</FormLabel>
              <FormControl>
                <Select
                  value={form.watch("numberFormat")}
                  onValueChange={(value) => {
                    form.setValue("numberFormat", value);
                    form.trigger("numberFormat");
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1,234.56">1,234.56 (US)</SelectItem>
                    <SelectItem value="1.234,56">1.234,56 (EU)</SelectItem>
                    <SelectItem value="1 234.56">1 234.56 (France)</SelectItem>
                    <SelectItem value="1'234.56">
                      1'234.56 (Switzerland)
                    </SelectItem>
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage>
                {form.formState.errors.numberFormat?.message}
              </FormMessage>
            </FormField>

            <FormField>
              <FormLabel>Address Format</FormLabel>
              <FormControl>
                <Select
                  value={form.watch("addressFormat")}
                  onValueChange={(value) => {
                    form.setValue("addressFormat", value);
                    form.trigger("addressFormat");
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="us">US Format</SelectItem>
                    <SelectItem value="uk">UK Format</SelectItem>
                    <SelectItem value="eu">European Format</SelectItem>
                    <SelectItem value="international">
                      International Format
                    </SelectItem>
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage>
                {form.formState.errors.addressFormat?.message}
              </FormMessage>
            </FormField>
          </CardContent>
        </Card>

        {/* Measurement Units */}
        <Card>
          <CardHeader>
            <CardTitle>Measurement Units</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField>
              <FormLabel>Measurement System</FormLabel>
              <FormControl>
                <Select
                  value={form.watch("measurementUnit")}
                  onValueChange={(value) => {
                    form.setValue("measurementUnit", value);
                    form.trigger("measurementUnit");
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="imperial">Imperial (US)</SelectItem>
                    <SelectItem value="metric">Metric</SelectItem>
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage>
                {form.formState.errors.measurementUnit?.message}
              </FormMessage>
            </FormField>

            <FormField>
              <FormLabel>Weight Unit</FormLabel>
              <FormControl>
                <Select
                  value={form.watch("weightUnit")}
                  onValueChange={(value) => {
                    form.setValue("weightUnit", value);
                    form.trigger("weightUnit");
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="lbs">Pounds (lbs)</SelectItem>
                    <SelectItem value="kg">Kilograms (kg)</SelectItem>
                    <SelectItem value="g">Grams (g)</SelectItem>
                    <SelectItem value="oz">Ounces (oz)</SelectItem>
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage>
                {form.formState.errors.weightUnit?.message}
              </FormMessage>
            </FormField>

            <FormField>
              <FormLabel>Dimension Unit</FormLabel>
              <FormControl>
                <Select
                  value={form.watch("dimensionUnit")}
                  onValueChange={(value) => {
                    form.setValue("dimensionUnit", value);
                    form.trigger("dimensionUnit");
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="inches">Inches (in)</SelectItem>
                    <SelectItem value="cm">Centimeters (cm)</SelectItem>
                    <SelectItem value="mm">Millimeters (mm)</SelectItem>
                    <SelectItem value="feet">Feet (ft)</SelectItem>
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage>
                {form.formState.errors.dimensionUnit?.message}
              </FormMessage>
            </FormField>

            <FormField>
              <FormLabel>Temperature Unit</FormLabel>
              <FormControl>
                <Select
                  value={form.watch("temperatureUnit")}
                  onValueChange={(value) => {
                    form.setValue("temperatureUnit", value);
                    form.trigger("temperatureUnit");
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="fahrenheit">Fahrenheit (°F)</SelectItem>
                    <SelectItem value="celsius">Celsius (°C)</SelectItem>
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage>
                {form.formState.errors.temperatureUnit?.message}
              </FormMessage>
              <FormHelp>
                Used for shipping and storage instructions and storage
                requirements
              </FormHelp>
            </FormField>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-4">
          <Button
            type="button"
            variant="outline"
            className="admin-button"
            onClick={() => form.reset()}
            disabled={updateRegionalSettings.isPending}
          >
            Reset to Defaults
          </Button>
          <Button
            type="submit"
            className="admin-button bg-primary text-white hover:bg-primary-blue-dark"
            disabled={updateRegionalSettings.isPending}
          >
            {updateRegionalSettings.isPending ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            {updateRegionalSettings.isPending ? "Saving..." : "Save Settings"}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default RegionalSettingsPage;