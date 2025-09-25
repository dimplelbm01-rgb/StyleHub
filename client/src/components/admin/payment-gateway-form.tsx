import React, { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest, queryClient } from "@/lib/queryClient";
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
import { Switch } from "@/components/ui/switch";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

// Types for payment gateway
type PaymentGateway = {
  id?: number;
  name: string;
  type: string;
  isActive: boolean;
  isDefault: boolean;
  config: Record<string, any>;
  testMode: boolean;
  createdAt?: string;
  updatedAt?: string;
};

type PaymentGatewayFormProps = {
  gateway: PaymentGateway | null;
  onClose: () => void;
};

// Form schema based on the gateway type
const getFormSchema = (type: string) => {
  const baseSchema = z.object({
    name: z.string().min(2, "Name is required"),
    type: z.string().min(1, "Gateway type is required"),
    isActive: z.boolean().default(false),
    testMode: z.boolean().default(true),
  });

  // Add specific fields based on the gateway type
  switch (type) {
    case "stripe":
      return baseSchema.extend({
        config: z.object({
          publicKey: z.string().min(1, "Public key is required"),
          secretKey: z.string().min(1, "Secret key is required"),
          webhookSecret: z.string().optional(),
        }),
      });
    case "paypal":
      return baseSchema.extend({
        config: z.object({
          clientId: z.string().min(1, "Client ID is required"),
          clientSecret: z.string().min(1, "Client secret is required"),
          webhookId: z.string().optional(),
        }),
      });
    case "razorpay":
      return baseSchema.extend({
        config: z.object({
          keyId: z.string().min(1, "Key ID is required"),
          keySecret: z.string().min(1, "Key secret is required"),
        }),
      });
    case "flutterwave":
      return baseSchema.extend({
        config: z.object({
          publicKey: z.string().min(1, "Public key is required"),
          secretKey: z.string().min(1, "Secret key is required"),
          encryptionKey: z.string().min(1, "Encryption key is required"),
        }),
      });
    default:
      return baseSchema.extend({
        config: z.record(z.string()),
      });
  }
};

export function PaymentGatewayForm({ gateway, onClose }: PaymentGatewayFormProps) {
  const { toast } = useToast();
  const [gatewayType, setGatewayType] = useState<string>(gateway?.type || "stripe");

  // Create default form values based on the gateway type
  const getDefaultValues = () => {
    if (gateway) {
      return gateway;
    }

    // Default values for new gateway
    const baseDefaults = {
      name: "",
      type: gatewayType,
      isActive: false,
      testMode: true,
      config: {},
    };

    // Add specific default config based on type
    switch (gatewayType) {
      case "stripe":
        return {
          ...baseDefaults,
          config: {
            publicKey: "",
            secretKey: "",
            webhookSecret: "",
          },
        };
      case "paypal":
        return {
          ...baseDefaults,
          config: {
            clientId: "",
            clientSecret: "",
            webhookId: "",
          },
        };
      case "razorpay":
        return {
          ...baseDefaults,
          config: {
            keyId: "",
            keySecret: "",
          },
        };
      case "flutterwave":
        return {
          ...baseDefaults,
          config: {
            publicKey: "",
            secretKey: "",
            encryptionKey: "",
          },
        };
      default:
        return baseDefaults;
    }
  };

  // Get form schema based on gateway type
  const formSchema = getFormSchema(gatewayType);

  // Initialize the form
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: getDefaultValues(),
  });

  // When gateway type changes, update the form schema and reset the form
  const handleGatewayTypeChange = (value: string) => {
    setGatewayType(value);
    form.setValue("type", value);

    // Reset the config field based on the new type
    switch (value) {
      case "stripe":
        form.setValue("config", {
          publicKey: "",
          secretKey: "",
          webhookSecret: "",
        });
        break;
      case "paypal":
        form.setValue("config", {
          clientId: "",
          clientSecret: "",
          webhookId: "",
        });
        break;
      case "razorpay":
        form.setValue("config", {
          keyId: "",
          keySecret: "",
        });
        break;
      case "flutterwave":
        form.setValue("config", {
          publicKey: "",
          secretKey: "",
          encryptionKey: "",
        });
        break;
      default:
        form.setValue("config", {});
    }
  };

  // Create or update payment gateway
  const saveGatewayMutation = useMutation({
    mutationFn: (data: PaymentGateway) => {
      if (gateway?.id) {
        // Update existing gateway
        return apiRequest(
          "PUT",
          `/api/admin/payment-gateways/${gateway.id}`,
          data
        );
      } else {
        // Create new gateway
        return apiRequest("POST", "/api/admin/payment-gateways", data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/payment-gateways"] });
      toast({
        title: gateway?.id ? "Gateway updated" : "Gateway created",
        description: gateway?.id
          ? "The payment gateway has been updated successfully."
          : "The payment gateway has been created successfully.",
      });
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to save payment gateway",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    saveGatewayMutation.mutate(data as PaymentGateway);
  };

  return (
    <Sheet open={true} onOpenChange={onClose}>
      <SheetContent className="sm:max-w-md md:max-w-lg overflow-y-auto">
        <SheetHeader>
          <SheetTitle>
            {gateway?.id ? "Edit Payment Gateway" : "Add Payment Gateway"}
          </SheetTitle>
          <SheetDescription>
            {gateway?.id
              ? "Update your payment gateway settings."
              : "Configure a new payment gateway for your store."}
          </SheetDescription>
        </SheetHeader>

        <div className="py-6">
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-6"
            >
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Gateway Name</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g. Stripe US"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      A name to identify this payment gateway
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Gateway Type</FormLabel>
                    <Select
                      onValueChange={(value) => {
                        field.onChange(value);
                        handleGatewayTypeChange(value);
                      }}
                      defaultValue={field.value}
                      disabled={!!gateway?.id} // Disable type change for existing gateways
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a gateway type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="stripe">Stripe</SelectItem>
                        <SelectItem value="paypal">PayPal</SelectItem>
                        <SelectItem value="razorpay">Razorpay</SelectItem>
                        <SelectItem value="flutterwave">Flutterwave</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      The payment processor to use
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Stripe Config Fields */}
              {gatewayType === "stripe" && (
                <div className="space-y-4">
                  <FormField
                    control={form.control}
                    name="config.publicKey"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Publishable Key</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="pk_test_..."
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          Your Stripe publishable key (starts with pk_)
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="config.secretKey"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Secret Key</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="sk_test_..."
                            type="password"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          Your Stripe secret key (starts with sk_)
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="config.webhookSecret"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Webhook Secret (Optional)</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="whsec_..."
                            type="password"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          Your Stripe webhook signing secret
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}

              {/* PayPal Config Fields */}
              {gatewayType === "paypal" && (
                <div className="space-y-4">
                  <FormField
                    control={form.control}
                    name="config.clientId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Client ID</FormLabel>
                        <FormControl>
                          <Input placeholder="Client ID" {...field} />
                        </FormControl>
                        <FormDescription>
                          Your PayPal client ID
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="config.clientSecret"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Client Secret</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Client Secret"
                            type="password"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          Your PayPal client secret
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="config.webhookId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Webhook ID (Optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="Webhook ID" {...field} />
                        </FormControl>
                        <FormDescription>
                          Your PayPal webhook ID for event notifications
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}

              {/* Razorpay Config Fields */}
              {gatewayType === "razorpay" && (
                <div className="space-y-4">
                  <FormField
                    control={form.control}
                    name="config.keyId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Key ID</FormLabel>
                        <FormControl>
                          <Input placeholder="rzp_..." {...field} />
                        </FormControl>
                        <FormDescription>
                          Your Razorpay key ID
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="config.keySecret"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Key Secret</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Secret key"
                            type="password"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          Your Razorpay key secret
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}

              {/* Flutterwave Config Fields */}
              {gatewayType === "flutterwave" && (
                <div className="space-y-4">
                  <FormField
                    control={form.control}
                    name="config.publicKey"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Public Key</FormLabel>
                        <FormControl>
                          <Input placeholder="FLWPUBK..." {...field} />
                        </FormControl>
                        <FormDescription>
                          Your Flutterwave public key
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="config.secretKey"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Secret Key</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="FLWSECK..."
                            type="password"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          Your Flutterwave secret key
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="config.encryptionKey"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Encryption Key</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Encryption key"
                            type="password"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          Your Flutterwave encryption key
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}

              <FormField
                control={form.control}
                name="testMode"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">
                        Test Mode
                      </FormLabel>
                      <FormDescription>
                        Enable test mode to use the gateway in a sandbox environment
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

              <FormField
                control={form.control}
                name="isActive"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">
                        Active Status
                      </FormLabel>
                      <FormDescription>
                        Enable the gateway to accept payments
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

              <div className="flex justify-end space-x-4 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={saveGatewayMutation.isPending}
                >
                  {saveGatewayMutation.isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  {gateway?.id ? "Update Gateway" : "Create Gateway"}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </SheetContent>
    </Sheet>
  );
}
