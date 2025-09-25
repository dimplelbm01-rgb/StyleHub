import React, { useState, useMemo, useEffect, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Package,
  Search,
  Filter,
  Download,
  Plus,
  Edit,
  Eye,
  AlertTriangle,
  CheckCircle,
  XCircle,
  MoreVertical,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Info,
  BarChart3,
  TrendingUp,
  TrendingDown,
  RotateCcw,
  Clock,
  PieChart,
} from "lucide-react";
import { format } from "date-fns";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { toast } from "@/hooks/use-toast";
import { Inventory, Vendor, Product, Category } from "@shared/schema";
import { StockMovementModal } from "@/components/admin/inventory/stock-movement-modal";
import { InventoryHistoryModal } from "@/components/admin/inventory/inventory-history-modal";
import { AddEditInventoryModal } from "@/components/admin/inventory/add-edit-inventory-modal";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart";
import {
  Pie,
  PieChart as RechartsPieChart,
  Cell,
  BarChart,
  Bar,
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import { useRegional } from "@/contexts/regional-context";

// Product hover details component
const ProductHoverDetails: React.FC<{ item: InventoryWithDetails }> = ({
  item,
}) => {
  const { formatCurrency } = useRegional();
  return (
    <div className="w-80 p-4 space-y-4">
      {/* Product Image */}
      <div className="flex items-start gap-3">
        {item.product?.images && item.product.images.length > 0 ? (
          <img
            src={item.product.images[0]}
            alt={item.product?.name || "Product"}
            className="w-16 h-16 object-cover rounded-lg border"
          />
        ) : (
          <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
            <Package className="h-6 w-6 text-gray-400" />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-sm line-clamp-2">
            {item.product?.name || "Unknown Product"}
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            SKU: {item.product?.sku || "N/A"}
          </p>
          <p className="text-xs text-muted-foreground">
            Vendor: {item.vendor?.name || "Unknown"}
          </p>
        </div>
      </div>

      {/* Product Description */}
      {item.product?.description && (
        <div>
          <h4 className="text-xs font-medium text-muted-foreground mb-1">
            Description
          </h4>
          <p className="text-xs text-gray-700 line-clamp-3">
            {item.product.description}
          </p>
        </div>
      )}

      {/* Stock Information */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <h4 className="text-xs font-medium text-muted-foreground mb-1">
            Stock Status
          </h4>
          <div className="text-xs">
            {item.currentStock} / {item.minimumStock} min
          </div>
          <div className="text-xs text-green-600">
            Available: {item.availableStock}
          </div>
        </div>
        <div>
          <h4 className="text-xs font-medium text-muted-foreground mb-1">
            Pricing
          </h4>
          <div className="text-xs">Cost: {formatCurrency(item.unitCost || 0)}</div>
          <div className="text-xs">
            Commission: {item.vendor?.commissionRate || 0}%
          </div>
        </div>
      </div>

      {/* Variant Information */}
      {(() => {
        // Handle different variant data structures
        let variants = null;

        if (typeof item.product?.variants === "string") {
          try {
            variants = JSON.parse(item.product.variants);
          } catch (e) {
            variants = null;
          }
        } else if (Array.isArray(item.product?.variants)) {
          variants = item.product.variants;
        }

        const activeVariants =
          variants?.filter((v) => v.isActive !== false) || [];

        if (activeVariants.length > 0) {
          return (
            <div>
              <h4 className="text-xs font-medium text-muted-foreground mb-2">
                Variants ({activeVariants.length})
              </h4>
              <div className="max-h-32 overflow-y-auto space-y-2">
                {activeVariants
                  .slice(0, 5) // Show only first 5 variants to avoid overflow
                  .map((variant, idx) => (
                    <div key={idx} className="bg-gray-50 rounded-lg p-2">
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium truncate max-w-24">
                            {variant.name ||
                              (variant.color && variant.size
                                ? `${variant.color} ${variant.size}`
                                : "") ||
                              variant.color ||
                              variant.size ||
                              `Variant ${idx + 1}`}
                          </span>
                          {variant.color && (
                            <div className="flex items-center gap-1">
                              <div
                                className="w-3 h-3 rounded-full border border-gray-300"
                                style={{
                                  backgroundColor: variant.color.toLowerCase(),
                                }}
                              ></div>
                              <span className="text-xs text-muted-foreground">
                                {variant.color}
                              </span>
                            </div>
                          )}
                        </div>
                        <span
                          className={`text-xs font-medium ${
                            (variant.stock || 0) <= 0
                              ? "text-red-500"
                              : (variant.stock || 0) <= 5
                                ? "text-orange-500"
                                : "text-green-600"
                          }`}
                        >
                          {variant.stock || 0}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <div className="flex items-center gap-2">
                          {variant.size && (
                            <span className="bg-white px-1 py-0.5 rounded text-xs">
                              {variant.size}
                            </span>
                          )}
                          {variant.sku && <span>SKU: {variant.sku}</span>}
                        </div>
                        {variant.price && (
                          <span className="font-medium text-gray-700">
                            {formatCurrency(variant.price)}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                {activeVariants.length > 5 && (
                  <div className="text-center text-xs text-muted-foreground py-1">
                    +{activeVariants.length - 5} more variants
                  </div>
                )}
              </div>
            </div>
          );
        }
        return null;
      })()}

      {/* Location & Updates */}
      <div className="pt-2 border-t">
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <span className="text-muted-foreground">Location:</span>
            <div className="font-medium">{item.location?.name || "N/A"}</div>
          </div>
          <div>
            <span className="text-muted-foreground">Updated:</span>
            <div className="font-medium">
              {new Date(item.lastUpdated).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Types for extended inventory data
interface InventoryWithDetails extends Inventory {
  product: Product & {
    category: Category;
    vendor: Vendor;
  };
  vendor: Vendor;
  location: {
    id: number;
    name: string;
    type: string;
  };
}

// Interface for Inventory Trends data
interface InventoryTrends {
  trends: {
    displayDate: string;
    stockIn: number;
    stockOut: number;
    adjustments: number;
  }[];
  summary: {
    totalStockIn: number;
    avgDailyStockIn: number;
    totalStockOut: number;
    avgDailyStockOut: number;
    totalAdjustments: number;
  };
}

const InventoryManagement: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [selectedVendor, setSelectedVendor] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [stockStatus, setStockStatus] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(50);
  const [selectedItems, setSelectedItems] = useState<number[]>([]);
  const [sortField, setSortField] = useState<string>("lastUpdated");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showStockModal, setShowStockModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [selectedInventoryId, setSelectedInventoryId] = useState<number | null>(
    null,
  );
  const [isSearching, setIsSearching] = useState(false);
  const [showInventoryReports, setShowInventoryReports] = useState(false);
  const { formatCurrency } = useRegional();

  // Debounce search term
  useEffect(() => {
    if (searchTerm !== debouncedSearchTerm) {
      setIsSearching(true);
    }

    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
      setCurrentPage(1); // Reset to first page when searching
      setIsSearching(false);
    }, 500); // 500ms delay

    return () => clearTimeout(timer);
  }, [searchTerm, debouncedSearchTerm]);

  // Handle search input change
  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearchTerm(e.target.value);
    },
    [],
  );

  // Fetch inventory data
  const {
    data: inventoryResponse,
    isLoading,
    isFetching,
  } = useQuery({
    queryKey: [
      "/api/admin/inventory",
      debouncedSearchTerm,
      selectedVendor,
      selectedCategory,
      stockStatus,
      sortField,
      sortDirection,
      currentPage,
      itemsPerPage,
    ],
    queryFn: async () => {
      const params = new URLSearchParams({
        search: debouncedSearchTerm,
        vendor: selectedVendor,
        category: selectedCategory,
        stockStatus,
        sortField,
        sortDirection,
        page: currentPage.toString(),
        limit: itemsPerPage.toString(),
      });
      const response = await fetch(`/api/admin/inventory?${params}`);
      if (!response.ok) throw new Error("Failed to fetch inventory");
      const result = await response.json();
      return result;
    },
  });

  // Fetch inventory trends data
  const { data: inventoryTrends } = useQuery<InventoryTrends>({
    queryKey: ["/api/admin/inventory/trends"],
    queryFn: async () => {
      const response = await fetch("/api/admin/inventory/trends");
      if (!response.ok) throw new Error("Failed to fetch inventory trends");
      return response.json();
    },
    refetchInterval: 3600000, // Refresh every hour
  });

  // Extract data from response
  const inventoryData = inventoryResponse?.data || [];
  const pagination = inventoryResponse?.pagination;

  // Fetch vendors for filter
  const { data: vendors } = useQuery({
    queryKey: ["/api/vendors"],
    queryFn: () =>
      fetch("/api/vendors").then((res) => res.json()) as Promise<Vendor[]>,
  });

  // Fetch categories for filter
  const { data: categories } = useQuery({
    queryKey: ["/api/categories"],
    queryFn: () =>
      fetch("/api/categories").then((res) => res.json()) as Promise<Category[]>,
  });

  // Fetch real-time stock movements data
  const { data: stockMovements } = useQuery({
    queryKey: ["/api/admin/stock-movements"],
    queryFn: async () => {
      const response = await fetch("/api/admin/stock-movements");
      if (!response.ok) throw new Error("Failed to fetch stock movements");
      return response.json();
    },
    refetchInterval: 60000, // Refresh every minute
  });

  // Fetch inventory alerts and recommendations
  const { data: inventoryAlerts } = useQuery({
    queryKey: ["/api/admin/inventory-alerts"],
    queryFn: async () => {
      const response = await fetch("/api/admin/inventory-alerts");
      if (!response.ok) throw new Error("Failed to fetch inventory alerts");
      return response.json();
    },
    refetchInterval: 300000, // Refresh every 5 minutes
  });

  // Bulk stock update mutation
  const bulkUpdateMutation = useMutation({
    mutationFn: async (data: {
      inventoryIds: number[];
      operation: string;
      value?: number;
    }) => {
      return apiRequest("/api/admin/inventory/bulk-update", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/inventory"] });
      setSelectedItems([]);
      toast({
        title: "Success",
        description: "Inventory updated successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update inventory",
        variant: "destructive",
      });
    },
  });

  // Since filtering and pagination is now handled server-side, we use the data directly
  const filteredData = inventoryData || [];
  const paginatedData = filteredData;
  const totalPages = pagination
    ? Math.ceil(pagination.total / pagination.limit)
    : 1;

  // Get stock status badge
  const getStockStatusBadge = (item: InventoryWithDetails) => {
    if (item.availableStock === 0) {
      return (
        <Badge variant="destructive" className="flex items-center gap-1">
          <XCircle className="h-3 w-3" />
          Out of Stock
        </Badge>
      );
    } else if (item.currentStock <= item.minimumStock) {
      return (
        <Badge variant="secondary" className="flex items-center gap-1">
          <AlertTriangle className="h-3 w-3" />
          Low Stock
        </Badge>
      );
    } else {
      return (
        <Badge variant="default" className="flex items-center gap-1">
          <CheckCircle className="h-3 w-3" />
          In Stock
        </Badge>
      );
    }
  };

  // Handle bulk operations
  const handleBulkOperation = (operation: string) => {
    if (selectedItems.length === 0) {
      toast({
        title: "Warning",
        description: "Please select items to perform bulk operations",
      });
      return;
    }

    bulkUpdateMutation.mutate({ inventoryIds: selectedItems, operation });
  };

  // Export data
  const handleExport = async (exportFormat: string) => {
    // Fetch all data for export (without pagination)
    const params = new URLSearchParams({
      search: debouncedSearchTerm,
      vendor: selectedVendor,
      category: selectedCategory,
      stockStatus,
      sortField,
      sortDirection,
      page: "1",
      limit: "999999", // Get all records for export
    });

    try {
      const response = await fetch(`/api/admin/inventory?${params}`);
      if (!response.ok) throw new Error("Failed to fetch export data");
      const result = await response.json();
      const allData = result.data || [];

      const dataToExport = allData.map((item: InventoryWithDetails) => {
        const baseData = {
          SKU: item.product.sku,
          "Product Name": item.product.name,
          Vendor: item.vendor.name,
          Category: item.product.category?.name,
          "Current Stock": item.currentStock,
          "Reserved Stock": item.reservedStock,
          "Available Stock": item.availableStock,
          "Minimum Stock": item.minimumStock,
          "Unit Cost": formatCurrency(item.unitCost || 0),
          Location: item.location.name,
          "Last Updated": format(
            new Date(item.lastUpdated),
            "yyyy-MM-dd HH:mm:ss",
          ),
        };

        // Add variant stock information if variants exist
        if (
          item.product?.variants &&
          Array.isArray(item.product.variants) &&
          item.product.variants.length > 0
        ) {
          const variantStockInfo = item.product.variants
            .filter((variant) => variant.isActive !== false)
            .map(
              (variant) =>
                `${variant.name}${variant.size ? ` - ${variant.size}` : ""}${variant.color ? ` - ${variant.color}` : ""}: ${variant.stock || 0}`,
            )
            .join("; ");

          return {
            ...baseData,
            "Variant Stock": variantStockInfo,
            "Has Variants": "Yes",
          };
        }

        return {
          ...baseData,
          "Variant Stock": "N/A",
          "Has Variants": "No",
        };
      });

      if (exportFormat === "csv") {
        const csv = [
          Object.keys(dataToExport[0]).join(","),
          ...dataToExport.map((row) =>
            Object.values(row)
              .map((val) => `"${val}"`)
              .join(","),
          ),
        ].join("\n");

        const blob = new Blob([csv], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `inventory-${format(new Date(), "yyyy-MM-dd")}.csv`;
        a.click();
      }
    } catch (error) {
      toast({
        title: "Export Error",
        description: "Failed to export inventory data",
        variant: "destructive",
      });
    }
  };

  // Show initial loading only for first load (no search term and no existing data)
  if (isLoading && !inventoryResponse && !debouncedSearchTerm) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Multi-Vendor Inventory Management
            </h1>
            <p className="text-muted-foreground">
              Manage inventory across all vendors and locations with real-time
              tracking
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              onClick={() => setShowInventoryReports(!showInventoryReports)}
              variant={showInventoryReports ? "default" : "outline"}
              className="flex items-center gap-2"
            >
              <BarChart3 className="h-4 w-4" />
              Inventory Status Reports
            </Button>
            {/* <Button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              Add Inventory
            </Button> */}
          </div>
        </div>

        {showInventoryReports && (
          <>
            {/* Inventory Status Report Header */}
            <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-800">
                  <Package className="h-6 w-6" />
                  Inventory Status Report
                </CardTitle>
                <p className="text-sm text-blue-600">
                  Purpose: Monitor stock levels and prevent stockouts | Refresh:
                  Every hour
                </p>
              </CardHeader>
            </Card>
            {/* Stock Movement Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="flex items-center justify-between p-6">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      Total Stock In (30 days)
                    </p>
                    <p className="text-2xl font-bold text-green-600">
                      {inventoryTrends?.summary.totalStockIn || 0}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Avg: {inventoryTrends?.summary.avgDailyStockIn || 0}/day
                    </p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-green-600" />
                </CardContent>
              </Card>

              <Card>
                <CardContent className="flex items-center justify-between p-6">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      Total Stock Out (30 days)
                    </p>
                    <p className="text-2xl font-bold text-red-600">
                      {inventoryTrends?.summary.totalStockOut || 0}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Avg: {inventoryTrends?.summary.avgDailyStockOut || 0}/day
                    </p>
                  </div>
                  <TrendingDown className="h-8 w-8 text-red-600" />
                </CardContent>
              </Card>

              <Card>
                <CardContent className="flex items-center justify-between p-6">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      Total Adjustments (30 days)
                    </p>
                    <p className="text-2xl font-bold text-blue-600">
                      {inventoryTrends?.summary.totalAdjustments || 0}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Manual corrections
                    </p>
                  </div>
                  <RotateCcw className="h-8 w-8 text-blue-600" />
                </CardContent>
              </Card>
            </div>

            {/* Critical Alerts & Fast-Moving Products */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Stock Movement Trends (Last 30 Days)
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  Track daily stock movements and identify patterns
                </p>
              </CardHeader>

              <CardContent>
                <ChartContainer
                  config={{
                    stockIn: {
                      label: "Stock In",
                      color: "hsl(142, 76%, 36%)",
                    },
                    stockOut: {
                      label: "Stock Out",
                      color: "hsl(0, 84%, 60%)",
                    },
                    adjustments: {
                      label: "Adjustments",
                      color: "hsl(38, 92%, 50%)",
                    },
                  }}
                  className="h-[400px] w-full"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={inventoryTrends?.trends || []}
                      margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                    >
                      <defs>
                        <linearGradient
                          id="stockIn"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="hsl(142, 76%, 36%)"
                            stopOpacity={0.8}
                          />
                          <stop
                            offset="95%"
                            stopColor="hsl(142, 76%, 36%)"
                            stopOpacity={0.1}
                          />
                        </linearGradient>

                        <linearGradient
                          id="stockOut"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="hsl(0, 84%, 60%)"
                            stopOpacity={0.8}
                          />
                          <stop
                            offset="95%"
                            stopColor="hsl(0, 84%, 60%)"
                            stopOpacity={0.1}
                          />
                        </linearGradient>

                        <linearGradient
                          id="adjustments"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="hsl(38, 92%, 50%)"
                            stopOpacity={0.8}
                          />
                          <stop
                            offset="95%"
                            stopColor="hsl(38, 92%, 50%)"
                            stopOpacity={0.1}
                          />
                        </linearGradient>
                      </defs>

                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="displayDate" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <ChartLegend content={<ChartLegendContent />} />
                      <Area
                        type="monotone"
                        dataKey="stockIn"
                        stroke="hsl(142, 76%, 36%)"
                        fillOpacity={1}
                        fill="url(#stockIn)"
                        strokeWidth={2}
                      />
                      <Area
                        type="monotone"
                        dataKey="stockOut"
                        stroke="hsl(0, 84%, 60%)"
                        fillOpacity={1}
                        fill="url(#stockOut)"
                        strokeWidth={2}
                      />
                      <Area
                        type="monotone"
                        dataKey="adjustments"
                        stroke="hsl(38, 92%, 50%)"
                        fillOpacity={1}
                        fill="url(#adjustments)"
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </CardContent>
            </Card>

            {/* Stock Status Distribution Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Stock Status Pie Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PieChart className="h-5 w-5" />
                    Stock Status Distribution
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ChartContainer
                    config={{
                      inStock: {
                        label: "In Stock",
                        color: "hsl(142, 76%, 36%)",
                      },
                      lowStock: {
                        label: "Low Stock",
                        color: "hsl(38, 92%, 50%)",
                      },
                      outOfStock: {
                        label: "Out of Stock",
                        color: "hsl(0, 84%, 60%)",
                      },
                    }}
                    className="h-[300px]"
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsPieChart>
                        <Pie
                          data={[
                            {
                              name: "In Stock",
                              value: filteredData.filter(
                                (item) =>
                                  item.availableStock > item.minimumStock,
                              ).length,
                              fill: "hsl(142, 76%, 36%)",
                            },
                            {
                              name: "Low Stock",
                              value: filteredData.filter(
                                (item) =>
                                  item.currentStock <= item.minimumStock &&
                                  item.currentStock > 0,
                              ).length,
                              fill: "hsl(38, 92%, 50%)",
                            },
                            {
                              name: "Out of Stock",
                              value: filteredData.filter(
                                (item) => item.availableStock === 0,
                              ).length,
                              fill: "hsl(0, 84%, 60%)",
                            },
                          ]}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) =>
                            `${name} ${(percent * 100).toFixed(0)}%`
                          }
                          outerRadius={80}
                          dataKey="value"
                        >
                          {[
                            { fill: "hsl(142, 76%, 36%)" },
                            { fill: "hsl(38, 92%, 50%)" },
                            { fill: "hsl(0, 84%, 60%)" },
                          ].map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                          ))}
                        </Pie>
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <ChartLegend content={<ChartLegendContent />} />
                      </RechartsPieChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                </CardContent>
              </Card>

              {/* Category-wise Inventory Value Bar Chart */}
              <Card className="col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 ">
                    <BarChart3 className="h-5 w-5" />
                    Inventory Value by Category
                  </CardTitle>
                </CardHeader>

                <CardContent>
                  <div className="h-[300px] w-full overflow-hidden">
                    <ChartContainer
                      config={{
                        value: {
                          label: "Inventory Value",
                          color: "hsl(221, 83%, 53%)",
                        },
                      }}
                      className="h-[380px] w-full "
                    >
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={(() => {
                            // Create stats from inventory data
                            const inventoryStats = {};
                            filteredData.forEach((item) => {
                              const categoryName =
                                item.product?.category?.name || "Uncategorized";
                              if (!inventoryStats[categoryName]) {
                                inventoryStats[categoryName] = {
                                  category: categoryName,
                                  value: 0,
                                  count: 0,
                                  totalStock: 0,
                                };
                              }
                              inventoryStats[categoryName].value +=
                                (item.unitCost || 0) * item.currentStock;
                              inventoryStats[categoryName].count += 1;
                              inventoryStats[categoryName].totalStock +=
                                item.currentStock;
                            });

                            // Create comprehensive list starting with ALL categories from database
                            const allCategoryData = [];

                            // Always include ALL categories from database
                            if (categories && categories.length > 0) {
                              // Filter to only show top-level categories (level 0)
                              const topLevelCategories = categories.filter(cat => cat.level === 0);

                              topLevelCategories.forEach((dbCategory) => {
                                const existingStats = inventoryStats[dbCategory.name];
                                allCategoryData.push({
                                  category: dbCategory.name,
                                  value: existingStats ? existingStats.value : 0,
                                  count: existingStats ? existingStats.count : 0,
                                  totalStock: existingStats ? existingStats.totalStock : 0,
                                  categoryId: dbCategory.id,
                                  hasInventory: !!existingStats
                                });
                              });
                            }

                            // Add any inventory categories not in database (like "Uncategorized")
                            Object.values(inventoryStats).forEach((stats) => {
                              const existsInDb = categories?.some(
                                (cat) => cat.name === stats.category,
                              );
                              if (!existsInDb && stats.category) {
                                allCategoryData.push({
                                  ...stats,
                                  categoryId: null,
                                  hasInventory: true
                                });
                              }
                            });

                            // Sort: categories with inventory first (by value), then categories without inventory alphabetically
                            return allCategoryData.sort((a, b) => {
                              if (a.hasInventory && !b.hasInventory) return -1;
                              if (!a.hasInventory && b.hasInventory) return 1;
                              if (a.hasInventory && b.hasInventory) return b.value - a.value;
                              return a.category.localeCompare(b.category);
                            });
                          })()}
                          margin={{ top: 20, right: 30, left: 40, bottom: 80 }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="#f0f0f0"
                          />
                          <XAxis
                            dataKey="category"
                            angle={-45}
                            textAnchor="end"
                            height={100}
                            fontSize={11}
                            tick={{ fill: "#6B7280" }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <YAxis
                            tickFormatter={(value) =>
                              `$${(value / 1000).toFixed(0)}k`
                            }
                            fontSize={11}
                            tick={{ fill: "#6B7280" }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <ChartTooltip
                            content={({ active, payload, label }) => {
                              if (active && payload && payload.length) {
                                const data = payload[0].payload;
                                return (
                                  <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
                                    <p className="font-semibold text-gray-900">
                                      {label}
                                    </p>
                                    <p className="text-sm text-blue-600">
                                      Inventory Value:{" "}
                                      <span className="font-semibold">
                                        {formatCurrency(data.value)}
                                      </span>
                                    </p>
                                    <p className="text-sm text-green-600">
                                      Products:{" "}
                                      <span className="font-semibold">
                                        {data.count}
                                      </span>
                                    </p>
                                    <p className="text-sm text-purple-600">
                                      Total Stock:{" "}
                                      <span className="font-semibold">
                                        {data.totalStock}
                                      </span>
                                    </p>
                                    {!data.hasInventory && (
                                      <p className="text-xs text-orange-500 mt-1">
                                        📦 No products in inventory for this category
                                      </p>
                                    )}
                                    {data.hasInventory && data.value === 0 && (
                                      <p className="text-xs text-gray-500 mt-1">
                                        🔄 Products exist but no current stock value
                                      </p>
                                    )}
                                  </div>
                                );
                              }
                              return null;
                            }}
                          />
                          <Bar
                            dataKey="value"
                            fill="hsl(221, 83%, 53%)"
                            radius={[4, 4, 0, 0]}
                            maxBarSize={60}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </ChartContainer>
                  </div>
                  {/* Category Summary Stats */}
                  <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
                    {(() => {
                      // Create stats from inventory data
                      const inventoryStats = {};
                      filteredData.forEach((item) => {
                        const categoryName =
                          item.product?.category?.name || "Uncategorized";
                        if (!inventoryStats[categoryName]) {
                          inventoryStats[categoryName] = {
                            category: categoryName,
                            value: 0,
                            count: 0,
                            totalStock: 0,
                          };
                        }
                        inventoryStats[categoryName].value +=
                          (item.unitCost || 0) * item.currentStock;
                        inventoryStats[categoryName].count += 1;
                        inventoryStats[categoryName].totalStock +=
                          item.currentStock;
                      });

                      // Get all categories and merge with inventory stats
                      const allCategoryData = [];

                      if (categories && categories.length > 0) {
                        // Filter to only show top-level categories
                        const topLevelCategories = categories.filter(cat => cat.level === 0);

                        topLevelCategories.forEach((dbCategory) => {
                          const existingStats = inventoryStats[dbCategory.name];
                          allCategoryData.push({
                            category: dbCategory.name,
                            value: existingStats ? existingStats.value : 0,
                            count: existingStats ? existingStats.count : 0,
                            totalStock: existingStats ? existingStats.totalStock : 0,
                            hasInventory: !!existingStats
                          });
                        });
                      }

                      // Add any inventory categories not in database
                      Object.values(inventoryStats).forEach((stats) => {
                        const existsInDb = categories?.some(
                          (cat) => cat.name === stats.category,
                        );
                        if (!existsInDb && stats.category) {
                          allCategoryData.push({
                            ...stats,
                            hasInventory: true
                          });
                        }
                      });

                      // Sort and show top 4 categories (prioritize those with inventory)
                      const topCategories = allCategoryData
                        .sort((a, b) => {
                          if (a.hasInventory && !b.hasInventory) return -1;
                          if (!a.hasInventory && b.hasInventory) return 1;
                          if (a.hasInventory && b.hasInventory) return b.value - a.value;
                          return a.category.localeCompare(b.category);
                        })
                        .slice(0, 4);

                      return topCategories.map((category, index) => (
                        <div
                          key={category.category}
                          className={`p-3 rounded-lg border ${category.hasInventory ? 'bg-gray-50 border-gray-200' : 'bg-orange-50 border-orange-200'}`}
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <div
                              className="w-3 h-3 rounded-full"
                              style={{
                                backgroundColor: category.hasInventory
                                  ? `hsl(${220 + index * 40}, 70%, ${50 + index * 10}%)`
                                  : `hsl(${30}, 70%, 60%)`,
                              }}
                            />
                            <p className="text-xs font-medium text-gray-600 truncate">
                              {category.category}
                            </p>
                          </div>
                          <p className="text-lg font-bold text-gray-900">
                            {formatCurrency(category.value)}
                          </p>
                          <p className="text-xs text-gray-500">
                            {category.count} products • {category.totalStock}{" "}
                            units
                          </p>
                          {!category.hasInventory && (
                            <p className="text-xs text-orange-600 mt-1 font-medium">
                              📦 No products added yet
                            </p>
                          )}
                          {category.hasInventory && category.value === 0 && (
                            <p className="text-xs text-gray-500 mt-1">
                              🔄 Products exist, no stock value
                            </p>
                          )}
                        </div>
                      ));
                    })()}
                  </div>
                </CardContent>
              </Card>

              {/* Vendor Performance Chart */}
              {/* <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    Top Vendors by Stock Value
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ChartContainer
                    config={{
                      stockValue: {
                        label: "Stock Value",
                        color: "hsl(262, 83%, 58%)",
                      },
                      productCount: {
                        label: "Product Count",
                        color: "hsl(173, 58%, 39%)",
                      },
                    }}
                    className="h-[300px]"
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={(() => {
                          const vendorStats = {};
                          filteredData.forEach((item) => {
                            const vendorName = item.vendor?.name || "Unknown";
                            if (!vendorStats[vendorName]) {
                              vendorStats[vendorName] = {
                                vendor: vendorName,
                                stockValue: 0,
                                productCount: 0,
                              };
                            }
                            vendorStats[vendorName].stockValue +=
                              (item.unitCost || 0) * item.currentStock;
                            vendorStats[vendorName].productCount += 1;
                          });

                          return Object.values(vendorStats)
                            .sort((a, b) => b.stockValue - a.value)
                            .slice(0, 10);
                        })()}
                        margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis
                          dataKey="vendor"
                          tick={{ fontSize: 12 }}
                          angle={-45}
                          textAnchor="end"
                          height={80}
                        />
                        <YAxis
                          yAxisId="left"
                          tick={{ fontSize: 12 }}
                          tickFormatter={(value) =>
                            `$${(value / 1000).toFixed(0)}K`
                          }
                        />
                        <YAxis
                          yAxisId="right"
                          orientation="right"
                          tick={{ fontSize: 12 }}
                        />
                        <ChartTooltip
                          content={<ChartTooltipContent />}
                          formatter={(value, name) => {
                            if (name === "stockValue") {
                              return [
                                `$${Number(value).toLocaleString()}`,
                                "Stock Value",
                              ];
                            }
                            return [value, "Products"];
                          }}
                        />
                        <ChartLegend content={<ChartLegendContent />} />
                        <Bar
                          yAxisId="left"
                          dataKey="stockValue"
                          fill="hsl(262, 83%, 58%)"
                          radius={[4, 4, 0, 0]}
                        />
                        <Bar
                          yAxisId="right"
                          dataKey="productCount"
                          fill="hsl(173, 58%, 39%)"
                          radius={[4, 4, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                </CardContent>
              </Card> */}
            </div>

            {/* Stock Movement Trends Area Chart */}
            {/* <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Stock Movement Trends (Last 30 Days)
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  Track daily stock movements and identify patterns
                </p>
              </CardHeader>
              <CardContent>
                <ChartContainer
                  config={{
                    stockIn: {
                      label: "Stock In",
                      color: "hsl(142, 76%, 36%)",
                    },
                    stockOut: {
                      label: "Stock Out",
                      color: "hsl(0, 84%, 60%)",
                    },
                    adjustments: {
                      label: "Adjustments",
                      color: "hsl(38, 92%, 50%)",
                    },
                  }}
                  className="h-[400px]"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={inventoryTrends?.trends || []}
                      margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                    >
                      <defs>
                        <linearGradient id="stockIn" x1="0" y1="0" x2="0" y2="1">
                          <stop
                            offset="5%"
                            stopColor="hsl(142, 76%, 36%)"
                            stopOpacity={0.8}
                          />
                          <stop
                            offset="95%"
                            stopColor="hsl(142, 76%, 36%)"
                            stopOpacity={0.1}
                          />
                        </linearGradient>
                        <linearGradient id="stockOut" x1="0" y1="0" x2="0" y2="1">
                          <stop
                            offset="5%"
                            stopColor="hsl(0, 84%, 60%)"
                            stopOpacity={0.8}
                          />
                          <stop
                            offset="95%"
                            stopColor="hsl(0, 84%, 60%)"
                            stopOpacity={0.1}
                          />
                        </linearGradient>
                        <linearGradient id="adjustments" x1="0" y1="0" x2="0" y2="1">
                          <stop
                            offset="5%"
                            stopColor="hsl(38, 92%, 50%)"
                            stopOpacity={0.8}
                          />
                          <stop
                            offset="95%"
                            stopColor="hsl(38, 92%, 50%)"
                            stopOpacity={0.1}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="displayDate" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <ChartLegend content={<ChartLegendContent />} />
                      <Area
                        type="monotone"
                        dataKey="stockIn"
                        stroke="hsl(142, 76%, 36%)"
                        fillOpacity={1}
                        fill="url(#stockIn)"
                        strokeWidth={2}
                      />
                      <Area
                        type="monotone"
                        dataKey="stockOut"
                        stroke="hsl(0, 84%, 60%)"
                        fillOpacity={1}
                        fill="url(#stockOut)"
                        strokeWidth={2}
                      />
                      <Area
                        type="monotone"
                        dataKey="adjustments"
                        stroke="hsl(38, 92%, 50%)"
                        fillOpacity={1}
                        fill="url(#adjustments)"
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </CardContent>
              </Card> */}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Critical Alerts */}
              <Card className="border-red-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-red-700">
                    <AlertTriangle className="h-5 w-5" />
                    Critical Alerts
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Zero Stock Items */}
                    <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-semibold text-red-800">
                            Zero Stock Items
                          </h4>
                          <p className="text-sm text-red-600">
                            {
                              filteredData.filter(
                                (item) => item.currentStock === 0,
                              ).length
                            }{" "}
                            products
                          </p>
                        </div>
                        <Badge variant="destructive">
                          {
                            filteredData.filter(
                              (item) => item.currentStock === 0,
                            ).length
                          }
                        </Badge>
                      </div>
                    </div>

                    {/* Below Minimum Threshold */}
                    <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-semibold text-orange-800">
                            Below Minimum Threshold
                          </h4>
                          <p className="text-sm text-orange-600">
                            {
                              filteredData.filter(
                                (item) =>
                                  item.currentStock <= item.minimumStock &&
                                  item.currentStock > 0,
                              ).length
                            }{" "}
                            products need reordering
                          </p>
                        </div>
                        <Badge
                          variant="secondary"
                          className="bg-orange-100 text-orange-800"
                        >
                          {
                            filteredData.filter(
                              (item) =>
                                item.currentStock <= item.minimumStock &&
                                item.currentStock > 0,
                            ).length
                          }
                        </Badge>
                      </div>
                    </div>

                    {/* Overstock Situations */}
                    <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-semibold text-blue-800">
                            Overstock Situations
                          </h4>
                          <p className="text-sm text-blue-600">
                            {
                              filteredData.filter(
                                (item) =>
                                  item.currentStock > item.minimumStock * 5,
                              ).length
                            }{" "}
                            products with excess inventory
                          </p>
                        </div>
                        <Badge
                          variant="outline"
                          className="border-blue-300 text-blue-700"
                        >
                          {
                            filteredData.filter(
                              (item) =>
                                item.currentStock > item.minimumStock * 5,
                            ).length
                          }
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Fast-Moving Products & Reorder Recommendations */}
              <Card className="border-green-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-green-700">
                    <TrendingUp className="h-5 w-5" />
                    Fast-Moving & Recommendations
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Fast-Moving Products */}
                    <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-semibold text-green-800">
                          High Velocity Products
                        </h4>
                        <Badge
                          variant="default"
                          className="bg-green-100 text-green-800"
                        >
                          Top Movers
                        </Badge>
                      </div>
                      <div className="space-y-2">
                        {filteredData
                          .filter(
                            (item) => item.currentStock < item.minimumStock * 2,
                          )
                          .slice(0, 3)
                          .map((item, index) => (
                            <div
                              key={item.id}
                              className="flex items-center justify-between text-sm"
                            >
                              <span className="text-green-700 truncate max-w-32">
                                {item.product?.name || "Unknown Product"}
                              </span>
                              <span className="text-green-600 font-medium">
                                {item.currentStock} left
                              </span>
                            </div>
                          ))}
                      </div>
                    </div>

                    {/* Reorder Recommendations */}
                    <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-semibold text-yellow-800">
                          Reorder Recommendations
                        </h4>
                        <Badge
                          variant="outline"
                          className="border-yellow-300 text-yellow-700"
                        >
                          {
                            filteredData.filter(
                              (item) => item.currentStock <= item.minimumStock,
                            ).length
                          }{" "}
                          items
                        </Badge>
                      </div>
                      <div className="space-y-2">
                        {filteredData
                          .filter(
                            (item) => item.currentStock <= item.minimumStock,
                          )
                          .slice(0, 3)
                          .map((item, index) => (
                            <div
                              key={item.id}
                              className="flex items-center justify-between text-sm"
                            >
                              <span className="text-yellow-700 truncate max-w-32">
                                {item.product?.name || "Unknown Product"}
                              </span>
                              <span className="text-yellow-600 font-medium">
                                Order {Math.max(50, item.minimumStock * 2)}{" "}
                                units
                              </span>
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </>
        )}

        {/* Key Metrics Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="hover:shadow-lg transition-shadow duration-200">
            <CardContent className="flex items-center justify-between p-6">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Total Products
                </p>
                <p className="text-2xl font-bold">{filteredData.length}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Inventory Value: {formatCurrency(
                    filteredData.reduce(
                      (sum, item) =>
                        sum + (item.unitCost || 0) * item.currentStock,
                      0,
                    ),
                  )}
                </p>
              </div>
              <Package className="h-8 w-8 text-primary" />
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow duration-200">
            <CardContent className="flex items-center justify-between p-6">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  In Stock
                </p>
                <p className="text-2xl font-bold text-green-600">
                  {
                    filteredData.filter((item) => item.availableStock > 0)
                      .length
                  }
                </p>
                <p className="text-xs text-green-600 mt-1">
                  {(
                    (filteredData.filter((item) => item.availableStock > 0)
                      .length /
                      filteredData.length) *
                    100
                  ).toFixed(1)}
                  % of inventory
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow duration-200 border-orange-200 bg-orange-50">
            <CardContent className="flex items-center justify-between p-6">
              <div>
                <p className="text-sm font-medium text-orange-700">
                  Low Stock Alerts
                </p>
                <p className="text-2xl font-bold text-orange-600">
                  {
                    filteredData.filter(
                      (item) =>
                        item.currentStock <= item.minimumStock &&
                        item.currentStock > 0,
                    ).length
                  }
                </p>
                <p className="text-xs text-orange-600 mt-1">
                  Below minimum threshold
                </p>
              </div>
              <AlertTriangle className="h-8 w-8 text-orange-600" />
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow duration-200 border-red-200 bg-red-50">
            <CardContent className="flex items-center justify-between p-6">
              <div>
                <p className="text-sm font-medium text-red-700">Out of Stock</p>
                <p className="text-2xl font-bold text-red-600">
                  {
                    filteredData.filter((item) => item.availableStock === 0)
                      .length
                  }
                </p>
                <p className="text-xs text-red-600 mt-1">Impacting sales</p>
              </div>
              <XCircle className="h-8 w-8 text-red-600" />
            </CardContent>
          </Card>
        </div>

        {/* Filters and Search */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filters & Search
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                {(isSearching || (isFetching && debouncedSearchTerm)) && (
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                  </div>
                )}
                <Input
                  placeholder="Search by name, SKU..."
                  value={searchTerm}
                  onChange={handleSearchChange}
                  className={`pl-10 ${
                    isSearching || (isFetching && debouncedSearchTerm)
                      ? "pr-10"
                      : ""
                  }`}
                />
              </div>

              <Select value={selectedVendor} onValueChange={setSelectedVendor}>
                <SelectTrigger>
                  <SelectValue placeholder="All Vendors" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Vendors</SelectItem>
                  {vendors?.map((vendor) => (
                    <SelectItem key={vendor.id} value={vendor.id.toString()}>
                      {vendor.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={selectedCategory}
                onValueChange={setSelectedCategory}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories?.map((category) => (
                    <SelectItem
                      key={category.id}
                      value={category.id.toString()}
                    >
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={stockStatus} onValueChange={setStockStatus}>
                <SelectTrigger>
                  <SelectValue placeholder="Stock Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="in-stock">In Stock</SelectItem>
                  <SelectItem value="low-stock">Low Stock</SelectItem>
                  <SelectItem value="out-of-stock">Out of Stock</SelectItem>
                </SelectContent>
              </Select>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="flex items-center gap-2">
                    <Download className="h-4 w-4" />
                    Export
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={() => handleExport("csv")}>
                    Export as CSV
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleExport("excel")}>
                    Export as Excel
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleExport("pdf")}>
                    Export as PDF
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </CardContent>
        </Card>

        {/* Bulk Actions */}
        {selectedItems.length > 0 && (
          <Card>
            <CardContent className="py-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  {selectedItems.length} items selected
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleBulkOperation("acknowledge-alerts")}
                  >
                    Acknowledge Alerts
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowStockModal(true)}
                  >
                    Update Stock
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleBulkOperation("export-selected")}
                  >
                    Export Selected
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Data Table */}
        <Card>
          <CardContent>
            <div className="relative overflow-x-auto">
              {/* Loading overlay for table area only */}
              {isFetching && inventoryResponse && (
                <div className="absolute inset-0 bg-white/70 backdrop-blur-sm z-10 flex items-center justify-center">
                  <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg shadow-lg border">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary"></div>
                    <span className="text-sm text-muted-foreground">
                      {debouncedSearchTerm
                        ? `Searching for "${debouncedSearchTerm}"...`
                        : "Loading..."}
                    </span>
                  </div>
                </div>
              )}

              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">
                      <Checkbox
                        checked={
                          selectedItems.length === paginatedData.length &&
                          paginatedData.length > 0
                        }
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedItems(
                              paginatedData.map((item) => item.id),
                            );
                          } else {
                            setSelectedItems([]);
                          }
                        }}
                      />
                    </TableHead>
                    <TableHead className="w-16">Image</TableHead>
                    <TableHead>
                      <Button
                        variant="ghost"
                        onClick={() => {
                          setSortField("product.sku");
                          setSortDirection(
                            sortDirection === "asc" ? "desc" : "asc",
                          );
                        }}
                        className="flex items-center gap-1 p-0 h-auto font-semibold"
                      >
                        SKU
                        <ArrowUpDown className="h-3 w-3" />
                      </Button>
                    </TableHead>
                    <TableHead>
                      <Button
                        variant="ghost"
                        onClick={() => {
                          setSortField("product.name");
                          setSortDirection(
                            sortDirection === "asc" ? "desc" : "asc",
                          );
                        }}
                        className="flex items-center gap-1 p-0 h-auto font-semibold"
                      >
                        Product Name
                        <ArrowUpDown className="h-3 w-3" />
                      </Button>
                    </TableHead>
                    <TableHead>Vendor</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-center">
                      Stock / Variants
                    </TableHead>
                    <TableHead className="text-center">Reserved</TableHead>
                    {/* <TableHead className="text-center">Available</TableHead> */}
                    <TableHead className="text-center">Min Stock</TableHead>
                    <TableHead className="text-center">Commission</TableHead>
                    <TableHead className="text-center">Revenue</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Last Updated</TableHead>
                    <TableHead className="text-center">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedData.map((item) => (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <TableRow
                          key={item.id}
                          className="group hover:bg-muted/50 transition-colors duration-200"
                        >
                          <TableCell>
                            <Checkbox
                              checked={selectedItems.includes(item.id)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setSelectedItems([...selectedItems, item.id]);
                                } else {
                                  setSelectedItems(
                                    selectedItems.filter(
                                      (id) => id !== item.id,
                                    ),
                                  );
                                }
                              }}
                            />
                          </TableCell>
                          <TableCell>
                            {item.product?.images &&
                            item.product.images.length > 0 ? (
                              <img
                                src={item.product.images[0]}
                                alt={item.product?.name || "Product"}
                                className="w-10 h-10 object-cover rounded"
                              />
                            ) : (
                              <div className="w-10 h-10 bg-gray-200 rounded flex items-center justify-center">
                                <Package className="h-4 w-4 text-gray-400" />
                              </div>
                            )}
                          </TableCell>
                          <TableCell className="font-mono text-sm">
                            {item.product?.sku || "N/A"}
                          </TableCell>
                          <TableCell className="font-medium">
                            <div className="space-y-1 cursor-pointer hover:bg-muted/30 p-2 rounded-md transition-all duration-200 group-hover:shadow-sm">
                              <div className="flex items-center gap-2">
                                <span className="font-medium group-hover:text-primary transition-colors">
                                  {item.product?.name || "Unknown Product"}
                                </span>
                                <Info className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-all duration-200" />
                              </div>
                              {/* Show variant count and names if product has variants */}
                              {(() => {
                                // Handle different variant data structures
                                let variants = null;

                                if (
                                  typeof item.product?.variants === "string"
                                ) {
                                  try {
                                    variants = JSON.parse(
                                      item.product.variants,
                                    );
                                  } catch (e) {
                                    variants = null;
                                  }
                                } else if (
                                  Array.isArray(item.product?.variants)
                                ) {
                                  variants = item.product.variants;
                                }

                                const activeVariants =
                                  variants?.filter(
                                    (v) => v.isActive !== false,
                                  ) || [];

                                if (activeVariants.length > 0) {
                                  return (
                                    <div className="space-y-1">
                                      <Badge
                                        variant="secondary"
                                        className="text-[10px] px-2 py-0.5"
                                      >
                                        {activeVariants.length} Variants
                                      </Badge>
                                    </div>
                                  );
                                }
                                return null;
                              })()}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2 group-hover:text-primary transition-colors duration-200">
                              {item.vendor?.logo && (
                                <img
                                  src={item.vendor.logo}
                                  alt=""
                                  className="w-6 h-6 rounded group-hover:ring-2 group-hover:ring-primary/20 transition-all duration-200"
                                />
                              )}
                              <span className="font-medium">
                                {item.vendor?.name || "Unknown Vendor"}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className="group-hover:text-primary transition-colors duration-200 font-medium">
                              {item.product?.category?.name || "Uncategorized"}
                            </span>
                          </TableCell>
                          <TableCell className="text-center">
                            <div className="space-y-1">
                              {/* Check if variants exist and are valid */}
                              {(() => {
                                // Handle different variant data structures
                                let variants = null;

                                // Check if variants is a string (JSON)
                                if (
                                  typeof item.product?.variants === "string"
                                ) {
                                  try {
                                    variants = JSON.parse(
                                      item.product.variants,
                                    );
                                  } catch (e) {
                                    variants = null;
                                  }
                                }
                                // Check if variants is already an array
                                else if (
                                  Array.isArray(item.product?.variants)
                                ) {
                                  variants = item.product.variants;
                                }

                                // Filter active variants
                                const activeVariants =
                                  variants?.filter(
                                    (v) => v.isActive !== false,
                                  ) || [];

                                // Show variants if they exist
                                if (activeVariants.length > 0) {
                                  return (
                                    <div className="space-y-2">
                                      {/* Total Stock Summary */}
                                      <div className="text-center border-b pb-1">
                                        <div className="text-sm font-semibold text-gray-700">
                                          Total: {item.currentStock}
                                        </div>
                                        <div className="text-xs text-muted-foreground">
                                          {activeVariants.length} Variants
                                        </div>
                                      </div>

                                      {/* Variant Stock List */}
                                      <div className="space-y-1 max-h-32 overflow-y-auto">
                                        {activeVariants.map((variant, idx) => (
                                          <div
                                            key={idx}
                                            className="flex items-center justify-between bg-gray-50 px-2 py-1.5 rounded-md border"
                                          >
                                            <div className="flex-1 min-w-0 text-left">
                                              {/* Variant Name */}
                                              <div className="font-medium text-xs text-gray-700 truncate max-w-20">
                                                {variant.name ||
                                                  (variant.color && variant.size
                                                    ? `${variant.color} ${variant.size}`
                                                    : "") ||
                                                  variant.color ||
                                                  variant.size ||
                                                  `Variant ${idx + 1}`}
                                              </div>

                                              {/* Variant Details */}
                                              <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                                                {variant.size && (
                                                  <span className="bg-white px-1 rounded border">
                                                    {variant.size}
                                                  </span>
                                                )}
                                                {variant.color && (
                                                  <div className="flex items-center gap-1">
                                                    <div
                                                      className="w-2 h-2 rounded-full border border-gray-400"
                                                      style={{
                                                        backgroundColor:
                                                          variant.color.toLowerCase(),
                                                      }}
                                                    ></div>
                                                    <span className="truncate max-w-12">
                                                      {variant.color}
                                                    </span>
                                                  </div>
                                                )}
                                              </div>
                                            </div>

                                            {/* Stock Count */}
                                            <div className="text-right ml-2">
                                              <span
                                                className={`font-bold text-sm ${
                                                  (variant.stock || 0) <= 0
                                                    ? "text-red-500"
                                                    : (variant.stock || 0) <= 5
                                                      ? "text-orange-500"
                                                      : "text-green-600"
                                                }`}
                                              >
                                                {variant.stock || 0}
                                              </span>
                                              {variant.sku && (
                                                <div className="text-[9px] text-muted-foreground">
                                                  {variant.sku}
                                                </div>
                                              )}
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  );
                                } else {
                                  // No variants - show total stock
                                  return (
                                    <div className="flex flex-col items-center">
                                      <span
                                        className={`font-semibold text-sm ${
                                          item.currentStock <= item.minimumStock
                                            ? "text-red-600"
                                            : "text-green-600"
                                        }`}
                                      >
                                        {item.currentStock}
                                      </span>
                                      <span className="text-xs text-muted-foreground">
                                        No Variants
                                      </span>
                                    </div>
                                  );
                                }
                              })()}
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            <span className="font-medium group-hover:text-primary transition-colors duration-200">
                              {item.reservedStock}
                            </span>
                          </TableCell>

                          <TableCell className="text-center">
                            <span className="font-medium group-hover:text-primary transition-colors duration-200">
                              {item.minimumStock}
                            </span>
                          </TableCell>
                          <TableCell className="text-center">
                            <span className="font-medium group-hover:text-green-600 transition-colors duration-200">
                              {item.vendor.commissionRate}%
                            </span>
                          </TableCell>
                          <TableCell className="text-center">
                            <span className="font-semibold group-hover:text-green-600 transition-colors duration-200">
                              {formatCurrency(
                                item.currentStock *
                                  (item.unitCost || 0) *
                                  (item.vendor.commissionRate / 100),
                              )}
                            </span>
                          </TableCell>
                          <TableCell>
                            <div className="group-hover:scale-105 transition-transform duration-200">
                              {getStockStatusBadge(item)}
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors duration-200">
                              {new Date(item.lastUpdated).toLocaleDateString(
                                "en-US",
                                {
                                  month: "short",
                                  day: "2-digit",
                                  year: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                },
                              )}
                            </span>
                          </TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-primary/10"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedInventoryId(item.id);
                                    setShowStockModal(true);
                                  }}
                                >
                                  <Edit className="h-4 w-4 mr-2" />
                                  Update Stock
                                </DropdownMenuItem>
                                {/* <DropdownMenuItem
                            onClick={() => {
                              setSelectedInventoryId(item.id);
                              setShowHistoryModal(true);
                            }}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            View History
                          </DropdownMenuItem> */}
                                <DropdownMenuSeparator />
                                <DropdownMenuItem className="text-red-600">
                                  Quick Actions
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      </TooltipTrigger>
                      <TooltipContent
                        side="top"
                        className="p-0 border-0 bg-white shadow-lg rounded-lg"
                      >
                        <ProductHoverDetails item={item} />
                      </TooltipContent>
                    </Tooltip>
                  ))}
                  {/* Show message when no results found */}
                  {!isFetching && !isLoading && paginatedData.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={15} className="h-32">
                        <div className="flex flex-col items-center justify-center text-center">
                          <Package className="h-8 w-8 text-muted-foreground mb-2" />
                          <p className="text-muted-foreground">
                            {debouncedSearchTerm
                              ? `No products found for "${debouncedSearchTerm}"`
                              : "No products found"}
                          </p>
                          {debouncedSearchTerm && (
                            <Button
                              variant="link"
                              size="sm"
                              onClick={() => setSearchTerm("")}
                              className="mt-2"
                            >
                              Clear search
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between mt-4">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  {pagination ? (
                    <>
                      Showing {(pagination.page - 1) * pagination.limit + 1} to{" "}
                      {Math.min(
                        pagination.page * pagination.limit,
                        pagination.total,
                      )}{" "}
                      of {pagination.total} results
                    </>
                  ) : (
                    `Showing ${filteredData.length} results`
                  )}
                </span>
                <Select
                  value={itemsPerPage.toString()}
                  onValueChange={(value) => setItemsPerPage(Number(value))}
                >
                  <SelectTrigger className="w-20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="25">25</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                    <SelectItem value="100">100</SelectItem>
                    <SelectItem value="200">200</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>

                <span className="text-sm text-muted-foreground">
                  Page {currentPage} of {totalPages}
                </span>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setCurrentPage(Math.min(totalPages, currentPage + 1))
                  }
                  disabled={currentPage === totalPages}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Modals */}
        <AddEditInventoryModal
          open={showAddModal}
          onOpenChange={setShowAddModal}
          onSuccess={() => {
            queryClient.invalidateQueries({
              queryKey: ["/api/admin/inventory"],
            });
          }}
        />

        <StockMovementModal
          open={showStockModal}
          onOpenChange={setShowStockModal}
          inventoryId={selectedInventoryId}
          currentStock={
            selectedInventoryId
              ? paginatedData.find((item) => item.id === selectedInventoryId)
                  ?.currentStock || 0
              : 0
          }
          productName={
            selectedInventoryId
              ? paginatedData.find((item) => item.id === selectedInventoryId)
                  ?.product.name || ""
              : ""
          }
          sku={
            selectedInventoryId
              ? paginatedData.find((item) => item.id === selectedInventoryId)
                  ?.product.sku || ""
              : ""
          }
          vendorName={
            selectedInventoryId
              ? paginatedData.find((item) => item.id === selectedInventoryId)
                  ?.vendor.name || ""
              : ""
          }
          productId={
            selectedInventoryId
              ? paginatedData.find((item) => item.id === selectedInventoryId)
                  ?.product.id
              : undefined
          }
          onSuccess={() => {
            setSelectedInventoryId(null);
          }}
        />

        <InventoryHistoryModal
          open={showHistoryModal}
          onOpenChange={setShowHistoryModal}
          inventoryId={selectedInventoryId}
          productName={
            selectedInventoryId
              ? paginatedData.find((item) => item.id === selectedInventoryId)
                  ?.product.name || ""
              : ""
          }
          sku={
            selectedInventoryId
              ? paginatedData.find((item) => item.id === selectedInventoryId)
                  ?.product.sku || ""
              : ""
          }
          vendorName={
            selectedInventoryId
              ? paginatedData.find((item) => item.id === selectedInventoryId)
                  ?.vendor.name || ""
              : ""
          }
        />
      </div>
    </TooltipProvider>
  );
};

export default InventoryManagement;