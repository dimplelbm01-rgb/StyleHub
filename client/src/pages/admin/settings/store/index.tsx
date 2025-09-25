import React from "react";
import { Store } from "lucide-react";
import ComingSoon from "@/components/coming-soon";

const StoreConfiguration = () => {
  return (
    <ComingSoon
      title="Store Configuration"
      description="Configure your store behavior, catalog display, and navigation settings"
      icon={<Store className="h-6 w-6 text-orange-600" />}
      category="Store Configuration"
      expectedFeatures={[
        "Store behavior settings",
        "Catalog display options",
        "Product sorting preferences",
        "Search functionality configuration",
        "Navigation menu management",
        "Store layout customization",
        "Customer experience settings",
        "Product recommendation engine",
        "Wishlist and favorites options"
      ]}
    />
  );
};

export default StoreConfiguration;