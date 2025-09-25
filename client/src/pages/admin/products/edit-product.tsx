import React, { useState, useEffect } from "react";
import { useLocation, useRoute } from "wouter";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { insertProductSchema, Category, Product } from "@shared/schema";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient, getQueryFn } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { slugify } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Loader2, ArrowLeft, X, Plus, Upload, Trash2 } from "lucide-react";

// Create a custom schema for product variants
const variantSchema = z.object({
  id: z.string(),
  color: z.string().optional(),
  size: z.string().optional(),
  price: z.coerce.number().min(0).optional(),
  stock: z.coerce.number().min(0).optional(),
  sku: z.string().optional(),
  images: z.array(z.string()).optional(),
});

// Create a simple form schema for product editing (3-level category system)
const productFormSchema = z.object({
  name: z.string().min(1, "Product name is required"),
  description: z.string().optional(),
  price: z.coerce.number().min(0.01, "Price must be greater than 0"),
  comparePrice: z.coerce.number().min(0).optional(),
  categoryId: z.coerce.number().min(1, "Please select a category"),
  subcategoryId: z.coerce.number().optional(),
  detailCategoryId: z.coerce.number().optional(),
  images: z.array(z.string()).default([]),
  stock: z.coerce.number().min(0).default(0),
  sku: z.string().optional(),
  slug: z.string().optional(),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  featured: z.boolean().default(false),
  isNew: z.boolean().default(false),
  confirmSlug: z.boolean().optional(),
  variants: z.array(variantSchema).optional(),
});

type ProductFormValues = z.infer<typeof productFormSchema>;

const AdminEditProduct: React.FC = () => {
  const [, navigate] = useLocation();
  const [match, params] = useRoute("/admin/products/edit/:id");
  const productId = match ? params.id : "";
  const { toast } = useToast();
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const [isGeneratingSlug, setIsGeneratingSlug] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [fullScreenImage, setFullScreenImage] = useState<string | null>(null);

  // Create form first
  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: "",
      description: "",
      price: 0,
      comparePrice: 0,
      categoryId: undefined,
      subcategoryId: undefined,

      detailCategoryId: undefined,
      featured: false,
      images: [],
      stock: 0,
      slug: "",
      metaTitle: "",
      metaDescription: "",
      isNew: false,
      confirmSlug: false,
      variants: [
        // {
        //   id: "1",
        //   color: "",
        //   size: "",
        //   price: 0,
        //   stock: 0,
        //   sku: "",
        //   images: [],
        // },
      ],
    },
  });

  // Watch form values for cascading dropdowns
  const selectedCategoryId = form.watch("categoryId");
  const selectedSubcategoryId = form.watch("subcategoryId");

  // Fetch categories (Level 0 - Primary Categories)
  const { data: primaryCategories, isLoading: primaryCategoriesLoading } =
    useQuery<Category[]>({
      queryKey: ["/api/categories"],
      queryFn: getQueryFn({ on401: "throw" }),
    });

  // Fetch subcategories based on selected category
  const { data: subcategories, isLoading: subcategoriesLoading } = useQuery<
    Category[]
  >({
    queryKey: [
      "/api/categories/subcategories",
      { parentId: selectedCategoryId },
    ],
    queryFn: getQueryFn({ on401: "throw" }),
    enabled: !!selectedCategoryId,
  });

  // Fetch detail categories based on selected subcategory
  const { data: detailCategories, isLoading: detailCategoriesLoading } =
    useQuery<Category[]>({
      queryKey: ["/api/admin/deatilscategories"],
      select: (data) =>
        data?.filter(
          (cat) => cat.level === 3 && cat.parentId === selectedSubcategoryId,
        ) || [],
      enabled: !!selectedSubcategoryId,
    });

  // Fetch detail categories (Level 3) based on selected subcategory
  // const { data: detailCategories, isLoading: detailCategoriesLoading } =
  //   useQuery<Category[]>({
  //     queryKey: [
  //       "/api/categories/detail",
  //       { subcategoryId: selectedDetailSubcategoryId },
  //     ],
  //     queryFn: getQueryFn({ on401: "throw" }),
  //     enabled: !!selectedDetailSubcategoryId,
  //   });

  // Fetch product
  const { data: product, isLoading: productLoading } = useQuery<Product>({
    queryKey: [`/api/products/id/${productId}`],
    queryFn: getQueryFn({ on401: "throw" }),
    enabled: !!productId,
    staleTime: 0, // Always refetch on mount
  });

  // Create field array for variants
  const { fields, append, remove, replace } = useFieldArray({
    name: "variants",
    control: form.control,
  });

  // Update form values when product data is loaded
  useEffect(() => {
    if (product) {
      console.log("Loading product data in admin edit:", product);

      // Reset the form with product data
      form.reset({
        name: product.name,
        description: product.description || "",
        price: product.price,
        comparePrice: product.comparePrice || undefined,
        categoryId: product.categoryId || undefined,
        subcategoryId: product.subcategoryId || undefined,
        detailCategoryId: product.detailCategoryId || undefined,
        featured: product.featured || false,
        stock: product.stock || 0,
        images: product.images || [],
        slug: product.slug || "",
        metaTitle: product.metaTitle || "",
        metaDescription: product.metaDescription || "",
        isNew: product.isNew || false,
        confirmSlug: false,
        variants: [],
      });

      // Set selected images
      setSelectedImages(product.images || []);

      // Handle variants - check if product has variants in the API response
      if (
        product.variants &&
        Array.isArray(product.variants) &&
        product.variants.length > 0
      ) {
        const formattedVariants = product.variants.map(
          (variant: any, index: number) => {
            console.log("Processing variant in admin:", variant);

            // If variant has options array, extract values from options
            if (variant.options && Array.isArray(variant.options)) {
              // From logs: options format is [size, price, stock, sku] = ['m', '599', '200', 'jsn']
              const [size = "", price = "0", stock = "0", sku = ""] =
                variant.options;
              console.log(
                "Extracting from options:",
                variant.options,
                "-> size:",
                size,
                "price:",
                price,
                "stock:",
                stock,
                "sku:",
                sku,
              );

              return {
                id: variant.id?.toString() || (index + 1).toString(),
                color: variant.name || variant.color || "", // variant name is stored as color
                size: size,
                price: parseFloat(price) || product.price,
                stock: parseInt(stock) || 0,
                sku: sku,
                images: variant.images || [],
              };
            } else {
              // Fallback for different variant structures
              return {
                id: variant.id?.toString() || (index + 1).toString(),
                color: variant.color || variant.name || "",
                size: variant.size || "",
                price: variant.price || product.price,
                stock: variant.stock || 0,
                sku: variant.sku || "",
                images: variant.images || [],
              };
            }
          },
        );

        console.log("Setting formatted variants in admin:", formattedVariants);
        replace(formattedVariants);
      } else {
        // If no variants, create a default one with product data
        replace([
          {
            id: "1",
            color: "",
            size: "",
            price: product.price,
            stock: product.stock || 0,
            sku: product.sku || "",
            images: [],
          },
        ]);
      }
    }
  }, [product, form, replace]);

  // Handle image selection
  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log(import.meta.url);
    if (!e.target.files) return;

    // const files = Array.from(e.target.files);
    // const newImageUrls = files.map((file) => {
    //   // In a real app, we would upload the file to a storage service and get a URL back
    //   // For now, we'll use local object URLs
    //   return URL.createObjectURL(file);
    // });
    if (!e.target.files) return;

    const files = Array.from(e.target.files);
    const uploadedUrls: string[] = [];

    for (const file of files) {
      const formData = new FormData();
      formData.append("image", file);

      // const res = await apiRequest("POST", "/api/admin/upload", formData);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      uploadedUrls.push(data.url); // Save public URL
    }

    setSelectedImages((prev) => [...prev, ...uploadedUrls]);
    form.setValue("images", [...form.getValues("images"), ...uploadedUrls]);

    // setSelectedImages((prev) => [...prev, ...newImageUrls]);
    // form.setValue("images", [...form.getValues("images"), ...newImageUrls]);
  };

  // Remove an image
  const removeImage = (index: number) => {
    const updatedImages = [...selectedImages];
    updatedImages.splice(index, 1);
    setSelectedImages(updatedImages);
    form.setValue("images", updatedImages);
  };

  // Auto-generate slug from name
  const generateSlug = () => {
    const name = form.getValues("name");
    if (name) {
      setIsGeneratingSlug(true);
      const slug = slugify(name);
      form.setValue("slug", slug);
      setIsGeneratingSlug(false);
    }
  };

  // Update product mutation
  const updateProductMutation = useMutation({
    mutationFn: async (data: ProductFormValues) => {
      // Remove the confirmSlug field and handle variants separately
      const { confirmSlug, ...productData } = data;

      // Store variants in a separate property if they exist and have valid data
      if (
        data.variants &&
        data.variants.length > 0 &&
        data.variants.some((v) => v.color || v.size)
      ) {
        // Convert variants to the format expected by the server
        // Transform from form format to database format
        const formattedVariants = data.variants.map((variant) => ({
          productId: parseInt(productId),
          name: variant.color || "Default",
          color: variant.color || "",
          size: variant.size || "",
          price: variant.price || data.price,
          stock: variant.stock || 0,
          sku: variant.sku || "",
          images: variant.images || [],
          options: [
            variant.size || "",
            variant.price?.toString() || data.price.toString(),
            variant.stock?.toString() || "0",
            variant.sku || "",
          ],
        }));
        console.log("Sending formatted variants to server:", formattedVariants);
        (productData as any).variants = formattedVariants;
      }

      const res = await apiRequest(
        "PUT",
        `/api/admin/products/${productId}`,
        productData,
      );
      const result = await res.json();
      return result;
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["/api/products"] }),
        queryClient.invalidateQueries({
          queryKey: [`/api/products/${productId}`],
        }),
        queryClient.invalidateQueries({
          queryKey: [`/api/products/id/${productId}`],
        }),
      ]);

      toast({
        title: "Product updated",
        description: "The product has been updated successfully.",
      });

      setTimeout(() => {
        navigate("/admin/products");
      }, 500);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update product",
        variant: "destructive",
      });
    },
  });

  // Delete product mutation
  const deleteProductMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest(
        "DELETE",
        `/api/admin/products/${productId}`,
      );
      if (!res.ok) {
        throw new Error("Failed to delete product");
      }
      console.log("DELETE", res.status);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({
        title: "Product deleted",
        description: "The product has been deleted successfully.",
      });
      setTimeout(() => {
        navigate("/admin/products");
      }, 500);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete product",
        variant: "destructive",
      });
    },
  });

  // Form submission
  const onSubmit = (data: ProductFormValues) => {
    updateProductMutation.mutate(data);
  };

  // Handle delete
  const handleDelete = () => {
    deleteProductMutation.mutate();
  };

  if (productLoading) {
    return (
      <div className="flex justify-center items-center p-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!product && !productLoading) {
    return (
      <div>
        <div className="flex items-center mb-6">
          <Button
            variant="outline"
            onClick={() => navigate("/admin/products")}
            className="mr-4"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Products
          </Button>
          <h1 className="text-2xl font-bold">Product Not Found</h1>
        </div>
        <Card>
          <CardContent className="p-8 text-center">
            <p className="mb-4">
              The product you are looking for does not exist or has been
              deleted.
            </p>
            <Button onClick={() => navigate("/admin/products")}>
              Go Back to Products
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div className="flex items-center min-w-0">
          <Button
            variant="outline"
            onClick={() => navigate("/admin/products")}
            className="mr-3 flex-shrink-0"
            size="sm"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            <span className="hidden sm:inline">Back to Products</span>
            <span className="sm:hidden">Back</span>
          </Button>
          <h1 className="text-xl sm:text-2xl font-bold truncate">
            Edit Product
          </h1>
        </div>
        <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
          <AlertDialogTrigger asChild>
            <Button variant="destructive">
              <Trash2 className="mr-2 h-4 w-4" />
              Delete Product
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the
                product and remove it from our servers.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDelete}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {deleteProductMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  "Delete"
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <Tabs defaultValue="general" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="general">General</TabsTrigger>
              <TabsTrigger value="images">Images</TabsTrigger>
              <TabsTrigger value="variants">Variants</TabsTrigger>
              <TabsTrigger value="advanced">Advanced</TabsTrigger>
            </TabsList>

            {/* General Tab */}
            <TabsContent value="general" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Basic Information</CardTitle>
                  <CardDescription>
                    Edit the basic information about the product.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Product Name</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Enter product name"
                            {...field}
                            onChange={(e) => {
                              field.onChange(e);
                              const productName = e.target.value;

                              // Auto-generate slug in real-time if user hasn't manually edited it
                              if (
                                !form.getValues("confirmSlug") ||
                                form.getValues("confirmSlug") === undefined
                              ) {
                                if (productName) {
                                  const slug = slugify(productName);
                                  form.setValue("slug", slug, {
                                    shouldDirty: true,
                                  });
                                } else {
                                  form.setValue("slug", "", {
                                    shouldDirty: true,
                                  });
                                }
                              }
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* 3-Level Category Selection */}
                    {/* <FormField
                      control={form.control}
                      name="categoryId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Category</FormLabel>
                          <Select
                            onValueChange={(value) => {
                              const categoryId =
                                value === "null" ? undefined : parseInt(value);
                              field.onChange(categoryId);
                              // Reset dependent fields
                              form.setValue("subcategoryId", undefined);
                              form.setValue("detailCategoryId", undefined);
                            }}
                            value={field.value?.toString()}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select category" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="null">None</SelectItem>
                              {primaryCategoriesLoading ? (
                                <div className="flex justify-center p-2">
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                </div>
                              ) : (
                                primaryCategories?.map((category) => (
                                  <SelectItem
                                    key={category.id}
                                    value={category.id.toString()}
                                  >
                                    {category.name}
                                  </SelectItem>
                                ))
                              )}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="subcategoryId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Subcategory</FormLabel>
                          <Select
                            onValueChange={(value) => {
                              const subcategoryId =
                                value === "null" ? undefined : parseInt(value);
                              field.onChange(subcategoryId);
                              // Reset dependent field
                              form.setValue("detailCategoryId", undefined);
                            }}
                            value={field.value?.toString()}
                            disabled={!selectedCategoryId}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue
                                  placeholder={
                                    !selectedCategoryId
                                      ? "Select category first"
                                      : "Select subcategory"
                                  }
                                />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="null">None</SelectItem>
                              {subcategoriesLoading ? (
                                <div className="flex justify-center p-2">
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                </div>
                              ) : (
                                subcategories?.map((category) => (
                                  <SelectItem
                                    key={category.id}
                                    value={category.id.toString()}
                                  >
                                    {category.name}
                                  </SelectItem>
                                ))
                              )}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="detailCategoryId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Detail Category</FormLabel>
                          <Select
                            onValueChange={(value) => {
                              const detailCategoryId =
                                value === "null" ? undefined : parseInt(value);
                              field.onChange(detailCategoryId);
                            }}
                            value={field.value?.toString()}
                            disabled={!selectedSubcategoryId}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue
                                  placeholder={
                                    !selectedSubcategoryId
                                      ? "Select subcategory first"
                                      : "Select detail category"
                                  }
                                />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="null">None</SelectItem>
                              {detailCategoriesLoading ? (
                                <div className="flex justify-center p-2">
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                </div>
                              ) : (
                                detailCategories?.map((detailCategory) => (
                                  <SelectItem
                                    key={detailCategory.id}
                                    value={detailCategory.id.toString()}
                                  >
                                    {detailCategory.name}
                                  </SelectItem>
                                ))
                              )}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    /> */}
                  </div>

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Enter product description"
                            className="min-h-32"
                            {...field}
                            value={field.value || ""}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="price"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Price</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="0"
                              step="0.01"
                              placeholder="Enter price (e.g., 29.99)"
                              {...field}
                              onChange={(e) =>
                                field.onChange(parseFloat(e.target.value))
                              }
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="comparePrice"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Compare Price</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="0"
                              step="0.01"
                              placeholder="Enter compare price (e.g., 39.99)"
                              {...field}
                              value={field.value ?? ""}
                              onChange={(e) => {
                                const value = e.target.value
                                  ? parseFloat(e.target.value)
                                  : undefined;
                                field.onChange(value);
                              }}
                            />
                          </FormControl>
                          <FormDescription>
                            Original price for displaying discounts.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="stock"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Stock Quantity</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="0"
                              step="1"
                              {...field}
                              onChange={(e) =>
                                field.onChange(parseInt(e.target.value))
                              }
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* SEO Settings */}
                  <div className="mt-8">
                    <h3 className="text-lg font-medium mb-4">SEO Settings</h3>
                    <p className="text-sm text-gray-600 mb-6">
                      Search engine optimization fields for better visibility.
                    </p>

                    <div className="space-y-4">
                      <FormField
                        control={form.control}
                        name="slug"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>URL Slug</FormLabel>
                            <div className="flex gap-2">
                              <FormControl>
                                <Input
                                  placeholder="product-url-slug"
                                  {...field}
                                  onChange={(e) => {
                                    field.onChange(e);
                                    // If user manually edits slug, don't auto-generate anymore
                                    form.setValue("confirmSlug", true);
                                  }}
                                />
                              </FormControl>
                              <Button
                                type="button"
                                variant="outline"
                                onClick={generateSlug}
                                disabled={isGeneratingSlug}
                              >
                                {isGeneratingSlug ? (
                                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                ) : (
                                  "Generate"
                                )}
                              </Button>
                            </div>
                            <FormDescription>
                              Auto-generated from product name. This will be
                              used for the product URL.
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="metaTitle"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Meta Title</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="SEO title for search engines"
                                {...field}
                              />
                            </FormControl>
                            <FormDescription>
                              {field.value?.length || 0}/60 characters. This
                              appears in search engine results.
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="metaDescription"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Meta Description</FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder="SEO description for search engines"
                                className="min-h-[80px]"
                                {...field}
                              />
                            </FormControl>
                            <FormDescription>
                              {field.value?.length || 0}/160 characters. This
                              appears as the description in search results.
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Images Tab */}
            <TabsContent value="images" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Product Images</CardTitle>
                  <CardDescription>
                    Update images for the product. The first image will be used
                    as the main product image.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="mb-6">
                    <Label htmlFor="images" className="cursor-pointer">
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-primary transition-colors">
                        <Upload className="mx-auto h-12 w-12 text-gray-400" />
                        <p className="mt-2 text-sm font-medium">
                          Drag & drop images here or click to browse
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          SVG, PNG, JPG or GIF (max. 2MB)
                        </p>
                      </div>
                      <input
                        id="images"
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={handleImageSelect}
                      />
                    </Label>
                  </div>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Or enter image URL"
                      onKeyPress={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          const url = e.currentTarget.value;
                          if (url) {
                            setSelectedImages((prev) => [...prev, url]);
                            form.setValue("images", [
                              ...form.getValues("images"),
                              url,
                            ]);
                            e.currentTarget.value = "";
                          }
                        }
                      }}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={(e) => {
                        const input = e.currentTarget
                          .previousElementSibling as HTMLInputElement;
                        const url = input.value;
                        if (url) {
                          setSelectedImages((prev) => [...prev, url]);
                          form.setValue("images", [
                            ...form.getValues("images"),
                            url,
                          ]);
                          input.value = "";
                        }
                      }}
                    >
                      Add URL
                    </Button>
                  </div>

                  {selectedImages.length > 0 && (
                    <div>
                      <h3 className="font-medium mb-4">Selected Images</h3>
                      <div className="flex gap-6">
                        {selectedImages.map((image, index) => (
                          <div key={index} className="relative group">
                            <div
                              className="relative h-48 w-full p-1 cursor-pointer overflow-hidden rounded-lg border-2 border-gray-200 hover:border-primary transition-colors"
                              onClick={() => setFullScreenImage(image)}
                            >
                              <img
                                src={image}
                                alt={`Product image ${index + 1}`}
                                className="h-full w-fit object-cover transition-transform hover:scale-105 rounded-sm"
                              />
                              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all flex items-center justify-center">
                                <div className="text-white opacity-0 group-hover:opacity-100 transition-opacity">
                                  <p className="text-xs font-medium">
                                    Click to view full size
                                  </p>
                                </div>
                              </div>
                            </div>
                            <Button
                              type="button"
                              variant="destructive"
                              size="icon"
                              className="absolute -top-2 -right-2 h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                              onClick={(e) => {
                                e.stopPropagation();
                                removeImage(index);
                              }}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                            {index === 0 && (
                              <span className="absolute bottom-2 left-2 bg-primary text-primary-foreground text-xs px-2 py-1 rounded shadow-lg">
                                Main Image
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Variants Tab */}
            <TabsContent value="variants" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Product Variants</CardTitle>
                  <CardDescription>
                    Edit variations like size, color, etc. Leave empty if the
                    product has no variants.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {fields.map((field, index) => (
                      <div
                        key={field.id}
                        className="border p-4 rounded-md relative"
                      >
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="absolute top-2 right-2"
                          onClick={() => remove(index)}
                        >
                          <X className="h-4 w-4" />
                        </Button>

                        <h3 className="font-medium mb-4">
                          Variant {index + 1}
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          <FormField
                            control={form.control}
                            name={`variants.${index}.color`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Color</FormLabel>
                                <FormControl>
                                  <Input
                                    placeholder="e.g. Red, Blue, etc."
                                    {...field}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name={`variants.${index}.size`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Size</FormLabel>
                                <FormControl>
                                  <Input
                                    placeholder="e.g. S, M, L, XL, etc."
                                    {...field}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <FormField
                            control={form.control}
                            name={`variants.${index}.price`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Price</FormLabel>
                                <FormControl>
                                  <Input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    placeholder="Enter price (e.g., 29.99)"
                                    {...field}
                                    value={field.value ?? ""}
                                    onChange={(e) => {
                                      const value = e.target.value
                                        ? parseFloat(e.target.value)
                                        : undefined;
                                      field.onChange(value);
                                    }}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name={`variants.${index}.stock`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Stock</FormLabel>
                                <FormControl>
                                  <Input
                                    type="number"
                                    min="0"
                                    step="1"
                                    placeholder="0"
                                    {...field}
                                    value={field.value ?? ""}
                                    onChange={(e) => {
                                      const value = e.target.value
                                        ? parseInt(e.target.value)
                                        : undefined;
                                      field.onChange(value);
                                    }}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name={`variants.${index}.sku`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>SKU</FormLabel>
                                <FormControl>
                                  <Input placeholder="SKU-001" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        {/* Variant Images Upload */}
                        <div className="mt-6">
                          <FormField
                            control={form.control}
                            name={`variants.${index}.images`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Variant Images</FormLabel>
                                <FormControl>
                                  <div className="space-y-4">
                                    {/* Upload new variant images */}
                                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 h-64 flex flex-col justify-center">
                                      <div className="text-center">
                                        <Upload className="mx-auto h-16 w-16 text-gray-400 mb-4" />
                                        <div className="mt-4">
                                          <label
                                            htmlFor={`variant-images-${index}`}
                                            className="cursor-pointer"
                                          >
                                            <span className="mt-2 block text-sm font-medium text-gray-900">
                                              Upload variant images or drag and
                                              drop
                                            </span>
                                            <span className="mt-1 block text-sm text-gray-500">
                                              PNG, JPG, GIF up to 10MB each
                                            </span>
                                          </label>
                                          <input
                                            id={`variant-images-${index}`}
                                            type="file"
                                            className="hidden"
                                            multiple
                                            accept="image/*"
                                            onChange={async (e) => {
                                              if (!e.target.files) return;
                                              const files = Array.from(
                                                e.target.files,
                                              );
                                              const newImageUrls: string[] = [];
                                              const currentImages =
                                                field.value || [];

                                              for (const file of files) {
                                                const formData = new FormData();
                                                formData.append("image", file);

                                                // const res = await apiRequest("POST", "/api/admin/upload", formData);
                                                const res = await fetch(
                                                  "/api/admin/upload",
                                                  {
                                                    method: "POST",
                                                    body: formData,
                                                  },
                                                );
                                                const data = await res.json();
                                                newImageUrls.push(data.url); // Save public URL
                                              }

                                              const currentVariantImages =
                                                form.getValues(
                                                  `variants.${index}.images`,
                                                ) || [];

                                              field.onChange([
                                                ...currentVariantImages,
                                                ...newImageUrls,
                                              ]);
                                            }}
                                          />
                                        </div>
                                      </div>
                                    </div>
                                    <div className="flex gap-2">
                                      <Input
                                        placeholder="Or enter image URL"
                                        onKeyPress={(e) => {
                                          if (e.key === "Enter") {
                                            e.preventDefault();
                                            const url = e.currentTarget.value;
                                            if (url) {
                                              const currentVariantImages =
                                                form.getValues(
                                                  `variants.${index}.images`,
                                                ) || [];
                                              const updatedImages = [
                                                ...currentVariantImages,
                                                url,
                                              ];
                                              field.onChange(
                                                `variants.${index}.images`,
                                                updatedImages,
                                              );
                                              e.currentTarget.value = "";
                                            }
                                          }
                                        }}
                                      />
                                      <Button
                                        type="button"
                                        variant="outline"
                                        onClick={(e) => {
                                          const input = e.currentTarget
                                            .previousElementSibling as HTMLInputElement;
                                          const url = input.value;
                                          if (url) {
                                            const currentVariantImages =
                                              form.getValues(
                                                `variants.${index}.images`,
                                              ) || [];
                                            const updatedImages = [
                                              ...currentVariantImages,
                                              url,
                                            ];
                                            form.setValue(
                                              `variants.${index}.images`,
                                              updatedImages,
                                            );
                                            input.value = "";
                                          }
                                        }}
                                      >
                                        Add URL
                                      </Button>
                                    </div>
                                    {/* Display existing variant images */}
                                    {field.value && field.value.length > 0 && (
                                      <div className="flex gap-6">
                                        {field.value.map(
                                          (
                                            imageUrl: string,
                                            imgIndex: number,
                                          ) => (
                                            <div
                                              key={imgIndex}
                                              className="relative group"
                                            >
                                              <div
                                                className="relative h-48 rounded-full p-1 cursor-pointer overflow-hidden rounded-lg border-2 border-gray-200 hover:border-primary transition-colors"
                                                onClick={() =>
                                                  setFullScreenImage(imageUrl)
                                                }
                                              >
                                                <img
                                                  src={imageUrl}
                                                  alt={`Variant ${index + 1} image ${imgIndex + 1}`}
                                                  className="h-full w-fit object-cover transition-transform hover:scale-105 rounded-sm"
                                                />
                                                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all flex items-center justify-center">
                                                  <div className="text-white opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <p className="text-sm font-medium">
                                                      Click to view full size
                                                    </p>
                                                  </div>
                                                </div>
                                              </div>
                                              <Button
                                                type="button"
                                                variant="destructive"
                                                size="icon"
                                                className="absolute -top-2 -right-2 h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                                                onClick={(e) => {
                                                  e.stopPropagation();
                                                  const currentImages =
                                                    field.value || [];
                                                  const newImages =
                                                    currentImages.filter(
                                                      (_: any, i: number) =>
                                                        i !== imgIndex,
                                                    );
                                                  field.onChange(newImages);
                                                }}
                                              >
                                                <X className="h-4 w-4" />
                                              </Button>
                                            </div>
                                          ),
                                        )}
                                      </div>
                                    )}
                                  </div>
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>
                    ))}

                    <Button
                      type="button"
                      variant="outline"
                      className="w-full"
                      onClick={() =>
                        append({
                          id: Date.now().toString(),
                          color: "",
                          size: "",
                          price: 0,
                          stock: 0,
                          sku: "",
                          images: [],
                        })
                      }
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Add Variant
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Advanced Tab */}
            <TabsContent value="advanced" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Advanced Settings</CardTitle>
                  <CardDescription>
                    Configure additional product settings.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <FormField
                      control={form.control}
                      name="featured"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base">
                              Featured Product
                            </FormLabel>
                            <FormDescription>
                              Feature this product on the homepage and in
                              featured sections.
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value || false}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="isNew"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base">
                              Mark as New
                            </FormLabel>
                            <FormDescription>
                              Mark this product as new to highlight it to
                              customers.
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value || false}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          <div className="flex justify-end gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate("/admin/products")}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={updateProductMutation.isPending}>
              {updateProductMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Update Product
            </Button>
          </div>
        </form>
      </Form>
      {/* Full screen image overlay */}
      {fullScreenImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75">
          <div className="relative max-h-full max-w-full">
            <img
              src={fullScreenImage}
              alt="Full screen"
              className="max-h-[90vh] max-w-[90vw] object-contain"
            />
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-4 right-4 text-white shadow-md bg-primary hover:bg-primary/90 absolute -top-2 -right-2"
              onClick={() => setFullScreenImage(null)}
            >
              <X className="h-6 w-6" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminEditProduct;