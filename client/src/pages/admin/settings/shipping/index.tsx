import React from "react";
import { Ship } from "lucide-react";
import ComingSoon from "@/components/coming-soon";

const ShippingDelivery = () => {
  return (
    <ComingSoon
      title="Shipping & Delivery"
      description="Manage shipping carriers, delivery options, and fulfillment rules"
      icon={<Ship className="h-6 w-6 text-orange-600" />}
      category="Shipping & Delivery"
      expectedFeatures={[
        "Shipping carrier integration",
        "Delivery method configuration",
        "Shipping rate calculation",
        "Fulfillment center management",
        "Delivery zone settings",
        "Shipping restrictions and rules",
        "Express delivery options",
        "International shipping settings",
        "Package tracking integration",
        "Delivery confirmation settings"
      ]}
    />
  );
};

export default ShippingDelivery;