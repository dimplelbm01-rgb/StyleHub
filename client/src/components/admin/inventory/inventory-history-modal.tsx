import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import {
  TrendingUp,
  TrendingDown,
  RotateCcw,
  ArrowLeftRight,
  Undo,
  Download,
  Calendar,
  User,
  FileText,
} from "lucide-react";
import { format } from "date-fns";
import { StockMovement } from "@shared/schema";

interface InventoryHistoryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  inventoryId: number | null;
  productName: string;
  sku: string;
  vendorName: string;
}

interface StockMovementWithUser extends StockMovement {
  user: {
    id: number;
    firstName: string;
    lastName: string;
    username: string;
  };
}

const movementTypeConfig = {
  stock_in: { icon: TrendingUp, color: "text-green-600", bgColor: "bg-green-50", label: "Stock In" },
  stock_out: { icon: TrendingDown, color: "text-red-600", bgColor: "bg-red-50", label: "Stock Out" },
  adjustment: { icon: RotateCcw, color: "text-blue-600", bgColor: "bg-blue-50", label: "Adjustment" },
  transfer: { icon: ArrowLeftRight, color: "text-purple-600", bgColor: "bg-purple-50", label: "Transfer" },
  return: { icon: Undo, color: "text-orange-600", bgColor: "bg-orange-50", label: "Return" },
};

export const InventoryHistoryModal: React.FC<InventoryHistoryModalProps> = ({
  open,
  onOpenChange,
  inventoryId,
  productName,
  sku,
  vendorName,
}) => {
  const [dateFilter, setDateFilter] = useState<string>("all");
  const [movementTypeFilter, setMovementTypeFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");

  const { data: movements, isLoading } = useQuery({
    queryKey: ["/api/admin/inventory", inventoryId, "movements", dateFilter, movementTypeFilter],
    queryFn: async () => {
      if (!inventoryId) return [];
      
      const params = new URLSearchParams({
        dateFilter,
        movementType: movementTypeFilter,
      });
      
      const response = await fetch(`/api/admin/inventory/${inventoryId}/movements?${params}`);
      if (!response.ok) throw new Error("Failed to fetch movements");
      return response.json() as Promise<StockMovementWithUser[]>;
    },
    enabled: !!inventoryId && open,
  });

  // Filter movements based on search term
  const filteredMovements = React.useMemo(() => {
    if (!movements) return [];
    
    return movements.filter(movement => 
      movement.reason?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      movement.reference?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      movement.notes?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      movement.user.username.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [movements, searchTerm]);

  const handleExport = () => {
    if (!filteredMovements) return;
    
    const csvData = [
      ["Date", "Type", "Quantity", "Previous Stock", "New Stock", "Reason", "Reference", "User", "Notes"].join(","),
      ...filteredMovements.map(movement => [
        movement.createdAt ? format(new Date(movement.createdAt), "yyyy-MM-dd HH:mm:ss") : "",
        movementTypeConfig[movement.movementType as keyof typeof movementTypeConfig]?.label || movement.movementType,
        movement.quantity,
        movement.previousStock,
        movement.newStock,
        `"${movement.reason || ""}"`,
        `"${movement.reference || ""}"`,
        `"${movement.user.firstName} ${movement.user.lastName}"`,
        `"${movement.notes || ""}"`,
      ].join(","))
    ].join("\n");

    const blob = new Blob([csvData], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `inventory-history-${sku}-${format(new Date(), "yyyy-MM-dd")}.csv`;
    a.click();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Inventory History - {productName}
          </DialogTitle>
          <DialogDescription>
            Complete stock movement history for {sku} ({vendorName})
          </DialogDescription>
        </DialogHeader>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 py-4 border-b">
          <div className="flex-1">
            <Input
              placeholder="Search by reason, reference, notes, or user..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
          </div>
          
          <div className="flex gap-2">
            <Select value={dateFilter} onValueChange={setDateFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Date range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Time</SelectItem>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
                <SelectItem value="quarter">This Quarter</SelectItem>
              </SelectContent>
            </Select>

            <Select value={movementTypeFilter} onValueChange={setMovementTypeFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Movement type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="stock_in">Stock In</SelectItem>
                <SelectItem value="stock_out">Stock Out</SelectItem>
                <SelectItem value="adjustment">Adjustment</SelectItem>
                <SelectItem value="transfer">Transfer</SelectItem>
                <SelectItem value="return">Return</SelectItem>
              </SelectContent>
            </Select>

            <Button variant="outline" onClick={handleExport} disabled={!filteredMovements?.length}>
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </div>

        {/* Timeline */}
        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : filteredMovements && filteredMovements.length > 0 ? (
            <div className="space-y-4">
              {filteredMovements.map((movement, index) => {
                const config = movementTypeConfig[movement.movementType as keyof typeof movementTypeConfig];
                const isIncrease = movement.newStock > movement.previousStock;
                const change = Math.abs(movement.newStock - movement.previousStock);
                
                return (
                  <Card key={movement.id} className="relative">
                    {/* Timeline connector */}
                    {index < filteredMovements.length - 1 && (
                      <div className="absolute left-6 top-16 w-0.5 h-8 bg-gray-200"></div>
                    )}
                    
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        {/* Icon */}
                        <div className={`flex-shrink-0 w-12 h-12 rounded-full ${config?.bgColor || 'bg-gray-50'} flex items-center justify-center`}>
                          {config?.icon ? (
                            <config.icon className={`h-5 w-5 ${config.color}`} />
                          ) : (
                            <FileText className="h-5 w-5 text-gray-400" />
                          )}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className={config?.color}>
                                {config?.label || movement.movementType}
                              </Badge>
                              <span className="text-sm text-muted-foreground">
                                {movement.createdAt ? format(new Date(movement.createdAt), "MMM dd, yyyy 'at' HH:mm") : "Unknown date"}
                              </span>
                            </div>
                            
                            <div className="flex items-center gap-4">
                              <div className="text-right">
                                <div className="text-sm text-muted-foreground">Stock Change</div>
                                <div className={`text-lg font-semibold ${isIncrease ? 'text-green-600' : 'text-red-600'}`}>
                                  {isIncrease ? '+' : '-'}{change}
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="text-sm text-muted-foreground">New Stock</div>
                                <div className="text-lg font-semibold">
                                  {movement.newStock}
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Details */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                            <div>
                              <div className="font-medium text-muted-foreground mb-1">Reason</div>
                              <div>{movement.reason || "No reason provided"}</div>
                            </div>
                            
                            {movement.reference && (
                              <div>
                                <div className="font-medium text-muted-foreground mb-1">Reference</div>
                                <div className="font-mono text-xs bg-gray-100 px-2 py-1 rounded">
                                  {movement.reference}
                                </div>
                              </div>
                            )}
                            
                            <div>
                              <div className="font-medium text-muted-foreground mb-1">Performed By</div>
                              <div className="flex items-center gap-2">
                                <User className="h-4 w-4" />
                                {movement.user.firstName} {movement.user.lastName}
                                <span className="text-muted-foreground">({movement.user.username})</span>
                              </div>
                            </div>
                            
                            {movement.unitCost && (
                              <div>
                                <div className="font-medium text-muted-foreground mb-1">Unit Cost</div>
                                <div>${movement.unitCost.toFixed(2)}</div>
                              </div>
                            )}
                          </div>

                          {movement.notes && (
                            <div className="mt-3 p-3 bg-gray-50 rounded-md">
                              <div className="font-medium text-muted-foreground mb-1">Notes</div>
                              <div className="text-sm">{movement.notes}</div>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No movements found</h3>
              <p className="text-gray-500">
                {searchTerm || dateFilter !== "all" || movementTypeFilter !== "all"
                  ? "Try adjusting your filters to see more results."
                  : "No stock movements have been recorded for this item yet."}
              </p>
            </div>
          )}
        </div>

        <div className="flex justify-end pt-4 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};