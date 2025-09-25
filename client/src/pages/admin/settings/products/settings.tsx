
import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { ArrowLeft, Package, Save, Settings, Shield, Image, Star, Truck, DollarSign, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useRegional } from "@/contexts/regional-context";
import { useSiteConfig } from "@/hooks/use-site-config";
import { AdditionalTabs } from "./additional-tabs";

const productSettingsSchema = z.object({
  // Product Display Settings
  productsPerPage: z.coerce.number().min(1).max(100).default(20),
  showOutOfStockProducts: z.boolean().default(true),
  enableProductVariants: z.boolean().default(true),
  enableProductComparePrice: z.boolean().default(true),
  enableProductReviews: z.boolean().default(true),
  showProductRatings: z.boolean().default(true),
  enableProductZoom: z.boolean().default(true),
  showRelatedProducts: z.boolean().default(true),
  maxRelatedProducts: z.coerce.number().min(1).max(20).default(8),
  
  // Stock Management
  trackInventory: z.boolean().default(true),
  allowBackorders: z.boolean().default(false),
  lowStockThreshold: z.coerce.number().min(0).default(5),
  outOfStockThreshold: z.coerce.number().min(0).default(0),
  enableStockNotifications: z.boolean().default(true),
  showStockQuantity: z.boolean().default(false),
  
  // Product Approval & Workflow
  requireProductApproval: z.boolean().default(true),
  autoApproveAdminProducts: z.boolean().default(true),
  autoApproveVendorProducts: z.boolean().default(false),
  enableProductScheduling: z.boolean().default(true),
  enableBulkActions: z.boolean().default(true),
  
  // SEO & Meta Settings
  autoGenerateSlugs: z.boolean().default(true),
  autoGenerateMetaTitles: z.boolean().default(true),
  autoGenerateMetaDescriptions: z.boolean().default(true),
  enableStructuredData: z.boolean().default(true),
  enableSitemapGeneration: z.boolean().default(true),
  
  // Image & Media Settings
  maxProductImages: z.coerce.number().min(1).max(20).default(10),
  requiredImageDimensions: z.string().default("800x800"),
  maxImageSize: z.coerce.number().min(1).max(10).default(2),
  allowImageFormats: z.array(z.string()).default(["jpg", "jpeg", "png", "webp"]),
  enableImageOptimization: z.boolean().default(true),
  generateImageThumbnails: z.boolean().default(true),
  
  // Pricing & Currency
  defaultCurrency: z.string().default("USD"),
  allowDecimalPrices: z.boolean().default(true),
  defaultTaxRate: z.coerce.number().min(0).max(100).default(0),
  enableDynamicPricing: z.boolean().default(false),
  showPriceHistory: z.boolean().default(false),
  enableBulkPricing: z.boolean().default(true),
  
  // Product Categories & Filters
  maxCategoryDepth: z.coerce.number().min(1).max(5).default(3),
  enableCategoryFiltering: z.boolean().default(true),
  enableBrandFiltering: z.boolean().default(true),
  enableColorFiltering: z.boolean().default(true),
  enableSizeFiltering: z.boolean().default(true),
  enablePriceRangeFilter: z.boolean().default(true),
  
  // Vendor & Multi-vendor Settings
  allowVendorProducts: z.boolean().default(true),
  vendorCommissionRate: z.coerce.number().min(0).max(100).default(10),
  enableVendorAnalytics: z.boolean().default(true),
  requireVendorApproval: z.boolean().default(true),
  enableVendorBranding: z.boolean().default(false),
  
  // Customer Features
  enableWishlist: z.boolean().default(true),
  enableProductComparison: z.boolean().default(true),
  enableQuickView: z.boolean().default(true),
  enableProductSharing: z.boolean().default(true),
  enableRecentlyViewed: z.boolean().default(true),
  maxRecentlyViewedItems: z.coerce.number().min(1).max(50).default(20),
  
  // Review & Rating System
  enableReviewModeration: z.boolean().default(true),
  requirePurchaseForReview: z.boolean().default(false),
  enablePhotoReviews: z.boolean().default(true),
  minReviewLength: z.coerce.number().min(0).max(500).default(10),
  enableReviewVoting: z.boolean().default(true),
  
  // Advanced Features
  enableProductRecommendations: z.boolean().default(true),
  enablePersonalization: z.boolean().default(false),
  enableABTesting: z.boolean().default(false),
  enableProductBadges: z.boolean().default(true),
  enableProductLabels: z.boolean().default(true),
});

type ProductSettingsValues = z.infer<typeof productSettingsSchema>;

const ProductSettings: React.FC = () => {
  const { toast } = useToast();
  const { formatCurrency } = useRegional();
  const { config } = useSiteConfig();
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("display");

  // Fetch current settings
  const { data: settings, isLoading: settingsLoading } = useQuery({
    queryKey: ["/api/admin/settings/products"],
    queryFn: async () => {
      try {
        const response = await fetch("/api/admin/settings/products");
        if (!response.ok) {
          return {};
        }
        return await response.json();
      } catch (error) {
        return {};
      }
    },
  });

  const form = useForm<ProductSettingsValues>({
    resolver: zodResolver(productSettingsSchema),
    defaultValues: {
      // Product Display
      productsPerPage: 20,
      showOutOfStockProducts: true,
      enableProductVariants: true,
      enableProductComparePrice: true,
      enableProductReviews: true,
      showProductRatings: true,
      enableProductZoom: true,
      showRelatedProducts: true,
      maxRelatedProducts: 8,
      
      // Stock Management
      trackInventory: true,
      allowBackorders: false,
      lowStockThreshold: 5,
      outOfStockThreshold: 0,
      enableStockNotifications: true,
      showStockQuantity: false,
      
      // Approval & Workflow
      requireProductApproval: true,
      autoApproveAdminProducts: true,
      autoApproveVendorProducts: false,
      enableProductScheduling: true,
      enableBulkActions: true,
      
      // SEO
      autoGenerateSlugs: true,
      autoGenerateMetaTitles: true,
      autoGenerateMetaDescriptions: true,
      enableStructuredData: true,
      enableSitemapGeneration: true,
      
      // Images
      maxProductImages: 10,
      requiredImageDimensions: "800x800",
      maxImageSize: 2,
      allowImageFormats: ["jpg", "jpeg", "png", "webp"],
      enableImageOptimization: true,
      generateImageThumbnails: true,
      
      // Pricing
      defaultCurrency: "USD",
      allowDecimalPrices: true,
      defaultTaxRate: 0,
      enableDynamicPricing: false,
      showPriceHistory: false,
      enableBulkPricing: true,
      
      // Categories & Filters
      maxCategoryDepth: 3,
      enableCategoryFiltering: true,
      enableBrandFiltering: true,
      enableColorFiltering: true,
      enableSizeFiltering: true,
      enablePriceRangeFilter: true,
      
      // Vendor
      allowVendorProducts: true,
      vendorCommissionRate: 10,
      enableVendorAnalytics: true,
      requireVendorApproval: true,
      enableVendorBranding: false,
      
      // Customer Features
      enableWishlist: true,
      enableProductComparison: true,
      enableQuickView: true,
      enableProductSharing: true,
      enableRecentlyViewed: true,
      maxRecentlyViewedItems: 20,
      
      // Reviews
      enableReviewModeration: true,
      requirePurchaseForReview: false,
      enablePhotoReviews: true,
      minReviewLength: 10,
      enableReviewVoting: true,
      
      // Advanced
      enableProductRecommendations: true,
      enablePersonalization: false,
      enableABTesting: false,
      enableProductBadges: true,
      enableProductLabels: true,
      
      ...settings,
    },
  });

  // Update form values when settings are loaded
  useEffect(() => {
    if (settings && Object.keys(settings).length > 0) {
      form.reset({
        ...form.getValues(),
        ...settings,
      });
    }
  }, [settings, form]);

  // Update settings mutation
  const updateSettingsMutation = useMutation({
    mutationFn: async (data: ProductSettingsValues) => {
      const response = await apiRequest("PUT", "/api/admin/settings/products", data);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/settings/products"] });
      toast({
        title: "Settings Updated",
        description: "Product settings have been updated successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update settings",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ProductSettingsValues) => {
    updateSettingsMutation.mutate(data);
  };

  if (settingsLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
          <p className="mt-4 text-muted-foreground">Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/settings">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Settings
          </Button>
        </Link>
        <div className="flex items-center gap-3">
          <Package className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Product Settings</h1>
            <p className="text-muted-foreground">
              Configure comprehensive product display, inventory, and management settings
            </p>
          </div>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-8 lg:grid-cols-8">
              <TabsTrigger value="display" className="flex items-center gap-2">
                <Settings className="h-4 w-4" />
                <span className="hidden sm:inline">Display</span>
              </TabsTrigger>
              <TabsTrigger value="inventory" className="flex items-center gap-2">
                <Package className="h-4 w-4" />
                <span className="hidden sm:inline">Inventory</span>
              </TabsTrigger>
              <TabsTrigger value="approval" className="flex items-center gap-2">
                <Shield className="h-4 w-4" />
                <span className="hidden sm:inline">Approval</span>
              </TabsTrigger>
              <TabsTrigger value="pricing" className="flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                <span className="hidden sm:inline">Pricing</span>
              </TabsTrigger>
              <TabsTrigger value="vendor" className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                <span className="hidden sm:inline">Vendor</span>
              </TabsTrigger>
              <TabsTrigger value="reviews" className="flex items-center gap-2">
                <Star className="h-4 w-4" />
                <span className="hidden sm:inline">Reviews</span>
              </TabsTrigger>
              <TabsTrigger value="advanced" className="flex items-center gap-2">
                <Settings className="h-4 w-4" />
                <span className="hidden sm:inline">Advanced</span>
              </TabsTrigger>
            </TabsList>

            {/* Display Settings Tab */}
            <TabsContent value="display" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="h-5 w-5" />
                    Product Display Settings
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Configure how products are displayed to customers
                  </p>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="productsPerPage"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Products Per Page</FormLabel>
                          <FormControl>
                            <Input type="number" min="1" max="100" {...field} />
                          </FormControl>
                          <FormDescription>
                            Number of products to display per page (1-100)
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="maxRelatedProducts"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Max Related Products</FormLabel>
                          <FormControl>
                            <Input type="number" min="1" max="20" {...field} />
                          </FormControl>
                          <FormDescription>
                            Maximum number of related products to show (1-20)
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="maxRecentlyViewedItems"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Max Recently Viewed Items</FormLabel>
                          <FormControl>
                            <Input type="number" min="1" max="50" {...field} />
                          </FormControl>
                          <FormDescription>
                            Maximum recently viewed items to track (1-50)
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="space-y-4">
                    <FormField
                      control={form.control}
                      name="showOutOfStockProducts"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base">Show Out of Stock Products</FormLabel>
                            <FormDescription>
                              Display products that are out of stock
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch checked={field.value} onCheckedChange={field.onChange} />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="enableProductVariants"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base">Enable Product Variants</FormLabel>
                            <FormDescription>
                              Allow products to have variants (size, color, etc.)
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch checked={field.value} onCheckedChange={field.onChange} />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="showProductRatings"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base">Show Product Ratings</FormLabel>
                            <FormDescription>
                              Display star ratings on product listings
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch checked={field.value} onCheckedChange={field.onChange} />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="enableProductZoom"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base">Enable Product Image Zoom</FormLabel>
                            <FormDescription>
                              Allow customers to zoom product images
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch checked={field.value} onCheckedChange={field.onChange} />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="showRelatedProducts"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base">Show Related Products</FormLabel>
                            <FormDescription>
                              Display related products on product pages
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch checked={field.value} onCheckedChange={field.onChange} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Filter Settings */}
              <Card>
                <CardHeader>
                  <CardTitle>Product Filters</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Configure available product filters for customers
                  </p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="enableCategoryFiltering"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                          <div className="space-y-0.5">
                            <FormLabel className="text-sm">Category Filter</FormLabel>
                            <FormDescription className="text-xs">
                              Filter by product categories
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch checked={field.value} onCheckedChange={field.onChange} />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="enableBrandFiltering"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                          <div className="space-y-0.5">
                            <FormLabel className="text-sm">Brand Filter</FormLabel>
                            <FormDescription className="text-xs">
                              Filter by product brands
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch checked={field.value} onCheckedChange={field.onChange} />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="enableColorFiltering"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                          <div className="space-y-0.5">
                            <FormLabel className="text-sm">Color Filter</FormLabel>
                            <FormDescription className="text-xs">
                              Filter by product colors
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch checked={field.value} onCheckedChange={field.onChange} />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="enableSizeFiltering"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                          <div className="space-y-0.5">
                            <FormLabel className="text-sm">Size Filter</FormLabel>
                            <FormDescription className="text-xs">
                              Filter by product sizes
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch checked={field.value} onCheckedChange={field.onChange} />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="enablePriceRangeFilter"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                          <div className="space-y-0.5">
                            <FormLabel className="text-sm">Price Range Filter</FormLabel>
                            <FormDescription className="text-xs">
                              Filter by price ranges
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch checked={field.value} onCheckedChange={field.onChange} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Inventory Management Tab */}
            <TabsContent value="inventory" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="h-5 w-5" />
                    Inventory Management
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Configure stock tracking and inventory alerts
                  </p>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="lowStockThreshold"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Low Stock Threshold</FormLabel>
                          <FormControl>
                            <Input type="number" min="0" {...field} />
                          </FormControl>
                          <FormDescription>
                            Alert when stock falls below this number
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="outOfStockThreshold"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Out of Stock Threshold</FormLabel>
                          <FormControl>
                            <Input type="number" min="0" {...field} />
                          </FormControl>
                          <FormDescription>
                            Consider product out of stock at this level
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="space-y-4">
                    <FormField
                      control={form.control}
                      name="trackInventory"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base">Track Inventory</FormLabel>
                            <FormDescription>
                              Automatically track product stock levels
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch checked={field.value} onCheckedChange={field.onChange} />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="allowBackorders"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base">Allow Backorders</FormLabel>
                            <FormDescription>
                              Allow orders for out-of-stock products
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch checked={field.value} onCheckedChange={field.onChange} />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="enableStockNotifications"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base">Stock Notifications</FormLabel>
                            <FormDescription>
                              Send notifications for low stock alerts
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch checked={field.value} onCheckedChange={field.onChange} />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="showStockQuantity"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base">Show Stock Quantity</FormLabel>
                            <FormDescription>
                              Display exact stock numbers to customers
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch checked={field.value} onCheckedChange={field.onChange} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Additional tabs from separate component */}
            <AdditionalTabs form={form} />
            
          </Tabs>

          <div className="flex justify-end gap-4">
            <Button 
              type="button" 
              variant="outline"
              onClick={() => form.reset()}
              disabled={updateSettingsMutation.isPending}
            >
              Reset to Defaults
            </Button>
            <Button type="submit" disabled={updateSettingsMutation.isPending}>
              {updateSettingsMutation.isPending ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save All Settings
                </>
              )}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
};

export default ProductSettings;
