import React from 'react';
import { Link, useLocation } from 'wouter';
import { useAuth } from '@/hooks/use-auth';
import { useSiteConfig } from '@/hooks/use-site-config';
import {
  LayoutDashboard,
  ShoppingBag,
  PackageCheck,
  Users,
  Star,
  Truck,
  Settings,
  LogOut,
  Percent
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export function SimpleSidebar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const { config } = useSiteConfig();

  const handleLogout = async () => {
    await logout();
  };

  const isActive = (path: string) => {
    return location === path || location.startsWith(`${path}/`);
  };

  const navItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Products', path: '/admin/products', icon: ShoppingBag },
    { name: 'Orders', path: '/admin/orders', icon: PackageCheck },
    { name: 'Customers', path: '/admin/customers', icon: Users },
    { name: 'Users', path: '/admin/users', icon: Users },
    { name: 'Commission Settings', path: '/admin/commission-settings', icon: Percent },
    { name: 'Reviews', path: '/admin/reviews', icon: Star },
    { name: 'Shipping', path: '/admin/shipping', icon: Truck },
    { name: 'Settings', path: '/admin/settings', icon: Settings }
  ];

  return (
    <div className="w-64 bg-neutral-900 text-white h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-neutral-800">
        <Link href="/">
          <h1 className="text-xl font-bold" id="admin-panel-name">{config?.adminPanelName || "StyleHub Admin"}</h1>
        </Link>
      </div>

      {/* User Profile */}
      {user && (
        <div className="p-4 border-b border-neutral-800">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
              <span className="text-sm font-medium">{user.username?.[0]?.toUpperCase()}</span>
            </div>
            <div>
              <p className="text-sm font-medium">{user.username}</p>
              <p className="text-xs text-neutral-400">Administrator</p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="flex-1 p-4">
        <nav className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.path} href={item.path}>
                <Button
                  variant="ghost"
                  className={`w-full justify-start h-12 ${
                    isActive(item.path) 
                      ? 'bg-blue-600 text-white' 
                      : 'text-neutral-300 bg-neutral-800 text-white'
                  }`}
                >
                  <Icon className="h-5 w-5 mr-3" />
                  {item.name}
                </Button>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-neutral-800">
        <Button
          variant="ghost"
          className="w-full justify-start h-12 text-red-400 bg-red-900/20 text-red-300"
          onClick={handleLogout}
        >
          <LogOut className="h-5 w-5 mr-3" />
          Logout
        </Button>
      </div>
    </div>
  );
}