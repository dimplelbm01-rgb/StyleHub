import React from "react";
import { Plug } from "lucide-react";
import ComingSoon from "@/components/coming-soon";

const IntegrationsAPIs = () => {
  return (
    <ComingSoon
      title="Integrations & APIs"
      description="Manage third-party services, API configurations, and webhook settings"
      icon={<Plug className="h-6 w-6 text-orange-600" />}
      category="Integrations & APIs"
      expectedFeatures={[
        "Third-party service connections",
        "API key management",
        "Webhook configuration",
        "External app integrations",
        "CRM system connections",
        "Analytics platform setup",
        "Social media API integration",
        "Payment gateway APIs",
        "Shipping carrier APIs",
        "Inventory sync settings"
      ]}
    />
  );
};

export default IntegrationsAPIs;