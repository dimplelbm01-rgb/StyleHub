import React from "react";
import { Link } from "wouter";
import { Box, Package, Warehouse, DollarSign, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const ProductsInventory = () => {
  const productSettings = [
    {
      title: "Product Settings",
      description: "Configure product display, variants, reviews, and SEO settings",
      icon: <Package className="h-6 w-6" />,
      path: "/admin/settings/products/settings",
      color: "bg-blue-500"
    },
    {
      title: "Inventory Management", 
      description: "Stock tracking, low stock alerts, and backorder settings",
      icon: <Warehouse className="h-6 w-6" />,
      path: "/admin/inventory",
      color: "bg-green-500"
    },
    {
      title: "Pricing Configuration",
      description: "Currency settings, tax rates, and pricing rules",
      icon: <DollarSign className="h-6 w-6" />,
      path: "/admin/settings/general/regional", 
      color: "bg-orange-500"
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/settings">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Settings
          </Button>
        </Link>
        <div className="flex items-center gap-3">
          <Box className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Products & Inventory</h1>
            <p className="text-muted-foreground">
              Configure product settings, inventory management, and pricing
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {productSettings.map((setting) => (
          <Link key={setting.path} href={setting.path}>
            <Card className="cursor-pointer transition-all hover:shadow-md hover:scale-105">
              <CardHeader className="pb-3">
                <div className={`w-12 h-12 rounded-lg ${setting.color} flex items-center justify-center text-white mb-3`}>
                  {setting.icon}
                </div>
                <CardTitle className="text-lg">{setting.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-sm">
                  {setting.description}
                </CardDescription>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default ProductsInventory;