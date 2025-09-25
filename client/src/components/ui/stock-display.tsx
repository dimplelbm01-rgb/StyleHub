import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface StockDisplayProps {
  stockInfo?: {
    totalStock: number;
    availableStock: number;
    hasVariants: boolean;
    variants: Array<{
      id: number;
      name: string;
      size?: string | null;
      color?: string | null;
      price?: number | null;
      stock: number;
      sku?: string | null;
      isActive: boolean;
    }>;
  };
  displayStock?: number;
  inStock?: boolean;
  hasVariants?: boolean;
  className?: string;
  showDetails?: boolean;
}

export function StockDisplay({
  stockInfo,
  displayStock,
  inStock,
  hasVariants,
  className,
  showDetails = false
}: StockDisplayProps) {
  const availableStock = stockInfo?.availableStock ?? displayStock ?? 0;
  const isInStock = inStock ?? availableStock > 0;
  const hasVars = hasVariants ?? stockInfo?.hasVariants ?? false;

  const getStockStatus = () => {
    if (!isInStock) return { text: "Out of Stock", variant: "destructive" as const };
    if (availableStock <= 5) return { text: "Low Stock", variant: "warning" as const };
    return { text: "In Stock", variant: "success" as const };
  };

  const status = getStockStatus();

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center gap-2 mb-4">
        <Badge variant={status.variant} className="text-xs">
          {status.text}
        </Badge>
        {isInStock && (
          <span className="text-sm text-muted-foreground">
            {availableStock} {hasVars ? "total" : ""} available
          </span>
        )}
      </div>

      {showDetails && stockInfo && hasVars && stockInfo.variants.length > 0 && (
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground font-medium">Stock by variant:</p>
          <div className="grid grid-cols-1 gap-1">
            {stockInfo.variants
              .filter(variant => variant.isActive)
              .map((variant) => (
                <div key={variant.id} className="flex justify-between text-xs">
                  <span className="text-muted-foreground">
                    {variant.name}
                    {variant.size && ` - ${variant.size}`}
                    {variant.color && ` - ${variant.color}`}
                  </span>
                  <span className={cn(
                    "font-medium",
                    variant.stock <= 0 ? "text-destructive" :
                      variant.stock <= 5 ? "text-orange-600" : "text-green-600"
                  )}>
                    {variant.stock}
                  </span>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}