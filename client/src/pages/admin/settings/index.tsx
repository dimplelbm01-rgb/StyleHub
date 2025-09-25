import React from "react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Store,
  Box,
  ShoppingCart,
  CreditCard,
  Ship,
  Receipt,
  UserCog,
  Megaphone,
  Shield,
  Plug,
  Gauge,
  Code,
  Globe,
  ArrowRight,
  Settings,
  Activity,
  Package,
  Warehouse,
  DollarSign,
  RefreshCcw,
  UserCheck
} from "lucide-react";

const SettingsIndex = () => {
  const settingsCategories = [
    {
      title: "General Settings",
      description: "Store information, regional settings, and business hours",
      icon: <Settings className="h-5 w-5" />,
      path: "/admin/settings/general",
      color: "bg-blue-500",
      subcategories: [
        { title: "Store Information", path: "/admin/settings/general/store-info" },
        { title: "Regional Settings", path: "/admin/settings/general/regional" },
        { title: "Business Hours", path: "/admin/settings/general/business-hours" }
      ]
    },
    {
      title: "Store Configuration",
      description: "Store behavior, catalog display, and search settings",
      icon: <Store className="h-5 w-5" />,
      path: "/admin/settings/store",
      color: "bg-indigo-500",
      subcategories: [
        { title: "Store Behavior", path: "/admin/settings/store/behavior" },
        { title: "Catalog Display", path: "/admin/settings/store/catalog" },
        { title: "Search & Navigation", path: "/admin/settings/store/search" }
      ]
    },
    {
      title: "Products & Inventory",
      description: "Product settings, inventory management, and pricing",
      icon: <Box className="h-5 w-5" />,
      path: "/admin/settings/products",
      color: "bg-purple-500",
      subcategories: [
        { title: "Product Settings", path: "/admin/settings/products/settings" },
        { title: "Inventory Management", path: "/admin/settings/products/inventory" },
        { title: "Pricing Configuration", path: "/admin/settings/products/pricing" }
      ]
    },
    {
      title: "Orders & Fulfillment",
      description: "Order processing, documentation, and communication",
      icon: <ShoppingCart className="h-5 w-5" />,
      path: "/admin/settings/orders",
      color: "bg-pink-500",
      subcategories: [
        { title: "Order Processing", path: "/admin/settings/orders/processing" },
        { title: "Documentation", path: "/admin/settings/orders/documentation" },
        { title: "Communication", path: "/admin/settings/orders/communication" }
      ]
    },
    {
      title: "Payments & Finance",
      description: "Payment methods, financial settings, and tax configuration",
      icon: <CreditCard className="h-5 w-5" />,
      path: "/admin/settings/payment",
      color: "bg-green-500",
      subcategories: [
        { title: "Payment Methods", path: "/admin/settings/payment/methods" },
        { title: "Financial Settings", path: "/admin/settings/payment/financial" },
        { title: "Tax Configuration", path: "/admin/settings/payment/tax" }
      ]
    },
    {
      title: "Shipping & Delivery",
      description: "Carriers, fulfillment rules, and shipping restrictions",
      icon: <Ship className="h-5 w-5" />,
      path: "/admin/settings/shipping",
      color: "bg-teal-500",
      subcategories: [
        { title: "Carriers & Methods", path: "/admin/settings/shipping/carriers" },
        { title: "Fulfillment Rules", path: "/admin/settings/shipping/fulfillment" },
        { title: "Restrictions", path: "/admin/settings/shipping/restrictions" }
      ]
    },
    {
      title: "Customers & Marketing",
      description: "Customer management, marketing tools, and SEO settings",
      icon: <Megaphone className="h-5 w-5" />,
      path: "/admin/settings/marketing",
      color: "bg-red-500",
      subcategories: [
        { title: "Customer Management", path: "/admin/settings/marketing/customers" },
        { title: "Marketing Tools", path: "/admin/settings/marketing/tools" },
        { title: "SEO Settings", path: "/admin/settings/marketing/seo" }
      ]
    },
    {
      title: "Security & Compliance",
      description: "Security settings, privacy compliance, and access control",
      icon: <Shield className="h-5 w-5" />,
      path: "/admin/settings/security",
      color: "bg-yellow-500",
      subcategories: [
        { title: "Security Settings", path: "/admin/settings/security/settings" },
        { title: "Privacy Compliance", path: "/admin/settings/security/privacy" },
        { title: "Access Control", path: "/admin/settings/security/access" }
      ]
    },
    {
      title: "Integrations & APIs",
      description: "Third-party services, API configuration, and webhooks",
      icon: <Plug className="h-5 w-5" />,
      path: "/admin/settings/integrations",
      color: "bg-lime-500",
      subcategories: [
        { title: "Third-party Services", path: "/admin/settings/integrations/services" },
        { title: "API Configuration", path: "/admin/settings/integrations/api" },
        { title: "Webhooks", path: "/admin/settings/integrations/webhooks" }
      ]
    },
    {
      title: "System & Performance",
      description: "Performance settings, monitoring, and maintenance",
      icon: <Gauge className="h-5 w-5" />,
      path: "/admin/settings/system",
      color: "bg-amber-500",
      subcategories: [
        { title: "Performance Settings", path: "/admin/settings/system/performance" },
        { title: "Monitoring", path: "/admin/settings/system/monitoring" },
        { title: "Maintenance", path: "/admin/settings/system/maintenance" }
      ]
    },
    {
      title: "Advanced Settings",
      description: "Developer tools, multi-store management, and custom configuration",
      icon: <Code className="h-5 w-5" />,
      path: "/admin/settings/advanced",
      color: "bg-gray-500",
      subcategories: [
        { title: "Developer Tools", path: "/admin/settings/advanced/developer" },
        { title: "Multi-store Management", path: "/admin/settings/advanced/multistore" },
        { title: "Custom Configuration", path: "/admin/settings/advanced/custom" }
      ]
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Settings className="h-8 w-8 text-primary" />
        <div>
          <h1 className="admin-page-title">Settings</h1>
          <p className="text-body-default text-muted-foreground mt-1">
            Manage and configure all aspects of your store
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {settingsCategories.map((category) => (
          <Card key={category.path} className="admin-card hover:shadow-lg transition-shadow h-full">
            <CardHeader className="admin-card-content">
              <div className="flex items-start justify-between">
                <div className={`p-2 rounded-lg text-white ${category.color}`}>
                  {category.icon}
                </div>
                <Link href={category.path}>
                  <Button variant="ghost" size="sm" className="admin-button p-1">
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
              <Link href={category.path}>
                <CardTitle className="admin-card-title mt-4 cursor-pointer hover:text-primary-blue transition-colors">
                  {category.title}
                </CardTitle>
              </Link>
              <CardDescription className="text-body-small text-text-secondary">{category.description}</CardDescription>
            </CardHeader>
            <CardContent className="pt-0 admin-card-content">
              <div className="space-y-2">
                <p className="admin-label text-text-tertiary uppercase tracking-wide">
                  Quick Access
                </p>
                <div className="grid gap-1">
                  {category.subcategories.map((sub) => (
                    <Link key={sub.path} href={sub.path}>
                      <div className="flex items-center text-body-small text-text-secondary hover:text-primary-blue transition-colors cursor-pointer py-1 px-2 rounded hover:bg-bg-hover">
                        <div className="w-2 h-2 rounded-full bg-gray-300 mr-2 flex-shrink-0"></div>
                        {sub.title}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="admin-section bg-bg-secondary rounded-lg">
        <h3 className="admin-section-header mb-2">Quick Actions</h3>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/settings/general">
            <Button variant="outline" size="sm" className="admin-button border-gray-300 text-text-secondary hover:bg-bg-hover">
              <Store className="h-4 w-4 mr-2" />
              Store Info
            </Button>
          </Link>
          <Link href="/admin/settings/payment">
            <Button variant="outline" size="sm" className="admin-button border-gray-300 text-text-secondary hover:bg-bg-hover">
              <CreditCard className="h-4 w-4 mr-2" />
              Payment Methods
            </Button>
          </Link>
          <Link href="/admin/settings/shipping">
            <Button variant="outline" size="sm" className="admin-button border-gray-300 text-text-secondary hover:bg-bg-hover">
              <Ship className="h-4 w-4 mr-2" />
              Shipping Zones
            </Button>
          </Link>
          <Link href="/admin/settings/security">
            <Button variant="outline" size="sm" className="admin-button border-gray-300 text-text-secondary hover:bg-bg-hover">
              <Shield className="h-4 w-4 mr-2" />
              Security
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SettingsIndex;