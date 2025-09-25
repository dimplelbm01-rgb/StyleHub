import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  Package,
  Truck,
  Settings,
  BarChart3,
  FileText,
  MapPin,
  Clock,
  Shield,
  Calculator,
  Users,
  Bell,
  Archive,
  Menu,
  X
} from "lucide-react";

interface ShippingSidebarProps {
  className?: string;
}

const ShippingSidebar: React.FC<ShippingSidebarProps> = ({ className }) => {
  const [location] = useLocation();

  const navigationItems = [
    {
      title: "Overview",
      href: "/vendor/shipping",
      icon: BarChart3,
      description: "Shipping dashboard and analytics"
    },
    {
      title: "Active Orders",
      href: "/vendor/shipping/orders",
      icon: Package,
      description: "Orders ready for shipping"
    },
    {
      title: "Shipments",
      href: "/vendor/shipping/shipments",
      icon: Truck,
      description: "Track and manage shipments"
    },
    {
      title: "Shipping Labels",
      href: "/vendor/shipping/labels",
      icon: FileText,
      description: "Generate and print labels"
    },
    {
      title: "Delivery Tracking",
      href: "/vendor/shipping/tracking",
      icon: MapPin,
      description: "Real-time delivery tracking"
    },
    {
      title: "Returns & Exchanges",
      href: "/vendor/shipping/returns",
      icon: Archive,
      description: "Handle return requests"
    },
    {
      title: "Shipping Rates",
      href: "/vendor/shipping/rates",
      icon: Calculator,
      description: "Calculate shipping costs"
    },
    {
      title: "Delivery Schedule",
      href: "/vendor/shipping/schedule",
      icon: Clock,
      description: "Manage delivery timeframes"
    },
    {
      title: "Shipping Zones",
      href: "/vendor/shipping/zones",
      icon: MapPin,
      description: "Configure delivery areas"
    },
    {
      title: "Carrier Management",
      href: "/vendor/shipping/carriers",
      icon: Shield,
      description: "Manage shipping partners"
    },
    {
      title: "Customer Notifications",
      href: "/vendor/shipping/notifications",
      icon: Bell,
      description: "Shipping alerts and updates"
    },
    {
      title: "Address Book",
      href: "/vendor/shipping/addresses",
      icon: Users,
      description: "Manage shipping addresses"
    },
    {
      title: "Settings",
      href: "/vendor/shipping/settings",
      icon: Settings,
      description: "Shipping preferences and config"
    }
  ];

  return (
    <div className={cn("w-64 bg-white border-r border-gray-200 h-full overflow-y-auto", className)}>
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <Truck className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Shipping Hub</h2>
            <p className="text-sm text-gray-500">Manage your deliveries</p>
          </div>
        </div>
      </div>

      <nav className="p-4 space-y-1">
        {navigationItems.map((item) => {
          const isActive = location === item.href || location.startsWith(item.href + "/");
          const Icon = item.icon;
          
          return (
            <Link key={item.href} href={item.href}>
              <div
                className={cn(
                  "group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors",
                  isActive
                    ? "bg-blue-50 text-blue-700 border-r-2 border-blue-700"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                )}
              >
                <Icon
                  className={cn(
                    "mr-3 h-5 w-5 flex-shrink-0",
                    isActive ? "text-blue-700" : "text-gray-400 group-hover:text-gray-500"
                  )}
                />
                <div className="flex-1">
                  <div className="font-medium">{item.title}</div>
                  <div className="text-xs text-gray-400 mt-0.5 hidden group-hover:block">
                    {item.description}
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Quick Stats */}
      <div className="p-4 border-t border-gray-200 mt-auto">
        <div className="bg-gray-50 rounded-lg p-3">
          <h4 className="text-sm font-medium text-gray-900 mb-2">Quick Stats</h4>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-gray-500">Pending Shipments</span>
              <span className="font-medium text-orange-600">3</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">In Transit</span>
              <span className="font-medium text-blue-600">12</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Delivered Today</span>
              <span className="font-medium text-green-600">8</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShippingSidebar;