import React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useLocation, useRoute } from "wouter";
import { z } from "zod";
import { useQuery } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { toast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

// Form schema for coupon
const couponFormSchema = z.object({
  code: z.string().min(3, "Code must be at least 3 characters"),
  description: z.string().optional(),
  discountType: z.enum(["percentage", "fixed"]),
  discountValue: z.coerce.number().positive("Discount value must be positive"),
  minimumPurchase: z.coerce.number().nonnegative().optional(),
  maximumDiscount: z.coerce.number().nonnegative().optional(),
  productId: z.coerce.number().optional(),
  validFrom: z.string(),
  validTo: z.string(),
  usageLimit: z.coerce.number().nonnegative().optional(),
  active: z.boolean().default(true),
});

type CouponFormValues = z.infer<typeof couponFormSchema>;

// Type definitions
interface Product {
  id: number;
  name: string;
  price: number;
}

interface Coupon {
  id: number;
  code: string;
  description: string | null;
  discountType: string;
  discountValue: number;
  minimumPurchase: number | null;
  maximumDiscount: number | null;
  productId: number | null;
  validFrom: string;
  validTo: string;
  usageLimit: number | null;
  usageCount: number;
  active: boolean;
  createdAt: string;
}

export default function EditCouponPage() {
  const [_, navigate] = useLocation();
  const [match, params] = useRoute("/admin/coupons/edit/:id");
  const couponId = match ? parseInt(params.id) : 0;

  // Fetch the selected coupon
  const {
    data: coupon,
    isLoading: isLoadingCoupon,
    error,
  } = useQuery<Coupon>({
    queryKey: [`/api/admin/coupons/${couponId}`],
    queryFn: async () => {
      const response = await fetch(`/api/admin/coupons/${couponId}`, {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch coupon details: ${response.status}`);
      }

      const data = await response.json();
      return data;
    },
    enabled: !!couponId,
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 3,
    refetchOnWindowFocus: false,
  });

  // Get all products for the product-specific coupon dropdown
  const { data: products, isLoading: loadingProducts } = useQuery<Product[]>({
    queryKey: ["/api/products"],
    queryFn: async () => {
      const response = await fetch("/api/products", {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch products: ${response.status}`);
      }

      const data = await response.json();
      return data;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 3,
    refetchOnWindowFocus: false,
  });

  // Initialize form
  const form = useForm<CouponFormValues>({
    resolver: zodResolver(couponFormSchema),
    defaultValues: {
      code: "",
      description: "",
      discountType: "percentage",
      discountValue: 10,
      minimumPurchase: 0,
      validFrom: format(new Date(), "yyyy-MM-dd"),
      validTo: format(
        new Date(new Date().setMonth(new Date().getMonth() + 3)),
        "yyyy-MM-dd",
      ),
      active: true,
    },
  });

  // Update form values when coupon data is loaded
  React.useEffect(() => {
    if (coupon) {
      form.reset({
        code: coupon.code,
        description: coupon.description || undefined,
        discountType: coupon.discountType as "percentage" | "fixed",
        discountValue: coupon.discountValue,
        minimumPurchase: coupon.minimumPurchase || undefined,
        maximumDiscount: coupon.maximumDiscount || undefined,
        productId: coupon.productId || undefined,
        validFrom: coupon.validFrom
          ? format(new Date(coupon.validFrom), "yyyy-MM-dd")
          : format(new Date(), "yyyy-MM-dd"),
        validTo: coupon.validTo
          ? format(new Date(coupon.validTo), "yyyy-MM-dd")
          : format(
              new Date(new Date().setMonth(new Date().getMonth() + 3)),
              "yyyy-MM-dd",
            ),
        active: coupon.active,
      });
    }
  }, [coupon, form]);

  // Form submission handler
  async function onSubmit(data: CouponFormValues) {
    try {
      // Convert dates to proper format if needed
      const formattedData = {
        ...data,
        // Set undefined values to null for the API
        maximumDiscount: data.maximumDiscount || null,
        minimumPurchase: data.minimumPurchase || null,
        productId: data.productId || null,
        usageLimit: data.usageLimit || null,
      };

      await apiRequest("PUT", `/api/admin/coupons/${couponId}`, formattedData);

      // Show success message
      toast({
        title: "Coupon updated successfully",
        description: `Coupon code ${data.code} has been updated.`,
      });

      // Invalidate coupons queries to refresh the list and details
      queryClient.invalidateQueries({ queryKey: ["/api/admin/coupons"] });
      queryClient.invalidateQueries({ queryKey: [`/api/admin/coupons/${couponId}`] });

      // Redirect to the coupons list page
      navigate("/admin/coupons");
    } catch (error) {
      console.error("Error updating coupon:", error);
      toast({
        title: "Failed to update coupon",
        description:
          "There was an error updating the coupon. Please try again.",
        variant: "destructive",
      });
    }
  }

  if (isLoadingCoupon) {
    return (
      <div className="flex justify-center items-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !coupon) {
    return (
      <div className="container py-8">
        <div className="text-center p-8 border rounded-md">
          <p className="text-red-500">
            Error loading coupon details. Please try again.
          </p>
          <Button onClick={() => navigate("/admin/coupons")} className="mt-4">
            Back to Coupons
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Edit Coupon: {coupon.code}</h1>
        <Button variant="outline" onClick={() => navigate("/admin/coupons")}>
          Back to Coupons
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Coupon Details</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Coupon Code */}
                <FormField
                  control={form.control}
                  name="code"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Coupon Code</FormLabel>
                      <FormControl>
                        <Input placeholder="SUMMER20" {...field} />
                      </FormControl>
                      <FormDescription>
                        The code customers will enter to apply this coupon.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Discount Type */}
                <FormField
                  control={form.control}
                  name="discountType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Discount Type</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select discount type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="percentage">
                            Percentage (%)
                          </SelectItem>
                          <SelectItem value="fixed">
                            Fixed Amount ($)
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        Choose whether the discount is a percentage or fixed
                        amount.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Discount Value */}
                <FormField
                  control={form.control}
                  name="discountValue"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Discount Value</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          placeholder={
                            form.watch("discountType") === "percentage"
                              ? "10"
                              : "5.00"
                          }
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        {form.watch("discountType") === "percentage"
                          ? "Percentage discount (e.g., 10 for 10% off)"
                          : "Fixed amount discount in rupees (e.g., 5.00 for ₹5 off)"}
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Minimum Purchase */}
                <FormField
                  control={form.control}
                  name="minimumPurchase"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Minimum Purchase Amount</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          placeholder="0.00"
                          {...field}
                          value={field.value || ""}
                          onChange={(e) => {
                            const value = e.target.value
                              ? Number(e.target.value)
                              : undefined;
                            field.onChange(value);
                          }}
                        />
                      </FormControl>
                      <FormDescription>
                        Minimum order amount required to use this coupon (0 for
                        no minimum).
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Maximum Discount (for percentage type) */}
                {form.watch("discountType") === "percentage" && (
                  <FormField
                    control={form.control}
                    name="maximumDiscount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Maximum Discount Amount</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            placeholder="Leave empty for no maximum"
                            {...field}
                            value={field.value || ""}
                            onChange={(e) => {
                              const value = e.target.value
                                ? Number(e.target.value)
                                : undefined;
                              field.onChange(value);
                            }}
                          />
                        </FormControl>
                        <FormDescription>
                          Maximum discount amount in dollars (empty for no
                          maximum).
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                {/* Product Specific */}
                <FormField
                  control={form.control}
                  name="productId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Product Specific</FormLabel>
                      <Select
                        onValueChange={(value) =>
                          field.onChange(
                            value === "all" ? undefined : Number(value),
                          )
                        }
                        value={field.value?.toString() || "all"}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select product (optional)" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="all">All Products</SelectItem>
                          {loadingProducts ? (
                            <SelectItem value="loading" disabled>
                              Loading products...
                            </SelectItem>
                          ) : (
                            products?.map((product) => (
                              <SelectItem
                                key={product.id}
                                value={product.id.toString()}
                              >
                                {product.name} (${product.price.toFixed(2)})
                              </SelectItem>
                            ))
                          )}
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        Limit coupon to a specific product (optional).
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Usage Limit */}
                <FormField
                  control={form.control}
                  name="usageLimit"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Usage Limit</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min="0"
                          step="1"
                          placeholder="Leave empty for unlimited"
                          {...field}
                          value={field.value || ""}
                          onChange={(e) => {
                            const value = e.target.value
                              ? Number(e.target.value)
                              : undefined;
                            field.onChange(value);
                          }}
                        />
                      </FormControl>
                      <FormDescription>
                        Maximum number of times this coupon can be used (empty
                        for unlimited).
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Valid From */}
                <FormField
                  control={form.control}
                  name="validFrom"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Valid From</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormDescription>
                        Start date when the coupon becomes active.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Valid To */}
                <FormField
                  control={form.control}
                  name="validTo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Valid To</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormDescription>
                        End date when the coupon expires.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Description */}
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem className="col-span-1 md:col-span-2">
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Enter a description for this coupon"
                          {...field}
                          value={field.value || ""}
                        />
                      </FormControl>
                      <FormDescription>
                        Internal description for this coupon (optional).
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Active Status */}
                <FormField
                  control={form.control}
                  name="active"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel>Active Status</FormLabel>
                        <FormDescription>
                          Enable or disable this coupon.
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

              {/* Usage Statistics (read-only) */}
              <div className="flex flex-row items-center justify-between rounded-lg border p-4 mt-6">
                <div className="space-y-0.5">
                  <FormLabel>Usage Count</FormLabel>
                  <FormDescription>
                    This coupon has been used {coupon.usageCount} times.
                    {coupon.usageLimit && (
                      <span> Limit: {coupon.usageLimit} uses.</span>
                    )}
                  </FormDescription>
                </div>
              </div>

              <div className="flex justify-end">
                <Button
                  type="button"
                  variant="outline"
                  className="mr-2"
                  onClick={() => navigate("/admin/coupons")}
                >
                  Cancel
                </Button>
                <Button type="submit">Update Coupon</Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
