
import React, { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { queryClient } from "@/lib/queryClient";
import { toast } from "@/hooks/use-toast";
import { Plus, Minus, Package, AlertTriangle } from "lucide-react";

interface StockMovementModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  inventoryId: number | null;
  currentStock: number;
  productName: string;
  sku: string;
  vendorName: string;
  productId?: number;
  onSuccess?: () => void;
}

interface ProductVariant {
  id: number;
  name: string;
  color?: string;
  size?: string;
  stock: number;
  sku?: string;
  price?: number;
  isActive: boolean;
}

interface VariantStockUpdate {
  variantId: number;
  quantity: number;
  operation: 'add' | 'subtract' | 'set';
}

export const StockMovementModal: React.FC<StockMovementModalProps> = ({
  open,
  onOpenChange,
  inventoryId,
  currentStock,
  productName,
  sku,
  vendorName,
  productId,
  onSuccess,
}) => {
  const [movementType, setMovementType] = useState<"add" | "subtract" | "set">("add");
  const [quantity, setQuantity] = useState<number>(0);
  const [reason, setReason] = useState<string>("");
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [variantUpdates, setVariantUpdates] = useState<Record<number, VariantStockUpdate>>({});
  const [updateMode, setUpdateMode] = useState<"simple" | "variant">("simple");
  const [isLoadingVariants, setIsLoadingVariants] = useState(false);

  // Fetch product variants when modal opens
  useEffect(() => {
    if (open && productId) {
      fetchProductVariants();
    }
  }, [open, productId]);

  const fetchProductVariants = async () => {
    if (!productId) return;
    
    setIsLoadingVariants(true);
    try {
      const response = await fetch(`/api/products/${productId}/variants`);
      if (response.ok) {
        const variantData = await response.json();
        if (variantData && Array.isArray(variantData) && variantData.length > 0) {
          const activeVariants = variantData.filter(v => v.isActive !== false);
          setVariants(activeVariants);
          setUpdateMode("variant");
          
          // Initialize variant updates
          const initialUpdates: Record<number, VariantStockUpdate> = {};
          activeVariants.forEach(variant => {
            initialUpdates[variant.id] = {
              variantId: variant.id,
              quantity: 0,
              operation: 'add'
            };
          });
          setVariantUpdates(initialUpdates);
        } else {
          setVariants([]);
          setUpdateMode("simple");
        }
      } else {
        setVariants([]);
        setUpdateMode("simple");
      }
    } catch (error) {
      console.error("Error fetching variants:", error);
      setVariants([]);
      setUpdateMode("simple");
    } finally {
      setIsLoadingVariants(false);
    }
  };

  // Reset form when modal closes
  useEffect(() => {
    if (!open) {
      setMovementType("add");
      setQuantity(0);
      setReason("");
      setVariants([]);
      setVariantUpdates({});
      setUpdateMode("simple");
    }
  }, [open]);

  // Handle variant stock update
  const updateVariantStock = (variantId: number, field: keyof VariantStockUpdate, value: any) => {
    setVariantUpdates(prev => ({
      ...prev,
      [variantId]: {
        ...prev[variantId],
        [field]: value
      }
    }));
  };

  // Stock movement mutation for simple products
  const stockMovementMutation = useMutation({
    mutationFn: async (data: {
      inventoryId: number;
      movementType: string;
      quantity: number;
      reason: string;
    }) => {
      const response = await fetch("/api/admin/inventory/stock-movement", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to update stock");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/inventory"] });
      toast({
        title: "Success",
        description: "Stock updated successfully",
      });
      onOpenChange(false);
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update stock",
        variant: "destructive",
      });
    },
  });

  // Variant stock movement mutation
  const variantStockMovementMutation = useMutation({
    mutationFn: async (data: {
      productId: number;
      variantUpdates: VariantStockUpdate[];
      reason: string;
    }) => {
      const response = await fetch("/api/admin/inventory/variant-stock-movement", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to update variant stock");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/inventory"] });
      toast({
        title: "Success",
        description: "Variant stock updated successfully",
      });
      onOpenChange(false);
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update variant stock",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (updateMode === "simple") {
      // Simple stock update
      if (!inventoryId) {
        toast({
          title: "Error",
          description: "Inventory ID is required",
          variant: "destructive",
        });
        return;
      }

      if (quantity <= 0) {
        toast({
          title: "Error",
          description: "Please enter a valid quantity",
          variant: "destructive",
        });
        return;
      }

      stockMovementMutation.mutate({
        inventoryId,
        movementType,
        quantity,
        reason,
      });
    } else {
      // Variant stock update
      if (!productId) {
        toast({
          title: "Error",
          description: "Product ID is required for variant updates",
          variant: "destructive",
        });
        return;
      }

      const updates = Object.values(variantUpdates).filter(update => update.quantity > 0);
      
      if (updates.length === 0) {
        toast({
          title: "Error",
          description: "Please specify stock changes for at least one variant",
          variant: "destructive",
        });
        return;
      }

      variantStockMovementMutation.mutate({
        productId,
        variantUpdates: updates,
        reason,
      });
    }
  };

  const calculateNewStock = (currentStock: number, operation: string, quantity: number) => {
    switch (operation) {
      case "add":
        return currentStock + quantity;
      case "subtract":
        return Math.max(0, currentStock - quantity);
      case "set":
        return Math.max(0, quantity);
      default:
        return currentStock;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Update Stock - {productName}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Product Info */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium">SKU:</span> {sku}
              </div>
              <div>
                <span className="font-medium">Vendor:</span> {vendorName}
              </div>
              <div>
                <span className="font-medium">Current Total Stock:</span> {currentStock}
              </div>
              <div>
                <span className="font-medium">Update Mode:</span>
                <Badge variant={updateMode === "variant" ? "default" : "secondary"} className="ml-2">
                  {updateMode === "variant" ? "Variant-wise" : "Simple"}
                </Badge>
              </div>
            </div>
          </div>

          {isLoadingVariants && (
            <div className="flex items-center justify-center py-4">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
              <span className="ml-2 text-sm text-muted-foreground">Loading variants...</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {updateMode === "simple" ? (
              // Simple Stock Update Form
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="movementType">Operation</Label>
                    <Select value={movementType} onValueChange={(value: "add" | "subtract" | "set") => setMovementType(value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="add">
                          <div className="flex items-center gap-2">
                            <Plus className="h-4 w-4 text-green-600" />
                            Add Stock
                          </div>
                        </SelectItem>
                        <SelectItem value="subtract">
                          <div className="flex items-center gap-2">
                            <Minus className="h-4 w-4 text-red-600" />
                            Remove Stock
                          </div>
                        </SelectItem>
                        <SelectItem value="set">
                          <div className="flex items-center gap-2">
                            <Package className="h-4 w-4 text-blue-600" />
                            Set Stock
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="quantity">Quantity</Label>
                    <Input
                      id="quantity"
                      type="number"
                      min="0"
                      step="1"
                      value={quantity}
                      onChange={(e) => setQuantity(Number(e.target.value))}
                      placeholder="Enter quantity"
                    />
                  </div>
                </div>

                {/* Stock Preview */}
                <div className="bg-blue-50 p-3 rounded-lg">
                  <div className="flex items-center justify-between text-sm">
                    <span>New Stock Level:</span>
                    <span className="font-bold text-lg">
                      {calculateNewStock(currentStock, movementType, quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              // Variant Stock Update Form
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <h3 className="font-medium">Update Individual Variants</h3>
                  <Badge variant="outline">{variants.length} variants</Badge>
                </div>

                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {variants.map((variant) => (
                    <div key={variant.id} className="border rounded-lg p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="font-medium">
                            {variant.name || (variant.color && variant.size ? `${variant.color} - ${variant.size}` : '') || variant.color || variant.size || `Variant ${variant.id}`}
                          </div>
                          <div className="flex items-center gap-3 text-sm text-muted-foreground">
                            {variant.color && (
                              <div className="flex items-center gap-1">
                                <div
                                  className="w-3 h-3 rounded-full border border-gray-300"
                                  style={{ backgroundColor: variant.color.toLowerCase() }}
                                ></div>
                                <span>{variant.color}</span>
                              </div>
                            )}
                            {variant.size && (
                              <Badge variant="outline" className="text-xs">
                                {variant.size}
                              </Badge>
                            )}
                            {variant.sku && <span>SKU: {variant.sku}</span>}
                            {variant.price && <span>${variant.price}</span>}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-muted-foreground">Current Stock</div>
                          <div className={`font-bold ${variant.stock <= 0 ? 'text-red-600' : variant.stock <= 5 ? 'text-orange-600' : 'text-green-600'}`}>
                            {variant.stock}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-3">
                        <div>
                          <Label className="text-xs">Operation</Label>
                          <Select
                            value={variantUpdates[variant.id]?.operation || 'add'}
                            onValueChange={(value: 'add' | 'subtract' | 'set') => 
                              updateVariantStock(variant.id, 'operation', value)
                            }
                          >
                            <SelectTrigger className="h-8">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="add">Add</SelectItem>
                              <SelectItem value="subtract">Remove</SelectItem>
                              <SelectItem value="set">Set</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <Label className="text-xs">Quantity</Label>
                          <Input
                            type="number"
                            min="0"
                            step="1"
                            className="h-8"
                            value={variantUpdates[variant.id]?.quantity || 0}
                            onChange={(e) => 
                              updateVariantStock(variant.id, 'quantity', Number(e.target.value))
                            }
                            placeholder="0"
                          />
                        </div>

                        <div>
                          <Label className="text-xs">New Stock</Label>
                          <div className={`h-8 px-3 flex items-center text-sm font-medium rounded-md border ${
                            calculateNewStock(variant.stock, variantUpdates[variant.id]?.operation || 'add', variantUpdates[variant.id]?.quantity || 0) <= 0
                              ? 'bg-red-50 text-red-700 border-red-200'
                              : 'bg-green-50 text-green-700 border-green-200'
                          }`}>
                            {calculateNewStock(
                              variant.stock, 
                              variantUpdates[variant.id]?.operation || 'add', 
                              variantUpdates[variant.id]?.quantity || 0
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <Separator />

            {/* Reason Field */}
            <div>
              <Label htmlFor="reason">Reason for Stock Change</Label>
              <Textarea
                id="reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Enter reason for stock movement (optional)"
                rows={3}
              />
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={
                  stockMovementMutation.isPending || 
                  variantStockMovementMutation.isPending ||
                  (updateMode === "simple" && quantity <= 0) ||
                  (updateMode === "variant" && Object.values(variantUpdates).every(u => u.quantity <= 0))
                }
              >
                {stockMovementMutation.isPending || variantStockMovementMutation.isPending ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Updating...
                  </div>
                ) : (
                  "Update Stock"
                )}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
};
