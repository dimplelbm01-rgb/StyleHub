import React from "react";
import { Card } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

export interface MetricCardProps {
  label: string;
  value: string | number;
  change?: {
    value: string | number;
    type: "positive" | "negative" | "neutral";
    label?: string;
  };
  variant?: "default" | "primary" | "success" | "warning" | "error";
  size?: "default" | "large" | "compact";
  icon?: React.ReactNode;
  className?: string;
}

const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  change,
  variant = "default",
  size = "default",
  icon,
  className = "",
}) => {
  const getVariantClasses = () => {
    switch (variant) {
      case "primary":
        return "metric-card primary";
      case "success":
        return "metric-card success";
      case "warning":
        return "metric-card warning";
      case "error":
        return "metric-card error";
      default:
        return "metric-card";
    }
  };

  const getSizeClasses = () => {
    switch (size) {
      case "large":
        return "metric-large";
      case "compact":
        return "metric-compact";
      default:
        return "";
    }
  };

  const getChangeIcon = () => {
    if (!change) return null;
    
    switch (change.type) {
      case "positive":
        return <TrendingUp className="w-3 h-3" />;
      case "negative":
        return <TrendingDown className="w-3 h-3" />;
      default:
        return <Minus className="w-3 h-3" />;
    }
  };

  const formatValue = (val: string | number) => {
    if (typeof val === "number") {
      return val.toLocaleString();
    }
    return val;
  };

  return (
    <Card className={`${getVariantClasses()} ${getSizeClasses()} ${className}`}>
      <div className="flex items-start justify-between mb-2">
        <div className="metric-label">{label}</div>
        {icon && (
          <div className="text-text-tertiary">
            {icon}
          </div>
        )}
      </div>
      
      <div className="metric-value">
        {formatValue(value)}
      </div>
      
      {change && (
        <div className={`metric-change ${change.type}`}>
          {getChangeIcon()}
          <span>
            {typeof change.value === "number" && change.value > 0 && change.type === "positive" ? "+" : ""}
            {formatValue(change.value)}
            {change.label && (
              <span className="ml-1 text-text-tertiary">
                {change.label}
              </span>
            )}
          </span>
        </div>
      )}
    </Card>
  );
};

export default MetricCard;