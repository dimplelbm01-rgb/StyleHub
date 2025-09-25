import React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { 
  Settings, 
  Store,
  Globe,
  Clock,
  ArrowRight,
  ArrowLeft
} from "lucide-react";

const GeneralSettings = () => {
  const settingsCategories = [
    {
      title: "Store Information",
      description: "Manage your store's basic information, branding, and social media links",
      icon: <Store className="h-5 w-5" />,
      path: "/admin/settings/branding",
      color: "bg-blue-500",
      status: "Active"
    },
    {
      title: "Regional Settings",
      description: "Configure regional preferences, currency, timezone, and localization",
      icon: <Globe className="h-5 w-5" />,
      path: "/admin/settings/general/regional",
      color: "bg-green-500",
      status: "Active"
    },
    {
      title: "Business Hours",
      description: "Set your store's operating hours, holidays, and special schedules",
      icon: <Clock className="h-5 w-5" />,
      path: "/admin/settings/general/business-hours",
      color: "bg-purple-500",
      status: "Active"
    },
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
          <Settings className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold tracking-tight">General Settings</h1>
            <p className="text-muted-foreground">
              Configure your store's basic information and regional preferences
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
        {settingsCategories.map((category) => (
          <Card key={category.path} className="hover:shadow-lg transition-shadow h-full">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className={`p-3 rounded-lg text-white ${category.color}`}>
                  {category.icon}
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-green-600">
                    {category.status}
                  </Badge>
                  <Link href={category.path}>
                    <Button variant="ghost" size="sm" className="p-1">
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>
              <Link href={category.path}>
                <CardTitle className="mt-4 cursor-pointer hover:text-primary transition-colors">
                  {category.title}
                </CardTitle>
              </Link>
              <CardDescription>{category.description}</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <Link href={category.path}>
                <Button variant="outline" className="w-full">
                  Configure {category.title}
                </Button>
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Quick Overview</CardTitle>
          <CardDescription>
            General settings help you establish your store's identity and configure basic operational preferences.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <Store className="h-8 w-8 mx-auto text-blue-600 mb-2" />
              <h3 className="font-semibold text-blue-900">Store Identity</h3>
              <p className="text-sm text-blue-700">Brand your store with logos and information</p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <Globe className="h-8 w-8 mx-auto text-green-600 mb-2" />
              <h3 className="font-semibold text-green-900">Regional Settings</h3>
              <p className="text-sm text-green-700">Localize currency, timezone, and formats</p>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <Clock className="h-8 w-8 mx-auto text-purple-600 mb-2" />
              <h3 className="font-semibold text-purple-900">Business Hours</h3>
              <p className="text-sm text-purple-700">Set operating hours and holiday schedules</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default GeneralSettings;