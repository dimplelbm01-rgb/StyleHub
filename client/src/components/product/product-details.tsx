import React, { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { getQueryFn, apiRequest, queryClient } from "@/lib/queryClient";
import { Product, Review } from "@shared/schema";

// Extended Review type to include userName from API response
interface ReviewWithUserName extends Review {
  userName?: string;
}
import { formatPrice, getDiscountPercentage } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Heart, Check, Truck, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import ProductCard from "@/components/ui/product-card";
import { useLocation } from "wouter";
import { useRegional } from "@/contexts/regional-context";

type ProductDetailsProps = {
  product: Product;
  isInWishlist: boolean;
};

const reviewSchema = z.object({
  rating: z.number().min(1, "Please select a rating").max(5),
  comment: z.string().optional(),
});

type ReviewFormValues = z.infer<typeof reviewSchema>;

const ProductDetails: React.FC<ProductDetailsProps> = ({
  product,
  isInWishlist,
}) => {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();
  const { formatCurrency } = useRegional();

  // Scroll to top when component mounts
  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [product.id]);

  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [pincode, setPincode] = useState<string>("");
  const [showDeliveryInfo, setShowDeliveryInfo] = useState(false);

  // Auto-select first variant if product has variants
  React.useEffect(() => {
    if (
      product.variants &&
      Array.isArray(product.variants) &&
      product.variants.length > 0
    ) {
      const variants = product.variants as any[];
      const firstVariant = variants[0];
      if (firstVariant && firstVariant.name && !selectedColor) {
        setSelectedColor(firstVariant.name);
      }
    }
  }, [product.variants, selectedColor]);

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

  const currentStock = getVariantStock();
  const isInStock = currentStock > 0;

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

  const { price: currentPrice, comparePrice: currentComparePrice } =
    getVariantPrice();
  const discountPercentage = currentComparePrice
    ? getDiscountPercentage(currentPrice, currentComparePrice)
    : null;

  // Fetch reviews for this product
  const { data: reviews = [] } = useQuery<ReviewWithUserName[]>({
    queryKey: [`/api/products/${product.id}/reviews`],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });

  // Fetch related products
  const { data: relatedProducts = [] } = useQuery<Product[]>({
    queryKey: ["/api/products", { categoryId: product.categoryId, limit: 4 }],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });

  // Add to cart mutation
  const addToCartMutation = useMutation({
    mutationFn: async ({
      productId,
      quantity,
      variantColor,
      variantSize,
    }: {
      productId: number;
      quantity: number;
      variantColor?: string;
      variantSize?: string;
    }) => {
      const res = await apiRequest("POST", "/api/cart", {
        productId,
        quantity,
        variantColor,
        variantSize,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({
        title: "Added to cart",
        description: `${product.name} has been added to your cart.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: `Failed to add to cart: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  // Wishlist mutations
  const addToWishlistMutation = useMutation({
    mutationFn: async (productId: number) => {
      const res = await apiRequest("POST", "/api/wishlist", { productId });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wishlist"] });
      toast({
        title: "Added to wishlist",
        description: `${product.name} has been added to your wishlist.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: `Failed to add to wishlist: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  const removeFromWishlistMutation = useMutation({
    mutationFn: async (productId: number) => {
      await apiRequest("DELETE", `/api/wishlist/${productId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wishlist"] });
      toast({
        title: "Removed from wishlist",
        description: `${product.name} has been removed from your wishlist.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: `Failed to remove from wishlist: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  // Review form
  const form = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      rating: 5,
      comment: "",
    },
  });

  // Add review mutation
  const addReviewMutation = useMutation({
    mutationFn: async (data: ReviewFormValues) => {
      const res = await apiRequest(
        "POST",
        `/api/products/${product.id}/reviews`,
        data,
      );
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [`/api/products/${product.id}/reviews`],
      });
      toast({
        title: "Review submitted",
        description: "Thank you for your feedback!",
      });
      form.reset();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: `Failed to submit review: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  const handleAddToCart = () => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to add items to your cart.",
        variant: "destructive",
      });
      setLocation("/auth");
      return;
    }

    if (!isInStock) {
      toast({
        title: "Out of stock",
        description: "This product is currently out of stock.",
        variant: "destructive",
      });
      return;
    }

    // Check if product has meaningful variants that require selection
    const hasMultipleColors =
      product.variants &&
      Array.isArray(product.variants) &&
      Array.from(new Set((product.variants as any[]).map((v: any) => v.name)))
        .length > 1;

    // Check if there are meaningful size variants available
    const getAvailableSizesForColor = (color: string) => {
      if (!product.variants || !Array.isArray(product.variants)) return [];
      const variants = product.variants as any[];
      return variants
        .filter((v: any) => !hasMultipleColors || v.name === color)
        .map((v: any) => v.options && v.options[0])
        .filter((size) => size && size !== "" && size !== "One Size");
    };

    // Only require variant selection if there are actually multiple options
    if (hasMultipleColors) {
      // Require color selection only if multiple colors exist
      if (!selectedColor) {
        toast({
          title: "Selection required",
          description: "Please select a color option.",
          variant: "destructive",
        });
        return;
      }

      // Check if selected color has multiple size options
      const availableSizes = getAvailableSizesForColor(selectedColor);
      if (availableSizes.length > 1 && !selectedSize) {
        toast({
          title: "Selection required",
          description: "Please select a size option.",
          variant: "destructive",
        });
        return;
      }
    } else {
      // No multiple colors, check if we need size selection
      const availableSizes = getAvailableSizesForColor("");
      if (availableSizes.length > 1 && !selectedSize) {
        toast({
          title: "Selection required",
          description: "Please select a size option.",
          variant: "destructive",
        });
        return;
      }
    }

    // Add to cart with variant info
    const defaultVariant =
      product.variants && Array.isArray(product.variants)
        ? (product.variants as any[])[0]
        : null;
    addToCartMutation.mutate({
      productId: product.id,
      quantity,
      variantColor: selectedColor || defaultVariant?.name,
      variantSize: selectedSize || defaultVariant?.options?.[0],
    });
  };

  const handleBuyNow = () => {
    if (!isInStock) {
      toast({
        title: "Out of stock",
        description: "This product is currently out of stock.",
        variant: "destructive",
      });
      return;
    }

    // Check if we need to include variant information
    if (
      product.variants &&
      Array.isArray(product.variants) &&
      product.variants.length > 0
    ) {
      // Require color selection
      if (!selectedColor) {
        toast({
          title: "Selection required",
          description: "Please select a color option.",
          variant: "destructive",
        });
        return;
      }

      // For products with variants, require size selection if available
      if (
        selectedColor &&
        product.variants.some(
          (v) => v.name === selectedColor && v.options && v.options.length > 0,
        ) &&
        !selectedSize
      ) {
        toast({
          title: "Selection required",
          description: "Please select a size option.",
          variant: "destructive",
        });
        return;
      }

      // Buy now with variant info
      addToCartMutation.mutate(
        {
          productId: product.id,
          quantity,
          variantColor: selectedColor,
          variantSize: selectedSize,
        },
        {
          onSuccess: () => {
            setLocation("/checkout");
          },
        },
      );
    } else {
      // Regular product without variants
      addToCartMutation.mutate(
        { productId: product.id, quantity },
        {
          onSuccess: () => {
            setLocation("/checkout");
          },
        },
      );
    }
  };

  const toggleWishlist = () => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to add items to your wishlist.",
        variant: "destructive",
      });
      setLocation("/auth");
      return;
    }

    if (isInWishlist) {
      removeFromWishlistMutation.mutate(product.id);
    } else {
      addToWishlistMutation.mutate(product.id);
    }
  };

  const handleReviewSubmit = (data: ReviewFormValues) => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to submit a review.",
        variant: "destructive",
      });
      return;
    }

    addReviewMutation.mutate(data);
  };

  const checkDelivery = () => {
    if (!pincode || pincode.length < 5) {
      toast({
        title: "Invalid pincode",
        description: "Please enter a valid pincode.",
        variant: "destructive",
      });
      return;
    }

    // This would typically check against a delivery API
    // For now, we'll just show estimated delivery time
    setShowDeliveryInfo(true);
  };

  // Store product in recently viewed in localStorage
  React.useEffect(() => {
    try {
      const viewed = JSON.parse(localStorage.getItem("recentlyViewed") || "[]");
      // Add current product to beginning of array and remove duplicates
      const updatedViewed = [
        product.id,
        ...viewed.filter((id: number) => id !== product.id),
      ].slice(0, 6);
      localStorage.setItem("recentlyViewed", JSON.stringify(updatedViewed));
    } catch (error) {
      console.error("Error updating recently viewed products:", error);
    }
  }, [product.id]);

  // Filter out current product from related products
  const filteredRelatedProducts = relatedProducts.filter(
    (p) => p.id !== product.id,
  );

  // Calculate average rating
  const averageRating =
    reviews.length > 0
      ? reviews.reduce((acc, review) => acc + review.rating, 0) / reviews.length
      : 0;

  // Get images based on selected variant or main product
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

  // No longer needed since we're showing all images in grid

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Product Images - Grid View */}
        <div className="w-full">
          {(() => {
            const displayImages = getDisplayImages();
            return displayImages && displayImages.length > 0 ? (
              <div className="grid grid-cols-2 gap-4 md:gap-8">
                {displayImages.map((image, index) => (
                  <div
                    key={index}
                    className="bg-white overflow-hidden transition-all duration-200 hover:shadow-md border border-gray-300 rounded-lg"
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
              <div className="bg-white rounded-lg overflow-hidden aspect-square border border-gray-200">
                <img
                  src="https://placehold.co/600x600/png?text=No+Image"
                  alt={product.name}
                  className="w-full h-full object-contain"
                />
              </div>
            );
          })()}
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold">{product.name}</h1>

            <div className="flex items-center space-x-2">
              <div className="flex text-yellow-500">
                {[...Array(5)].map((_, i) => (
                  <span
                    key={i}
                    className={
                      i < Math.round(averageRating)
                        ? "text-yellow-500"
                        : "text-gray-300"
                    }
                  >
                    ★
                  </span>
                ))}
              </div>
              <span className="text-sm text-gray-500">
                {reviews.length} reviews
              </span>
            </div>

            <div className="mt-2">
              <span className="text-2xl font-bold text-primary">
                {formatCurrency(currentPrice)}
              </span>
              {currentComparePrice && (
                <>
                  <span className="ml-2 text-gray-500 line-through">
                    {formatCurrency(currentComparePrice)}
                  </span>
                  <span className="ml-2 bg-accent text-accent-foreground px-2 py-1 rounded-full text-xs font-bold">
                    Save {discountPercentage}%
                  </span>
                </>
              )}
            </div>

            {isInStock ? (
              <div className="flex items-center text-green-600">
                <Check size={16} className="mr-1" />
                <span>In Stock ({currentStock} available)</span>
              </div>
            ) : (
              <div className="text-red-500">Out of Stock</div>
            )}
          </div>

          <div className="border-t border-b py-4 space-y-4">
            <p className="text-gray-700">{product.description}</p>

            <div>
              <p className="text-sm text-gray-500">
                SKU: {product.sku || "N/A"}
              </p>
            </div>
          </div>

          {/* Options */}
          <div className="space-y-4">
            {(() => {
              // Check if product has meaningful variants that require selection
              const hasMultipleColors =
                product.variants &&
                Array.isArray(product.variants) &&
                Array.from(new Set(product.variants.map((v) => v.name)))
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

              // Only show variant options if there are actually multiple choices
              if (!hasMultipleColors && !hasMultipleSizes) {
                return null; // No selection needed - product will be added directly to cart
              }

              return (
                <>
                  {/* Color Selection - only if multiple colors exist */}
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

                  {/* Size Selection - only if multiple sizes exist */}
                  {hasMultipleSizes &&
                    (selectedColor || !hasMultipleColors) && (
                      <div>
                        <label className="block text-sm font-medium mb-2">
                          Size
                        </label>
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
                                return size &&
                                  size !== "" &&
                                  size !== "One Size" ? (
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
                </>
              );
            })()}

            {/* Quantity */}
            <div>
              <label className="block text-sm font-medium mb-2">Quantity</label>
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
                  max={product.stock || 0}
                  value={quantity}
                  onChange={(e) =>
                    setQuantity(
                      Math.min(
                        product.stock || 0,
                        Math.max(1, parseInt(e.target.value || "1")),
                      ),
                    )
                  }
                  className="w-16 h-10 border-t border-b border-gray-300 text-center [-moz-appearance:_textfield] [&::-webkit-inner-spin-button]:m-0 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:m-0 [&::-webkit-outer-spin-button]:appearance-none"
                />
                <button
                  className="w-10 h-10 rounded-r-md border border-gray-300 flex items-center justify-center bg-gray-50 hover:bg-gray-100"
                  onClick={() =>
                    setQuantity(Math.min(product.stock || 0, quantity + 1))
                  }
                  disabled={quantity >= (product.stock || 0)}
                >
                  +
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 mt-6">
              <Button
                variant="default"
                className="flex-1 bg-primary h-12 text-base font-medium"
                onClick={handleAddToCart}
                disabled={addToCartMutation.isPending || product.stock <= 0}
              >
                {addToCartMutation.isPending ? "Adding..." : "Add to Cart"}
              </Button>

              <Button
                variant="secondary"
                className="flex-1 h-12 text-base font-medium"
                onClick={handleBuyNow}
                disabled={addToCartMutation.isPending || product.stock <= 0}
              >
                Buy Now
              </Button>

              <Button
                variant="outline"
                className={`h-12 w-12 ${isInWishlist ? "text-primary" : ""}`}
                onClick={toggleWishlist}
                disabled={
                  addToWishlistMutation.isPending ||
                  removeFromWishlistMutation.isPending
                }
              >
                <Heart className={isInWishlist ? "fill-primary" : ""} />
              </Button>
            </div>
          </div>

          {/* Delivery Check */}
          <div className="pt-4 border-t">
            <label className="block text-sm font-medium mb-2">
              Check Delivery Availability
            </label>
            <div className="flex">
              <Input
                placeholder="Enter Pincode"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                className="rounded-r-none h-10"
              />
              <Button
                variant="default"
                className="rounded-l-none h-10"
                onClick={checkDelivery}
              >
                Check
              </Button>
            </div>

            {showDeliveryInfo && (
              <div className="mt-3 text-sm">
                <div className="flex items-center text-green-600">
                  <Truck size={16} className="mr-2" />
                  <span>Delivery available to {pincode}</span>
                </div>
                <p className="mt-1">Estimated delivery: 3-5 business days</p>
              </div>
            )}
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

      {/* Product Details Tabs */}
      <div className="mt-12">
        <Tabs defaultValue="description">
          <TabsList className="w-full bg-neutral-100 mb-8">
            <TabsTrigger value="description" className="flex-1">
              Description
            </TabsTrigger>
            <TabsTrigger value="reviews" className="flex-1">
              Reviews ({reviews.length})
            </TabsTrigger>
            <TabsTrigger value="shipping" className="flex-1">
              Shipping & Returns
            </TabsTrigger>
          </TabsList>

          <TabsContent value="description" className="p-6 bg-white rounded-lg">
            <div className="prose max-w-none">
              <h3 className="text-xl font-bold mb-4">Product Description</h3>
              <p>
                {product.description ||
                  "No description available for this product."}
              </p>
            </div>
          </TabsContent>

          <TabsContent value="reviews" className="p-6 bg-white rounded-lg">
            <div className="mb-8">
              <h3 className="text-xl font-bold mb-4">Customer Reviews</h3>

              {reviews.length > 0 ? (
                <div className="space-y-6">
                  {reviews.map((review) => (
                    <div key={review.id} className="border-b pb-4">
                      <div className="flex justify-between mb-2">
                        <div>
                          <div className="flex text-yellow-500 mb-1">
                            {[...Array(5)].map((_, i) => (
                              <span
                                key={i}
                                className={
                                  i < review.rating
                                    ? "text-yellow-500"
                                    : "text-gray-300"
                                }
                              >
                                ★
                              </span>
                            ))}
                          </div>
                          <p className="font-medium">
                            {review.userName || `Customer #${review.userId}`}
                          </p>
                        </div>
                        <span className="text-sm text-gray-500">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-gray-700">{review.comment}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">
                  No reviews yet. Be the first to leave a review!
                </p>
              )}
            </div>

            {user && (
              <div className="mt-8">
                <h4 className="text-lg font-bold mb-4">Write a Review</h4>
                <Form {...form}>
                  <form
                    onSubmit={form.handleSubmit(handleReviewSubmit)}
                    className="space-y-4"
                  >
                    <FormField
                      control={form.control}
                      name="rating"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Rating</FormLabel>
                          <Select
                            onValueChange={(value) =>
                              field.onChange(parseInt(value))
                            }
                            defaultValue={field.value.toString()}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select rating" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="5">★★★★★ (5 stars)</SelectItem>
                              <SelectItem value="4">★★★★☆ (4 stars)</SelectItem>
                              <SelectItem value="3">★★★☆☆ (3 stars)</SelectItem>
                              <SelectItem value="2">★★☆☆☆ (2 stars)</SelectItem>
                              <SelectItem value="1">★☆☆☆☆ (1 star)</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="comment"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Your Review (Optional)</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Share your experience with this product (optional)..."
                              className="min-h-[120px]"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button
                      type="submit"
                      disabled={addReviewMutation.isPending}
                    >
                      {addReviewMutation.isPending
                        ? "Submitting..."
                        : "Submit Review"}
                    </Button>
                  </form>
                </Form>
              </div>
            )}
          </TabsContent>

          <TabsContent value="shipping" className="p-6 bg-white rounded-lg">
            <div className="prose max-w-none">
              <h3 className="text-xl font-bold mb-4">Shipping Information</h3>
              <p>
                We offer FREE standard shipping on all orders over $50. For
                orders under $50, a flat shipping rate of $5.99 will be applied.
              </p>
              <p>Estimated delivery times:</p>
              <ul>
                <li>Standard Shipping: 3-5 business days</li>
                <li>Express Shipping: 1-2 business days (additional $9.99)</li>
              </ul>

              <h3 className="text-xl font-bold mb-4 mt-8">Return Policy</h3>
              <p>
                We want you to be completely satisfied with your purchase. If
                for any reason you're not happy, you can return your items
                within 30 days of delivery for a full refund or exchange.
              </p>
              <p>Please note:</p>
              <ul>
                <li>
                  Items must be unworn, unwashed, and in their original
                  packaging
                </li>
                <li>
                  Return shipping costs are the responsibility of the customer,
                  unless the item is defective
                </li>
                <li>Sale items are final sale and cannot be returned</li>
              </ul>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Related Products */}
      {filteredRelatedProducts.length > 0 && (
        <div className="mt-16">
          <h2 className="text-2xl font-bold mb-6">You May Also Like</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredRelatedProducts.slice(0, 4).map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isInWishlist={false}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetails;