import React from "react";
import { ShoppingCart } from "lucide-react";
import ComingSoon from "@/components/coming-soon";

const OrdersFulfillment = () => {
  return (
    <ComingSoon
      title="Orders & Fulfillment"
      description="Configure order processing, documentation, and customer communication"
      icon={<ShoppingCart className="h-6 w-6 text-orange-600" />}
      category="Orders & Fulfillment"
      expectedFeatures={[
        "Order processing workflows",
        "Order status management",
        "Fulfillment automation",
        "Order documentation templates",
        "Invoice and receipt settings",
        "Customer notification preferences",
        "Return and refund policies",
        "Order tracking configuration",
        "Multi-vendor order handling",
        "Order priority settings"
      ]}
    />
  );
};

export default OrdersFulfillment;