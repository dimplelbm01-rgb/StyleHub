import React from "react";
import MetricCard from "@/components/ui/metric-card";
import { 
  ShoppingCart, 
  DollarSign, 
  Users, 
  Package, 
  TrendingUp,
  Eye,
  Star,
  RefreshCw
} from "lucide-react";
import { useRegional } from "@/contexts/regional-context";

const DashboardMetrics: React.FC = () => {
  const { formatCurrency } = useRegional();

  const metrics = [
    {
      label: "Total Revenue",
      value: formatCurrency(124592),
      change: {
        value: "12.5%",
        type: "positive" as const,
        label: "from last month"
      },
      variant: "primary" as const,
      size: "large" as const,
      icon: <DollarSign className="w-5 h-5" />
    },
    {
      label: "Total Orders",
      value: 1847,
      change: {
        value: "8.3%",
        type: "positive" as const,
        label: "from last month"
      },
      variant: "success" as const,
      size: "large" as const,
      icon: <ShoppingCart className="w-5 h-5" />
    },
    {
      label: "New Customers",
      value: 293,
      change: {
        value: "15.2%",
        type: "positive" as const,
        label: "from last month"
      },
      variant: "default" as const,
      icon: <Users className="w-5 h-5" />
    },
    {
      label: "Products Sold",
      value: "3,247",
      change: {
        value: "4.1%",
        type: "positive" as const,
        label: "from last month"
      },
      variant: "default" as const,
      icon: <Package className="w-5 h-5" />
    },
    {
      label: "Page Views",
      value: "89,432",
      change: {
        value: "2.8%",
        type: "negative" as const,
        label: "from last week"
      },
      variant: "default" as const,
      size: "compact" as const,
      icon: <Eye className="w-4 h-4" />
    },
    {
      label: "Conversion Rate",
      value: "3.4%",
      change: {
        value: "0.8%",
        type: "positive" as const,
        label: "from last month"
      },
      variant: "success" as const,
      size: "compact" as const,
      icon: <TrendingUp className="w-4 h-4" />
    },
    {
      label: "Avg. Order Value",
      value: formatCurrency(67.52),
      change: {
        value: "0%",
        type: "neutral" as const,
        label: "no change"
      },
      variant: "default" as const,
      size: "compact" as const,
      icon: <DollarSign className="w-4 h-4" />
    },
    {
      label: "Customer Rating",
      value: "4.8",
      change: {
        value: "0.2",
        type: "positive" as const,
        label: "from last month"
      },
      variant: "warning" as const,
      size: "compact" as const,
      icon: <Star className="w-4 h-4" />
    }
  ];

  return (
    <div className="admin-section">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="admin-section-header">Overview</h2>
          <p className="text-body-small text-text-secondary mt-1">
            Key performance metrics for your store
          </p>
        </div>
        <button className="admin-button inline-flex items-center gap-2 px-3 py-2 bg-bg-secondary border border-gray-300 rounded-md hover:bg-bg-hover transition-colors">
          <RefreshCw className="w-4 h-4" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Large Metrics Row */}
      <div className="grid gap-4 md:grid-cols-2 mb-6">
        {metrics.slice(0, 2).map((metric, index) => (
          <MetricCard
            key={index}
            label={metric.label}
            value={metric.value}
            change={metric.change}
            variant={metric.variant}
            size={metric.size}
            icon={metric.icon}
          />
        ))}
      </div>

      {/* Standard Metrics Row */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
        {metrics.slice(2, 4).map((metric, index) => (
          <MetricCard
            key={index + 2}
            label={metric.label}
            value={metric.value}
            change={metric.change}
            variant={metric.variant}
            size={metric.size}
            icon={metric.icon}
          />
        ))}
      </div>

      {/* Compact Metrics Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.slice(4).map((metric, index) => (
          <MetricCard
            key={index + 4}
            label={metric.label}
            value={metric.value}
            change={metric.change}
            variant={metric.variant}
            size={metric.size}
            icon={metric.icon}
          />
        ))}
      </div>
    </div>
  );
};

export default DashboardMetrics;