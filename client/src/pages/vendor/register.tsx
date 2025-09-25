import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation } from "wouter";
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
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { insertVendorSchema } from "@shared/schema";
import { Link } from "wouter";
import { fieldValidationSchemas, validateFieldInput, filterInput, getFieldPlaceholder, getFieldHelpText } from '@/lib/field-validation';

// Create a form schema with additional validations
const vendorFormSchema = z.object({
  name: z.string().min(2, "Business name must be at least 2 characters"),
  slug: z.string().min(2, "Slug must be at least 2 characters").refine(
    (value) => /^[a-z0-9-]+$/.test(value),
    "Slug must be lowercase with hyphens only"
  ),
  email: fieldValidationSchemas.email,
  phone: fieldValidationSchemas.phone.optional(),
  website: z.string().url("Please enter a valid website URL").optional().or(z.literal("")),
  description: z.string().min(10, "Description must be at least 10 characters").optional(),
  address: fieldValidationSchemas.address.optional(),
  city: fieldValidationSchemas.city.optional(),
  state: fieldValidationSchemas.state.optional(),
  zipCode: fieldValidationSchemas.zipCode.optional(),
  country: fieldValidationSchemas.country.optional(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string(),
  agreeTerms: z.boolean().refine((val) => val === true, {
    message: "You must agree to the terms and conditions",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type VendorFormValues = z.infer<typeof vendorFormSchema>;

const VendorRegister: React.FC = () => {
  const [, navigate] = useLocation();
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  // Initialize the form
  const form = useForm<VendorFormValues>({
    resolver: zodResolver(vendorFormSchema),
    defaultValues: {
      name: "",
      slug: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
      website: "",
      description: "",
      address: "",
      city: "",
      state: "",
      zipCode: "",
      country: "",
      agreeTerms: false,
    },
  });

  // Generate slug from vendor name
  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  };

  // Handle form submission
  const onSubmit = async (values: VendorFormValues) => {
    setIsSubmitting(true);
    try {
      // Create user with vendor role
      const userResponse = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: values.email.split("@")[0],
          email: values.email,
          password: values.password,
          confirmPassword: values.confirmPassword,
          role: "vendor"
        }),
      });

      if (!userResponse.ok) {
        const error = await userResponse.json();
        throw new Error(error.message || "Failed to register user account");
      }

      const userData = await userResponse.json();

      // Create vendor profile
      const vendorData = {
        name: values.name,
        slug: values.slug,
        email: values.email,
        phone: values.phone || undefined,
        website: values.website || undefined,
        description: values.description,
        address: values.address || undefined,
        city: values.city || undefined,
        state: values.state || undefined,
        zipCode: values.zipCode || undefined,
        country: values.country || undefined,
        status: "active",
        verificationStatus: "pending"
      };

      const vendorResponse = await fetch("/api/admin/vendors", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(vendorData),
      });

      if (!vendorResponse.ok) {
        const error = await vendorResponse.json();
        throw new Error(error.message || "Failed to create vendor profile");
      }

      toast({
        title: "Registration successful",
        description: "Your vendor account has been created. You can now log in.",
      });

      // Redirect to login page
      navigate("/auth");
    } catch (error: any) {
      toast({
        title: "Registration failed",
        description: error.message || "An error occurred during registration",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto py-10 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold">Become a Vendor</h1>
          <p className="text-muted-foreground mt-2">
            Join our marketplace and start selling your products today
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <Card>
              <CardHeader>
                <CardTitle>Business Information</CardTitle>
                <CardDescription>
                  Tell us about your business
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Business Name</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Your business name"
                          {...field}
                          onChange={(e) => {
                            field.onChange(e);
                            // Auto-generate slug if field is empty
                            if (!form.getValues("slug")) {
                              form.setValue("slug", generateSlug(e.target.value));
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
                  name="slug"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Vendor Slug</FormLabel>
                      <FormControl>
                        <Input placeholder="vendor-slug" {...field} />
                      </FormControl>
                      <FormDescription>
                        This will be used in your store URL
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
                      <FormLabel>Business Description</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Tell us about your business"
                          className="min-h-[120px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="Email" {...field} />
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
                        <FormLabel>Phone (optional)</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder={getFieldPlaceholder('phone')}
                            {...field} 
                            value={field.value || ''} 
                            onChange={(e) => {
                              const filteredValue = filterInput('phone', e.target.value);
                              field.onChange(filteredValue);
                            }}
                          />
                        </FormControl>
                        <FormDescription className="text-xs text-muted-foreground">
                          {getFieldHelpText('phone')}
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="website"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Website (optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="https://www.yourwebsite.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Address Information</CardTitle>
                <CardDescription>
                  Your business location
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Address (optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="Street address" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>City (optional)</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder={getFieldPlaceholder('city')}
                            {...field} 
                            value={field.value || ''} 
                            onChange={(e) => {
                              const filteredValue = filterInput('city', e.target.value);
                              field.onChange(filteredValue);
                            }}
                          />
                        </FormControl>
                        <FormDescription className="text-xs text-muted-foreground">
                          {getFieldHelpText('city')}
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="state"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>State (optional)</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder={getFieldPlaceholder('state')}
                            {...field} 
                            value={field.value || ''} 
                            onChange={(e) => {
                              const filteredValue = filterInput('state', e.target.value);
                              field.onChange(filteredValue);
                            }}
                          />
                        </FormControl>
                        <FormDescription className="text-xs text-muted-foreground">
                          {getFieldHelpText('state')}
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="zipCode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Zip/Postal Code (optional)</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder={getFieldPlaceholder('zipCode')}
                            {...field} 
                            value={field.value || ''} 
                            onChange={(e) => {
                              const filteredValue = filterInput('zipCode', e.target.value);
                              field.onChange(filteredValue);
                            }}
                          />
                        </FormControl>
                        <FormDescription className="text-xs text-muted-foreground">
                          {getFieldHelpText('zipCode')}
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="country"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Country (optional)</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder={getFieldPlaceholder('country')}
                            {...field} 
                            value={field.value || ''} 
                            onChange={(e) => {
                              const filteredValue = filterInput('country', e.target.value);
                              field.onChange(filteredValue);
                            }}
                          />
                        </FormControl>
                        <FormDescription className="text-xs text-muted-foreground">
                          {getFieldHelpText('country')}
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Account Setup</CardTitle>
                <CardDescription>
                  Create your login credentials
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Password</FormLabel>
                        <FormControl>
                          <Input
                            type="password"
                            placeholder="Password"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          At least 8 characters
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="confirmPassword"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Confirm Password</FormLabel>
                        <FormControl>
                          <Input
                            type="password"
                            placeholder="Confirm password"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
            </Card>

            <FormField
              control={form.control}
              name="agreeTerms"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>
                      I agree to the{" "}
                      <Link href="/terms" className="text-primary underline">
                        terms and conditions
                      </Link>
                    </FormLabel>
                    <FormDescription>
                      You must agree to our terms and conditions to create an account.
                    </FormDescription>
                    <FormMessage />
                  </div>
                </FormItem>
              )}
            />

            <div className="flex justify-between items-center">
              <Button variant="outline" asChild>
                <Link href="/auth">Already have an account? Sign in</Link>
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Register as Vendor
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
};

export default VendorRegister;