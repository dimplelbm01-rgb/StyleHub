import React from "react";
import { Shield } from "lucide-react";
import ComingSoon from "@/components/coming-soon";

const SecurityCompliance = () => {
  return (
    <ComingSoon
      title="Security & Compliance"
      description="Configure security settings, privacy compliance, and access controls"
      icon={<Shield className="h-6 w-6 text-orange-600" />}
      category="Security & Compliance"
      expectedFeatures={[
        "User authentication settings",
        "Two-factor authentication",
        "Password security policies",
        "GDPR compliance tools",
        "Privacy policy management",
        "Cookie consent configuration",
        "Data retention policies",
        "Access control management",
        "Security audit logging",
        "Fraud detection settings"
      ]}
    />
  );
};

export default SecurityCompliance;