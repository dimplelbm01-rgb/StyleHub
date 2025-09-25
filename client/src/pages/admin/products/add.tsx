import React, { useState, useCallback } from "react";
import { useLocation } from "wouter";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { insertProductSchema, Category } from "@shared/schema";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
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
import { Loader2, ArrowLeft, X, Upload } from "lucide-react";
// import { useRegionalSettings } from "@/hooks/use-regional-settings"; // Assuming this hook provides formatCurrency
import { useRegional } from "@/contexts/regional-context";

const variantSchema = z.object({
  id: z.string(),
  color: z.string().optional(),
  size: z.string().optional(),
  price: z.coerce.number().min(0).optional(),
  stock: z.coerce.number().min(0).optional(),
  sku: z.string().optional(),
  images: z.array(z.string()).default([]),
});

const productFormSchema = z.object({
  name: z.string().min(1, "Product name is required"),
  description: z.string().optional(),
  price: z.coerce.number().min(0.01, "Price must be greater than 0"),
  comparePrice: z.coerce.number().min(0).optional(),
  categoryId: z.coerce.number().min(1, "Please select a category"),
  subcategoryId: z.coerce.number().optional(),
  detailCategoryId: z.coerce.number().optional(),
  vendorId: z.coerce.number().optional(),
  images: z.array(z.string()).default([]),
  stock: z.coerce.number().min(0).default(0),
  sku: z.string().optional(),
  slug: z.string().optional(),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  featured: z.boolean().default(false),
  isNew: z.boolean().default(false),
  variants: z.array(variantSchema).optional(),
});

type ProductFormValues = z.infer<typeof productFormSchema>;

const AdminAddProduct: React.FC = () => {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const [isGeneratingSlug, setIsGeneratingSlug] = useState(false);
  const [newImageUrl, setNewImageUrl] = useState("");
  const [fullScreenImage, setFullScreenImage] = useState<string | null>(null);
  // const { formatCurrency } = useRegionalSettings(); 
  const { formatCurrency } = useRegional();
  
  // Get the currency formatter

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    mode: "onChange",
    defaultValues: {
      name: "",
      description: "",
      price: 0,
      comparePrice: 0,
      categoryId: undefined,
      subcategoryId: undefined,
      detailCategoryId: undefined,
      vendorId: undefined,
      featured: false,
      images: [],
      stock: 0,
      slug: "",
      metaTitle: "",
      metaDescription: "",
      isNew: false,
      sku: "",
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

  // Fetch categories
  const { data: categories, isLoading: categoriesLoading } = useQuery<
    Category[]
  >({
    queryKey: ["/api/categories"],
  });

  // Fetch vendors
  const { data: vendors, isLoading: vendorsLoading } = useQuery<any[]>({
    queryKey: ["/api/admin/vendors"],
  });

  // Fetch subcategories for selected category
  const selectedCategoryId = form.watch("categoryId");
  const { data: subcategories, isLoading: subcategoriesLoading } = useQuery<
    Category[]
  >({
    queryKey: ["/api/categories/subcategories", selectedCategoryId],
    queryFn: async () => {
      if (!selectedCategoryId) return [];

      try {
        const response = await fetch(
          `/api/categories/subcategories?categoryId=${selectedCategoryId}`,
        );
        if (!response.ok) return [];
        return await response.json();
      } catch (error) {
        console.error("Error fetching subcategories:", error);
        return [];
      }
    },
    enabled: !!selectedCategoryId,
  });

  // Fetch detail categories for selected subcategory
  const selectedSubcategoryId = form.watch("subcategoryId");
  const { data: detailCategories, isLoading: detailCategoriesLoading } =
    useQuery<Category[]>({
      queryKey: ["/api/admin/deatilscategories", selectedSubcategoryId],
      queryFn: async () => {
        if (!selectedSubcategoryId) return [];

        try {
          const response = await fetch(`/api/admin/deatilscategories`);
          if (!response.ok) return [];
          const allCategories = await response.json();

          // Filter to get only detail categories (level 3) for the selected subcategory
          return allCategories.filter(
            (cat: Category) =>
              cat.level === 3 && cat.parentId === selectedSubcategoryId,
          );
        } catch (error) {
          console.error("Error fetching detail categories:", error);
          return [];
        }
      },
      enabled: !!selectedSubcategoryId,
    });

  const { fields, append, remove } = useFieldArray({
    name: "variants",
    control: form.control,
  });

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

  const removeImage = useCallback(
    (index: number) => {
      const updatedImages = [...selectedImages];
      updatedImages.splice(index, 1);
      setSelectedImages(updatedImages);
      form.setValue("images", updatedImages, { shouldDirty: true });
    },
    [selectedImages, form],
  );

  const addProductMutation = useMutation({
    mutationFn: async (data: ProductFormValues) => {
      const res = await apiRequest("POST", "/api/admin/products", data);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/products"] });
      toast({
        title: "Product added",
        description: "The product has been added successfully.",
      });
      navigate("/admin/products");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add product",
        variant: "destructive",
      });
    },
  });

  // Auto-generate slug from product name
  const generateSlugFromName = useCallback(
    (name: string) => {
      if (!name) {
        form.setValue("slug", "", { shouldDirty: true });
        return;
      }

      const slug = slugify(name);
      form.setValue("slug", slug, { shouldDirty: true });
    },
    [form],
  );

  const onSubmit = useCallback(
    (data: ProductFormValues) => {
      console.log("Form submission data:", data);
      console.log("Detail Category ID being submitted:", data.detailCategoryId);
      addProductMutation.mutate(data);
    },
    [addProductMutation],
  );

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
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
            Add New Product
          </h1>
        </div>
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

            <TabsContent value="general" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Basic Information</CardTitle>
                  <CardDescription>
                    Enter the basic information about the product.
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

                              if (productName) {
                                // Auto-generate slug in real-time
                                const slug = slugify(productName);
                                form.setValue("slug", slug, {
                                  shouldDirty: true,
                                });

                                // Auto-generate meta title
                                const categoryId = form.getValues("categoryId");
                                const category = categories?.find(
                                  (c) => c.id === categoryId,
                                );
                                const metaTitle = category
                                  ? `${productName} | ${category.name}`
                                  : productName;
                                form.setValue(
                                  "metaTitle",
                                  metaTitle.slice(0, 60),
                                  { shouldDirty: true },
                                );

                                // Auto-generate meta description
                                const description =
                                  form.getValues("description");
                                const price = form.getValues("price");
                                let metaDesc = `${productName}`;
                                if (description) {
                                  metaDesc += ` - ${description.slice(0, 100)}`;
                                }
                                if (price > 0) {
                                  metaDesc += ` ${formatCurrency(price)}`;
                                }
                                form.setValue(
                                  "metaDescription",
                                  metaDesc.slice(0, 160),
                                  { shouldDirty: true },
                                );
                              } else {
                                // Clear SEO fields if name is empty
                                form.setValue("slug", "", {
                                  shouldDirty: true,
                                });
                                form.setValue("metaTitle", "", {
                                  shouldDirty: true,
                                });
                                form.setValue("metaDescription", "", {
                                  shouldDirty: true,
                                });
                              }
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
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

                            // Reset subcategory and detail category when main category changes
                            form.setValue("subcategoryId", undefined);
                            form.setValue("detailCategoryId", undefined);

                            // Auto-update meta title when category changes
                            const productName = form.getValues("name");
                            if (productName && categoryId) {
                              const category = categories?.find(
                                (c) => c.id === categoryId,
                              );
                              const metaTitle = category
                                ? `${productName} | ${category.name}`
                                : productName;
                              form.setValue(
                                "metaTitle",
                                metaTitle.slice(0, 60),
                                { shouldDirty: true },
                              );
                            }
                          }}
                          value={field.value?.toString() || "null"}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a category" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="null">None</SelectItem>
                            {categoriesLoading ? (
                              <div className="flex justify-center p-2">
                                <Loader2 className="h-4 w-4 animate-spin" />
                              </div>
                            ) : (
                              categories?.map((category) => (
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
                            // Reset detail category when subcategory changes
                            form.setValue("detailCategoryId", undefined);
                          }}
                          value={field.value?.toString() || "null"}
                          disabled={!selectedCategoryId}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue
                                placeholder={
                                  !selectedCategoryId
                                    ? "Select a category first"
                                    : "Select a subcategory (optional)"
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
                              subcategories?.map((subcategory) => (
                                <SelectItem
                                  key={subcategory.id}
                                  value={subcategory.id.toString()}
                                >
                                  {subcategory.name}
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
                          value={field.value?.toString() || "null"}
                          disabled={!selectedSubcategoryId}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue
                                placeholder={
                                  !selectedSubcategoryId
                                    ? "Select a subcategory first"
                                    : "Select a detail category (optional)"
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
                  />

                  <FormField
                    control={form.control}
                    name="vendorId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Vendor</FormLabel>
                        <Select
                          onValueChange={(value) => {
                            const vendorId =
                              value === "null" ? undefined : parseInt(value);
                            field.onChange(vendorId);
                          }}
                          value={field.value?.toString() || "null"}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a vendor (optional)" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="null">
                              Admin Product (No Vendor)
                            </SelectItem>
                            {vendorsLoading ? (
                              <div className="flex justify-center p-2">
                                <Loader2 className="h-4 w-4 animate-spin" />
                              </div>
                            ) : (
                              vendors?.map((vendor) => (
                                <SelectItem
                                  key={vendor.id}
                                  value={vendor.id.toString()}
                                >
                                  {vendor.name}
                                </SelectItem>
                              ))
                            )}
                          </SelectContent>
                        </Select>
                        <FormDescription>
                          Select a vendor to assign this product to, or leave as
                          "Admin Product" for direct admin management.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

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
                            onChange={(e) => {
                              field.onChange(e);

                              // Auto-update meta description when description changes
                              const productName = form.getValues("name");
                              const price = form.getValues("price");
                              if (productName) {
                                let metaDesc = `${productName}`;
                                if (e.target.value) {
                                  metaDesc += ` - ${e.target.value.slice(0, 100)}`;
                                }
                                if (price > 0) {
                                  metaDesc += ` ${formatCurrency(price)}`;
                                }
                                form.setValue(
                                  "metaDescription",
                                  metaDesc.slice(0, 160),
                                  { shouldDirty: true },
                                );
                              }
                            }}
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
                              {...field}
                              type="number"
                              step="0.01"
                              min="0"
                              placeholder="Enter price (e.g., 29.99)"
                              onChange={(e) => {
                                const price = parseFloat(e.target.value);
                                field.onChange(price);

                                // Auto-update meta description when price changes
                                const productName = form.getValues("name");
                                const description =
                                  form.getValues("description");
                                if (productName) {
                                  let metaDesc = `${productName}`;
                                  if (description) {
                                    metaDesc += ` - ${description.slice(0, 100)}`;
                                  }
                                  if (price > 0) {
                                    metaDesc += ` ${formatCurrency(price)}`;
                                  }
                                  form.setValue(
                                    "metaDescription",
                                    metaDesc.slice(0, 160),
                                    { shouldDirty: true },
                                  );
                                }
                              }}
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
                              {...field}
                              type="number"
                              step="0.01"
                              min="0"
                              placeholder="Enter compare price (e.g., 39.99)"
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

                    <FormField
                      control={form.control}
                      name="sku"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>SKU</FormLabel>
                          <FormControl>
                            <Input placeholder="Product SKU" {...field} />
                          </FormControl>
                          <FormDescription>
                            Stock keeping unit for inventory tracking.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* SEO Settings Card */}
              <Card>
                <CardHeader>
                  <CardTitle>SEO Settings</CardTitle>
                  <CardDescription>
                    Search engine optimization fields. Auto-generated from
                    product name as you type.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <FormField
                    control={form.control}
                    name="slug"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>URL Slug</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="product-url-slug"
                            {...field}
                            readOnly
                          />
                        </FormControl>
                        <FormDescription>
                          Auto-generated from product name. URL-friendly format
                          with lowercase letters, numbers, and hyphens.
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
                            maxLength={60}
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          {field.value?.length || 0}/60 characters. This appears
                          in search engine results and page tabs.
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
                            maxLength={160}
                            className="min-h-20"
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
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="images" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Product Images</CardTitle>
                  <CardDescription>
                    Add images for your product. The first image will be the
                    main image.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-center w-full">
                      <label
                        htmlFor="admin-image-upload"
                        className="flex flex-col items-center justify-center w-full h-64 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100"
                      >
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                          <Upload className="w-8 h-8 mb-4 text-gray-500" />
                          <p className="mb-2 text-sm text-gray-500">
                            <span className="font-semibold">
                              Click to upload
                            </span>{" "}
                            or drag and drop
                          </p>
                          <p className="text-xs text-gray-500">
                            PNG, JPG or JPEG (MAX. 800x400px)
                          </p>
                        </div>
                        <input
                          id="admin-image-upload"
                          type="file"
                          className="hidden"
                          accept="image/*"
                          multiple
                          onChange={handleImageSelect}
                        />
                      </label>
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
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="variants" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Product Variants</CardTitle>
                  <CardDescription>
                    Add different variations of your product (colors, sizes,
                    etc.).
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {fields.map((field, index) => (
                    <div
                      key={field.id}
                      className="border rounded-lg p-4 space-y-4"
                    >
                      <div className="flex justify-between items-center">
                        <h4 className="font-medium">Variant {index + 1}</h4>
                        {fields.length > 1 && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => remove(index)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name={`variants.${index}.color`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Color</FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="e.g., Red, Blue"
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
                                <Input placeholder="e.g., S, M, L" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name={`variants.${index}.price`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Price</FormLabel>
                              <FormControl>
                                <Input
                                  {...field}
                                  type="number"
                                  step="0.01"
                                  min="0"
                                  placeholder="Enter price (e.g., 29.99)"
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
                          name={`variants.${index}.stock`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Stock</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  min="0"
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

                      <FormField
                        control={form.control}
                        name={`variants.${index}.sku`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>SKU</FormLabel>
                            <FormControl>
                              <Input placeholder="Variant SKU" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Variant Image Upload */}
                      <div className="space-y-4">
                        <FormLabel>Variant Images</FormLabel>
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center h-48 flex flex-col justify-center">
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            className="hidden"
                            id={`variant-image-${index}`}
                            onChange={async (e) => {
                              if (!e.target.files) return;
                              const files = Array.from(e.target.files);
                              const newImageUrls: string[] = [];

                              for (const file of files) {
                                const formData = new FormData();
                                formData.append("image", file);

                                // const res = await apiRequest("POST", "/api/admin/upload", formData);
                                const res = await fetch("/api/admin/upload", {
                                  method: "POST",
                                  body: formData,
                                });
                                const data = await res.json();
                                newImageUrls.push(data.url); // Save public URL
                              }

                              const currentVariantImages =
                                form.getValues(`variants.${index}.images`) ||
                                [];
                              const updatedImages = [
                                ...currentVariantImages,
                                ...newImageUrls,
                              ];
                              form.setValue(
                                `variants.${index}.images`,
                                updatedImages,
                              );
                            }}
                          />
                          <label
                            htmlFor={`variant-image-${index}`}
                            className="cursor-pointer flex flex-col items-center justify-center h-full"
                          >
                            <Upload className="mx-auto h-16 w-16 text-gray-400 mb-4" />
                            <p className="mt-2 text-sm text-gray-600 font-medium">
                              Click to upload variant images or drag and drop
                            </p>
                            <p className="text-xs text-gray-500 mt-2">
                              PNG, JPG, GIF up to 10MB
                            </p>
                          </label>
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
                                  form.setValue(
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
                                  form.getValues(`variants.${index}.images`) ||
                                  [];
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

                        {/* Display variant images */}
                        {form.watch(`variants.${index}.images`)?.length > 0 && (
                          <div>
                            <h4 className="font-medium mb-4">Variant Images</h4>
                            <div className="flex gap-6">
                              {form
                                .watch(`variants.${index}.images`)
                                .map((image: string, imageIndex: number) => (
                                  <div
                                    key={imageIndex}
                                    className="relative group"
                                  >
                                    <div
                                      className="relative h-48 rounded-full p-1 cursor-pointer overflow-hidden rounded-lg border-2 border-gray-200 hover:border-primary transition-colors"
                                      onClick={() => setFullScreenImage(image)}
                                    >
                                      <img
                                        src={image}
                                        alt={`Variant ${index + 1} Image ${imageIndex + 1}`}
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
                                          form.getValues(
                                            `variants.${index}.images`,
                                          ) || [];
                                        const updatedImages =
                                          currentImages.filter(
                                            (_, i) => i !== imageIndex,
                                          );
                                        form.setValue(
                                          `variants.${index}.images`,
                                          updatedImages,
                                        );
                                      }}
                                    >
                                      <X className="h-4 w-4" />
                                    </Button>
                                    {imageIndex === 0 && (
                                      <span className="absolute bottom-2 left-2 bg-primary text-primary-foreground text-xs px-2 py-1 rounded shadow-lg">
                                        Primary
                                      </span>
                                    )}
                                  </div>
                                ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}

                  <Button
                    type="button"
                    variant="outline"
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
                    Add Variant
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="advanced" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Advanced Settings</CardTitle>
                  <CardDescription>
                    Additional settings for your product.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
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
                            Feature this product on the homepage and in featured
                            sections.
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
            <Button type="submit" disabled={addProductMutation.isPending}>
              {addProductMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Create Product
            </Button>
          </div>
        </form>
      </Form>
      {/* Fullscreen Image Modal */}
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

export default AdminAddProduct;