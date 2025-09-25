import React, { useState } from "react";
import { useLocation, Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useSiteConfig } from "@/hooks/use-site-config";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Store,
  CreditCard,
  HelpCircle,
  BarChart2,
  PlusCircle,
  Truck,
  User,
  MessageSquare,
  DollarSign,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface VendorProfile {
  id: number;
  name?: string;
  email?: string;
  logo?: string;
  verificationStatus?: string;
}

const VendorSidebar: React.FC = () => {
  const [location, navigate] = useLocation();
  const { user, logoutMutation } = useAuth();
  const { config } = useSiteConfig();
  const { toast } = useToast();
  const [collapsed, setCollapsed] = useState(false);

  // Fetch vendor profile info
  const {
    data: vendor,
    isLoading,
    isError,
  } = useQuery<VendorProfile>({
    queryKey: ["/api/vendor/profile"],
  });

  // Colors from the screenshot
  const colors = {
    primary: "#673de6", // Main purple
    secondary: "#ff5e9a", // Pink
    accent1: "#58cc02", // Green
    accent2: "#1cb0f6", // Blue
    accent3: "#ff9600", // Orange
  };

  // Main menu items - organized into modules based on the screenshot
  const menuItems = [
    {
      title: "Dashboard",
      icon: <LayoutDashboard className="h-5 w-5" />,
      href: "/vendor/dashboard",
    },
    // Product Management Section
    {
      title: "Products",
      icon: <Package className="h-5 w-5" />,
      href: "/vendor/products",
    },
    // Order Management Section
    {
      title: "Orders",
      icon: <ShoppingCart className="h-5 w-5" />,
      href: "/vendor/orders",
    },
    // Shipping Management Section
    {
      title: "Shipping",
      icon: <Truck className="h-5 w-5" />,
      href: "/vendor/shipping",
    },
    // Customer Management Section
    {
      title: "Customers",
      icon: <Users className="h-5 w-5" />,
      href: "/vendor/customers",
    },

    // Reviews Management Section
    {
      title: "Reviews",
      icon: <MessageSquare className="h-5 w-5" />,
      href: "/vendor/reviews",
    },
    // Analytics & Reports Section
    // {
    //   title: "Analytics",
    //   icon: <BarChart2 className="h-5 w-5" />,
    //   href: "/vendor/analytics",
    // },
    // Payment Management Section
    {
      title: "Payments",
      icon: <CreditCard className="h-5 w-5" />,
      href: "/vendor/payments",
    },
    // Product Payments Section
    {
      title: "Product Payments",
      icon: <Wallet className="h-5 w-5" />,
      href: "/vendor/product-payments",
    },

    // Profile Settings
    {
      title: "Profile Settings",
      icon: <User className="h-5 w-5" />,
      href: "/vendor/profile",
    },
  ];

  const toggleSidebar = () => {
    setCollapsed(!collapsed);
  };

  // Get the first initials for the avatar fallback
  const getInitials = (name: string) => {
    if (!name) return "VD";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2);
  };

  // Handle logout
  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        navigate("/");
      },
    });
  };

  return (
    <div
      className={cn(
        "flex flex-col h-screen bg-card border-r transition-all duration-300 relative",
        collapsed ? "w-[70px]" : "w-[240px]",
      )}
    >
      {/* Toggle Button */}
      <Button
        variant="outline"
        size="icon"
        className="absolute -right-3 top-20 bg-background border rounded-full shadow-md z-10"
        onClick={toggleSidebar}
      >
        {collapsed ? (
          <ChevronRight className="h-4 w-4" />
        ) : (
          <ChevronLeft className="h-4 w-4" />
        )}
      </Button>

      {/* Logo and Header */}
      <div className="p-4 flex items-center gap-3 h-16">
        {config?.adminLogo ? (
          <img
            src={config.adminLogo}
            className="h-10 w-50 object-contain"
          />
        ) : (
          <span className="text-2xl font-bold text-primary">
            {!collapsed && (
              <span className="text-primary">
                {config?.adminPanelName || "StyleHub Admin"}
              </span>
            )}

          </span>
        )}
        {/* {!collapsed && <span className="font-semibold">{config?.vendorPanelName || "Vendor Portal"}</span>} */}
      </div>

      {/* Vendor Info */}
      <div className={cn("p-3", collapsed && "flex justify-center")}>
        {isLoading ? (
          <div className="flex items-center gap-3">
            <Skeleton className="h-10 w-10 rounded-full" />
            {!collapsed && (
              <div className="space-y-1.5">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-3 w-16" />
              </div>
            )}
          </div>
        ) : vendor ? (
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarImage
                src={vendor.logo || ""}
                alt={vendor.name || "Vendor"}
              />
              <AvatarFallback>
                {getInitials(vendor.name || "Vendor")}
              </AvatarFallback>
            </Avatar>
            {!collapsed && (
              <div className="space-y-1 overflow-hidden">
                <p className="text-sm font-medium leading-none truncate">
                  {vendor.name || "Vendor Shop"}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {vendor.email || user?.email || ""}
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarFallback>VD</AvatarFallback>
            </Avatar>
            {!collapsed && (
              <div className="space-y-1 overflow-hidden">
                <p className="text-sm font-medium leading-none truncate">
                  Vendor
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {user?.email}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 pt-3">
        <nav className="grid grid-flow-row auto-rows-max px-2 text-sm">
          {menuItems.map((item) => {
            const isActive = location === item.href;
            return collapsed ? (
              <TooltipProvider key={item.href}>
                <Tooltip delayDuration={0}>
                  <TooltipTrigger asChild>
                    <Link
                      href={item.href}
                      className={cn(
                        "flex items-center justify-center h-10 w-10 rounded-md mx-auto my-1 relative",
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : "hover:bg-accent hover:text-accent-foreground",
                      )}
                    >
                      {item.icon}
                      {item.badge && (
                        <span className="absolute top-0 right-0 bg-destructive text-destructive-foreground text-xs rounded-full h-4 w-4 flex items-center justify-center">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent side="right">{item.title}</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 my-1 relative",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-accent hover:text-accent-foreground",
                )}
              >
                {item.icon}
                <span>{item.title}</span>
                {item.badge && (
                  <span className="ml-auto bg-destructive text-destructive-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </ScrollArea>

      {/* Logout Button */}
      <div className="p-3 border-t">
        {collapsed ? (
          <TooltipProvider>
            <Tooltip delayDuration={0}>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="w-full rounded-md"
                  onClick={handleLogout}
                >
                  <LogOut className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">Logout</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ) : (
          <Button
            variant="outline"
            className="w-full justify-start px-3 gap-3"
            onClick={handleLogout}
          >
            <LogOut className="h-5 w-5" />
            <span>Logout</span>
          </Button>
        )}
      </div>
    </div>
  );
};

export default VendorSidebar;
