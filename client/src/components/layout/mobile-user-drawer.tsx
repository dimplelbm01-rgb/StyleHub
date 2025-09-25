import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useSiteConfig } from "@/hooks/use-site-config";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { getInitials } from "@/lib/utils";
import { ModeToggle } from "@/components/mode-toggle";
import {
  Menu,
  User,
  Heart,
  ShoppingBag,
  LogOut,
  Settings,
  Store,
  Package,
  Star,
  HelpCircle,
  Gift,
  CreditCard,
  MapPin,
  Bell,
  Shield,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Cart } from "@/lib/types";
import { getQueryFn } from "@/lib/queryClient";
import { useSheetContext } from "@/contexts/sheet-context";

const MobileUserDrawer: React.FC = () => {
  const [location, navigate] = useLocation();
  const { user, logoutMutation } = useAuth();
  const { config } = useSiteConfig();
  const { isSheetOpen, openSheet, closeSheet } = useSheetContext();
  const DRAWER_ID = "mobile-user-drawer";
  const isOpen = isSheetOpen(DRAWER_ID);
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);

  // Fetch cart for customers
  const { data: cart } = useQuery<Cart>({
    queryKey: ["/api/cart"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });

  const cartItemsCount =
    cart?.items.reduce((total, item) => total + item.quantity, 0) || 0;

  const handleLogout = () => {
    setIsLogoutDialogOpen(true);
  };

  const confirmLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        navigate("/");
        closeSheet(DRAWER_ID);
        setIsLogoutDialogOpen(false);
      },
    });
  };

  const handleLinkClick = () => {
    closeSheet(DRAWER_ID);
  };

  const isActive = (path: string) => {
    return location.startsWith(path);
  };

  const DrawerContent = () => (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b bg-primary/5">
        <div className="flex items-center space-x-3">
          <Link
            href="/"
            className="flex items-center space-x-2"
            onClick={handleLinkClick}
          >
            {config?.siteLogo ? (
              <img
                src={config.siteLogo}
                className="h-8 w-auto object-contain"
                alt="Site Logo"
              />
            ) : (
              <Store className="h-8 w-8 text-primary" />
            )}
            <span className="text-lg font-bold text-primary">
              {config?.siteName || "StyleHub"}
            </span>
          </Link>
        </div>
      </div>

      {/* User Profile Section */}
      <div className="p-4 border-b">
        {user ? (
          <div className="flex items-center space-x-3">
            <Avatar className="h-12 w-12">
              <AvatarFallback className="bg-primary text-white">
                {getInitials(user.firstName || "", user.lastName || "")}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">
                Welcome back, {user.firstName || user.username}!
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {user.email}
              </p>
            </div>
          </div>
        ) : (
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-3">
              Sign in to access your account
            </p>
            <Link href="/auth">
              <Button className="w-full" onClick={handleLinkClick}>
                <User className="h-4 w-4 mr-2" />
                Sign In / Register
              </Button>
            </Link>
          </div>
        )}
      </div>

      {/* Main Navigation */}
      <ScrollArea className="flex-1 p-2">
        <div className="space-y-1">
          {/* Shopping Section */}
          <div className="py-2">
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium px-3 pb-2">
              Shopping
            </p>
            <Link href="/products">
              <div
                className="flex items-center space-x-3 px-3 py-3 rounded-lg hover:bg-muted transition-colors"
                onClick={handleLinkClick}
              >
                <Package className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">Browse Products</span>
              </div>
            </Link>
            <Link href="/cart">
              <div
                className="flex items-center space-x-3 px-3 py-3 rounded-lg hover:bg-muted transition-colors"
                onClick={handleLinkClick}
              >
                <ShoppingBag className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">Shopping Cart</span>
                {cartItemsCount > 0 && (
                  <span className="bg-primary text-primary-foreground text-xs px-2 py-1 rounded-full ml-auto">
                    {cartItemsCount}
                  </span>
                )}
              </div>
            </Link>
            <Link href="/wishlist">
              <div
                className="flex items-center space-x-3 px-3 py-3 rounded-lg hover:bg-muted transition-colors"
                onClick={handleLinkClick}
              >
                <Heart className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">Wishlist</span>
              </div>
            </Link>
            <div className="p-4 border-t space-y-3">
              {/* Theme Toggle */}
              {/* <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Theme</span>
                <ModeToggle />
              </div> */}
            </div>
          </div>
        </div>
      </ScrollArea>

      {/* Footer */}
      <div className="p-4 border-t space-y-3">
        {/* Logout Button */}
        {user && (
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </Button>
        )}
      </div>
    </div>
  );

  return (
    <div className="lg:hidden">
      <Sheet
        open={isOpen}
        onOpenChange={(open) =>
          open ? openSheet(DRAWER_ID) : closeSheet(DRAWER_ID)
        }
      >
        <SheetTrigger asChild>
          <Button variant="outline" size="icon" className="h-8 w-8">
            <Menu className="h-4 w-4" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="p-0 w-80">
          <DrawerContent />
        </SheetContent>
      </Sheet>

      {/* Logout Confirmation Dialog */}
      <AlertDialog open={isLogoutDialogOpen} onOpenChange={setIsLogoutDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Logout</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to log out? You will need to sign in again to access your account.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmLogout}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {logoutMutation.isPending ? "Logging out..." : "Logout"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default MobileUserDrawer;
