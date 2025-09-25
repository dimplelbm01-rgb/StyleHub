import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useSiteSettings } from "@/hooks/use-site-settings";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Mail } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import AdminLayout from "./layout";

// Define schemas for email templates
const baseEmailTemplateSchema = z.object({
  name: z.string().min(3, "Template name must be at least 3 characters"),
  subject: z.string().min(3, "Subject must be at least 3 characters"),
  content: z.string().min(10, "Content must be at least 10 characters"),
  type: z.string(),
});

const emailTemplateSchema = baseEmailTemplateSchema.extend({
  id: z.number().optional(),
});

type EmailTemplate = z.infer<typeof emailTemplateSchema>;

// Sample email templates
const defaultTemplates: EmailTemplate[] = [
  {
    id: 1,
    name: "Welcome Email",
    subject: "Welcome to our store!",
    content: `<p>Dear {{name}},</p>
<p>Welcome to our store! We're excited to have you join our community.</p>
<p>As a new member, you now have access to our exclusive products and offers. Feel free to browse our catalog and discover our collections.</p>
<p>If you have any questions, please don't hesitate to contact our support team.</p>
<p>Best regards,<br>The Team</p>`,
    type: "customer",
  },
  {
    id: 2,
    name: "Order Confirmation",
    subject: "Your order #{{order_id}} has been confirmed",
    content: `<p>Dear {{name}},</p>
<p>Thank you for your order!</p>
<p>Your order #{{order_id}} has been confirmed and is being processed. You will receive a notification when your order ships.</p>
<p>Order Details:</p>
<p>{{order_details}}</p>
<p>If you have any questions about your order, please contact our support team.</p>
<p>Best regards,<br>The Team</p>`,
    type: "order",
  },
  {
    id: 3,
    name: "Shipping Confirmation",
    subject: "Your order #{{order_id}} has been shipped",
    content: `<p>Dear {{name}},</p>
<p>Your order #{{order_id}} has been shipped and is on its way to you!</p>
<p>Tracking Number: {{tracking_number}}</p>
<p>Estimated Delivery: {{delivery_date}}</p>
<p>If you have any questions, please contact our support team.</p>
<p>Best regards,<br>The Team</p>`,
    type: "order",
  },
  {
    id: 4,
    name: "Password Reset",
    subject: "Password Reset Request",
    content: `<p>Dear {{name}},</p>
<p>We received a request to reset your password. If you didn't make this request, you can ignore this email.</p>
<p>To reset your password, click the link below:</p>
<p><a href="{{reset_link}}">Reset Password</a></p>
<p>This link will expire in 24 hours.</p>
<p>Best regards,<br>The Team</p>`,
    type: "account",
  },
  {
    id: 5,
    name: "Abandoned Cart",
    subject: "You left items in your cart",
    content: `<p>Dear {{name}},</p>
<p>We noticed you left some items in your shopping cart. Would you like to complete your purchase?</p>
<p>Your cart contains:</p>
<p>{{cart_items}}</p>
<p><a href="{{cart_link}}">Return to your cart</a></p>
<p>If you have any questions, our support team is here to help.</p>
<p>Best regards,<br>The Team</p>`,
    type: "marketing",
  },
];

const AdminSettingsPage: React.FC = () => {
  const { toast } = useToast();
  const { settings, isLoading, getSetting, updateSetting } = useSiteSettings();
  const [activeTab, setActiveTab] = useState("email-templates");
  const [templates, setTemplates] = useState<EmailTemplate[]>(defaultTemplates);
  const [selectedTemplate, setSelectedTemplate] =
    useState<EmailTemplate | null>(null);
  const [selectedTemplateType, setSelectedTemplateType] =
    useState<string>("all");

  // Filter templates by type
  const filteredTemplates =
    selectedTemplateType === "all"
      ? templates
      : templates.filter((template) => template.type === selectedTemplateType);

  // Template form
  const form = useForm<EmailTemplate>({
    resolver: zodResolver(emailTemplateSchema),
    defaultValues: {
      name: "",
      subject: "",
      content: "",
      type: "customer",
    },
  });

  // Set form values when template is selected
  const selectTemplate = (template: EmailTemplate) => {
    setSelectedTemplate(template);
    form.reset({
      id: template.id,
      name: template.name,
      subject: template.subject,
      content: template.content,
      type: template.type,
    });
  };

  // Create new template form
  const resetForm = () => {
    setSelectedTemplate(null);
    form.reset({
      name: "",
      subject: "",
      content: "",
      type: "customer",
    });
  };

  // Save template mutation (would connect to API in production)
  const saveTemplateMutation = useMutation({
    mutationFn: async (data: EmailTemplate) => {
      // This would be an API request in a real application
      // For now, we'll simulate it
      // await apiRequest('POST', '/api/admin/email-templates', data);

      return new Promise<EmailTemplate>((resolve) => {
        setTimeout(() => {
          resolve(data);
        }, 500);
      });
    },
    onSuccess: (data) => {
      if (selectedTemplate) {
        // Update existing template
        setTemplates(
          templates.map((t) => (t.id === data.id ? { ...data, id: t.id } : t)),
        );
        toast({
          title: "Template updated",
          description: "Email template has been updated successfully.",
        });
      } else {
        // Add new template
        const newTemplate = {
          ...data,
          id: Math.max(0, ...templates.map((t) => t.id || 0)) + 1,
        };
        setTemplates([...templates, newTemplate]);
        toast({
          title: "Template created",
          description: "New email template has been created successfully.",
        });
      }
      resetForm();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: `Failed to save template: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  // Delete template mutation
  const deleteTemplateMutation = useMutation({
    mutationFn: async (id: number) => {
      // This would be an API request in a real application
      // For now, we'll simulate it
      // await apiRequest('DELETE', `/api/admin/email-templates/${id}`);

      return new Promise<number>((resolve) => {
        setTimeout(() => {
          resolve(id);
        }, 500);
      });
    },
    onSuccess: (id) => {
      setTemplates(templates.filter((t) => t.id !== id));
      resetForm();
      toast({
        title: "Template deleted",
        description: "Email template has been deleted successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: `Failed to delete template: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  // Handle form submission
  const onSubmit = (data: EmailTemplate) => {
    saveTemplateMutation.mutate(data);
  };

  // Send test email mutation
  const sendTestEmailMutation = useMutation({
    mutationFn: async ({
      email,
      templateId,
    }: {
      email: string;
      templateId: number;
    }) => {
      // This would be an API request in a real application
      // For now, we'll simulate it
      // await apiRequest('POST', '/api/admin/email-templates/send-test', { email, templateId });

      return new Promise<void>((resolve) => {
        setTimeout(() => {
          resolve();
        }, 800);
      });
    },
    onSuccess: () => {
      toast({
        title: "Test email sent",
        description: "A test email has been sent to your email address.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: `Failed to send test email: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  // Send test email
  const sendTestEmail = (templateId: number) => {
    const email = prompt("Enter email address to send test to:");
    if (email) {
      sendTestEmailMutation.mutate({ email, templateId });
    }
  };

  const changePasswordMutation = useMutation({
                      mutationFn: async (data: {
                        currentPassword: string;
                        newPassword: string;
                        confirmPassword: string;
                      }) => {
                        const res = await apiRequest(
                          "POST",
                          "/api/change-password",
                          data,
                        );
                        if (!res.ok) {
                          const errorData = await res.json();
                          throw new Error(errorData.message || "Failed to change password");
                        }
                        return await res.json();
                      },
                      onSuccess: () => {
                        toast({
                          title: "Password Changed",
                          description:
                            "Your password has been changed successfully.",
                        });
                        // Clear form
                        if (oldPasswordInput) oldPasswordInput.value = "";
                        if (newPasswordInput) newPasswordInput.value = "";
                        if (confirmPasswordInput)
                          confirmPasswordInput.value = "";
                      },
                      onError: (error: Error) => {
                        toast({
                          title: "Error",
                          description:
                            error.message || "Failed to change password",
                          variant: "destructive",
                        });
                      },
                    });

  return (
    <div className="container mx-auto p-4 space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Admin Settings
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Configure system settings and email templates
          </p>
        </div>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-4"
      >
        <TabsList>
          {/* <TabsTrigger value="reset-password">Reset Password</TabsTrigger> */}
          <TabsTrigger value="email-templates">Email Templates</TabsTrigger>

          {/* <TabsTrigger value="multilingual">Multilingual</TabsTrigger>
          <TabsTrigger value="currency">Currency</TabsTrigger>
          <TabsTrigger value="api">API Integration</TabsTrigger> */}
        </TabsList>

        <TabsContent value="reset-password" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Change Password</CardTitle>
              <CardDescription>Update your account password</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex justify-center py-6">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : settings?.password_reset ? (
                <form
                  className="space-y-6"
                  onSubmit={async (e) => {
                    e.preventDefault();

                    const oldPasswordInput = document.getElementById(
                      "old-password",
                    ) as HTMLInputElement;
                    const newPasswordInput = document.getElementById(
                      "new-password",
                    ) as HTMLInputElement;
                    const confirmPasswordInput = document.getElementById(
                      "confirm-password",
                    ) as HTMLInputElement;

                    if (
                      !oldPasswordInput ||
                      !newPasswordInput ||
                      !confirmPasswordInput
                    ) {
                      return;
                    }

                    const oldPassword = oldPasswordInput.value;
                    const newPassword = newPasswordInput.value;
                    const confirmPassword = confirmPasswordInput.value;

                    if (!oldPassword || !newPassword || !confirmPassword) {
                      toast({
                        title: "Error",
                        description: "All fields are required",
                        variant: "destructive",
                      });
                      return;
                    }

                    if (newPassword !== confirmPassword) {
                      toast({
                        title: "Error",
                        description: "New passwords do not match",
                        variant: "destructive",
                      });
                      return;
                    }

                    // Validate password strength
                    if (newPassword.length < 6) {
                      toast({
                        title: "Error",
                        description: "Password must be at least 6 characters long",
                        variant: "destructive",
                      });
                      return;
                    }

                    if (!/(?=.*[a-z])/.test(newPassword)) {
                      toast({
                        title: "Error",
                        description: "Password must contain at least one lowercase letter",
                        variant: "destructive",
                      });
                      return;
                    }

                    if (!/(?=.*[A-Z])/.test(newPassword)) {
                      toast({
                        title: "Error",
                        description: "Password must contain at least one uppercase letter",
                        variant: "destructive",
                      });
                      return;
                    }

                    if (!/(?=.*\d)/.test(newPassword)) {
                      toast({
                        title: "Error",
                        description: "Password must contain at least one number",
                        variant: "destructive",
                      });
                      return;
                    }

                    if (!/(?=.*[@$!%*?&])/.test(newPassword)) {
                      toast({
                        title: "Error",
                        description: "Password must contain at least one special character (@$!%*?&)",
                        variant: "destructive",
                      });
                      return;
                    }

                    changePasswordMutation.mutate({
                      currentPassword: oldPassword,
                      newPassword,
                      confirmPassword,
                    });
                  }}
                >
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="old-password">Current Password</Label>
                      <Input
                        id="old-password"
                        type="password"
                        placeholder="Enter your current password"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="new-password">New Password</Label>
                      <Input
                        id="new-password"
                        type="password"
                        placeholder="Enter your new password"
                        required
                      />
                      <p className="text-xs text-muted-foreground">
                        Password must be at least{" "}
                        {settings.password_reset.min_password_length} characters
                        {settings.password_reset.require_uppercase
                          ? ", include uppercase letters"
                          : ""}
                        {settings.password_reset.require_number
                          ? ", include numbers"
                          : ""}
                        {settings.password_reset.require_special
                          ? ", include special characters"
                          : ""}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="confirm-password">
                        Confirm New Password
                      </Label>
                      <Input
                        id="confirm-password"
                        type="password"
                        placeholder="Confirm your new password"
                        required
                      />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <Button type="submit">Update Password</Button>
                  </div>
                </form>
              ) : (
                <div className="py-4 text-center text-muted-foreground">
                  Failed to load password settings
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="email-templates" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Templates List */}
            <Card className="lg:col-span-1">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Email Templates</CardTitle>
                  <Button variant="outline" size="sm" onClick={resetForm}>
                    New Template
                  </Button>
                </div>
                <CardDescription>Manage your email templates</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-4">
                  <Select
                    value={selectedTemplateType}
                    onValueChange={setSelectedTemplateType}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Filter by type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Templates</SelectItem>
                      <SelectItem value="customer">Customer</SelectItem>
                      <SelectItem value="order">Orders</SelectItem>
                      <SelectItem value="account">Account</SelectItem>
                      <SelectItem value="marketing">Marketing</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
                  {filteredTemplates.map((template) => (
                    <div
                      key={template.id}
                      className={`p-3 border rounded-md cursor-pointer flex justify-between items-center transition-colors ${selectedTemplate?.id === template.id ? "border-primary bg-primary/5" : "hover:bg-muted"}`}
                      onClick={() => selectTemplate(template)}
                    >
                      <div>
                        <div className="font-medium">{template.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {template.type}
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="ml-2 text-primary hover:text-primary"
                        onClick={(e) => {
                          e.stopPropagation();
                          sendTestEmail(template.id || 0);
                        }}
                        disabled={sendTestEmailMutation.isPending}
                      >
                        {sendTestEmailMutation.isPending ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Mail className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Template Editor */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>
                  {selectedTemplate ? "Edit Template" : "Create Template"}
                </CardTitle>
                <CardDescription>
                  {selectedTemplate
                    ? "Update email template details"
                    : "Create a new email template"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="space-y-4"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Template Name</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="e.g., Welcome Email"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="type"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Template Type</FormLabel>
                            <Select
                              value={field.value}
                              onValueChange={field.onChange}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select type" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="customer">
                                  Customer
                                </SelectItem>
                                <SelectItem value="order">Order</SelectItem>
                                <SelectItem value="account">Account</SelectItem>
                                <SelectItem value="marketing">
                                  Marketing
                                </SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="subject"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email Subject</FormLabel>
                          <FormControl>
                            <Input placeholder="Subject line" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="content"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email Content</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="HTML content with variables like {{name}}"
                              className="min-h-[200px] font-mono text-sm"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="pt-2 flex justify-between">
                      <div>
                        {selectedTemplate && (
                          <Button
                            type="button"
                            variant="destructive"
                            onClick={() =>
                              deleteTemplateMutation.mutate(
                                selectedTemplate.id || 0,
                              )
                            }
                            disabled={deleteTemplateMutation.isPending}
                          >
                            {deleteTemplateMutation.isPending && (
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            )}
                            Delete Template
                          </Button>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={resetForm}
                        >
                          Cancel
                        </Button>
                        <Button
                          type="submit"
                          disabled={saveTemplateMutation.isPending}
                        >
                          {saveTemplateMutation.isPending && (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          )}
                          {selectedTemplate
                            ? "Update Template"
                            : "Create Template"}
                        </Button>
                      </div>
                    </div>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Email Variables Reference</CardTitle>
              <CardDescription>
                Use these variables in your email templates to personalize
                content
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="rounded-md border p-3">
                  <h3 className="font-medium">User Variables</h3>
                  <ul className="mt-2 text-sm space-y-1">
                    <li>
                      <code className="text-xs bg-muted p-1 rounded">
                        {"{{name}}"}
                      </code>{" "}
                      - Customer's name
                    </li>
                    <li>
                      <code className="text-xs bg-muted p-1 rounded">
                        {"{{email}}"}
                      </code>{" "}
                      - Customer's email
                    </li>
                    <li>
                      <code className="text-xs bg-muted p-1 rounded">
                        {"{{account_link}}"}
                      </code>{" "}
                      - Account page link
                    </li>
                  </ul>
                </div>
                <div className="rounded-md border p-3">
                  <h3 className="font-medium">Order Variables</h3>
                  <ul className="mt-2 text-sm space-y-1">
                    <li>
                      <code className="text-xs bg-muted p-1 rounded">
                        {"{{order_id}}"}
                      </code>{" "}
                      - Order ID
                    </li>
                    <li>
                      <code className="text-xs bg-muted p-1 rounded">
                        {"{{order_date}}"}
                      </code>{" "}
                      - Order date
                    </li>
                    <li>
                      <code className="text-xs bg-muted p-1 rounded">
                        {"{{order_status}}"}
                      </code>{" "}
                      - Order status
                    </li>
                    <li>
                      <code className="text-xs bg-muted p-1 rounded">
                        {"{{order_details}}"}
                      </code>{" "}
                      - Order items and details
                    </li>
                    <li>
                      <code className="text-xs bg-muted p-1 rounded">
                        {"{{tracking_number}}"}
                      </code>{" "}
                      - Tracking number
                    </li>
                  </ul>
                </div>
                <div className="rounded-md border p-3">
                  <h3 className="font-medium">Other Variables</h3>
                  <ul className="mt-2 text-sm space-y-1">
                    <li>
                      <code className="text-xs bg-muted p-1 rounded">
                        {"{{reset_link}}"}
                      </code>{" "}
                      - Password reset link
                    </li>
                    <li>
                      <code className="text-xs bg-muted p-1 rounded">
                        {"{{cart_items}}"}
                      </code>{" "}
                      - Items in cart
                    </li>
                    <li>
                      <code className="text-xs bg-muted p-1 rounded">
                        {"{{cart_link}}"}
                      </code>{" "}
                      - Cart page link
                    </li>
                    <li>
                      <code className="text-xs bg-muted p-1 rounded">
                        {"{{delivery_date}}"}
                      </code>{" "}
                      - Estimated delivery date
                    </li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* <TabsContent value="multilingual" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Multilingual Settings</CardTitle>
              <CardDescription>
                Configure language options for the store
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex justify-center py-6">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : settings?.languages ? (
                <div className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-medium">Default Language</h3>
                      <Select 
                        value={settings.languages.default}
                        onValueChange={(value) => {
                          const updatedSettings = {
                            ...settings.languages,
                            default: value
                          };
                          updateSetting.mutate({ key: 'languages', value: updatedSettings });
                        }}
                      >
                        <SelectTrigger className="w-[180px]">
                          <SelectValue placeholder="Select language" />
                        </SelectTrigger>
                        <SelectContent>
                          {settings.languages.available.map(lang => {
                            const langDisplay = {
                              en: 'English',
                              fr: 'French',
                              es: 'Spanish',
                              de: 'German',
                              ja: 'Japanese',
                              zh: 'Chinese'
                            };
                            return (
                              <SelectItem key={lang} value={lang}>
                                {langDisplay[lang as keyof typeof langDisplay]}
                              </SelectItem>
                            );
                          })}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <h3 className="text-lg font-medium">Enabled Languages</h3>
                    <div className="grid gap-4">
                      {settings.languages.available.map(lang => {
                        const isEnabled = settings.languages.enabled.includes(lang);
                        const isDefault = settings.languages.default === lang;
                        const langDisplay = {
                          en: { name: 'English', flag: '🇺🇸' },
                          fr: { name: 'French', flag: '🇫🇷' },
                          es: { name: 'Spanish', flag: '🇪🇸' },
                          de: { name: 'German', flag: '🇩🇪' },
                          ja: { name: 'Japanese', flag: '🇯🇵' },
                          zh: { name: 'Chinese', flag: '🇨🇳' }
                        };
                        const { name, flag } = langDisplay[lang as keyof typeof langDisplay];

                        return (
                          <div key={lang} className="flex items-center justify-between space-x-2">
                            <div className="flex items-center space-x-2">
                              <Checkbox 
                                id={`lang-${lang}`} 
                                checked={isEnabled}
                                disabled={isDefault}
                                onCheckedChange={(checked) => {
                                  if (checked) {
                                    // Add language to enabled list
                                    const updatedSettings = {
                                      ...settings.languages,
                                      enabled: [...settings.languages.enabled, lang]
                                    };
                                    updateSetting.mutate({ key: 'languages', value: updatedSettings });
                                  } else if (!isDefault) {
                                    // Remove language from enabled list (can't remove default)
                                    const updatedSettings = {
                                      ...settings.languages,
                                      enabled: settings.languages.enabled.filter(l => l !== lang)
                                    };
                                    updateSetting.mutate({ key: 'languages', value: updatedSettings });
                                  }
                                }}
                              />
                              <Label htmlFor={`lang-${lang}`} className="flex items-center gap-2">
                                <span className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-sm font-medium">{flag}</span>
                                {name}
                              </Label>
                            </div>
                            {isDefault && <Badge variant="outline">Default</Badge>}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="py-4 text-center text-muted-foreground">
                  Failed to load language settings
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
 */}
        {/* <TabsContent value="currency" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Currency Settings</CardTitle>
              <CardDescription>
                Configure currency options for the store
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex justify-center py-6">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : settings?.currencies ? (
                <div className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-medium">Default Currency</h3>
                      <Select
                        value={settings.currencies.default}
                        onValueChange={(value) => {
                          const updatedSettings = {
                            ...settings.currencies,
                            default: value,
                          };
                          updateSetting.mutate({
                            key: "currencies",
                            value: updatedSettings,
                          });
                        }}
                      >
                        <SelectTrigger className="w-[180px]">
                          <SelectValue placeholder="Select currency" />
                        </SelectTrigger>
                        <SelectContent>
                          {settings.currencies.available.map((currency) => {
                            const currencyDisplay = {
                              inr: "INR (₹)",
                              usd: "USD ($)",
                              eur: "EUR (€)",
                              gbp: "GBP (£)",
                              jpy: "JPY (¥)",
                              cad: "CAD (C$)",
                              aud: "AUD (A$)",
                              cny: "CNY (¥)",
                            };
                            return (
                              <SelectItem key={currency} value={currency}>
                                {
                                  currencyDisplay[
                                    currency as keyof typeof currencyDisplay
                                  ]
                                }
                              </SelectItem>
                            );
                          })}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <h3 className="text-lg font-medium">Enabled Currencies</h3>
                    <div className="grid gap-4">
                      {settings.currencies.available.map((currency) => {
                        const isEnabled =
                          settings.currencies.enabled.includes(currency);
                        const isDefault =
                          settings.currencies.default === currency;
                        const currencyDisplay = {
                          inr: { name: "Indian Rupee", symbol: "₹" },
                          usd: { name: "US Dollar", symbol: "$" },
                          eur: { name: "Euro", symbol: "€" },
                          gbp: { name: "British Pound", symbol: "£" },
                          jpy: { name: "Japanese Yen", symbol: "¥" },
                          cad: { name: "Canadian Dollar", symbol: "C$" },
                          aud: { name: "Australian Dollar", symbol: "A$" },
                          cny: { name: "Chinese Yuan", symbol: "¥" },
                        };
                        const { name, symbol } =
                          currencyDisplay[
                            currency as keyof typeof currencyDisplay
                          ];

                        return (
                          <div
                            key={currency}
                            className="flex items-center justify-between space-x-2"
                          >
                            <div className="flex items-center space-x-2">
                              <Checkbox
                                id={`curr-${currency}`}
                                checked={isEnabled}
                                disabled={isDefault}
                                onCheckedChange={(checked) => {
                                  if (checked) {
                                    // Add currency to enabled list
                                    const updatedSettings = {
                                      ...settings.currencies,
                                      enabled: [
                                        ...settings.currencies.enabled,
                                        currency,
                                      ],
                                    };
                                    updateSetting.mutate({
                                      key: "currencies",
                                      value: updatedSettings,
                                    });
                                  } else if (!isDefault) {
                                    // Remove currency from enabled list (can't remove default)
                                    const updatedSettings = {
                                      ...settings.currencies,
                                      enabled:
                                        settings.currencies.enabled.filter(
                                          (c) => c !== currency,
                                        ),
                                    };
                                    updateSetting.mutate({
                                      key: "currencies",
                                      value: updatedSettings,
                                    });
                                  }
                                }}
                              />
                              <Label
                                htmlFor={`curr-${currency}`}
                                className="flex items-center gap-2"
                              >
                                <span className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-sm font-medium">
                                  {symbol}
                                </span>
                                {name}
                              </Label>
                            </div>
                            {isDefault && (
                              <Badge variant="outline">Default</Badge>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <h3 className="text-lg font-medium">
                      Price Display Format
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="price-format">Format</Label>
                        <Select
                          value={settings.currencies.format}
                          onValueChange={(value) => {
                            const updatedSettings = {
                              ...settings.currencies,
                              format: value,
                            };
                            updateSetting.mutate({
                              key: "currencies",
                              value: updatedSettings,
                            });
                          }}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select format" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="symbol_before">
                              Symbol before (₹100.00)
                            </SelectItem>
                            <SelectItem value="symbol_after">
                              Symbol after (100.00₹)
                            </SelectItem>
                            <SelectItem value="code_before">
                              Code before (INR 100.00)
                            </SelectItem>
                            <SelectItem value="code_after">
                              Code after (100.00 INR)
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="decimal-separator">
                          Decimal Separator
                        </Label>
                        <Select
                          value={settings.currencies.decimal_separator}
                          onValueChange={(value) => {
                            const updatedSettings = {
                              ...settings.currencies,
                              decimal_separator: value,
                            };
                            updateSetting.mutate({
                              key: "currencies",
                              value: updatedSettings,
                            });
                          }}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select separator" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value=".">Dot (100.00)</SelectItem>
                            <SelectItem value=",">Comma (100,00)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="decimal-precision">
                          Decimal Precision
                        </Label>
                        <Select
                          value={settings.currencies.decimal_precision.toString()}
                          onValueChange={(value) => {
                            const updatedSettings = {
                              ...settings.currencies,
                              decimal_precision: parseInt(value),
                            };
                            updateSetting.mutate({
                              key: "currencies",
                              value: updatedSettings,
                            });
                          }}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select precision" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="0">0 digits (₹100)</SelectItem>
                            <SelectItem value="1">1 digit (₹100.0)</SelectItem>
                            <SelectItem value="2">
                              2 digits (₹100.00)
                            </SelectItem>
                            <SelectItem value="3">
                              3 digits (₹100.000)
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <div className="flex items-center justify-between space-x-2">
                      <div>
                        <h3 className="text-lg font-medium">
                          Auto Currency Conversion
                        </h3>
                        <p className="text-sm text-muted-foreground mt-1">
                          Automatically convert prices to customer's local
                          currency
                        </p>
                      </div>
                      <Switch
                        checked={settings.currencies.auto_conversion}
                        onCheckedChange={(checked) => {
                          const updatedSettings = {
                            ...settings.currencies,
                            auto_conversion: checked,
                          };
                          updateSetting.mutate({
                            key: "currencies",
                            value: updatedSettings,
                          });
                        }}
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="py-4 text-center text-muted-foreground">
                  Failed to load currency settings
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="api" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>API Integration</CardTitle>
              <CardDescription>
                Configure third-party API services
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                API integration settings will be implemented in a future update.
              </p>
            </CardContent>
          </Card>
        </TabsContent> */}
      </Tabs>
    </div>
  );
};

export default AdminSettingsPage;