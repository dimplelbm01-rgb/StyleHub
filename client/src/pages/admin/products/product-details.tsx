import React, { useState } from "react";
import { useRoute, Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { getQueryFn, apiRequest, queryClient } from "@/lib/queryClient";
import { Product, Review } from "@shared/schema";
import { formatPrice, formatDate, getDiscountPercentage } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import {
  ChevronLeft,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  Check,
  X,
  Package,
  Star,
  Calendar,
  DollarSign,
  Users,
  BarChart3,
  AlertTriangle,
  Heart,
  ShoppingCart,
  Truck,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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

// Extended Review type to include userName from API response
interface ReviewWithUserName extends Review {
  userName?: string;
}

const AdminProductDetails: React.FC = () => {
  const [, params] = useRoute("/admin/products/details/:id");
  const productId = params?.id ? parseInt(params.id) : null;
  const { toast } = useToast();

  // Variant selection states
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [quantity, setQuantity] = useState(1);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  // Fetch product details
  const { data: product, isLoading } = useQuery<Product>({
    queryKey: [`/api/admin/products/${productId}`],
    queryFn: getQueryFn({ on401: "throw" }),
    enabled: !!productId,
  });

  // Fetch product reviews
  const { data: reviews = [] } = useQuery<ReviewWithUserName[]>({
    queryKey: [`/api/products/${productId}/reviews`],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: !!productId,
  });

  // Auto-select first variant if product has variants
  React.useEffect(() => {
    if (
      product?.variants &&
      Array.isArray(product.variants) &&
      product.variants.length > 0
    ) {
      const variants = product.variants as any[];
      const firstVariant = variants[0];
      if (firstVariant && firstVariant.name && !selectedColor) {
        setSelectedColor(firstVariant.name);
      }
    }
  }, [product?.variants, selectedColor]);

  // Delete product mutation
  const deleteProductMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/admin/products/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/products"] });
      toast({
        title: "Product deleted",
        description: "Product has been deleted successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: `Failed to delete product: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  // Toggle featured status mutation
  const toggleFeaturedMutation = useMutation({
    mutationFn: async ({ id, featured }: { id: number; featured: boolean }) => {
      const res = await apiRequest("PATCH", `/api/admin/products/${id}`, {
        featured: !featured,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [`/api/admin/products/${productId}`],
      });
      toast({
        title: "Product updated",
        description: "Featured status has been updated.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: `Failed to update product: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  // Toggle product visibility mutation
  const toggleVisibilityMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: number; isActive: boolean }) => {
      const res = await apiRequest("PATCH", `/api/admin/products/${id}`, {
        isActive: !isActive,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [`/api/admin/products/${productId}`],
      });
      toast({
        title: "Product updated",
        description: "Product visibility has been updated.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: `Failed to update product: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold mb-2">Product Not Found</h2>
        <p className="text-muted-foreground mb-6">
          The product you're looking for doesn't exist.
        </p>
        <Link href="/admin/products">
          <Button variant="outline">
            <ChevronLeft className="mr-2 h-4 w-4" />
            Back to Products
          </Button>
        </Link>
      </div>
    );
  }

  // Calculate variant-specific stock
  const getVariantStock = () => {
    if (
      !product.variants ||
      !Array.isArray(product.variants) ||
      product.variants.length === 0
    ) {
      return product.stock || 0;
    }

    const variants = product.variants as any[];

    // If no variant is selected, show total stock across all variants
    if (!selectedColor && !selectedSize) {
      return variants.reduce(
        (total, variant) => total + (variant.stock || 0),
        0,
      );
    }

    // Find the specific variant based on selected color and size
    const matchingVariant = variants.find((variant: any) => {
      const colorMatch = !selectedColor || variant.name === selectedColor;
      const sizeMatch =
        !selectedSize ||
        (variant.options && variant.options[0] === selectedSize);
      return colorMatch && sizeMatch;
    });

    if (matchingVariant) {
      return matchingVariant.stock || 0;
    }

    // If specific variant not found but color is selected, sum all variants of that color
    if (selectedColor && !selectedSize) {
      return variants
        .filter((variant: any) => variant.name === selectedColor)
        .reduce((total, variant) => total + (variant.stock || 0), 0);
    }

    return 0;
  };

  // Calculate variant-specific pricing
  const getVariantPrice = () => {
    if (
      !product.variants ||
      !Array.isArray(product.variants) ||
      product.variants.length === 0
    ) {
      return {
        price: product.price,
        comparePrice: product.comparePrice,
      };
    }

    const variants = product.variants as any[];

    // If no variant is selected, show product base price
    if (!selectedColor && !selectedSize) {
      return {
        price: product.price,
        comparePrice: product.comparePrice,
      };
    }

    // Find the specific variant based on selected color and size
    const matchingVariant = variants.find((variant: any) => {
      const colorMatch = !selectedColor || variant.name === selectedColor;
      const sizeMatch =
        !selectedSize ||
        (variant.options && variant.options[0] === selectedSize);
      return colorMatch && sizeMatch;
    });

    if (matchingVariant) {
      return {
        price: matchingVariant.price || product.price,
        comparePrice: matchingVariant.comparePrice || product.comparePrice,
      };
    }

    // If specific variant not found but color is selected, use first variant of that color
    if (selectedColor && !selectedSize) {
      const colorVariant = variants.find(
        (variant: any) => variant.name === selectedColor,
      );
      if (colorVariant) {
        return {
          price: colorVariant.price || product.price,
          comparePrice: colorVariant.comparePrice || product.comparePrice,
        };
      }
    }

    return {
      price: product.price,
      comparePrice: product.comparePrice,
    };
  };

  // Get display images based on selected variant or main product
  const getDisplayImages = () => {
    // If product has variants, prioritize variant images
    if (
      product.variants &&
      Array.isArray(product.variants) &&
      product.variants.length > 0
    ) {
      const variants = product.variants as any[];

      // If a color is selected, show that variant's images
      if (selectedColor) {
        const selectedVariant = variants.find(
          (variant: any) => variant.name === selectedColor,
        );
        if (
          selectedVariant &&
          selectedVariant.images &&
          Array.isArray(selectedVariant.images) &&
          selectedVariant.images.length > 0
        ) {
          return selectedVariant.images.filter(Boolean);
        }
      }

      // If no color selected or selected variant has no images, show first variant's images
      const firstVariant = variants[0];
      if (
        firstVariant &&
        firstVariant.images &&
        Array.isArray(firstVariant.images) &&
        firstVariant.images.length > 0
      ) {
        return firstVariant.images.filter(Boolean);
      }
    }

    // Fallback to main product images
    if (product.images && Array.isArray(product.images)) {
      return product.images.filter(Boolean);
    }

    return [];
  };

  const displayImages = getDisplayImages();
  const currentStock = getVariantStock();
  const { price: currentPrice, comparePrice: currentComparePrice } =
    getVariantPrice();
  const discountPercentage = currentComparePrice
    ? getDiscountPercentage(currentPrice, currentComparePrice)
    : null;

  const isInStock = currentStock > 0;
  const isLowStock = currentStock < 10;
  const isOutOfStock = currentStock === 0;

  // Calculate average rating
  const averageRating =
    reviews.length > 0
      ? reviews.reduce((acc, review) => acc + review.rating, 0) / reviews.length
      : 0;

  // Check if product has meaningful variants that require selection
  const hasMultipleColors =
    product.variants &&
    Array.isArray(product.variants) &&
    Array.from(new Set((product.variants as any[]).map((v: any) => v.name)))
      .length > 1;

  const hasMultipleSizes =
    product.variants &&
    Array.isArray(product.variants) &&
    product.variants.some(
      (v) =>
        v.options &&
        v.options[0] &&
        v.options[0] !== "" &&
        v.options[0] !== "One Size",
    );

  return (
    <div className="max-w-9xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-cente gap-1 flex-col">
          <Link href="/admin/products">
            <Button variant="ghost" size="sm">
              <ChevronLeft className="h-4 w-4 mr-2" />
              Back to Products
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Admin Product Details
            </h1>
            <p className="text-lg text-gray-600 mt-1">
              Product ID: <span className="font-semibold">#{product.id}</span>
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          {/* <Button
            onClick={() =>
              toggleFeaturedMutation.mutate({
                id: product.id,
                featured: product.featured,
              })
            }
            variant={product.featured ? "default" : "outline"}
            disabled={toggleFeaturedMutation.isPending}
          >
            <Star
              className={`h-4 w-4 mr-2 ${product.featured ? "fill-current" : ""}`}
            />
            {product.featured ? "Featured" : "Mark Featured"}
          </Button> */}

          {/* <Button
            onClick={() =>
              toggleVisibilityMutation.mutate({
                id: product.id,
                isActive: product.isActive,
              })
            }
            variant={product.isActive ? "default" : "outline"}
            disabled={toggleVisibilityMutation.isPending}
          >
            {product.isActive ? (
              <Eye className="h-4 w-4 mr-2" />
            ) : (
              <EyeOff className="h-4 w-4 mr-2" />
            )}
            {product.isActive ? "Visible" : "Hidden"}
          </Button> */}

          <Link href={`/admin/products/edit/${product.id}`}>
            <Button variant="outline">
              <Edit className="h-4 w-4 mr-2" />
              Edit Product
            </Button>
          </Link>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive">
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete the
                  product and remove all associated data from the system.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => deleteProductMutation.mutate(product.id)}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  Delete Product
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      {/* Main Product Display - User-side Design */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Product Images - Grid View */}
        <div className="w-full">
          {displayImages && displayImages.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 md:gap-8">
              {displayImages.map((image, index) => (
                <div
                  key={index}
                  className="bg-white overflow-hidden transition-all duration-200 hover:shadow-md border border-gray-300 rounded-lg cursor-pointer"
                  onClick={() => setSelectedImageIndex(index)}
                >
                  <img
                    src={image}
                    alt={`${product.name} - view ${index + 1}`}
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-gray-100 rounded-lg aspect-square flex items-center justify-center">
              <div className="text-center">
                <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <span className="text-gray-500">No images available</span>
              </div>
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold">{product.name}</h1>

            <div className="flex items-center space-x-2">
              <div className="flex text-yellow-500">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < Math.round(averageRating)
                        ? "fill-current"
                        : "text-gray-300"
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm text-gray-500">
                {reviews.length} reviews
              </span>
            </div>

            <div className="mt-2">
              <span className="text-2xl font-bold text-primary">
                {formatPrice(currentPrice)}
              </span>
              {currentComparePrice && (
                <>
                  <span className="ml-2 text-gray-500 line-through">
                    {formatPrice(currentComparePrice)}
                  </span>
                  <span className="ml-2 bg-accent text-accent-foreground px-2 py-1 rounded-full text-xs font-bold">
                    Save {discountPercentage}%
                  </span>
                </>
              )}
            </div>

            {/* Stock Status */}
            <div className="flex items-center gap-4">
              {isInStock ? (
                <div className="flex items-center text-green-600">
                  <Check size={16} className="mr-1" />
                  <span>In Stock ({currentStock} available)</span>
                </div>
              ) : (
                <div className="text-red-500">Out of Stock</div>
              )}

              <div className="flex items-center gap-2">
                <Badge variant={product.isActive ? "default" : "secondary"}>
                  {product.isActive ? "Active" : "Hidden"}
                </Badge>
                <Badge variant={product.featured ? "default" : "outline"}>
                  {product.featured ? "Featured" : "Regular"}
                </Badge>
              </div>
            </div>
          </div>

          <div className="border-t border-b py-4 space-y-4">
            <p className="text-gray-700">{product.description}</p>

            <div>
              <p className="text-sm text-gray-500">
                SKU: {product.sku || "N/A"}
              </p>
              <p className="text-sm text-gray-500">
                Created: {formatDate(product.createdAt)}
              </p>
            </div>
          </div>

          {/* Variant Options */}
          {(hasMultipleColors || hasMultipleSizes) && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Variant Options</h3>

              {/* Color Selection */}
              {hasMultipleColors && (
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Color{selectedColor && `: ${selectedColor}`}
                  </label>
                  <div className="flex flex-wrap gap-3">
                    {Array.from(
                      new Set(
                        (product.variants as any[]).map(
                          (variant: any) => variant.name,
                        ),
                      ),
                    ).map((colorName) => (
                      <div
                        key={String(colorName)}
                        className="flex flex-col items-center gap-1"
                      >
                        <button
                          className={`w-10 h-10 rounded-full border-2 ${
                            selectedColor === colorName
                              ? "ring-2 ring-primary ring-offset-2 border-primary"
                              : "border-gray-300 hover:border-gray-400"
                          } transition-all duration-200`}
                          style={{ backgroundColor: String(colorName) }}
                          onClick={() => {
                            setSelectedColor(String(colorName));
                            setSelectedSize(""); // Reset size when color changes
                          }}
                          aria-label={`Select ${colorName} color`}
                        />
                        <span className="text-xs text-gray-600 capitalize">
                          {String(colorName)}
                        </span>
                      </div>
                    ))}
                  </div>
                  {selectedColor && (
                    <p className="text-xs text-gray-500 mt-2">
                      Images will update to show this color variant
                    </p>
                  )}
                </div>
              )}

              {/* Size Selection */}
              {hasMultipleSizes && (selectedColor || !hasMultipleColors) && (
                <div>
                  <label className="block text-sm font-medium mb-2">Size</label>
                  <div className="flex flex-wrap gap-2">
                    {(product.variants &&
                      Array.isArray(product.variants) &&
                      (product.variants as any[])
                        .filter(
                          (variant: any) =>
                            !hasMultipleColors ||
                            variant.name === selectedColor,
                        )
                        .map((variant: any) => {
                          const size =
                            variant.options && variant.options.length > 0
                              ? variant.options[0]
                              : "";
                          return size && size !== "" && size !== "One Size" ? (
                            <button
                              key={`${variant.name}-${size}`}
                              className={`px-4 h-10 border rounded-md ${
                                selectedSize === size
                                  ? "bg-primary text-white"
                                  : "bg-white hover:bg-gray-50"
                              }`}
                              onClick={() => setSelectedSize(size)}
                            >
                              {size}
                            </button>
                          ) : null;
                        })) ||
                      []}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Quantity */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Quantity (Admin Preview)
            </label>
            <div className="flex items-center">
              <button
                className="w-10 h-10 rounded-l-md border border-gray-300 flex items-center justify-center bg-gray-50 hover:bg-gray-100"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                disabled={quantity <= 1}
              >
                -
              </button>
              <input
                type="number"
                min="1"
                max={currentStock || 0}
                value={quantity}
                onChange={(e) =>
                  setQuantity(
                    Math.min(
                      currentStock || 0,
                      Math.max(1, parseInt(e.target.value || "1")),
                    ),
                  )
                }
                className="w-16 h-10 border-t border-b border-gray-300 text-center [-moz-appearance:_textfield] [&::-webkit-inner-spin-button]:m-0 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:m-0 [&::-webkit-outer-spin-button]:appearance-none"
              />
              <button
                className="w-10 h-10 rounded-r-md border border-gray-300 flex items-center justify-center bg-gray-50 hover:bg-gray-100"
                onClick={() =>
                  setQuantity(Math.min(currentStock || 0, quantity + 1))
                }
                disabled={quantity >= (currentStock || 0)}
              >
                +
              </button>
            </div>
          </div>

          {/* Admin Action Buttons (styled like user buttons) */}
          <div className="flex flex-col sm:flex-row gap-4 mt-6">
            <Button
              variant="default"
              className="flex-1 bg-primary h-12 text-base font-medium"
              disabled={!isInStock}
            >
              <ShoppingCart className="mr-2 h-4 w-4" />
              Admin Preview: Add to Cart
            </Button>

            <Button
              variant="outline"
              className="h-12 w-12"
              disabled={!isInStock}
            >
              <Heart className="h-4 w-4" />
            </Button>
          </div>

          {/* Benefits */}
          <div className="pt-4 space-y-2 text-sm">
            <div className="flex items-center">
              <Truck size={16} className="mr-2 text-primary" />
              <span>Free shipping on orders over ₹50</span>
            </div>
            <div className="flex items-center">
              <RefreshCw size={16} className="mr-2 text-primary" />
              <span>30-day hassle-free returns</span>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Variant Information */}
      {product.variants &&
        Array.isArray(product.variants) &&
        product.variants.length > 0 && (
          <Card className="mt-8">
            <CardHeader>
              <CardTitle>Detailed Variant Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {(product.variants as any[]).map((variant, index) => (
                  <div key={index} className="p-4 border rounded-lg">
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                      <div>
                        <span className="font-medium">Color:</span>{" "}
                        {variant.name || "N/A"}
                      </div>
                      <div>
                        <span className="font-medium">Size:</span>{" "}
                        {variant.options?.[0] || "N/A"}
                      </div>
                      <div>
                        <span className="font-medium">Stock:</span>
                        <span
                          className={
                            variant.stock < 10 ? "text-red-600 ml-1" : "ml-1"
                          }
                        >
                          {variant.stock || 0}
                        </span>
                      </div>
                      <div>
                        <span className="font-medium">Price:</span>{" "}
                        {formatPrice(variant.price || product.price)}
                      </div>
                      <div>
                        <span className="font-medium">SKU:</span>{" "}
                        {variant.sku || "N/A"}
                      </div>
                    </div>
                    {variant.images && variant.images.length > 0 && (
                      <div className="mt-2">
                        <span className="text-xs text-gray-500">
                          Has {variant.images.length} variant-specific images
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

      {/* Admin-specific Status and Reviews Tabs */}
      <Tabs defaultValue="reviews" className="mt-8">
        <TabsList>
          <TabsTrigger value="reviews">Reviews ({reviews.length})</TabsTrigger>
          <TabsTrigger value="seo">SEO & Meta</TabsTrigger>
          <TabsTrigger value="admin">Admin Details</TabsTrigger>
        </TabsList>

        <TabsContent value="reviews">
          <Card>
            <CardHeader>
              <CardTitle>Customer Reviews</CardTitle>
            </CardHeader>
            <CardContent>
              {reviews.length > 0 ? (
                <div className="space-y-6">
                  {reviews.map((review) => (
                    <div
                      key={review.id}
                      className="border-b pb-4 last:border-b-0"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <div className="flex text-yellow-500 mb-1">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`h-4 w-4 ${
                                  i < review.rating
                                    ? "fill-current"
                                    : "text-gray-300"
                                }`}
                              />
                            ))}
                          </div>
                          <p className="font-medium">
                            {review.userName || `Customer #${review.userId}`}
                          </p>
                        </div>
                        <span className="text-sm text-gray-500">
                          {formatDate(review.createdAt)}
                        </span>
                      </div>
                      <p className="text-gray-700">{review.comment}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">
                  No reviews yet for this product.
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="seo">
          <Card>
            <CardHeader>
              <CardTitle>SEO & Meta Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="font-medium">Meta Title:</label>
                <p className="text-gray-700 mt-1">
                  {product.metaTitle || "Not set"}
                </p>
              </div>

              <div>
                <label className="font-medium">Meta Description:</label>
                <p className="text-gray-700 mt-1">
                  {product.metaDescription || "Not set"}
                </p>
              </div>

              <div>
                <label className="font-medium">Product URL:</label>
                <p className="text-gray-700 mt-1">/product/{product.slug}</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="admin">
          <Card>
            <CardHeader>
              <CardTitle>Admin-Only Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="font-medium">Product ID:</label>
                  <p className="text-gray-700">{product.id}</p>
                </div>
                <div>
                  <label className="font-medium">Category ID:</label>
                  <p className="text-gray-700">{product.categoryId || "N/A"}</p>
                </div>
                <div>
                  <label className="font-medium">Created At:</label>
                  <p className="text-gray-700">
                    {formatDate(product.createdAt)}
                  </p>
                </div>
                <div>
                  <label className="font-medium">Updated At:</label>
                  <p className="text-gray-700">
                    {formatDate(product.updatedAt)}
                  </p>
                </div>
                <div>
                  <label className="font-medium">Total Variants:</label>
                  <p className="text-gray-700">
                    {product.variants?.length || 0}
                  </p>
                </div>
                <div>
                  <label className="font-medium">Total Stock:</label>
                  <p className="text-gray-700">{currentStock}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminProductDetails;
