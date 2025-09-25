import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  FormField, 
  FormLabel, 
  FormInput,
  FormTextarea,
  FormSelect,
  FormCheckbox,
  FormRadio,
  FormError, 
  FormHelp,
  FormGroup,
  FormCheckboxGroup,
  FormRadioGroup
} from "@/components/ui/form-field";
import MetricCard from "@/components/ui/metric-card";
import { 
  ArrowLeft, 
  Save, 
  Mail, 
  Phone, 
  MapPin, 
  Clock,
  Users,
  MessageSquare,
  Settings
} from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";

const contactSettingsSchema = z.object({
  // Contact Information
  supportEmail: z.string().email("Please enter a valid email address"),
  salesEmail: z.string().email("Please enter a valid email address").optional(),
  phoneNumber: z.string().min(1, "Phone number is required"),
  address: z.string().min(1, "Address is required"),
  
  // Business Information
  businessName: z.string().min(1, "Business name is required"),
  taxId: z.string().optional(),
  website: z.string().url("Please enter a valid URL").optional(),
  
  // Communication Preferences
  autoResponder: z.boolean(),
  supportTicketing: z.boolean(),
  liveChatEnabled: z.boolean(),
  
  // Response Times
  responseTime: z.enum(["immediate", "1hour", "24hours", "48hours"]),
  priorityHandling: z.enum(["fifo", "priority", "category"]),
  
  // Notification Settings
  emailNotifications: z.array(z.string()).default([]),
  smsNotifications: z.boolean(),
  
  // Office Hours
  timezone: z.string(),
  supportHours: z.string(),
  
  // Custom Fields
  customMessage: z.string().optional(),
  termsAccepted: z.boolean().refine(val => val === true, "You must accept the terms"),
});

type ContactSettingsFormData = z.infer<typeof contactSettingsSchema>;

const ContactSettingsPage: React.FC = () => {
  const { toast } = useToast();
  
  const form = useForm<ContactSettingsFormData>({
    resolver: zodResolver(contactSettingsSchema),
    defaultValues: {
      supportEmail: "support@store.com",
      salesEmail: "",
      phoneNumber: "",
      address: "",
      businessName: "",
      taxId: "",
      website: "",
      autoResponder: true,
      supportTicketing: false,
      liveChatEnabled: false,
      responseTime: "24hours",
      priorityHandling: "fifo",
      emailNotifications: ["order_updates"],
      smsNotifications: false,
      timezone: "America/New_York",
      supportHours: "business",
      customMessage: "",
      termsAccepted: false,
    },
  });

  const [activeTab, setActiveTab] = useState("contact");

  const handleSubmit = (data: ContactSettingsFormData) => {
    console.log("Contact settings updated:", data);
    toast({
      title: "Settings Updated",
      description: "Your contact settings have been successfully updated.",
    });
  };

  const handleNotificationChange = (notification: string, checked: boolean) => {
    const current = form.getValues("emailNotifications");
    if (checked) {
      form.setValue("emailNotifications", [...current, notification]);
    } else {
      form.setValue("emailNotifications", current.filter(n => n !== notification));
    }
  };

  // Sample metrics data
  const supportMetrics = [
    {
      label: "Support Tickets",
      value: 847,
      change: { value: "12%", type: "positive" as const, label: "this month" },
      variant: "primary" as const,
      icon: <MessageSquare className="w-5 h-5" />
    },
    {
      label: "Avg Response Time",
      value: "2.4h",
      change: { value: "18min", type: "negative" as const, label: "slower" },
      variant: "warning" as const,
      icon: <Clock className="w-5 h-5" />
    },
    {
      label: "Customer Satisfaction",
      value: "94%",
      change: { value: "3%", type: "positive" as const, label: "improvement" },
      variant: "success" as const,
      icon: <Users className="w-5 h-5" />
    }
  ];

  return (
    <div className="admin-page-content">
      <div className="flex items-center gap-4 mb-6">
        <Link href="/admin/settings">
          <Button variant="ghost" size="sm" className="admin-button">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Settings
          </Button>
        </Link>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary-blue/10">
            <Settings className="h-5 w-5 text-primary-blue" />
          </div>
          <div>
            <h1 className="admin-page-title">Contact & Support Settings</h1>
            <p className="text-body-default text-text-secondary">
              Configure contact information and support preferences
            </p>
          </div>
        </div>
      </div>

      {/* Support Metrics */}
      <div className="grid gap-4 md:grid-cols-3 mb-6">
        {supportMetrics.map((metric, index) => (
          <MetricCard
            key={index}
            label={metric.label}
            value={metric.value}
            change={metric.change}
            variant={metric.variant}
            icon={metric.icon}
          />
        ))}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="contact">Contact Info</TabsTrigger>
          <TabsTrigger value="preferences">Preferences</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="advanced">Advanced</TabsTrigger>
        </TabsList>

        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          <TabsContent value="contact">
            <div className="grid gap-6 lg:grid-cols-2">
              <Card className="admin-card">
                <CardHeader>
                  <CardTitle className="admin-card-title">
                    <Mail className="w-5 h-5 mr-2 inline" />
                    Email Addresses
                  </CardTitle>
                  <CardDescription className="text-body-small text-text-secondary">
                    Configure primary contact email addresses
                  </CardDescription>
                </CardHeader>
                <CardContent className="admin-card-content">
                  <FormField>
                    <FormLabel htmlFor="supportEmail" required>Support Email</FormLabel>
                    <FormInput
                      id="supportEmail"
                      type="email"
                      placeholder="support@yourstore.com"
                      {...form.register("supportEmail")}
                      error={!!form.formState.errors.supportEmail}
                    />
                    {form.formState.errors.supportEmail && (
                      <FormError>{form.formState.errors.supportEmail.message}</FormError>
                    )}
                    <FormHelp>Primary email for customer support inquiries</FormHelp>
                  </FormField>

                  <FormField>
                    <FormLabel htmlFor="salesEmail">Sales Email</FormLabel>
                    <FormInput
                      id="salesEmail"
                      type="email"
                      placeholder="sales@yourstore.com"
                      {...form.register("salesEmail")}
                      error={!!form.formState.errors.salesEmail}
                    />
                    {form.formState.errors.salesEmail && (
                      <FormError>{form.formState.errors.salesEmail.message}</FormError>
                    )}
                    <FormHelp>Optional email for sales inquiries</FormHelp>
                  </FormField>
                </CardContent>
              </Card>

              <Card className="admin-card">
                <CardHeader>
                  <CardTitle className="admin-card-title">
                    <MapPin className="w-5 h-5 mr-2 inline" />
                    Business Information
                  </CardTitle>
                  <CardDescription className="text-body-small text-text-secondary">
                    Your business details and location
                  </CardDescription>
                </CardHeader>
                <CardContent className="admin-card-content">
                  <FormField>
                    <FormLabel htmlFor="businessName" required>Business Name</FormLabel>
                    <FormInput
                      id="businessName"
                      placeholder="Your Business Name"
                      {...form.register("businessName")}
                      error={!!form.formState.errors.businessName}
                    />
                    {form.formState.errors.businessName && (
                      <FormError>{form.formState.errors.businessName.message}</FormError>
                    )}
                  </FormField>

                  <FormField>
                    <FormLabel htmlFor="phoneNumber" required>Phone Number</FormLabel>
                    <FormInput
                      id="phoneNumber"
                      type="tel"
                      placeholder="+1 (555) 123-4567"
                      {...form.register("phoneNumber")}
                      error={!!form.formState.errors.phoneNumber}
                    />
                    {form.formState.errors.phoneNumber && (
                      <FormError>{form.formState.errors.phoneNumber.message}</FormError>
                    )}
                  </FormField>

                  <FormField>
                    <FormLabel htmlFor="address" required>Business Address</FormLabel>
                    <FormTextarea
                      id="address"
                      placeholder="123 Business St, City, State, ZIP"
                      rows={3}
                      {...form.register("address")}
                      error={!!form.formState.errors.address}
                    />
                    {form.formState.errors.address && (
                      <FormError>{form.formState.errors.address.message}</FormError>
                    )}
                  </FormField>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="preferences">
            <Card className="admin-card">
              <CardHeader>
                <CardTitle className="admin-card-title">Support Preferences</CardTitle>
                <CardDescription className="text-body-small text-text-secondary">
                  Configure how you handle customer support
                </CardDescription>
              </CardHeader>
              <CardContent className="admin-card-content">
                <div className="grid gap-6 lg:grid-cols-2">
                  <div className="space-y-4">
                    <FormField>
                      <FormLabel>Support Features</FormLabel>
                      <FormCheckboxGroup>
                        <FormCheckbox
                          label="Enable auto-responder"
                          checked={form.watch("autoResponder")}
                          onChange={(e) => form.setValue("autoResponder", e.target.checked)}
                        />
                        <FormCheckbox
                          label="Support ticket system"
                          checked={form.watch("supportTicketing")}
                          onChange={(e) => form.setValue("supportTicketing", e.target.checked)}
                        />
                        <FormCheckbox
                          label="Live chat support"
                          checked={form.watch("liveChatEnabled")}
                          onChange={(e) => form.setValue("liveChatEnabled", e.target.checked)}
                        />
                      </FormCheckboxGroup>
                      <FormHelp>Choose which support features to enable</FormHelp>
                    </FormField>
                  </div>

                  <div className="space-y-4">
                    <FormField>
                      <FormLabel required>Expected Response Time</FormLabel>
                      <FormRadioGroup>
                        <FormRadio
                          name="responseTime"
                          value="immediate"
                          label="Immediate (within minutes)"
                          checked={form.watch("responseTime") === "immediate"}
                          onChange={(e) => form.setValue("responseTime", e.target.value as any)}
                        />
                        <FormRadio
                          name="responseTime"
                          value="1hour"
                          label="Within 1 hour"
                          checked={form.watch("responseTime") === "1hour"}
                          onChange={(e) => form.setValue("responseTime", e.target.value as any)}
                        />
                        <FormRadio
                          name="responseTime"
                          value="24hours"
                          label="Within 24 hours"
                          checked={form.watch("responseTime") === "24hours"}
                          onChange={(e) => form.setValue("responseTime", e.target.value as any)}
                        />
                        <FormRadio
                          name="responseTime"
                          value="48hours"
                          label="Within 48 hours"
                          checked={form.watch("responseTime") === "48hours"}
                          onChange={(e) => form.setValue("responseTime", e.target.value as any)}
                        />
                      </FormRadioGroup>
                      <FormHelp>Set customer expectations for response times</FormHelp>
                    </FormField>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notifications">
            <Card className="admin-card">
              <CardHeader>
                <CardTitle className="admin-card-title">Notification Settings</CardTitle>
                <CardDescription className="text-body-small text-text-secondary">
                  Choose which notifications to receive
                </CardDescription>
              </CardHeader>
              <CardContent className="admin-card-content">
                <FormField>
                  <FormLabel>Email Notifications</FormLabel>
                  <FormCheckboxGroup>
                    <FormCheckbox
                      label="Order updates and changes"
                      checked={form.watch("emailNotifications").includes("order_updates")}
                      onChange={(e) => handleNotificationChange("order_updates", e.target.checked)}
                    />
                    <FormCheckbox
                      label="New customer registrations"
                      checked={form.watch("emailNotifications").includes("new_customers")}
                      onChange={(e) => handleNotificationChange("new_customers", e.target.checked)}
                    />
                    <FormCheckbox
                      label="Product reviews and ratings"
                      checked={form.watch("emailNotifications").includes("reviews")}
                      onChange={(e) => handleNotificationChange("reviews", e.target.checked)}
                    />
                    <FormCheckbox
                      label="Low inventory alerts"
                      checked={form.watch("emailNotifications").includes("inventory")}
                      onChange={(e) => handleNotificationChange("inventory", e.target.checked)}
                    />
                  </FormCheckboxGroup>
                  <FormHelp>Select which email notifications you'd like to receive</FormHelp>
                </FormField>

                <FormField>
                  <FormCheckbox
                    label="Enable SMS notifications for urgent matters"
                    checked={form.watch("smsNotifications")}
                    onChange={(e) => form.setValue("smsNotifications", e.target.checked)}
                  />
                  <FormHelp>Receive SMS for critical alerts and urgent support requests</FormHelp>
                </FormField>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="advanced">
            <div className="space-y-6">
              <Card className="admin-card">
                <CardHeader>
                  <CardTitle className="admin-card-title">Advanced Settings</CardTitle>
                  <CardDescription className="text-body-small text-text-secondary">
                    Additional configuration options
                  </CardDescription>
                </CardHeader>
                <CardContent className="admin-card-content">
                  <FormField>
                    <FormLabel htmlFor="customMessage">Custom Support Message</FormLabel>
                    <FormTextarea
                      id="customMessage"
                      placeholder="Enter a custom message that will be displayed to customers..."
                      rows={4}
                      {...form.register("customMessage")}
                    />
                    <FormHelp>Optional message shown on contact pages (max 500 characters)</FormHelp>
                  </FormField>

                  <div className="flex items-start space-x-3">
                    <FormCheckbox
                      id="termsAccepted"
                      checked={form.watch("termsAccepted")}
                      onChange={(e) => form.setValue("termsAccepted", e.target.checked)}
                      error={!!form.formState.errors.termsAccepted}
                    />
                    <div className="flex-1">
                      <FormLabel htmlFor="termsAccepted" required className="cursor-pointer">
                        I agree to the terms and conditions
                      </FormLabel>
                      {form.formState.errors.termsAccepted && (
                        <FormError>{form.formState.errors.termsAccepted.message}</FormError>
                      )}
                      <FormHelp>
                        You must accept the terms to save these settings. 
                        <a href="#" className="text-primary-blue hover:underline ml-1">
                          Read terms
                        </a>
                      </FormHelp>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="admin-card">
                <CardHeader>
                  <CardTitle className="admin-card-title">Current Configuration</CardTitle>
                </CardHeader>
                <CardContent className="admin-card-content">
                  <div className="grid gap-2 text-body-small">
                    <div><strong>Support Email:</strong> {form.watch("supportEmail") || "Not set"}</div>
                    <div><strong>Business Name:</strong> {form.watch("businessName") || "Not set"}</div>
                    <div><strong>Response Time:</strong> {form.watch("responseTime").replace(/(\d+)/, "$1 ")}</div>
                    <div><strong>Features Enabled:</strong> 
                      <div className="flex gap-2 mt-1">
                        {form.watch("autoResponder") && <Badge variant="secondary">Auto-responder</Badge>}
                        {form.watch("supportTicketing") && <Badge variant="secondary">Ticketing</Badge>}
                        {form.watch("liveChatEnabled") && <Badge variant="secondary">Live Chat</Badge>}
                        {!form.watch("autoResponder") && !form.watch("supportTicketing") && !form.watch("liveChatEnabled") && (
                          <Badge variant="outline">No features enabled</Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" className="admin-button">
              Reset to Defaults
            </Button>
            <Button type="submit" className="admin-button bg-primary-blue text-white hover:bg-primary-blue-dark">
              <Save className="w-4 h-4 mr-2" />
              Save Settings
            </Button>
          </div>
        </form>
      </Tabs>
    </div>
  );
};

export default ContactSettingsPage;