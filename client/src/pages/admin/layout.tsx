import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useSiteConfig } from "@/hooks/use-site-config";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { getInitials } from "@/lib/utils";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Users,
  Star,
  Settings,
  Menu,
  LogOut,
  ChevronDown,
  Store,
  ListTree,
  Tag,
  Ticket,
  BarChart3,
  CreditCard,
  RefreshCcw,
  LifeBuoy,
  Activity,
  LineChart,
  DollarSign,
  Globe,
  Percent,
  Warehouse,
  Box,
  ShoppingCart,
  Ship,
  Receipt,
  UserCog,
  Megaphone,
  Shield,
  Plug,
  Gauge,
  Code,
  UserCheck,
  Lock,
} from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { ModeToggle } from "@/components/mode-toggle";

interface SidebarNavProps {
  isCollapsed: boolean;
}

interface AdminLayoutProps {
  children: React.ReactNode;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const isMobile = useIsMobile();
  const [location] = useLocation();
  const { user, logoutMutation } = useAuth();
  const { config } = useSiteConfig();

  if (!user) return null;

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  const nav = (
    <div
      className={`border-r bg-background ${isCollapsed ? "w-[80px]" : "w-[260px]"} h-screen transition-all duration-300 flex flex-col`}
    >
      <div className="h-16 flex items-center justify-between px-4 py-2 border-b">
        <Link href="/admin/dashboard">
          <div className="flex items-center">
            {/* <Store className="h-6 w-6 text-primary mr-2" /> */}
            {config?.adminLogo ? (
              <img
                src={config.adminLogo}
                className="h-10 w-50 object-contain"
              />
            ) : (
              <span className="admin-page-title text-primary">
                {!isCollapsed && (
                  <span className="text-primary">
                    {config?.adminPanelName || "StyleHub Admin"}
                  </span>
                )}
              </span>
            )}
          </div>
        </Link>
        
        <div className="flex items-center">
          {!isMobile && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsCollapsed(!isCollapsed)}
              aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="text-muted-foreground hover:text-foreground"
            >
              {isCollapsed ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                >
                  <path d="m15 18-6-6 6-6" />
                </svg>
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </Button>
          )}
        </div>
      </div>
      <ScrollArea className="flex-1">
        <SidebarNav isCollapsed={isCollapsed} />
      </ScrollArea>
      <div className="p-4 border-t">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="bg-primary-blue text-white">
                {getInitials(user.firstName || "", user.lastName || "")}
              </AvatarFallback>
            </Avatar>
            {!isCollapsed && (
              <div className="ml-2">
                <p className="text-body-default font-medium text-text-primary">
                  {user.firstName} {user.lastName}
                </p>
                <p className="text-body-tiny text-text-secondary">
                  {user.email}
                </p>
              </div>
            )}
          </div>
          {!isCollapsed && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link href="/">
                    <div className="flex items-center w-full">
                      <Store className="mr-2 h-4 w-4" />
                      View Store
                    </div>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/account/settings">
                    <div className="flex items-center w-full">
                      <Settings className="mr-2 h-4 w-4" />
                      Settings
                    </div>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden">
      {isMobile ? (
        <>
          {/* Mobile header with menu button */}
          <div className="fixed top-0 left-0 right-0 z-50 bg-background border-b h-14 flex items-center px-3 lg:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="h-8 w-8 mr-2">
                  <Menu className="h-4 w-4" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0">
                {nav}
              </SheetContent>
            </Sheet>
            <div className="flex items-center flex-1 min-w-0">
              <Store className="h-5 w-5 text-primary mr-2 flex-shrink-0" />
              <span className="admin-card-title truncate">
                {config?.adminPanelName || "StyleHub Admin"}
              </span>
            </div>
            <div className="ml-2 flex-shrink-0">
              <ModeToggle />
            </div>
          </div>
          {/* Mobile content with proper top padding */}
          <div className="flex-1 overflow-auto pt-14">
            <div className="p-4 min-h-screen">{children}</div>
          </div>
        </>
      ) : (
        <>
          {nav}
          <div className="flex-1 overflow-auto">
            <div className="p-4 md:p-6 lg:pt-5 lg:p-8 h-full">{children}</div>
          </div>
        </>
      )}
    </div>
  );
};

const SidebarNav: React.FC<SidebarNavProps> = ({ isCollapsed }) => {
  const [location] = useLocation();
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const isActive = (path: string) => {
    return location.startsWith(path);
  };

  const NavItem = ({
    href,
    icon: Icon,
    label,
  }: {
    href: string;
    icon: React.ElementType;
    label: string;
  }) => {
    const active = isActive(href);

    return (
      <Link href={href}>
        <div
          className={`flex items-center px-3 py-2 mb-1 rounded-md transition-colors ${
            active
              ? "bg-primary-blue/10 text-primary-blue"
              : "text-text-secondary hover:bg-bg-hover hover:text-text-primary"
          }`}
        >
          <Icon
            className={`${isCollapsed ? "mr-0" : "mr-3"} h-5 w-5 ${active ? "text-primary-blue" : ""}`}
          />
          {!isCollapsed && (
            <span
              className={`text-body-default ${active ? "font-medium text-primary-blue" : "text-text-secondary"}`}
            >
              {label}
            </span>
          )}
        </div>
      </Link>
    );
  };

  return (
    <div className="py-4">
      <div className="space-y-1 px-3">
        <h4
          className={`${isCollapsed ? "sr-only" : "px-2 admin-label text-text-tertiary tracking-wider uppercase mb-3"}`}
        >
          Dashboard
        </h4>
        <NavItem
          href="/admin/dashboard"
          icon={LayoutDashboard}
          label="Dashboard"
        />
      </div>

      <Separator className="my-4 mx-3 bg-border/50" />

      <div className="space-y-1 px-3">
        <h4
          className={`${isCollapsed ? "sr-only" : "px-2 admin-label text-text-tertiary tracking-wider uppercase mb-3"}`}
        >
          Catalog
        </h4>
        <NavItem href="/admin/products" icon={Package} label="Products" />
        <NavItem
          href="/admin/vendor-products"
          icon={Package}
          label="Vendor Products"
        />

        {/* Category Management Collapsible */}
        {!isCollapsed && (
          <Collapsible open={isCategoryOpen} onOpenChange={setIsCategoryOpen}>
            <CollapsibleTrigger asChild>
              <div
                className={`flex items-center px-3 py-2 mb-1 rounded-md transition-colors cursor-pointer ${
                  isActive("/admin/categories") ||
                  isActive("/admin/subcategories") ||
                  isActive("/admin/detail-categories")
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <ListTree className="mr-3 h-5 w-5 text-black" />
                <span className="flex-1 text-black">Category Manag..</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${isCategoryOpen ? "rotate-180" : ""}`}
                />
              </div>
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-1 ml-6">
              <Link href="/admin/categories">
                <div
                  className={`flex items-center px-3 py-2 rounded-md transition-colors ${
                    isActive("/admin/categories")
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <div
                    className={`p-1 rounded mr-3 ${
                      isActive("/admin/categories")
                        ? "bg-primary/20"
                        : "bg-blue-100"
                    }`}
                  >
                    <ListTree
                      className={`h-3 w-3 ${
                        isActive("/admin/categories")
                          ? "text-primary"
                          : "text-blue-600"
                      }`}
                    />
                  </div>
                  <div>
                    <span className="text-sm font-medium text-black">Categories</span>
                    <p className="text-xs text-muted-foreground">
                      Main categories
                    </p>
                  </div>
                </div>
              </Link>

              <Link href="/admin/subcategories">
                <div
                  className={`flex items-center px-3 py-2 rounded-md transition-colors ${
                    isActive("/admin/subcategories")
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <div
                    className={`p-1 rounded mr-3 ${
                      isActive("/admin/subcategories")
                        ? "bg-primary/20"
                        : "bg-green-100"
                    }`}
                  >
                    <ListTree
                      className={`h-3 w-3 ${
                        isActive("/admin/subcategories")
                          ? "text-primary"
                          : "text-green-600"
                      }`}
                    />
                  </div>
                  <div>
                    <span className="text-sm font-medium text-black">Subcategories</span>
                    <p className="text-xs text-muted-foreground">
                      Sub categories
                    </p>
                  </div>
                </div>
              </Link>

              <Link href="/admin/detail-categories">
                <div
                  className={`flex items-center px-3 py-2 rounded-md transition-colors ${
                    isActive("/admin/detail-categories")
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <div
                    className={`p-1 rounded mr-3 ${
                      isActive("/admin/detail-categories")
                        ? "bg-primary/20"
                        : "bg-purple-100"
                    }`}
                  >
                    <Tag
                      className={`h-3 w-3 ${
                        isActive("/admin/detail-categories")
                          ? "text-primary"
                          : "text-purple-600"
                      }`}
                    />
                  </div>
                  <div>
                    <span className="text-sm font-medium text-black">
                      Detail Categories
                    </span>
                    <p className="text-xs text-muted-foreground">
                      Detailed categories
                    </p>
                  </div>
                </div>
              </Link>
            </CollapsibleContent>
          </Collapsible>
        )}

        {/* Collapsed state - show simple nav item */}
        {isCollapsed && (
          <NavItem
            href="/admin/categories"
            icon={ListTree}
            label="Categories"
          />
        )}

        <NavItem href="/admin/inventory" icon={Warehouse} label="Inventory" />
        <NavItem href="/admin/orders" icon={ShoppingBag} label="Orders" />
        <NavItem href="/admin/coupons" icon={Ticket} label="Coupons" />
        <NavItem href="/admin/vendors" icon={Store} label="Vendors" />
      </div>

      <Separator className="my-4 mx-3 bg-border/50" />

      <div className="space-y-1 px-3">
        <h4
          className={`${isCollapsed ? "sr-only" : "px-2 text-xs text-muted-foreground tracking-wider uppercase mb-3"}`}
        >
          Customers
        </h4>
        <NavItem href="/admin/customers" icon={Users} label="Customers" />
        <NavItem href="/admin/reviews" icon={Star} label="Reviews" />
      </div>

      <Separator className="my-4 mx-3 bg-border/50" />

      <div className="space-y-1 px-3">
        <h4
          className={`${isCollapsed ? "sr-only" : "px-2 text-xs text-muted-foreground tracking-wider uppercase mb-3"}`}
        >
          Finance
        </h4>
        <NavItem
          href="/admin/finance"
          icon={DollarSign}
          label="Finance Management"
        />
        <NavItem
          href="/admin/payouts"
          icon={CreditCard}
          label="Vendor Payouts"
        />
        <NavItem
          href="/admin/commission-settings"
          icon={Percent}
          label="Commission Settings"
        />
        {/* <NavItem
          href="/admin/refunds"
          icon={RefreshCcw}
          label="Refund Management"
        /> */}
      </div>

      <Separator className="my-4 mx-3 bg-border/50" />

      <div className="space-y-1 px-3">
        <h4
          className={`${isCollapsed ? "sr-only" : "px-2 text-xs text-muted-foreground tracking-wider uppercase mb-3"}`}
        >
          Reports
        </h4>
        <NavItem
          href="/admin/analytics"
          icon={BarChart3}
          label="Reports & Analytics"
        />
        <NavItem
          href="/admin/report/allreport"
          icon={LineChart}
          label="All Reports"
        />
      </div>

      <Separator className="my-4 mx-3 bg-border/50" />

      <div className="space-y-1 px-3">
        <h4
          className={`${isCollapsed ? "sr-only" : "px-2 text-xs text-muted-foreground tracking-wider uppercase mb-3"}`}
        >
          Store Settings
        </h4>

        {/* Main Settings Link */}
        <NavItem href="/admin/settings" icon={Settings} label="All Settings" />

        {/* Settings Collapsible Menu */}
        {!isCollapsed && (
          <Collapsible open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
            <CollapsibleTrigger asChild>
              <div
                className={`flex items-center px-3 py-2 mb-1 rounded-md transition-colors cursor-pointer ${
                  isActive("/admin/settings")
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Settings className="mr-3 h-5 w-5" />
                <span className="flex-1">Settings Menu</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${isSettingsOpen ? "rotate-180" : ""}`}
                />
              </div>
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-2 ml-6">
              {/* General Settings */}
              <div className="space-y-1">
                <Link href="/admin/settings/general">
                  <div className="flex items-center px-3 py-2 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground bg-muted/50">
                    <Settings className="h-4 w-4 mr-2" />
                    <span className="text-sm font-medium">
                      General Settings
                    </span>
                  </div>
                </Link>
                <div className="ml-6 space-y-1">
                  <Link href="/admin/settings/branding">
                    <div className="flex items-center px-3 py-1 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground text-xs">
                      <Store className="h-3 w-3 mr-2" />
                      <span>Store Information</span>
                    </div>
                  </Link>
                  <Link href="/admin/settings/general/regional">
                    <div className="flex items-center px-3 py-1 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground text-xs">
                      <Globe className="h-3 w-3 mr-2" />
                      <span>Regional Settings</span>
                    </div>
                  </Link>
                  <Link href="/admin/settings/general/business-hours">
                    <div className="flex items-center px-3 py-1 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground text-xs">
                      <Activity className="h-3 w-3 mr-2" />
                      <span>Business Hours</span>
                    </div>
                  </Link>

                   <Link href="/admin/settings/general/smtp">
                    <div className="flex items-center px-3 py-1 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground text-xs">
                      <Activity className="h-3 w-3 mr-2" />
                      <span>SMTP Settings</span>
                    </div>
                  </Link>
                </div>
              </div>

              {/* Store Configuration */}
              <div className="space-y-1">
                <Link href="/admin/settings/store">
                  <div className="flex items-center px-3 py-2 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground bg-muted/50">
                    <Store className="h-4 w-4 mr-2" />
                    <span className="text-sm font-medium">
                      Store Configuration
                    </span>
                  </div>
                </Link>
                <div className="ml-6 space-y-1">
                  <Link href="/admin/settings/store/behavior">
                    <div className="flex items-center px-3 py-1 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground text-xs">
                      <Gauge className="h-3 w-3 mr-2" />
                      <span>Store Behavior</span>
                    </div>
                  </Link>
                  <Link href="/admin/settings/store/catalog">
                    <div className="flex items-center px-3 py-1 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground text-xs">
                      <ListTree className="h-3 w-3 mr-2" />
                      <span>Catalog Display</span>
                    </div>
                  </Link>
                  <Link href="/admin/settings/store/search">
                    <div className="flex items-center px-3 py-1 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground text-xs">
                      <Settings className="h-3 w-3 mr-2" />
                      <span>Search & Navigation</span>
                    </div>
                  </Link>
                   <Link href="/admin/brandmode">
                    <div className="flex items-center px-3 py-1 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground text-xs">
                      <Settings className="h-3 w-3 mr-2" />
                      <span>Brand Mode</span>
                    </div>
                  </Link>
                  <Link href="/admin/storeSetting">
                    <div className="flex items-center px-3 py-1 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground text-xs">
                      <Gauge className="h-3 w-3 mr-2" />
                      <span>Store Setting</span>
                    </div>
                  </Link>
                   <Link href="/admin/orderSetting">
                    <div className="flex items-center px-3 py-1 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground text-xs">
                      <Gauge className="h-3 w-3 mr-2" />
                      <span>Order Setting</span>
                    </div>
                  </Link>
                  
                </div>
              </div>

              {/* Products & Inventory */}
              <div className="space-y-1">
                <Link href="/admin/settings/products">
                  <div className="flex items-center px-3 py-2 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground bg-muted/50">
                    <Box className="h-4 w-4 mr-2" />
                    <span className="text-sm font-medium">
                      Products & Inventory
                    </span>
                  </div>
                </Link>
                <div className="ml-6 space-y-1">
                  <Link href="/admin/settings/products/settings">
                    <div className="flex items-center px-3 py-1 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground text-xs">
                      <Package className="h-3 w-3 mr-2" />
                      <span>Product Settings</span>
                    </div>
                  </Link>
                  <Link href="/admin/settings/products/inventory">
                    <div className="flex items-center px-3 py-1 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground text-xs">
                      <Warehouse className="h-3 w-3 mr-2" />
                      <span>Inventory Management</span>
                    </div>
                  </Link>
                  <Link href="/admin/settings/products/pricing">
                    <div className="flex items-center px-3 py-1 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground text-xs">
                      <DollarSign className="h-3 w-3 mr-2" />
                      <span>Pricing Configuration</span>
                    </div>
                  </Link>
                </div>
              </div>

              {/* Orders & Fulfillment */}
              <div className="space-y-1">
                <Link href="/admin/settings/orders">
                  <div className="flex items-center px-3 py-2 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground bg-muted/50">
                    <ShoppingCart className="h-4 w-4 mr-2" />
                    <span className="text-sm font-medium">
                      Orders & Fulfillment
                    </span>
                  </div>
                </Link>
                <div className="ml-6 space-y-1">
                  <Link href="/admin/settings/orders/processing">
                    <div className="flex items-center px-3 py-1 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground text-xs">
                      <RefreshCcw className="h-3 w-3 mr-2" />
                      <span>Order Processing</span>
                    </div>
                  </Link>
                  <Link href="/admin/settings/orders/documentation">
                    <div className="flex items-center px-3 py-1 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground text-xs">
                      <Receipt className="h-3 w-3 mr-2" />
                      <span>Documentation</span>
                    </div>
                  </Link>
                  <Link href="/admin/settings/orders/communication">
                    <div className="flex items-center px-3 py-1 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground text-xs">
                      <Megaphone className="h-3 w-3 mr-2" />
                      <span>Communication</span>
                    </div>
                  </Link>
                </div>
              </div>

              {/* Payments & Finance */}
              <div className="space-y-1">
                <Link href="/admin/settings/payment">
                  <div className="flex items-center px-3 py-2 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground bg-muted/50">
                    <CreditCard className="h-4 w-4 mr-2" />
                    <span className="text-sm font-medium">
                      Payments & Finance
                    </span>
                  </div>
                </Link>
                <div className="ml-6 space-y-1">
                  <Link href="/admin/settings/payment">
                    <div className="flex items-center px-3 py-1 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground text-xs">
                      <CreditCard className="h-3 w-3 mr-2" />
                      <span>Payment Methods</span>
                    </div>
                  </Link>
                  <Link href="/admin/finance">
                    <div className="flex items-center px-3 py-1 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground text-xs">
                      <DollarSign className="h-3 w-3 mr-2" />
                      <span>Financial Settings</span>
                    </div>
                  </Link>
                  <Link href="/admin/settings/payment/tax">
                    <div className="flex items-center px-3 py-1 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground text-xs">
                      <Receipt className="h-3 w-3 mr-2" />
                      <span>Tax Configuration</span>
                    </div>
                  </Link>
                </div>
              </div>

              {/* Shipping & Delivery */}
              <div className="space-y-1">
                <Link href="/admin/settings/shipping">
                  <div className="flex items-center px-3 py-2 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground bg-muted/50">
                    <Ship className="h-4 w-4 mr-2" />
                    <span className="text-sm font-medium">
                      Shipping & Delivery
                    </span>
                  </div>
                </Link>
                <div className="ml-6 space-y-1">
                  <Link href="/admin/settings/shipping/carriers">
                    <div className="flex items-center px-3 py-1 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground text-xs">
                      <Ship className="h-3 w-3 mr-2" />
                      <span>Carriers & Methods</span>
                    </div>
                  </Link>
                  <Link href="/admin/settings/shipping/fulfillment">
                    <div className="flex items-center px-3 py-1 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground text-xs">
                      <Package className="h-3 w-3 mr-2" />
                      <span>Fulfillment Rules</span>
                    </div>
                  </Link>
                  <Link href="/admin/settings/shipping/restrictions">
                    <div className="flex items-center px-3 py-1 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground text-xs">
                      <Shield className="h-3 w-3 mr-2" />
                      <span>Restrictions</span>
                    </div>
                  </Link>
                </div>
              </div>

              {/* Customers & Marketing */}
              <div className="space-y-1">
                <Link href="/admin/settings/marketing">
                  <div className="flex items-center px-3 py-2 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground bg-muted/50">
                    <Megaphone className="h-4 w-4 mr-2" />
                    <span className="text-sm font-medium">
                      Customers & Marketing
                    </span>
                  </div>
                </Link>
                <div className="ml-6 space-y-1">
                  <Link href="/admin/settings/marketing/customers">
                    <div className="flex items-center px-3 py-1 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground text-xs">
                      <UserCog className="h-3 w-3 mr-2" />
                      <span>Customer Management</span>
                    </div>
                  </Link>
                  <Link href="/admin/settings/marketing/tools">
                    <div className="flex items-center px-3 py-1 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground text-xs">
                      <Megaphone className="h-3 w-3 mr-2" />
                      <span>Marketing Tools</span>
                    </div>
                  </Link>
                  <Link href="/admin/settings/marketing/seo">
                    <div className="flex items-center px-3 py-1 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground text-xs">
                      <Globe className="h-3 w-3 mr-2" />
                      <span>SEO Settings</span>
                    </div>
                  </Link>
                </div>
              </div>

              {/* Security & Compliance */}
              <div className="space-y-1">
                <Link href="/admin/settings/security">
                  <div className="flex items-center px-3 py-2 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground bg-muted/50">
                    <Shield className="h-4 w-4 mr-2" />
                    <span className="text-sm font-medium">
                      Security & Compliance
                    </span>
                  </div>
                </Link>
                <div className="ml-6 space-y-1">
                  <Link href="/admin/settings/security/settings">
                    <div className="flex items-center px-3 py-1 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground text-xs">
                      <Shield className="h-3 w-3 mr-2" />
                      <span>Security Settings</span>
                    </div>
                  </Link>
                  <Link href="/admin/settings/security/privacy">
                    <div className="flex items-center px-3 py-1 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground text-xs">
                      <UserCheck className="h-3 w-3 mr-2" />
                      <span>Privacy Compliance</span>
                    </div>
                  </Link>
                  <Link href="/admin/settings/security/access">
                    <div className="flex items-center px-3 py-1 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground text-xs">
                      <Lock className="h-3 w-3 mr-2" />
                      <span>Access Control</span>
                    </div>
                  </Link>
                </div>
              </div>

              {/* Integrations & APIs */}
              <div className="space-y-1">
                <Link href="/admin/settings/integrations">
                  <div className="flex items-center px-3 py-2 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground bg-muted/50">
                    <Plug className="h-4 w-4 mr-2" />
                    <span className="text-sm font-medium">
                      Integrations & APIs
                    </span>
                  </div>
                </Link>
                <div className="ml-6 space-y-1">
                  <Link href="/admin/settings/integrations/services">
                    <div className="flex items-center px-3 py-1 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground text-xs">
                      <Plug className="h-3 w-3 mr-2" />
                      <span>Third-party Services</span>
                    </div>
                  </Link>
                  <Link href="/admin/settings/integrations/api">
                    <div className="flex items-center px-3 py-1 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground text-xs">
                      <Code className="h-3 w-3 mr-2" />
                      <span>API Configuration</span>
                    </div>
                  </Link>
                  <Link href="/admin/settings/integrations/webhooks">
                    <div className="flex items-center px-3 py-1 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground text-xs">
                      <Settings className="h-3 w-3 mr-2" />
                      <span>Webhooks</span>
                    </div>
                  </Link>
                </div>
              </div>

              {/* System & Performance */}
              <div className="space-y-1">
                <Link href="/admin/settings/system">
                  <div className="flex items-center px-3 py-2 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground bg-muted/50">
                    <Gauge className="h-4 w-4 mr-2" />
                    <span className="text-sm font-medium">
                      System & Performance
                    </span>
                  </div>
                </Link>
                <div className="ml-6 space-y-1">
                  <Link href="/admin/settings/system/performance">
                    <div className="flex items-center px-3 py-1 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground text-xs">
                      <Gauge className="h-3 w-3 mr-2" />
                      <span>Performance Settings</span>
                    </div>
                  </Link>
                  <Link href="/admin/settings/system/monitoring">
                    <div className="flex items-center px-3 py-1 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground text-xs">
                      <Activity className="h-3 w-3 mr-2" />
                      <span>Monitoring</span>
                    </div>
                  </Link>
                  <Link href="/admin/settings/system/maintenance">
                    <div className="flex items-center px-3 py-1 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground text-xs">
                      <RefreshCcw className="h-3 w-3 mr-2" />
                      <span>Maintenance</span>
                    </div>
                  </Link>
                </div>
              </div>

              {/* Advanced Settings */}
              <div className="space-y-1">
                <Link href="/admin/settings/advanced">
                  <div className="flex items-center px-3 py-2 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground bg-muted/50">
                    <Code className="h-4 w-4 mr-2" />
                    <span className="text-sm font-medium">
                      Advanced Settings
                    </span>
                  </div>
                </Link>
                <div className="ml-6 space-y-1">
                  <Link href="/admin/settings/advanced/developer">
                    <div className="flex items-center px-3 py-1 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground text-xs">
                      <Code className="h-3 w-3 mr-2" />
                      <span>Developer Tools</span>
                    </div>
                  </Link>
                  <Link href="/admin/settings/advanced/multistore">
                    <div className="flex items-center px-3 py-1 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground text-xs">
                      <Store className="h-3 w-3 mr-2" />
                      <span>Multi-store Management</span>
                    </div>
                  </Link>
                  <Link href="/admin/settings/advanced/custom">
                    <div className="flex items-center px-3 py-1 rounded-md transition-colors text-muted-foreground hover:bg-muted hover:text-foreground text-xs">
                      <Settings className="h-3 w-3 mr-2" />
                      <span>Custom Configuration</span>
                    </div>
                  </Link>
                </div>
              </div>
            </CollapsibleContent>
          </Collapsible>
        )}

        {/* Collapsed state - show simple nav item */}
        {isCollapsed && (
          <NavItem
            href="/admin/settings/general"
            icon={Settings}
            label="Settings"
          />
        )}
      </div>

      <Separator className="my-4 mx-3 bg-border/50" />

      <div className="space-y-1 px-3">
        <h4
          className={`${isCollapsed ? "sr-only" : "px-2 text-xs text-muted-foreground tracking-wider uppercase mb-3"}`}
        >
          Support
        </h4>
        <NavItem href="/admin/support" icon={LifeBuoy} label="Support Module" />
      </div>
    </div>
  );
};

export default AdminLayout;
