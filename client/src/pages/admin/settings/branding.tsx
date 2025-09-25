import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import {
  Loader2,
  Upload,
  Palette,
  Globe,
  Settings,
  ImageIcon,
  Link as LinkIcon,
  X,
} from "lucide-react";


//Updated schema with proper validation
const siteConfigSchema = z.object({
  // Basic Site Information
  siteName: z.string().min(1, "Site name is required"),
  siteTagline: z.string().optional(),
  
  // Visual Branding
  siteLogo: z.string().url().optional().or(z.literal("")),
  favicon: z.string().url().optional().or(z.literal("")),
  
  // Panel Names
  adminPanelName: z.string().min(1, "Admin panel name is required"),
  adminLogo: z.string().url().optional().or(z.literal("")),
  vendorPanelName: z.string().min(1, "Vendor panel name is required"),
  vendorLogo: z.string().url().optional().or(z.literal("")),
  
  // Theme Colors
  primaryColor: z
    .string()
    .regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, "Invalid color format"),
  secondaryColor: z
    .string()
    .regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, "Invalid color format"),
  
  // Business Information (Required fields)
  storeDescription: z.string().min(1, "Business description is required"),
  storeOwnerName: z.string().min(1, "Business owner name is required"),
  businessRegistrationNumber: z.string().optional(),
  
  // Contact Information
  primaryEmail: z.string().email("Invalid email format").optional().or(z.literal("")),
  supportEmail: z.string().email("Invalid email format").optional().or(z.literal("")),
  primaryPhone: z.string().optional(),
  secondaryPhone: z.string().optional(),
  faxNumber: z.string().optional(),
  businessAddress: z.string().optional(),
  returnAddress: z.string().optional(),
  
  // Legacy fields for backward compatibility
  contactEmail: z.string().email("Invalid email format").optional().or(z.literal("")),
  contactPhone: z.string().optional(),
  address: z.string().optional(),
  
  // SEO & Site Settings
  seoMetaTitle: z.string().optional(),
  seoMetaDescription: z.string().optional(),
  footerText: z.string().optional(),
  
  // Maintenance Mode
  isMaintenanceMode: z.boolean().optional().default(false),
  maintenanceMessage: z.string().optional(),
});

type SiteConfigFormData = z.infer<typeof siteConfigSchema>;

const BrandingSettingsPage: React.FC = () => {
  const { toast } = useToast();

  // Fetch current site configuration
  const {
    data: siteConfig,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["/api/site-config"],
    queryFn: async () => {
      const response = await fetch("/api/site-config", {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch site configuration: ${response.status}`);
      }
      
      return response.json();
    },
    retry: 3,
    staleTime: 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const form = useForm<SiteConfigFormData>({
    resolver: zodResolver(siteConfigSchema),
    mode: "onChange",
    defaultValues: {
      siteName: "StyleHub",
      siteTagline: "Your Premium Fashion Destination",
      adminPanelName: "StyleHub Admin",
      vendorPanelName: "StyleHub Vendor",
      primaryColor: "#3B82F6",
      secondaryColor: "#1E40AF",
      footerText: "© 2025 StyleHub. All rights reserved.",
      isMaintenanceMode: false,
      storeDescription: "Brief description of your business for SEO purposes and customer information",
      // Contact Information
      storeOwnerName: "StyleHub Team",
      businessRegistrationNumber: "1234567890",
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
      seoMetaTitle: "",
      seoMetaDescription: "",
      maintenanceMessage: "",
    },
  });

  // Update form when data is loaded
  useEffect(() => {
    if (siteConfig) {
      // Map legacy fields to new fields for backward compatibility
      const mappedConfig = {
        ...siteConfig,
        // Map legacy contact fields to new ones if new ones are empty
        primaryEmail: siteConfig.primaryEmail || siteConfig.contactEmail || "",
        supportEmail: siteConfig.supportEmail || "",
        primaryPhone: siteConfig.primaryPhone || siteConfig.contactPhone || "",
        secondaryPhone: siteConfig.secondaryPhone || "",
        faxNumber: siteConfig.faxNumber || "",
        businessAddress: siteConfig.businessAddress || siteConfig.address || "",
        returnAddress: siteConfig.returnAddress || "",
      };
      
      form.reset(mappedConfig);
    }
  }, [siteConfig, form]);

  // Update site configuration mutation
  const updateConfigMutation = useMutation({
    mutationFn: async (data: SiteConfigFormData) => {
      console.log("Making API request with data:", data);
      const response = await fetch("/api/site-config", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(data),
      });

      console.log("API response status:", response.status);

      if (!response.ok) {
        const error = await response.json();
        console.error("API error:", error);
        throw new Error(error.message || "Failed to update configuration");
      }

      const result = await response.json();
      console.log("API response:", result);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/site-config"] });
      toast({
        title: "Configuration updated",
        description: "Your branding settings have been saved successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to update configuration",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: SiteConfigFormData) => {
    console.log("Form submitted with data:", data);
    console.log("Mutation function called");
    updateConfigMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="text-center">
          <p className="text-red-500">Failed to load site configuration</p>
          <p className="text-sm text-muted-foreground mt-2">
            Please try refreshing the page
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Branding & Configuration</h1>
        <p className="text-muted-foreground">
          Customize your website's appearance and panel names
        </p>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* General Branding */}
        <Card>
  <CardHeader>
    <CardTitle className="flex items-center gap-2">
      <Globe className="h-5 w-5" />
      General Branding
    </CardTitle>
    <CardDescription>
      Configure your main website branding and appearance
    </CardDescription>
  </CardHeader>
  <CardContent className="space-y-6">
    {/* Basic Site Information */}
    <div>
      <h4 className="text-sm font-medium mb-4 text-foreground">Basic Site Information</h4>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="siteName">Site Name *</Label>
          <Input
            id="siteName"
            {...form.register("siteName")}
            placeholder="StyleHub"
          />
          {form.formState.errors.siteName && (
            <p className="text-sm text-red-500">
              {form.formState.errors.siteName.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="siteTagline">Site Tagline</Label>
          <Input
            id="siteTagline"
            {...form.register("siteTagline")}
            placeholder="Your Premium Fashion Destination"
          />
          <p className="text-xs text-muted-foreground">
            A brief catchy phrase describing your business
          </p>
        </div>
      </div>
    </div>

    {/* Visual Branding */}
    <div>
      <h4 className="text-sm font-medium mb-4 text-foreground">Visual Branding</h4>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="siteLogo">Site Logo</Label>
          <Tabs defaultValue="url" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger
                value="url"
                className="flex items-center gap-2"
              >
                <LinkIcon className="h-4 w-4" />
                URL
              </TabsTrigger>
              <TabsTrigger
                value="upload"
                className="flex items-center gap-2"
              >
                <Upload className="h-4 w-4" />
                Upload
              </TabsTrigger>
            </TabsList>
            <TabsContent value="url" className="space-y-2">
              <Input
                id="siteLogo"
                {...form.register("siteLogo")}
                placeholder="https://example.com/logo.png"
              />
            </TabsContent>
            <TabsContent value="upload" className="space-y-2">
              <ImageUploadField
                fieldName="siteLogo"
                onImageUploaded={(url) => form.setValue("siteLogo", url)}
                currentImage={form.watch("siteLogo")}
              />
            </TabsContent>
          </Tabs>
          <p className="text-xs text-muted-foreground">
            Main logo displayed in the header and throughout the site
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="favicon">Favicon</Label>
          <Tabs defaultValue="url" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger
                value="url"
                className="flex items-center gap-2"
              >
                <LinkIcon className="h-4 w-4" />
                URL
              </TabsTrigger>
              <TabsTrigger
                value="upload"
                className="flex items-center gap-2"
              >
                <Upload className="h-4 w-4" />
                Upload
              </TabsTrigger>
            </TabsList>
            <TabsContent value="url" className="space-y-2">
              <Input
                id="favicon"
                {...form.register("favicon")}
                placeholder="https://example.com/favicon.ico"
              />
            </TabsContent>
            <TabsContent value="upload" className="space-y-2">
              <ImageUploadField
                fieldName="favicon"
                onImageUploaded={(url) => form.setValue("favicon", url)}
                currentImage={form.watch("favicon")}
              />
            </TabsContent>
          </Tabs>
          <p className="text-xs text-muted-foreground">
            Small icon displayed in browser tabs (recommended: 32x32px)
          </p>
        </div>
      </div>
    </div>

    {/* Business Information */}
    <div>
      <h4 className="text-sm font-medium mb-4 text-foreground">Other Information</h4>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="storeDescription">Site Description *</Label>
          <Textarea
            id="storeDescription"
            {...form.register("storeDescription")}
            placeholder="Brief description of your business for SEO purposes and customer information"
            rows={4}
            className="resize-none"
          />
          {form.formState.errors.storeDescription && (
            <p className="text-sm text-red-500">
              {form.formState.errors.storeDescription.message}
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            This will be used for user side descriptions and business information display
          </p>
        </div>

      
      </div>
    </div>
  </CardContent>
</Card>

        {/* Admin Panel Configuration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Admin Panel Configuration
            </CardTitle>
            <CardDescription>
              Customize your admin panel name and logo
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="adminPanelName">Admin Panel Name *</Label>
                <Input
                  id="adminPanelName"
                  {...form.register("adminPanelName")}
                  placeholder="StyleHub Admin"
                />
                {/* {form.formState.errors.adminPanelName && (
                  <p className="text-sm text-red-500">
                    {form.formState.errors.adminPanelName.message}
                  </p>
                )} */}
              </div>

              <div className="space-y-2">
                <Label htmlFor="adminLogo">Admin Logo</Label>
                <Tabs defaultValue="url" className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger
                      value="url"
                      className="flex items-center gap-2"
                    >
                      <LinkIcon className="h-4 w-4" />
                      URL
                    </TabsTrigger>
                    <TabsTrigger
                      value="upload"
                      className="flex items-center gap-2"
                    >
                      <Upload className="h-4 w-4" />
                      Upload
                    </TabsTrigger>
                  </TabsList>
                  <TabsContent value="url" className="space-y-2">
                    <Input
                      id="adminLogo"
                      {...form.register("adminLogo")}
                      placeholder="https://example.com/admin-logo.png"
                    />
                  </TabsContent>
                  <TabsContent value="upload" className="space-y-2">
                    <ImageUploadField
                      fieldName="adminLogo"
                      onImageUploaded={(url) => form.setValue("adminLogo", url)}
                      currentImage={form.watch("adminLogo")}
                    />
                  </TabsContent>
                </Tabs>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Vendor Panel Configuration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Vendor Panel Configuration
            </CardTitle>
            <CardDescription>
              Customize your vendor panel name and logo
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="vendorPanelName">Vendor Panel Name *</Label>
                <Input
                  id="vendorPanelName"
                  {...form.register("vendorPanelName")}
                  placeholder="StyleHub Vendor"
                />
                {form.formState.errors.vendorPanelName && (
                  <p className="text-sm text-red-500">
                    {form.formState.errors.vendorPanelName.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="vendorLogo">Vendor Logo</Label>
                <Tabs defaultValue="url" className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger
                      value="url"
                      className="flex items-center gap-2"
                    >
                      <LinkIcon className="h-4 w-4" />
                      URL
                    </TabsTrigger>
                    <TabsTrigger
                      value="upload"
                      className="flex items-center gap-2"
                    >
                      <Upload className="h-4 w-4" />
                      Upload
                    </TabsTrigger>
                  </TabsList>
                  <TabsContent value="url" className="space-y-2">
                    <Input
                      id="vendorLogo"
                      {...form.register("vendorLogo")}
                      placeholder="https://example.com/vendor-logo.png"
                    />
                  </TabsContent>
                  <TabsContent value="upload" className="space-y-2">
                    <ImageUploadField
                      fieldName="vendorLogo"
                      onImageUploaded={(url) =>
                        form.setValue("vendorLogo", url)
                      }
                      currentImage={form.watch("vendorLogo")}
                    />
                  </TabsContent>
                </Tabs>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LinkIcon className="h-5 w-5" />
              Contact Information
            </CardTitle>
            <CardDescription>
              Configure your business contact details and addresses
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Email Addresses */}
            <div className="grid grid-cols-2 md:grid-cols-2 gap-4">
              <div>
                <h4 className="text-sm font-medium mb-3">Email Addresses</h4>
              <div className="grid grid-cols-span-2">
                <div className="space-y-2">
                  <Label htmlFor="primaryEmail">Primary Email Address</Label>
                  <Input
                    id="primaryEmail"
                    type="email"
                    {...form.register("primaryEmail")}
                    placeholder="info@stylehub.com"
                  />
                  {form.formState.errors.primaryEmail && (
                    <p className="text-sm text-red-500">
                      {form.formState.errors.primaryEmail.message}
                    </p>
                  )}
                </div>
              </div>

               
              </div>
<div>
   <h4 className="text-sm font-medium mb-3">Phone Numbers</h4>
              <div className="grid grid-cols-span-2 ">
                <div className="space-y-2">
                  <Label htmlFor="primaryPhone">Primary Phone</Label>
                  <Input
                    id="primaryPhone"
                    {...form.register("primaryPhone")}
                    placeholder="+1 (555) 123-4567"
                  />
                </div>

              </div>
</div>
              
            </div>

            <Separator />

         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="storeOwnerName">Owner Name</Label>
            <Input
              id="storeOwnerName"
              {...form.register("storeOwnerName")}
              placeholder="John Doe"
            />
            {form.formState.errors.storeOwnerName && (
              <p className="text-sm text-red-500">
                {form.formState.errors.storeOwnerName.message}
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              Legal owner or manager of the business
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="businessRegistrationNumber">Registration Number</Label>
            <Input
              id="businessRegistrationNumber"
              {...form.register("businessRegistrationNumber")}
              placeholder="123456789"
            />
            <p className="text-xs text-muted-foreground">
              Official business registration or tax ID (optional)
            </p>
          </div>
        </div>

            <Separator />

            {/* Addresses */}
            <div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="Address">Address</Label>
                  <Textarea
                    id="address"
                    {...form.register("address")}
                    placeholder="123 Business Street, Suite 100, City, State 12345, Country"
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="returnAddress">Return Address</Label>
                  <Textarea
                    id="returnAddress"
                    {...form.register("returnAddress")}
                    placeholder="456 Returns Center, Warehouse B, City, State 12345, Country"
                    rows={3}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="footerText">Footer Text</Label>
              <Input
                id="footerText"
                {...form.register("footerText")}
                placeholder="© 2025 StyleHub. All rights reserved."
              />
            </div>
          </CardContent>
        </Card>
        

        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={updateConfigMutation.isPending}
            className="min-w-32"
            onClick={(e) => {
              console.log("Button clicked!");
              console.log("Form errors:", form.formState.errors);
              console.log("Form valid:", form.formState.isValid);
              console.log("Form values:", form.getValues());

              // Manually trigger form submission if needed
              const formData = form.getValues();
              if (Object.keys(form.formState.errors).length === 0) {
                e.preventDefault();
                console.log("Manually submitting form...");
                onSubmit(formData);
              }
            }}
          >
            {updateConfigMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              "Save Configuration"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
};

// Image Upload Component
interface ImageUploadFieldProps {
  fieldName: string;
  onImageUploaded: (url: string) => void;
  currentImage?: string;
}

const ImageUploadField: React.FC<ImageUploadFieldProps> = ({
  fieldName,
  onImageUploaded,
  currentImage,
}) => {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const { toast } = useToast();

  const handleFileUpload = async (file: File) => {
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast({
        title: "Invalid file type",
        description: "Please upload an image file",
        variant: "destructive",
      });
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please upload an image smaller than 5MB",
        variant: "destructive",
      });
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const response = await fetch("/api/upload/image", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Upload failed");
      }

      const data = await response.json();
      onImageUploaded(data.url);

      toast({
        title: "Image uploaded successfully",
        description: "Your image has been uploaded and saved",
      });
    } catch (error) {
      console.error("Upload error:", error);
      toast({
        title: "Upload failed",
        description: "Failed to upload image. Please try again.",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);

    const files = Array.from(e.dataTransfer.files);
    if (files[0]) {
      handleFileUpload(files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  const removeImage = () => {
    onImageUploaded("");
  };

  return (
    <div className="space-y-4">
      {currentImage ? (
        <div className="space-y-2">
          <div className="relative inline-block">
            <img
              src={currentImage}
              alt="Preview"
              className="w-32 h-32 object-cover rounded-lg border"
            />
            <Button
              type="button"
              variant="destructive"
              size="sm"
              className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0"
              onClick={removeImage}
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            Current image. Click the X to remove or upload a new one below.
          </p>
        </div>
      ) : null}

      <div
        className={`relative border-2 border-dashed rounded-lg p-6 transition-colors ${
          dragOver
            ? "border-primary bg-primary/5"
            : "border-muted-foreground/25 hover:border-muted-foreground/50"
        }`}
        onDrop={handleDrop}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
      >
        <div className="flex flex-col items-center justify-center text-center">
          <ImageIcon className="h-10 w-10 text-muted-foreground mb-4" />
          <div className="space-y-2">
            <p className="text-sm font-medium">
              {uploading
                ? "Uploading..."
                : "Drop your image here, or click to browse"}
            </p>
            <p className="text-xs text-muted-foreground">
              Supports JPG, PNG, GIF up to 5MB
            </p>
          </div>

          <input
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            disabled={uploading}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />

          {uploading && (
            <div className="absolute inset-0 bg-background/50 flex items-center justify-center rounded-lg">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BrandingSettingsPage;
