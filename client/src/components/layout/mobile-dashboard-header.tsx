import React from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useSiteConfig } from "@/hooks/use-site-config";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { getInitials } from "@/lib/utils";
import {
  Menu,
  User,
  Heart,
  ShoppingBag,
  LogOut,
  Settings,
  Store,
  ChevronRight,
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Star,
  CreditCard,
  Truck,
  MessageSquare,
  DollarSign,
  Wallet,
  BarChart2,
  ListTree,
  Tag,
  Ticket,
  LifeBuoy,
  Activity,
  RefreshCcw,
  Percent,
  Globe,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Cart } from "@/lib/types";
import { getQueryFn } from "@/lib/queryClient";

interface MobileDashboardHeaderProps {
  type: "vendor" | "admin";
}

const MobileDashboardHeader: React.FC<MobileDashboardHeaderProps> = ({ type }) => {
  const [location, navigate] = useLocation();
  const { user, logoutMutation } = useAuth();
  const { config } = useSiteConfig();

  // Fetch cart for customers
  const { data: cart } = useQuery<Cart>({
    queryKey: ["/api/cart"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });

  const cartItemsCount = cart?.items.reduce((total, item) => total + item.quantity, 0) || 0;

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        navigate("/");
      },
    });
  };

  const isActive = (path: string) => {
    return location.startsWith(path);
  };

  // Vendor menu items
  const vendorMenuItems = [
    {
      title: "Dashboard",
      icon: LayoutDashboard,
      href: "/vendor/dashboard",
    },
    {
      title: "Products",
      icon: Package,
      href: "/vendor/products",
    },
    {
      title: "Orders",
      icon: ShoppingCart,
      href: "/vendor/orders",
    },
    {
      title: "Shipping",
      icon: Truck,
      href: "/vendor/shipping",
    },
    {
      title: "Customers",
      icon: Users,
      href: "/vendor/customers",
    },
    {
      title: "Reviews",
      icon: MessageSquare,
      href: "/vendor/reviews",
    },
    {
      title: "Payments",
      icon: CreditCard,
      href: "/vendor/payments",
    },
    {
      title: "Product Payments",
      icon: Wallet,
      href: "/vendor/product-payments",
    },
    {
      title: "Profile Settings",
      icon: User,
      href: "/vendor/profile",
    },
  ];

  // Admin menu items
  const adminMenuItems = [
    {
      title: "Dashboard",
      icon: LayoutDashboard,
      href: "/admin/dashboard",
    },
    {
      title: "Products",
      icon: Package,
      href: "/admin/products",
    },
    {
      title: "Vendor Products",
      icon: Package,
      href: "/admin/vendor-products",
    },
    {
      title: "Categories",
      icon: ListTree,
      href: "/admin/categories",
    },
    {
      title: "Orders",
      icon: ShoppingBag,
      href: "/admin/orders",
    },
    {
      title: "Coupons",
      icon: Ticket,
      href: "/admin/coupons",
    },
    {
      title: "Vendors",
      icon: Store,
      href: "/admin/vendors",
    },
    {
      title: "Customers",
      icon: Users,
      href: "/admin/customers",
    },
    {
      title: "Reviews",
      icon: Star,
      href: "/admin/reviews",
    },
    {
      title: "Vendor Payouts",
      icon: DollarSign,
      href: "/admin/payouts",
    },
    {
      title: "Commission Settings",
      icon: Percent,
      href: "/admin/commission-settings",
    },
    {
      title: "Payment Gateways",
      icon: CreditCard,
      href: "/admin/settings/payment",
    },
    {
      title: "Branding & Config",
      icon: Settings,
      href: "/admin/settings/branding",
    },
    {
      title: "Email Template",
      icon: Settings,
      href: "/admin/settings/email",
    },
    {
      title: "Support Module",
      icon: LifeBuoy,
      href: "/admin/support",
    },
  ];

  const menuItems = type === "vendor" ? vendorMenuItems : adminMenuItems;

  const DrawerContent = () => (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b">
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-3">
            {type === "vendor" ? (
              <>
                {config?.vendorLogo ? (
                  <img
                    src={config.vendorLogo}
                    className="h-8 w-auto object-contain"
                    alt="Vendor Logo"
                  />
                ) : (
                  <Store className="h-8 w-8 text-primary" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate">
                    {config?.vendorPanelName || "Vendor Panel"}
                  </p>
                </div>
              </>
            ) : (
              <>
                {config?.adminLogo ? (
                  <img
                    src={config.adminLogo}
                    className="h-8 w-auto object-contain"
                    alt="Admin Logo"
                  />
                ) : (
                  <Store className="h-8 w-8 text-primary" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate">
                    {config?.adminPanelName || "Admin Panel"}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* User Profile Section */}
      {user && (
        <div className="p-4 border-b bg-muted/50">
          <div className="flex items-center space-x-3">
            <Avatar className="h-10 w-10">
              <AvatarFallback className="bg-primary text-white">
                {getInitials(user.firstName || "", user.lastName || "")}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">
                {user.firstName} {user.lastName}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {user.email}
              </p>
              <p className="text-xs text-primary font-medium capitalize">
                {user.role}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <ScrollArea className="flex-1 p-2">
        <div className="space-y-1">
          {menuItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <div
                className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                  isActive(item.href)
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <item.icon className="h-5 w-5" />
                <span className="text-sm font-medium">{item.title}</span>
              </div>
            </Link>
          ))}
        </div>
      </ScrollArea>

      {/* Customer Links Section */}
      <div className="p-4 border-t space-y-2">
        <div className="text-xs text-muted-foreground uppercase tracking-wider font-medium mb-2">
          Customer Area
        </div>
        <Link href="/account">
          <div className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-muted transition-colors">
            <User className="h-5 w-5" />
            <span className="text-sm">My Account</span>
          </div>
        </Link>
        <Link href="/wishlist">
          <div className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-muted transition-colors">
            <Heart className="h-5 w-5" />
            <span className="text-sm">Wishlist</span>
          </div>
        </Link>
        <Link href="/cart">
          <div className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-muted transition-colors">
            <ShoppingBag className="h-5 w-5" />
            <span className="text-sm">Cart</span>
            {cartItemsCount > 0 && (
              <span className="bg-primary text-primary-foreground text-xs px-2 py-1 rounded-full">
                {cartItemsCount}
              </span>
            )}
          </div>
        </Link>
        <Link href="/">
          <div className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-muted transition-colors">
            <Store className="h-5 w-5" />
            <span className="text-sm">Store Front</span>
          </div>
        </Link>
      </div>

      {/* Logout */}
      <div className="p-4 border-t">
        <Button
          variant="outline"
          className="w-full justify-start"
          onClick={handleLogout}
        >
          <LogOut className="h-4 w-4 mr-2" />
          Logout
        </Button>
      </div>
    </div>
  );

  return (
    <div className="lg:hidden">
      <Sheet>
        <SheetTrigger asChild>
          <Button 
            variant="outline" 
            size="icon" 
            className="fixed top-4 left-4 z-50 h-10 w-10 bg-background border-2 shadow-lg"
          >
            <Menu className="h-5 w-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="p-0 w-80">
          <DrawerContent />
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default MobileDashboardHeader;