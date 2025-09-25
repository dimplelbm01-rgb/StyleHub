import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { 
  FormField, 
  FormLabel, 
  FormInput, 
  FormTextarea, 
  FormError, 
  FormHelp 
} from "@/components/ui/form-field";
import { Store, Upload, Save, ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";

const storeInfoSchema = z.object({
  storeName: z.string().min(1, "Store name is required"),
  storeDescription: z.string().optional(),
  storeTagline: z.string().optional(),
  contactEmail: z.string().email("Please enter a valid email address"),
  contactPhone: z.string().optional(),
  storeAddress: z.string().optional(),
  logo: z.any().optional(),
  favicon: z.any().optional(),
  socialMedia: z.object({
    facebook: z.string().optional(),
    twitter: z.string().optional(),
    instagram: z.string().optional(),
    linkedin: z.string().optional(),
  }).optional(),
});

type StoreInfoFormData = z.infer<typeof storeInfoSchema>;

const StoreInformationPage = () => {
  const { toast } = useToast();
  
  const form = useForm<StoreInfoFormData>({
    resolver: zodResolver(storeInfoSchema),
    defaultValues: {
      storeName: "EcommerceBazaar",
      storeDescription: "Your one-stop shop for everything",
      storeTagline: "Shop with confidence",
      contactEmail: "admin@ecommercebazaar.com",
      contactPhone: "",
      storeAddress: "",
      socialMedia: {
        facebook: "",
        twitter: "",
        instagram: "",
        linkedin: "",
      },
    },
  });

  const onSubmit = (data: StoreInfoFormData) => {
    console.log("Store info updated:", data);
    toast({
      title: "Store Information Updated",
      description: "Your store information has been successfully updated.",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/settings">
          <Button variant="ghost" size="sm" className="admin-button">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Settings
          </Button>
        </Link>
        <div className="flex items-center gap-3">
          <Store className="h-8 w-8 text-primary" />
          <div>
            <h1 className="admin-page-title">Store Information</h1>
            <p className="text-body-default text-muted-foreground">
              Manage your store's basic information and branding
            </p>
          </div>
        </div>
      </div>

      <Tabs defaultValue="basic" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="basic">Basic Info</TabsTrigger>
          <TabsTrigger value="branding">Branding</TabsTrigger>
          <TabsTrigger value="social">Social Media</TabsTrigger>
        </TabsList>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <TabsContent value="basic">
            <Card>
              <CardHeader>
                <CardTitle>Basic Store Information</CardTitle>
                <CardDescription>
                  Configure your store's essential details
                </CardDescription>
              </CardHeader>
              <CardContent className="admin-card-content">
                <div className="grid gap-4 md:grid-cols-2">
                  <FormField>
                    <FormLabel htmlFor="storeName" required>Store Name</FormLabel>
                    <FormInput
                      id="storeName"
                      {...form.register("storeName")}
                      placeholder="Enter your store name"
                      error={!!form.formState.errors.storeName}
                    />
                    {form.formState.errors.storeName && (
                      <FormError>
                        {form.formState.errors.storeName.message}
                      </FormError>
                    )}
                  </FormField>
                  
                  <FormField>
                    <FormLabel htmlFor="contactEmail" required>Contact Email</FormLabel>
                    <FormInput
                      id="contactEmail"
                      type="email"
                      {...form.register("contactEmail")}
                      placeholder="admin@yourstore.com"
                      error={!!form.formState.errors.contactEmail}
                    />
                    {form.formState.errors.contactEmail && (
                      <FormError>
                        {form.formState.errors.contactEmail.message}
                      </FormError>
                    )}
                  </FormField>
                </div>

                <FormField>
                  <FormLabel htmlFor="storeTagline">Store Tagline</FormLabel>
                  <FormInput
                    id="storeTagline"
                    {...form.register("storeTagline")}
                    placeholder="A catchy tagline for your store"
                  />
                  <FormHelp>Optional tagline to appear below your store name</FormHelp>
                </FormField>

                <FormField>
                  <FormLabel htmlFor="storeDescription">Store Description</FormLabel>
                  <FormTextarea
                    id="storeDescription"
                    {...form.register("storeDescription")}
                    placeholder="Describe your store and what makes it special"
                    rows={4}
                  />
                </FormField>

                <div className="grid gap-4 md:grid-cols-2">
                  <FormField>
                    <FormLabel htmlFor="contactPhone">Contact Phone</FormLabel>
                    <FormInput
                      id="contactPhone"
                      {...form.register("contactPhone")}
                      placeholder="+1 (555) 123-4567"
                    />
                  </FormField>
                  <FormField>
                    <FormLabel htmlFor="storeAddress">Store Address</FormLabel>
                    <FormInput
                      id="storeAddress"
                      {...form.register("storeAddress")}
                      placeholder="123 Main St, City, State 12345"
                    />
                  </FormField>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="branding">
            <Card>
              <CardHeader>
                <CardTitle>Store Branding</CardTitle>
                <CardDescription>
                  Upload your store logo and favicon
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-4">
                    <FormLabel>Store Logo</FormLabel>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors cursor-pointer">
                      <Upload className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                      <p className="text-sm text-gray-600 mb-2">
                        Click to upload or drag and drop
                      </p>
                      <p className="text-xs text-gray-500">
                        PNG, JPG, SVG up to 2MB (Recommended: 200x50px)
                      </p>
                      <Badge variant="outline" className="mt-2">
                        Current: Default Logo
                      </Badge>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <FormLabel>Favicon</FormLabel>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors cursor-pointer">
                      <Upload className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                      <p className="text-sm text-gray-600 mb-2">
                        Click to upload or drag and drop
                      </p>
                      <p className="text-xs text-gray-500">
                        ICO, PNG up to 1MB (Recommended: 32x32px)
                      </p>
                      <Badge variant="outline" className="mt-2">
                        Current: Default Favicon
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="social">
            <Card>
              <CardHeader>
                <CardTitle>Social Media Links</CardTitle>
                <CardDescription>
                  Connect your social media profiles
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <FormField>
                    <FormLabel htmlFor="facebook">Facebook</FormLabel>
                    <FormInput
                      id="facebook"
                      {...form.register("socialMedia.facebook")}
                      placeholder="https://facebook.com/yourstore"
                    />
                  </FormField>
                  <FormField>
                    <FormLabel htmlFor="twitter">Twitter</FormLabel>
                    <FormInput
                      id="twitter"
                      {...form.register("socialMedia.twitter")}
                      placeholder="https://twitter.com/yourstore"
                    />
                  </FormField>
                  <FormField>
                    <FormLabel htmlFor="instagram">Instagram</FormLabel>
                    <FormInput
                      id="instagram"
                      {...form.register("socialMedia.instagram")}
                      placeholder="https://instagram.com/yourstore"
                    />
                  </FormField>
                  <FormField>
                    <FormLabel htmlFor="linkedin">LinkedIn</FormLabel>
                    <FormInput
                      id="linkedin"
                      {...form.register("socialMedia.linkedin")}
                      placeholder="https://linkedin.com/company/yourstore"
                    />
                  </FormField>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <div className="flex justify-end gap-4">
            <Button type="button" variant="outline">
              Reset Changes
            </Button>
            <Button type="submit">
              <Save className="h-4 w-4 mr-2" />
              Save Changes
            </Button>
          </div>
        </form>
      </Tabs>
    </div>
  );
};

export default StoreInformationPage;