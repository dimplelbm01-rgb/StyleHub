import React from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useCart } from "@/hooks/use-cart-context";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  Home,
  Grid3X3,
  ShoppingCart,
  User,
  Menu,
} from "lucide-react";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  requiresAuth?: boolean;
}

const navItems: NavItem[] = [
  {
    href: "/",
    label: "Home",
    icon: Home,
  },
  {
    href: "/categories",
    label: "Categories",
    icon: Grid3X3,
  },
  {
    href: "/cart",
    label: "Cart",
    icon: ShoppingCart,
  },
  {
    href: "/account",
    label: "Account",
    icon: User,
    requiresAuth: true,
  },
];

export const MobileBottomNav = () => {
  const [location] = useLocation();
  const { user } = useAuth();
  const { totalItems } = useCart();

  // Don't show bottom nav on admin or vendor routes
  if (location.startsWith('/admin') || location.startsWith('/vendor')) {
    return null;
  }

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 shadow-lg">
      <div className="flex items-center justify-around py-2 px-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.href || 
            (item.href === "/categories" && (location.startsWith("/category") || location === "/products"));
          
          // Handle auth-required items
          const href = item.requiresAuth && !user ? "/auth" : item.href;
          
          return (
            <Link
              key={item.href}
              href={href}
              className={cn(
                "flex flex-col items-center justify-center py-2 px-3 rounded-lg transition-colors min-w-[60px]",
                isActive
                  ? "text-primary bg-primary/10"
                  : "text-gray-600 hover:text-primary hover:bg-primary/5"
              )}
            >
              <div className="relative">
                <Icon className="h-5 w-5 mb-1" />
                {item.label === "Cart" && totalItems > 0 && (
                  <Badge
                    variant="destructive"
                    className="absolute -top-2 -right-2 h-4 w-4 flex items-center justify-center p-0 text-xs"
                  >
                    {totalItems}
                  </Badge>
                )}
              </div>
              <span className="text-xs font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};