import React from "react";
import { Megaphone } from "lucide-react";
import ComingSoon from "@/components/coming-soon";

const CustomersMarketing = () => {
  return (
    <ComingSoon
      title="Customers & Marketing"
      description="Manage customer relationships, marketing campaigns, and SEO optimization"
      icon={<Megaphone className="h-6 w-6 text-orange-600" />}
      category="Customers & Marketing"
      expectedFeatures={[
        "Customer segmentation tools",
        "Email marketing campaigns",
        "Loyalty program management",
        "Promotional discount settings",
        "SEO meta tags and optimization",
        "Social media integration",
        "Customer review management",
        "Newsletter subscription settings",
        "Referral program configuration",
        "Marketing analytics tracking"
      ]}
    />
  );
};

export default CustomersMarketing;