import React from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useSiteConfig } from "@/hooks/use-site-config";
import { useTranslation } from "react-i18next";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import {
  LayoutDashboard,
  ShoppingBag,
  PackageCheck,
  Users,
  Star,
  Truck,
  Settings,
  LogOut,
  ChevronDown,
  ChevronRight,
  Percent,
  BarChart3,
  Package,
  Warehouse,
  TrendingUp,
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
} from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getInitials } from "@/lib/utils";
import { GlobalSearch } from "./global-search";

interface NavLink {
  name: string;
  path: string;
  icon: React.ReactNode;
  submenu?: SubMenuItem[];
}

interface SubMenuItem {
  name: string;
  path: string;
  icon?: React.ReactNode;
}

const AdminSidebar: React.FC = () => {
  const [location] = useLocation();
  const { user, logoutMutation } = useAuth();
  const siteConfig = useSiteConfig();
  const { t } = useTranslation();
  const [openItems, setOpenItems] = React.useState<Record<string, boolean>>({
    products: false,
    orders: false,
    "inventory management": false,
    settings: false,
  });

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  const toggleCollapsible = (key: string) => {
    setOpenItems((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const isActive = (path: string) => {
    return location === path || location.startsWith(`${path}/`);
  };

  const navLinks: NavLink[] = [
    {
      name: t('admin.dashboard'),
      path: "/admin/dashboard",
      icon: <LayoutDashboard className="h-5 w-5" />,
    },
    {
      name: t('admin.products'),
      path: "/admin/products",
      icon: <ShoppingBag className="h-5 w-5" />,
      submenu: [
        { name: t('admin.productList'), path: "/admin/products" },
        { name: t('admin.addProduct'), path: "/admin/products/add" },
        { name: t('admin.categories'), path: "/admin/products/categories" },
      ],
    },
    {
      name: t('admin.orders'),
      path: "/admin/orders",
      icon: <PackageCheck className="h-5 w-5" />,
      submenu: [
        { name: "All Orders", path: "/admin/orders" },
        { name: "Pending", path: "/admin/orders?status=pending" },
        { name: "Shipped", path: "/admin/orders?status=shipped" },
        { name: "Delivered", path: "/admin/orders?status=delivered" },
      ],
    },
    {
      name: "Customers",
      path: "/admin/customers",
      icon: <Users className="h-5 w-5" />,
    },
    {
      name: "Users",
      path: "/admin/users",
      icon: <Users className="h-5 w-5" />,
    },
    {
      name: "Commission Settings",
      path: "/admin/commission-settings",
      icon: <Percent className="h-5 w-5" />,
    },
    {
      name: "Reviews",
      path: "/admin/reviews",
      icon: <Star className="h-5 w-5" />,
    },
    {
      name: "Shipping",
      path: "/admin/shipping",
      icon: <Truck className="h-5 w-5" />,
    },
    {
      name: "Settings",
      path: "/admin/settings",
      icon: <Settings className="h-5 w-5" />,
      submenu: [
        { name: "General Settings", path: "/admin/settings/general", icon: <Store className="h-4 w-4" /> },
        { name: "Store Configuration", path: "/admin/settings/store", icon: <Store className="h-4 w-4" /> },
        { name: "Product Management", path: "/admin/settings/products", icon: <Box className="h-4 w-4" /> },
        { name: "Order Management", path: "/admin/settings/orders", icon: <ShoppingCart className="h-4 w-4" /> },
        { name: "Payment Gateway", path: "/admin/settings/payment", icon: <CreditCard className="h-4 w-4" /> },
        { name: "Shipping & Fulfillment", path: "/admin/settings/shipping", icon: <Ship className="h-4 w-4" /> },
        { name: "Tax Configuration", path: "/admin/settings/tax", icon: <Receipt className="h-4 w-4" /> },
        { name: "Customer Management", path: "/admin/settings/customers", icon: <UserCog className="h-4 w-4" /> },
        { name: "Marketing & SEO", path: "/admin/settings/marketing", icon: <Megaphone className="h-4 w-4" /> },
        { name: "Security & Privacy", path: "/admin/settings/security", icon: <Shield className="h-4 w-4" /> },
        { name: "Integration & API", path: "/admin/settings/integrations", icon: <Plug className="h-4 w-4" /> },
        { name: "System & Performance", path: "/admin/settings/system", icon: <Gauge className="h-4 w-4" /> },
        { name: "Developer & Advanced", path: "/admin/settings/developer", icon: <Code className="h-4 w-4" /> },
        { name: "Multi-store & Localization", path: "/admin/settings/localization", icon: <Globe className="h-4 w-4" /> },
      ],
    },
    {
      name: "Inventory Management",
      path: "/admin/inventory",
      icon: <Package className="h-5 w-5" />,
      submenu: [
        { name: "All Inventory", path: "/admin/inventory" },
        { name: "Stock Movements", path: "/admin/inventory/movements" },
        { name: "Low Stock Alerts", path: "/admin/inventory/alerts" },
        { name: "Locations", path: "/admin/inventory/locations" },
      ],
    },
    {
      name: "Vendor Revenue",
      path: "/admin/vendor-revenue",
      icon: <TrendingUp className="h-5 w-5" />,
    },
    {
      name: "Vendor Analytics",
      path: "/admin/vendor-analytics",
      icon: <BarChart3 className="h-5 w-5" />,
    },
  ];

  return (
    <div className="flex flex-col h-full bg-neutral-900 text-white">
      {/* Header */}
      <div className="p-4 border-b border-neutral-800">
        <Link href="/" className="flex items-center justify-center gap-2">
          {siteConfig?.adminLogo && (
            <img
              src={siteConfig.adminLogo}
              alt="Admin Logo"
              className="w-8 h-8 rounded-md object-cover"
              onError={(e) => {
                console.error(
                  "Admin logo failed to load:",
                  siteConfig.adminLogo,
                );
                e.currentTarget.style.display = "none";
              }}
              onLoad={() =>
                console.log(
                  "Admin logo loaded successfully:",
                  siteConfig?.adminLogo,
                )
              }
            />
          )}
          <h1 className="text-xl font-bold">
            {siteConfig?.adminPanelName || "StyleHub Admin"}
          </h1>
        </Link>
      </div>

      {/* User Profile */}
      {user && (
        <div className="p-4 border-b border-neutral-800 flex items-center space-x-3">
          <Avatar>
            <AvatarFallback className="bg-primary text-white">
              {getInitials(user.firstName, user.lastName)}
            </AvatarFallback>
          </Avatar>
          <div className="overflow-hidden">
            <p className="font-medium truncate">
              {user.firstName} {user.lastName}
            </p>
            <p className="text-xs text-neutral-400 truncate">{user.email}</p>
          </div>
        </div>
      )}

      {/* Navigation */}
      <ScrollArea className="flex-1 px-2 py-4">
        <nav className="space-y-1">
          <div className="px-3 py-2">
            <h2 className="mb-2 px-4 text-lg font-semibold tracking-tight">
              Admin Panel
            </h2>

            {/* Global Search */}
            <div className="mb-4 px-4">
              <GlobalSearch />
            </div>

            <div className="space-y-1">
              {navLinks.map((item) =>
                item.submenu ? (
                  <Collapsible
                    key={item.name}
                    open={openItems[item.name.toLowerCase()]}
                    onOpenChange={() => toggleCollapsible(item.name.toLowerCase())}
                  >
                    <CollapsibleTrigger asChild>
                      <Button
                        variant="ghost"
                        className={`w-full justify-between ${isActive(item.path) ? "bg-neutral-800" : "bg-neutral-900"}`}
                      >
                        <div className="flex items-center">
                          {item.icon}
                          <span className="ml-3">{item.name}</span>
                        </div>
                        {openItems[item.name.toLowerCase()] ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronRight className="h-4 w-4" />
                        )}
                      </Button>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <div className="pl-9 space-y-1 mt-1">
                        {item.submenu.map((subitem) => (
                          <Link key={subitem.path} href={subitem.path}>
                            <Button
                              variant="ghost"
                              className={`w-full justify-start ${isActive(subitem.path) ? "bg-neutral-800" : "bg-neutral-900"}`}
                              size="sm"
                            >
                              {subitem.icon && <span className="mr-2">{subitem.icon}</span>}
                              {subitem.name}
                            </Button>
                          </Link>
                        ))}
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                ) : (
                  <Link key={item.path} href={item.path}>
                    <Button
                      variant="ghost"
                      className={`w-full justify-start ${isActive(item.path) ? "bg-neutral-800" : "bg-neutral-900"}`}
                    >
                      {item.icon}
                      <span className="ml-3">{item.name}</span>
                    </Button>
                  </Link>
                ),
              )}
            </div>
          </div>
        </nav>
      </ScrollArea>

      {/* Footer */}
      <div className="p-4 border-t border-neutral-800">
        <Button
          variant="ghost"
          className="w-full justify-start bg-neutral-900 text-red-400"
          onClick={handleLogout}
        >
          <LogOut className="h-5 w-5" />
          <span className="ml-3">Logout</span>
        </Button>
      </div>
    </div>
  );
};

export default AdminSidebar;