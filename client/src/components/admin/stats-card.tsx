import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const statsCardVariants = cva(
  "rounded-lg shadow-md p-6",
  {
    variants: {
      variant: {
        default: "bg-white",
        primary: "bg-primary text-white",
        secondary: "bg-secondary text-white",
        accent: "bg-accent text-accent-foreground",
        info: "bg-blue-50 text-blue-700",
        success: "bg-green-50 text-green-700",
        warning: "bg-yellow-50 text-yellow-700",
        danger: "bg-red-50 text-red-700",
      }
    },
    defaultVariants: {
      variant: "default"
    }
  }
);

export interface StatsCardProps extends VariantProps<typeof statsCardVariants> {
  title: string;
  value: string | number;
  icon?: React.ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  subtitle?: string;
}

const StatsCard: React.FC<StatsCardProps> = ({ 
  title, 
  value, 
  icon,
  trend,
  subtitle,
  variant 
}) => {
  return (
    <Card className={cn(statsCardVariants({ variant }))}>
      <CardContent className="p-0">
        <div className="flex items-center justify-between">
          <div>
            <p className={cn(
              "text-sm font-medium", 
              variant && variant !== 'default' ? "" : "text-gray-500"
            )}>
              {title}
            </p>
            <h3 className="text-2xl font-bold mt-1">{value}</h3>
            
            {trend && (
              <div className="flex items-center mt-2">
                <span className={trend.isPositive ? "text-green-500" : "text-red-500"}>
                  {trend.isPositive ? "↑" : "↓"} {trend.value}%
                </span>
                <span className={cn(
                  "text-xs ml-1",
                  variant && variant !== 'default' ? "text-white/70" : "text-gray-500"
                )}>
                  vs last month
                </span>
              </div>
            )}
            
            {subtitle && (
              <p className={cn(
                "text-xs mt-2",
                variant && variant !== 'default' ? "text-white/70" : "text-gray-500"
              )}>
                {subtitle}
              </p>
            )}
          </div>
          
          {icon && (
            <div className={cn(
              "w-12 h-12 rounded-full flex items-center justify-center",
              variant === 'default' ? "bg-gray-100" : "bg-white/20"
            )}>
              {icon}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default StatsCard;
