import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { toast } from "@/hooks/use-toast";
import { useCallback } from "react";
import { insertVendorSchema } from "@shared/schema";

// Define the Vendor interface
interface Vendor {
  id: number;
  name: string;
  slug: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  country?: string;
  description?: string;
  logo?: string;
  website?: string;
  socialMedia?: string;
  paymentInformation?: string;
  returnPolicy?: string;
  shippingPolicy?: string;
  verificationStatus?: "pending" | "verified" | "rejected";
  createdAt?: string;
  username: string | null;
  password: string | null;
  // Bank Details for Payouts
  bankName?: string;
  accountHolderName?: string;
  accountNumber?: string;
  IFSCCode?: string;
}

// Extend the Zod schema for form validation
const vendorFormSchema = insertVendorSchema
  .pick({
    name: true,
    slug: true,
    email: true,
    phone: true,
    address: true,
    city: true,
    state: true,
    zipCode: true,
    country: true,
    description: true,
    website: true,
    bankName: true,
    accountHolderName: true,
    accountNumber: true,
    IFSCCode: true,
  })
  .extend({
    name: z.string().min(2, "Name must be at least 2 characters"),
    slug: z
      .string()
      .min(2, "Slug must be at least 2 characters")
      .regex(
        /^[a-z0-9-]+$/,
        "Slug can only contain lowercase letters, numbers, and hyphens",
      ),
    email: z.string().email("Invalid email address"),
    username: z.string().min(3, "Username must be at least 3 characters"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    phone: z.string().optional(),
    address: z.string().optional(),
    description: z.string().optional(),
    website: z.string().url("Invalid website URL").optional().or(z.literal("")),
    verificationStatus: z.enum(["pending", "verified", "rejected"]).optional(),
    logo: z.string().optional(),
    socialMedia: z.string().optional(),
    paymentInformation: z.string().optional(),
    returnPolicy: z.string().optional(),
    shippingPolicy: z.string().optional(),
    bankName: z.string().optional(),
    accountHolderName: z.string().optional(),
    accountNumber: z.string().optional(),
    IFSCCode: z.string().optional(),
  });

type VendorFormValues = z.infer<typeof vendorFormSchema>;

interface VendorFormProps {
  vendorId?: number;
}

export function VendorForm({ vendorId }: VendorFormProps) {
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const isEditing = !!vendorId;

  const { data: vendor, isLoading: isLoadingVendor } = useQuery<Vendor>({
    queryKey: [`/api/admin/vendors/${vendorId}`],
    queryFn: async () => {
      const response = await fetch(`/api/admin/vendors/${vendorId}`);
      if (!response.ok) {
        throw new Error(`Error fetching vendor: ${response.statusText}`);
      }
      return response.json();
    },
    // Only fetch vendor data if we're editing
    enabled: isEditing,
  });

  // Create default values for the form
  const getDefaultValues = (): VendorFormValues => {
    if (isEditing && vendor) {
      return {
        name: vendor.name || "",
        slug: vendor.slug || "",
        email: vendor.email || "",
        username: vendor.username || "", // Don't show existing username for security
        password: vendor.password || "", // Don't show existing password for security
        phone: vendor.phone || "",
        address: vendor.address || "",
        city: vendor.city || "",
        state: vendor.state || "",
        zipCode: vendor.zipCode || "",
        country: vendor.country || "",
        description: vendor.description || "",
        logo: vendor.logo || "",
        website: vendor.website || "",
        socialMedia: vendor.socialMedia || "",
        paymentInformation: vendor.paymentInformation || "",
        returnPolicy: vendor.returnPolicy || "",
        shippingPolicy: vendor.shippingPolicy || "",
        verificationStatus:
          (vendor.verificationStatus as "pending" | "verified" | "rejected") ||
          "pending",
        // Bank Details
        bankName: vendor.bankName || "",
        accountHolderName: vendor.accountHolderName || "",
        accountNumber: vendor.accountNumber || "",
        IFSCCode: vendor.IFSCCode || "",
      };
    }
    return {
      name: "",
      slug: "",
      email: "",
      username: "",
      password: "",
      phone: "",
      address: "",
      city: "",
      state: "",
      zipCode: "",
      country: "",
      description: "",
      logo: "",
      website: "",
      socialMedia: "",
      paymentInformation: "",
      returnPolicy: "",
      shippingPolicy: "",
      verificationStatus: "pending" as "pending" | "verified" | "rejected",
      // Bank Details
      bankName: "",
      accountHolderName: "",
      accountNumber: "",
      IFSCCode: "",
    };
  };

  // Initialize react-hook-form
  const form = useForm<VendorFormValues>({
    resolver: zodResolver(vendorFormSchema),
    defaultValues: getDefaultValues(),
  });

  // Reset form when vendor data is loaded
  React.useEffect(() => {
    if (isEditing && vendor) {
      const values = getDefaultValues();
      form.reset(values);
      console.log("Form reset with vendor data:", values);
    }
  }, [isEditing, vendor]);

  // Create vendor mutation
  const createVendorMutation = useMutation({
    mutationFn: async (data: VendorFormValues) => {
      // apiRequest("/api/admin/vendors", { method: "POST", data });
      const res = await apiRequest("POST", "/api/admin/vendors", data);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Vendor created",
        description: "The vendor has been created successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/vendors"] });
      navigate("/admin/vendors");
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description: err.message || "Failed to create vendor",
        variant: "destructive",
      });
    },
  });

  // Update vendor mutation
  const updateVendorMutation = useMutation({
    mutationFn: async (data: VendorFormValues) => {
      const res = await apiRequest(
        "PUT",
        `/api/admin/vendors/${vendorId}`,
        data,
      );
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Vendor updated",
        description: "The vendor has been updated successfully.",
      });
      // Invalidate all related queries to ensure complete data synchronization
      queryClient.invalidateQueries({ queryKey: ["/api/admin/vendors"] });
      queryClient.invalidateQueries({
        queryKey: ["/api/admin/vendors", vendorId],
      });
      queryClient.invalidateQueries({ queryKey: ["/api/vendor/profile"] });
      queryClient.invalidateQueries({
        queryKey: ["/api/admin/vendor-products"],
      });
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      // Force refetch all vendor-related data
      queryClient.refetchQueries({ queryKey: ["/api/admin/vendors"] });
      navigate("/admin/vendors");
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description: err.message || "Failed to update vendor",
        variant: "destructive",
      });
    },
  });

  // Handle form submission
  const onSubmit = (data: VendorFormValues) => {
    if (isEditing) {
      updateVendorMutation.mutate(data);
    } else {
      createVendorMutation.mutate(data);
    }
  };

  // Generate a slug from name
  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
  };

  // Handle name change to auto-generate slug
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    form.setValue("name", name);

    // Only auto-generate slug if slug is empty or matches previous auto-generated value
    const currentSlug = form.getValues("slug");
    const previousName = form.getValues("name");
    const previousSlug = generateSlug(previousName);

    if (!currentSlug || currentSlug === previousSlug) {
      form.setValue("slug", generateSlug(name));
    }
  };

  if (isEditing && isLoadingVendor) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-12 w-32" />
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isEditing ? "Edit Vendor" : "Add New Vendor"}</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Vendor Name*</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        onChange={handleNameChange}
                        placeholder="Enter vendor name"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="slug"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Slug*</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="vendor-name" />
                    </FormControl>
                    <FormDescription>
                      Used in URLs, must be unique
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email*</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="email"
                        placeholder="vendor@example.com"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Username*</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="vendor_username" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password*</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="password"
                        placeholder="Enter password"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="555-123-4567" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="website"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Website</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="https://example.com" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="logo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Logo URL</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="https://example.com/logo.png"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Separator />

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Address</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="123 Main St" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="city"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>City</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="New York" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="state"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>State/Province</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="NY" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="zipCode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>ZIP/Postal Code</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="10001" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="country"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Country</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="United States" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="verificationStatus"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Verification Status</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="verified">Verified</SelectItem>
                        <SelectItem value="rejected">Rejected</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Separator />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Enter vendor description"
                      className="min-h-[100px]"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <FormField
                control={form.control}
                name="socialMedia"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Social Media</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        placeholder="Facebook, Instagram, Twitter URLs"
                        className="min-h-[80px]"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="paymentInformation"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Payment Information</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        placeholder="Payment details"
                        className="min-h-[80px]"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="returnPolicy"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Return Policy</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        placeholder="Return policy details"
                        className="min-h-[80px]"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="shippingPolicy"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Shipping Policy</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        placeholder="Shipping policy details"
                        className="min-h-[80px]"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Separator />

            {/* Bank Details Section */}
            <Card>
              <CardHeader>
                <CardTitle>Bank Details for Payouts</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Enter bank details for processing vendor payouts
                </p>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="bankName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Bank Name</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Wells Fargo Bank" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="accountHolderName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Account Holder Name</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="John Doe" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="accountNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Account Number</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="1234567890" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="IFSCCode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>IFSC Code</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="WFBIUS6S" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />


                </div>
              </CardContent>
            </Card>

            <div className="flex gap-4">
              <Button
                type="submit"
                disabled={
                  createVendorMutation.isPending ||
                  updateVendorMutation.isPending
                }
              >
                {createVendorMutation.isPending ||
                updateVendorMutation.isPending
                  ? "Saving..."
                  : isEditing
                    ? "Update Vendor"
                    : "Create Vendor"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/admin/vendors")}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
